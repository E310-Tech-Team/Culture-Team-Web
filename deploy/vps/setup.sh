#!/usr/bin/env bash
#
# Culture Team Portal: one-time setup on an Ubuntu server where nginx already serves another
# application on HOST over HTTPS. The portal appears at https://HOST/culture.
#
#   sudo git clone --branch production https://github.com/E310-Tech-Team/Culture-Team-Web.git /opt/culture-portal/repo
#   sudo bash /opt/culture-portal/repo/deploy/vps/setup.sh --check   # checks only, changes nothing
#   sudo bash /opt/culture-portal/repo/deploy/vps/setup.sh
#   sudo bash /opt/culture-portal/repo/deploy/vps/setup.sh --mail    # only the mailbox that sends voting codes
#   sudo bash /opt/culture-portal/repo/deploy/vps/setup.sh --mail-from FILE   # the same, copied from a Laravel app's .env
#
# It checks first and changes nothing if a check fails. Finished steps are skipped, so after
# fixing a problem run it again. The final step adds one include line to the host application's
# nginx site, after asking. That file is backed up first, and put back if the host application
# stops answering or this script is interrupted.
# It does not touch the firewall, certificates, DNS, or any other Node, database or service.

set -Eeuo pipefail

HOST=ethree10hr.com
BASE_PATH=/culture
PORT=3200
REPO=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
APP=/opt/culture-portal
ENV_FILE=/etc/culture-portal/env
BACKUPS=/var/backups/culture-portal
DATABASE=culture_awards
NODE_MAJOR=22   # what CI and the Dockerfile use
SNIPPET=/etc/nginx/snippets/culture-portal.conf
INCLUDE='include snippets/culture-portal*.conf;'

problems=0
say() { echo; echo "== $*"; }
ok() { echo "  ok    $*"; }
warn() { echo "  WARN  $*"; }
bad() { echo "  FAIL  $*"; problems=$((problems + 1)); }
die() { echo; echo "STOPPED: $*" >&2; exit 1; }
trap 'echo "STOPPED: setup.sh line $LINENO failed. Fix the cause and run it again." >&2' ERR

[[ $EUID -eq 0 ]] || die "run with sudo"
check_only=0
mail_only=0
mail_source=""
case "${1:-}" in
    "") ;;
    --check) check_only=1 ;;
    --mail) mail_only=1 ;;
    --mail-from)
        mail_only=1
        [[ -f "${2:-}" ]] || die "--mail-from needs the path of an .env file that exists"
        mail_source=$(readlink -f "$2")
        ;;
    *) die "unknown option: $1" ;;
esac
cd /   # the culture and postgres users cannot read root's working folder

psql_root() { runuser -u postgres -- psql -v ON_ERROR_STOP=1 -tAq -d postgres "$@"; }
# Addresses PostgreSQL listens on, and those of them other machines can reach.
pg_listeners() { ss -ltnH 'sport = :5432' | awk '{print $4}' | xargs; }
pg_exposed() { ss -ltnH 'sport = :5432' | awk '$4 !~ /^(127\.0\.0\.1|\[::1\]):5432$/ {print $4}' | xargs; }
status_of() { curl -s -o /dev/null -w '%{http_code}' --max-time 15 --resolve "$HOST:443:127.0.0.1" "https://$HOST$1" || true; }

