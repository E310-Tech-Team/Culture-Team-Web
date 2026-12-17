#!/usr/bin/env bash
#
# Culture Team Portal: build the commit checked out in this clone and switch to it.
#
#   sudo git -C /opt/culture-portal/repo pull --ff-only
#   sudo bash /opt/culture-portal/repo/deploy/vps/deploy.sh
#
#   sudo bash /opt/culture-portal/repo/deploy/vps/deploy.sh --rollback   # back to the previous release
#
# The database is dumped before migrations run. If the new release does not answer, the previous
# one is put back and this exits with an error. The database is never rolled back by itself.

set -Eeuo pipefail

REPO=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
APP=/opt/culture-portal
ENV_FILE=/etc/culture-portal/env
BACKUPS=/var/backups/culture-portal
DATABASE=culture_awards
BASE_PATH=/culture
HEALTH_URL=http://127.0.0.1:3200$BASE_PATH/api/finalists/status   # reads the database
KEEP_RELEASES=5
KEEP_DUMPS=10

say() { echo "[$(date -u +%H:%M:%S)] $*"; }
die() { echo "STOPPED: $*" >&2; exit 1; }
trap 'echo "STOPPED: deploy.sh line $LINENO failed, see above. Unless it says \"switching to\", the live release was not touched." >&2' ERR

[[ $EUID -eq 0 ]] || die "run with sudo"
umask 022   # the postgres user must be able to read the dumps
cd /   # the culture and postgres users cannot read root's working folder
[[ -f "$ENV_FILE" ]] || die "$ENV_FILE is missing: run deploy/vps/setup.sh first"
exec 9>/run/culture-portal-deploy.lock
flock -n 9 || die "another deploy is running"

as_culture() { runuser -u culture -- env -i "PATH=$APP/node/bin:/usr/bin:/bin" NEXT_TELEMETRY_DISABLED=1 "$@"; }

switch_to() {
    ln -sfn "$1" "$APP/current.new"
    mv -T "$APP/current.new" "$APP/current"
    systemctl restart culture-portal
}

healthy() {
    local _
    for _ in $(seq 1 45); do
        if curl -fsS -o /dev/null --max-time 5 "$HEALTH_URL" 2>/dev/null; then return 0; fi
        sleep 1
    done
    return 1
}

current=$(readlink "$APP/current" || true)

if [[ "${1:-}" == --rollback ]]; then
    # Names start with the UTC time, so the one before the live release is the previous one.
    previous=$(find "$APP/releases" -mindepth 1 -maxdepth 1 -type d | sort | awk -v live="$current" '$0 == live {print last; exit} {last = $0}')
    [[ -n "$previous" ]] || die "there is no release before $(basename "${current:-none}")"
    switch_to "$previous"
    healthy || die "$(basename "$previous") does not answer: journalctl -u culture-portal -n 50"
    rm -rf "$current"   # so a later rollback cannot land on it
    say "live: $(basename "$previous"). Removed $(basename "$current"). The database was not changed."
    exit 0
elif (( $# )); then
    die "unknown option: $1"
fi

name=$(date -u +%Y%m%d-%H%M%S)-$(git -C "$REPO" rev-parse --short HEAD)
build=$APP/build/$name
release=$APP/releases/$name
dump=$BACKUPS/pre-deploy-$name.dump
# A release that did not go live is removed too, so a rollback cannot land on it.
trap 'rm -rf "$build" "$dump.partial"; [[ "$(readlink "$APP/current")" == "$release" ]] || rm -rf "$release"' EXIT

say "building $name (a few minutes)"
install -d -o culture -g culture "$build"
git -C "$REPO" archive HEAD | runuser -u culture -- tar -x -C "$build"
# HOME keeps npm's cache inside the build folder, which is deleted afterwards. choom: if the
# server runs out of memory, the kernel stops this build and not mail or the host application.
# shellcheck disable=SC2016  # $1 belongs to the inner shell
as_culture HOME="$build" NEXT_PUBLIC_BASE_PATH="$BASE_PATH" choom -n 1000 -- nice -n 10 \
    bash -c 'cd "$1" && npm ci --no-audit --no-fund && npm run build' _ "$build"

# The same runtime files the Dockerfile keeps.
mv "$build/.next/standalone" "$release"
cp -a "$build/.next/static" "$release/.next/"
cp -a "$build/public" "$build/scripts" "$release/"
install -d "$release/db"
cp -a "$build/db/migrations" "$release/db/"

say "backing up the database to $dump"
runuser -u postgres -- pg_dump -Fc "$DATABASE" > "$dump.partial"
mv "$dump.partial" "$dump"

say "running migrations"
as_culture node --env-file="$ENV_FILE" "$release/scripts/migrate.mjs"

say "switching to $name"
switch_to "$release"
if ! healthy; then
    journalctl -u culture-portal -n 30 --no-pager >&2 || true
    if [[ -n "$current" && -d "$current" ]]; then
        switch_to "$current"
        healthy || die "$name does not answer, and neither does the previous release"
        die "$name does not answer, so $(basename "$current") is live again. The database keeps any new migrations; the copy from before them is $dump"
    fi
    systemctl stop culture-portal
    rm -f "$APP/current"
    die "$name does not answer (log above). There is no earlier release to go back to."
fi

find "$APP/releases" -mindepth 1 -maxdepth 1 -type d | sort | head -n -"$KEEP_RELEASES" | xargs -r rm -rf
find "$BACKUPS" -name 'pre-deploy-*.dump' | sort | head -n -"$KEEP_DUMPS" | xargs -r rm -f
say "live: $name"
if ! grep -q '^SMTP_HOST=.' "$ENV_FILE"; then
    say "NOTE: no mail settings yet, so nobody can vote. Run: sudo bash $REPO/deploy/vps/setup.sh --mail"
fi
