/**
 * Integration test runner for the API rules in docs/01-PRD.md §7.
 *
 * What it does, in order:
 *   1. Drops and recreates the disposable `culture_test` schema in the database behind
 *      TEST_DATABASE_URL. This is intentionally separate from the app's DATABASE_URL.
 *   2. Runs the real migration script (scripts/migrate.mjs) against that schema, so the
 *      tests exercise exactly the tables, indexes and seed data production gets.
 *   3. Builds the app unless SKIP_BUILD=1, then starts the standalone production server
 *      (the same `server.js` the Dockerfile runs) on TEST_PORT (default 3177) with test-only
 *      admin allowlist and a fake mail server (scripts/testMailServer.mjs). Static assets are
 *      not copied next to it, so the API is what is under test, not the pages' images or styles.
 *   4. Runs every tests/api/*.test.mts file with the Node test runner, one file at a time,
 *      so files that reconfigure the ballot cannot interfere with each other.
 *   5. Stops the server and exits with the test runner's exit code.
 *
 * The schema is isolated through PostgreSQL's `search_path`, passed as a startup option in
 * the connection string, so no extra database or CREATEDB privilege is needed.
 */
import { spawn } from "node:child_process";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { startTestMailServer } from "./testMailServer.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEST_SCHEMA = "culture_test";
const TEST_PORT = Number(process.env.TEST_PORT || 3177);
const TEST_MAIL_PORT = TEST_PORT + 1;
const TEST_HOST = "127.0.0.1";
const TEST_ADMIN_EMAIL = "admin@r4cglobal.org";
const TEST_ADMIN_EMAILS = [
  TEST_ADMIN_EMAIL,
  "admin-secondary@r4cglobal.org",
  "admin-tertiary@r4cglobal.org",
].join(",");
const TEST_ADMIN_ACCESS_PASSWORD = "test-only-admin-password-that-is-long-enough-for-the-test-runner";
const SERVER_READY_TIMEOUT_MS = 60_000;
const SERVER_POLL_INTERVAL_MS = 500;
const SERVER_SHUTDOWN_TIMEOUT_MS = 10_000;

const databaseUrl = process.env.TEST_DATABASE_URL;
if (!databaseUrl) {
  console.error(
    "Set TEST_DATABASE_URL to a disposable PostgreSQL database. The test runner drops and recreates its `culture_test` schema.",
  );
  process.exit(1);
}
let databaseHost;
try {
  const parsedUrl = new URL(databaseUrl);
  if (!["postgres:", "postgresql:"].includes(parsedUrl.protocol)) {
    throw new Error("not a PostgreSQL URL");
  }
  databaseHost = parsedUrl.hostname;
} catch {
  console.error("TEST_DATABASE_URL must be a valid PostgreSQL connection URL.");
  process.exit(1);
}
if (
  !["localhost", "127.0.0.1", "::1", "[::1]"].includes(databaseHost) &&
  process.env.ALLOW_REMOTE_TEST_DATABASE !== "1"
) {
  console.error(
    "Refusing to reset a remote database. Set ALLOW_REMOTE_TEST_DATABASE=1 only for a dedicated disposable test database.",
  );
  process.exit(1);
}
const ssl = process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined;

function withSearchPath(url, schema) {
  const parsed = new URL(url);
  parsed.searchParams.set("options", `-c search_path=${schema}`);
  return parsed.toString();
}

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: root, stdio: "inherit", ...options });
    child.on("error", reject);
    child.on("exit", (code, signal) => resolve(code ?? (signal ? 1 : 0)));
  });
}

async function resetSchema() {
  const pool = new pg.Pool({ connectionString: databaseUrl, ssl });
  try {
    await pool.query(`DROP SCHEMA IF EXISTS ${TEST_SCHEMA} CASCADE`);
    await pool.query(`CREATE SCHEMA ${TEST_SCHEMA}`);
  } finally {
    await pool.end();
  }
}