# Prints FILE with the include line added after server_name in the server block that has both
# HOST and port 443. With "find" as $2, prints only that line's number.
site_with_include() {
    awk -v host="$HOST" -v added="    $INCLUDE" -v mode="${2:-}" '
        { text[NR] = $0; line = $0; sub(/#.*/, "", line) }
        depth == 0 && line ~ /^[ \t]*server[ \t]*(\{|$)/ { name = 0; tls = 0 }
        line ~ /^[ \t]*server_name[ \t]/ {
            names = line; gsub(/;/, " ", names); n = split(names, part, /[ \t]+/)
            for (i = 1; i <= n; i++) if (part[i] == host) name = NR
        }
        line ~ /^[ \t]*listen[ \t].*443/ { tls = 1 }
        {
            before = depth
            depth += gsub(/\{/, "{", line) - gsub(/\}/, "}", line)
            if (before > 0 && depth == 0 && name && tls && !found) found = name
        }
        END {
            if (mode == "find") { if (found) print found; exit }
            for (i = 1; i <= NR; i++) { print text[i]; if (i == found) print added }
        }' "$1"
}

# The file behind the enabled nginx site that serves HOST on 443.
host_site() {
    local file
    for file in /etc/nginx/sites-enabled/* /etc/nginx/conf.d/*.conf; do
        [[ -f "$file" ]] || continue
        if [[ -n "$(site_with_include "$file" find)" ]]; then readlink -f "$file"; fi
    done | sort -u
}

# No spaces, quotes, backslashes or #: systemd and Node read those differently.
safe_password() { (( ${#1} >= $2 && ${#1} <= 512 )) && [[ "$1" =~ ^[A-Za-z0-9._~+/=@:,!%^*-]+$ ]]; }

# Signs in to a mailbox once, to prove the settings, and only then saves them. It sends nothing and
# changes nothing on the mail server. Says what is wrong and returns 1 if they cannot be used.
use_mailbox() {
    local host=${1,,} port=$2 user=$3 from=${4,,} password=$5 scheme reply temporary
    local email='^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$' name='^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9-]+)+$'
    if [[ ! "$host" =~ $name || "$host" =~ ^[0-9.]+$ ]]; then echo "  Not a server name: $host"; return 1; fi
    case "$port" in 587) scheme=smtp ;; 465) scheme=smtps ;; *) echo "  The port must be 587 or 465, not $port."; return 1 ;; esac
    if [[ ! "$user" =~ ^[A-Za-z0-9._%+@-]+$ ]]; then echo "  Not a mailbox user name: $user"; return 1; fi
    if [[ ! "$from" =~ $email ]]; then echo "  Not an email address: $from"; return 1; fi
    # Saved in single quotes, inside which systemd and Node read everything but these two the same way.
    if [[ -z "$password" || "$password" == *[\'\\]* || "$password" == *[![:print:]]* ]]; then
        echo "  The mailbox password is empty, or has a ' or \\ in it, which cannot be saved here."; return 1
    fi
    # On stdin, so the password never shows in the process list.
    if ! reply=$(curl -sS --max-time 20 --ssl-reqd --url "$scheme://$host:$port" -X NOOP -K - <<< "user = \"$user:${password//\"/\\\"}\"" 2>&1 >/dev/null); then
        echo "  The mail server did not accept that: $reply"; return 1
    fi
    # Every step is chained: "set -e" does not work in a function whose result is tested, and a
    # half-written copy must never replace the settings.
    temporary=$(mktemp /etc/culture-portal/.env.XXXXXX) || return 1
    if chown root:culture "$temporary" && chmod 640 "$temporary" &&
        sed '/^SMTP_/d' "$ENV_FILE" > "$temporary" &&
        printf 'SMTP_%s\n' "HOST=$host" "PORT=$port" "USER=$user" "PASSWORD='$password'" "FROM=$from" >> "$temporary" &&
        mv "$temporary" "$ENV_FILE"; then
        ok "signed in to $host as $user, and saved"
    else
        rm -f "$temporary"
        echo "  Could not write $ENV_FILE. It is as it was."; return 1
    fi
}

ask_mail_settings() {
    local host port user from password
    echo "  Staff get a code by email before they can vote. It is sent from a mailbox on your mail server."
    while true; do
        read -r -p "  Mail server, the name on its certificate (such as mail.example.org): " host
        read -r -p "  Port, 587 or 465 [587]: " port
        read -r -p "  Mailbox user name, usually its full address: " user
        read -r -p "  Address the codes come from [$user]: " from
        read -r -s -p "  Mailbox password: " password; echo
        if use_mailbox "$host" "${port:-587}" "$user" "${from:-$user}" "$password"; then break; fi
        echo "  Nothing was saved. Try again, or press Ctrl+C to stop."
    done
}

# Copies the mailbox another application on this server sends from. It only reads that file.
copy_mail_settings() {
    local mailer host port user password from
    # Node reads the quotes and comments, and the sign-in shows whether it read them right.
    { read -r mailer; read -r host; read -r port; read -r user; IFS= read -r password; read -r from; } < <("$APP/node/bin/node" -e '
        const env = require("node:util").parseEnv(require("node:fs").readFileSync(process.argv[1], "utf8"));
        for (const name of ["MAILER", "HOST", "PORT", "USERNAME", "PASSWORD", "FROM_ADDRESS"]) {
            const value = env[`MAIL_${name}`] ?? "";
            console.log(value === "null" ? "" : value);
        }' "$1") || true   # an empty answer is refused on the next line
    [[ "$mailer" == smtp && -n "$user" ]] || die "$1 does not send through a mailbox with a password. Use --mail instead."
    echo "  Found $user on $host, port $port, sending as $from"
    if [[ "$host" == localhost || "$host" =~ ^[0-9.]+$ ]]; then
        read -r -p "  The portal needs the name on the mail server's certificate instead (such as mail.example.org): " host
    fi
    use_mailbox "$host" "$port" "$user" "$from" "$password" || die "nothing was saved. Correct it, or enter the settings yourself with --mail"
}

if (( mail_only )); then
    say "Mail settings ($ENV_FILE)"
    [[ -f "$ENV_FILE" ]] || die "$ENV_FILE is missing: run this without --mail first"
    [[ -t 0 ]] || die "run this in a terminal: it asks questions"
    if [[ -n "$mail_source" ]]; then copy_mail_settings "$mail_source"; else ask_mail_settings; fi
    if systemctl is-active --quiet culture-portal; then
        systemctl restart culture-portal
        ok "the portal restarted with the new settings"
    fi
    exit 0
fi

# ── Checks ───────────────────────────────────────────────────────────────────
say "Checks"
# shellcheck disable=SC1091
. /etc/os-release
if [[ "${ID:-}" == ubuntu ]]; then ok "$PRETTY_NAME"; else bad "written for Ubuntu, this is ${PRETTY_NAME:-unknown}"; fi

node_arch=""
case $(uname -m) in
    x86_64) node_arch=linux-x64 ;;
    aarch64) node_arch=linux-arm64 ;;
    *) bad "no Node build for $(uname -m)" ;;
esac
for command in nginx git curl tar xz sha256sum runuser flock openssl ss systemctl apt-get; do
    command -v "$command" >/dev/null || bad "command not found: $command"
done

if [[ -z "$(ss -ltnH "sport = :$PORT")" ]] || systemctl is-active --quiet culture-portal; then
    ok "port $PORT is free, or already the portal's"
else
    bad "port $PORT is used by another program"
fi
if [[ -z "$(pg_listeners)" ]]; then
    ok "PostgreSQL is not running: it will be installed or started"
elif [[ -n "$(pg_exposed)" ]]; then
    bad "PostgreSQL listens beyond localhost: $(pg_exposed)"
else
    ok "PostgreSQL listens on localhost only"
fi

# On the first run nothing here may belong to someone else. The releases folder marks a later run.
if [[ ! -d "$APP/releases" ]]; then
    if getent passwd culture >/dev/null || getent group culture >/dev/null; then bad "a user or group named culture already exists"; fi
    if [[ -n "$(pg_listeners)" ]] && [[ -n "$(psql_root -c "select 1 from pg_roles where rolname = 'culture' union select 1 from pg_database where datname = '$DATABASE'")" ]]; then
        bad "PostgreSQL already has a role culture or a database $DATABASE"
    fi
fi

memory=$(awk '/^MemAvailable:/ {print int($2 / 1024)}' /proc/meminfo)
if (( memory < 1536 )); then warn "$memory MB of memory available: the build needs about 1 GB"; else ok "$memory MB of memory available"; fi
disk=$(df -Pm /opt | awk 'NR == 2 {print $4}')
if (( disk < 3072 )); then bad "$disk MB free on /opt: the build needs about 2 GB"; else ok "$disk MB free on /opt"; fi

# Node itself, its packages and the fonts are downloaded from these.
for url in https://nodejs.org/dist/index.json https://registry.npmjs.org/next/latest 'https://fonts.googleapis.com/css2?family=Archivo'; do
    name=$(cut -d/ -f3 <<< "$url")
    if curl -fsS -o /dev/null --max-time 15 "$url"; then ok "can reach $name"; else bad "cannot reach $name, which the build needs"; fi
done

site=$(host_site)
if [[ -z "$site" ]]; then
    bad "no enabled nginx site serves $HOST on port 443"
elif [[ "$site" == *$'\n'* ]]; then
    bad "more than one nginx site serves $HOST on port 443: $(xargs <<< "$site")"
else
    ok "$HOST is served by $site"
fi
if nginx -t 2>/dev/null; then ok "the nginx configuration is valid"; else bad "nginx -t already fails: fix that first"; fi
host_status=$(status_of /)
if [[ "$host_status" =~ ^[23] ]]; then ok "https://$HOST/ answers $host_status"; else bad "https://$HOST/ answers $host_status"; fi
if [[ -f "$SNIPPET" ]]; then
    ok "$BASE_PATH is already the portal's"
elif [[ "$(status_of $BASE_PATH)" == 404 ]]; then
    ok "$BASE_PATH is free on $HOST"
else
    bad "https://$HOST$BASE_PATH answers $(status_of $BASE_PATH): something else uses it"
fi
if [[ ! -t 0 ]] && (( ! check_only )); then bad "run this in a terminal: it asks questions"; fi

(( problems == 0 )) || die "$problems check(s) failed. Nothing was changed."
if (( check_only )); then say "All checks passed. Nothing was changed."; exit 0; fi

# ── Settings ─────────────────────────────────────────────────────────────────
say "User and folders"
install -d "$APP" "$APP/releases" "$APP/build"
id culture >/dev/null 2>&1 || adduser --system --group --no-create-home --home /nonexistent culture >/dev/null
install -d -m 750 -o root -g culture /etc/culture-portal
ok "user culture, $APP"

say "Admin settings ($ENV_FILE)"
if [[ -f "$ENV_FILE" ]]; then
    ok "already written: left as it is"
else
    echo "  Three people can sign in at $BASE_PATH/admin. They share one password."
    emails=()
    while (( ${#emails[@]} < 3 )); do
        read -r -p "  Admin email $(( ${#emails[@]} + 1 )) of 3: " email
        email=${email,,}
        if [[ ! "$email" =~ ^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$ ]]; then echo "  That is not an email address."; continue; fi
        if [[ " ${emails[*]} " == *" $email "* ]]; then echo "  The three must be different."; continue; fi
        emails+=("$email")
    done
    while true; do
        read -r -s -p "  Shared admin password (32 or more characters, from your password manager): " password; echo
        if ! safe_password "$password" 32; then echo "  Use 32 or more letters, digits or . _ ~ + / = @ : , ! % ^ * -"; continue; fi
        read -r -s -p "  Again: " again; echo
        if [[ "$password" == "$again" ]]; then break; fi
        echo "  They do not match."
    done
    temporary=$(mktemp /etc/culture-portal/.env.XXXXXX)
    chown root:culture "$temporary"
    chmod 640 "$temporary"
    {
        echo "DATABASE_URL=postgresql://culture:$(openssl rand -hex 24)@127.0.0.1:5432/$DATABASE"
        echo "ADMIN_EMAILS=$(IFS=,; echo "${emails[*]}")"
        echo "ADMIN_ACCESS_PASSWORD=$password"
    } > "$temporary"
    mv "$temporary" "$ENV_FILE"
    ok "written, readable by root and the portal only; the database password was generated"
fi

say "Mail settings ($ENV_FILE)"
if grep -q '^SMTP_HOST=.' "$ENV_FILE"; then
    ok "already written: left as they are (change them with --mail)"
else
    ask_mail_settings
fi

# ── Software ─────────────────────────────────────────────────────────────────
say "Node $NODE_MAJOR for the portal only ($APP/node)"
if [[ "$("$APP/node/bin/node" -v 2>/dev/null || true)" == v$NODE_MAJOR.* ]]; then
    ok "already installed"
else
    downloads=$(mktemp -d)
    base=https://nodejs.org/dist/latest-v$NODE_MAJOR.x
    curl -fsSL "$base/SHASUMS256.txt" -o "$downloads/SHASUMS256.txt"
    archive=$(grep -oE "node-v[0-9.]+-$node_arch\.tar\.xz$" "$downloads/SHASUMS256.txt")
    curl -fsSL "$base/$archive" -o "$downloads/$archive"
    (cd "$downloads" && grep " $archive\$" SHASUMS256.txt | sha256sum -c --quiet -)
    rm -rf "$APP/node"
    install -d "$APP/node"
    tar -xJf "$downloads/$archive" -C "$APP/node" --strip-components=1 --no-same-owner
    rm -rf "$downloads"
    ok "$archive, checksum verified"
fi

say "PostgreSQL database $DATABASE"
if ! command -v pg_lsclusters >/dev/null; then
    apt-get update -q >/dev/null
    # needrestart would otherwise restart other services, such as mail or the host application.
    NEEDRESTART_SUSPEND=1 DEBIAN_FRONTEND=noninteractive apt-get install -y -q postgresql >/dev/null
    ok "installed PostgreSQL"
fi
systemctl enable --now postgresql >/dev/null 2>&1
for _ in $(seq 1 30); do if psql_root -c 'select 1' >/dev/null 2>&1; then break; fi; sleep 1; done
if [[ -n "$(pg_exposed)" ]]; then die "PostgreSQL listens beyond localhost: $(pg_exposed)"; fi
install -d -m 750 -o postgres -g postgres "$BACKUPS"
database_password=$(sed -n 's|^DATABASE_URL=postgresql://culture:\([^@]*\)@.*|\1|p' "$ENV_FILE")
[[ -n "$database_password" ]] || die "no database password in $ENV_FILE"
if [[ -z "$(psql_root -c "select 1 from pg_roles where rolname = 'culture'")" ]]; then psql_root -c 'CREATE ROLE culture LOGIN'; fi
# On stdin, so the password never shows in the process list.
echo "ALTER ROLE culture PASSWORD '$database_password'" | psql_root
if [[ -z "$(psql_root -c "select 1 from pg_database where datname = '$DATABASE'")" ]]; then psql_root -c "CREATE DATABASE $DATABASE OWNER culture"; fi
psql_root -c "REVOKE CONNECT ON DATABASE $DATABASE FROM PUBLIC"
ok "role and database ready"

say "Service and nightly backup"
install -m 644 "$REPO/deploy/vps/culture-portal.service" /etc/systemd/system/culture-portal.service
install -m 644 "$REPO/deploy/vps/culture-portal-db-backup.cron" /etc/cron.d/culture-portal-db-backup
systemctl daemon-reload
ok "installed; backups at 02:45 UTC in $BACKUPS"

say "First release"
if [[ -L "$APP/current" ]]; then
    systemctl restart culture-portal   # picks up a changed unit
    ok "already live: $(basename "$(readlink "$APP/current")")"
else
    bash "$REPO/deploy/vps/deploy.sh"
fi
systemctl enable culture-portal >/dev/null 2>&1   # only now, so a failed first release is not retried at boot

# ── nginx ────────────────────────────────────────────────────────────────────
say "nginx: $BASE_PATH on $HOST"
install -d /etc/nginx/snippets
install -m 644 "$REPO/deploy/vps/nginx-culture-portal.conf" "$SNIPPET"
backup=""
undo() {
    trap - ERR INT TERM HUP
    if [[ -n "$backup" ]]; then cat "$backup" > "$site"; fi
    rm -f "$SNIPPET"
    if nginx -t 2>/dev/null; then systemctl reload nginx; fi
    die "$1 The nginx site was put back as it was${backup:+ (copy: $backup)}."
}
if grep -qE '^[[:space:]]*include snippets/culture-portal\*\.conf;' "$site"; then
    ok "$site already has the include line"
else
    proposed=$(mktemp)
    site_with_include "$site" > "$proposed"
    echo "  One line is added to $site:"
    diff -U2 "$site" "$proposed" | sed 's/^/    /' || true
    read -r -p "  Add it and reload nginx? [y/N] " answer
    if [[ "$answer" != [yY]* ]]; then
        rm -f "$proposed" "$SNIPPET"
        die "nginx was not changed. The portal runs on 127.0.0.1:$PORT but is not public. Run this again to finish."
    fi
    backup=$BACKUPS/nginx-site-$(date -u +%Y%m%d-%H%M%S).conf
    cp -p "$site" "$backup"
    trap 'undo "Interrupted, or a command failed."' ERR INT TERM HUP
    cat "$proposed" > "$site"   # keeps the file's owner and mode
    rm -f "$proposed"
fi

nginx -t 2>&1 | sed 's/^/    /' || undo "nginx rejected the change."
systemctl reload nginx
sleep 2
now=$(status_of /)
[[ "$now" == "$host_status" ]] || undo "https://$HOST/ answered $host_status before and $now after."
portal=$(status_of "$BASE_PATH/api/finalists/status")
[[ "$portal" == 200 ]] || undo "https://$HOST$BASE_PATH answered $portal instead of 200."
trap - ERR INT TERM HUP
ok "https://$HOST/ still answers $now; https://$HOST$BASE_PATH answers 200"

say "Done"
echo "  Open https://$HOST$BASE_PATH and sign in at https://$HOST$BASE_PATH/admin"
echo "  Update later:  sudo git -C $REPO pull --ff-only && sudo bash $REPO/deploy/vps/deploy.sh"
echo "  Go back:       sudo bash $REPO/deploy/vps/deploy.sh --rollback"
echo "  Take offline:  sudo rm $SNIPPET && sudo systemctl reload nginx"
echo "  Change mail:   sudo bash $REPO/deploy/vps/setup.sh --mail"
echo "  Logs:          sudo journalctl -u culture-portal -n 50"