async function waitForServer(baseUrl, server) {
  const deadline = Date.now() + SERVER_READY_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`The app server exited with code ${server.exitCode} before it was ready.`);
    }
    try {
      const response = await fetch(`${baseUrl}/api/finalists/status`);
      if (response.ok) return;
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, SERVER_POLL_INTERVAL_MS));
  }
  throw new Error(`The app server did not answer on ${baseUrl} within ${SERVER_READY_TIMEOUT_MS / 1000}s.`);
}

function stopServer(server) {
  if (server.exitCode !== null) return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      server.kill("SIGKILL");
      resolve();
    }, SERVER_SHUTDOWN_TIMEOUT_MS);
    server.once("exit", () => {
      clearTimeout(timer);
      resolve();
    });
    server.kill("SIGTERM");
  });
}

async function listTestFiles() {
  const dir = path.join(root, "tests", "api");
  const entries = await readdir(dir);
  return entries
    .filter((name) => name.endsWith(".test.mts"))
    .sort()
    .map((name) => path.join(dir, name));
}

const testDatabaseUrl = withSearchPath(databaseUrl, TEST_SCHEMA);
const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
const standaloneServer = path.join(root, ".next", "standalone", "server.js");
const baseUrl = `http://${TEST_HOST}:${TEST_PORT}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}`;

console.log(`[test] resetting schema "${TEST_SCHEMA}"`);
await resetSchema();

console.log("[test] running migrations against the test schema");
const migrateExit = await run(process.execPath, [path.join(root, "scripts", "migrate.mjs")], {
  env: { ...process.env, DATABASE_URL: testDatabaseUrl },
});
if (migrateExit !== 0) process.exit(migrateExit);

if (process.env.SKIP_BUILD === "1") {
  console.log("[test] SKIP_BUILD=1, reusing the existing production build");
} else {
  console.log("[test] building the app (set SKIP_BUILD=1 to reuse an existing build)");
  const buildExit = await run(process.execPath, [nextBin, "build"]);
  if (buildExit !== 0) process.exit(buildExit);
}

const mailFolder = await mkdtemp(path.join(tmpdir(), "culture-test-mail-"));
const mailServer = await startTestMailServer(TEST_MAIL_PORT, TEST_HOST, mailFolder);

console.log(`[test] starting the app on ${baseUrl}`);
const server = spawn(process.execPath, [standaloneServer], {
  cwd: root,
  stdio: "inherit",
  env: {
    ...process.env,
    NODE_ENV: "production",
    HOSTNAME: TEST_HOST,
    PORT: String(TEST_PORT),
    DATABASE_URL: testDatabaseUrl,
    ADMIN_EMAILS: TEST_ADMIN_EMAILS,
    ADMIN_ACCESS_PASSWORD: TEST_ADMIN_ACCESS_PASSWORD,
    SESSION_COOKIE_SECURE: "false",
    SMTP_HOST: TEST_HOST,
    SMTP_PORT: String(TEST_MAIL_PORT),
    SMTP_USER: "awards@r4cglobal.org",
    SMTP_PASSWORD: "test-only-mail-password",
    SMTP_FROM: "awards@r4cglobal.org",
    // From midnight on, so nominees can be told whatever the time of the test run.
    NOTICE_HOUR: "0",
  },
});

const shutdown = async (code) => {
  await stopServer(server);
  mailServer.close();
  await rm(mailFolder, { recursive: true, force: true });
  process.exit(code);
};
process.on("SIGINT", () => void shutdown(130));
process.on("SIGTERM", () => void shutdown(143));

let testExit = 1;
try {
  await waitForServer(baseUrl, server);
  const files = await listTestFiles();
  console.log(`[test] running ${files.length} test file(s)`);
  testExit = await run(
    process.execPath,
    ["--test", "--test-concurrency=1", "--disable-warning=ExperimentalWarning", ...files],
    {
      env: {
        ...process.env,
        TEST_BASE_URL: baseUrl,
        TEST_ADMIN_EMAIL,
        TEST_ADMIN_ACCESS_PASSWORD,
        TEST_DATABASE_URL: testDatabaseUrl,
        TEST_MAIL_FOLDER: mailFolder,
      },
    },
  );
} catch (error) {
  console.error(`[test] ${error instanceof Error ? error.message : String(error)}`);
} finally {
  await shutdown(testExit);
}
