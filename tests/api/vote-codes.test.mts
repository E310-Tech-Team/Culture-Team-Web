/** Staff prove that an address is theirs with a code sent to it, before they can see the ballot or vote. */
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { promisify } from "node:util";
import { BASE_PATH } from "../../src/lib/basePath.ts";
import {
  api, BASE_URL, enterCode, loginAsAdmin, mailedCode, proveEmail, queryDatabase, requestCode, sessionCookie, staffEmail, uniqueIp,
} from "./helpers.mts";

const CODES_PER_HOUR = 5;
const CODES_PER_DAY = 20;
const TRIES_PER_CODE = 5;
const readBallot = (cookie?: string) => api("/api/finalists", { cookie });
const wrongCode = (code: string) => String((Number(code) + 1) % 1_000_000).padStart(6, "0");

describe("asking for a code", () => {
  // ada+2@ reaches ada@. Some mail servers also pass mail for ada%example.com@ on to ada@example.com.
  it("refuses addresses made to look like ours, and the + and % that would give one person many votes (400)", async () => {
    for (const email of ["someone@r4cglobal.com", "someone@mail.r4cglobal.org", "someone@r4cglobal.org.evil.com", "no-domain@gmail", "two words@gmail.com", "ada+2@r4cglobal.org", "ada%example.com@r4cglobal.org", "a@b@r4cglobal.org", "", 7]) {
      const result = await requestCode(email as string);
      assert.equal(result.status, 400, `expected ${JSON.stringify(email)} to be refused`);
      assert.equal(result.headers.get("set-cookie"), null);
    }
  });

  it("answers the same whether or not the mailbox exists", async () => {
    const started = Date.now();
    const real = await requestCode(staffEmail("real"));
    const between = Date.now();
    const missing = await requestCode(staffEmail("nobody"));
    const ended = Date.now();
    assert.equal(real.status, 200, JSON.stringify(real.body));
    assert.equal(missing.status, real.status);
    assert.deepEqual(missing.body, real.body);
    assert.ok(missing.headers.get("set-cookie") && real.headers.get("set-cookie"));
    assert.ok(Math.abs((between - started) - (ended - between)) < 400, "the time taken does not tell them apart either");
  });

  it("sends the cookie to the portal only, out of reach of scripts", async () => {
    const setCookie = (await requestCode(staffEmail("cookie"))).headers.get("set-cookie") ?? "";
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=lax/i);
    assert.equal(/;\s*path=([^;]+)/i.exec(setCookie)?.[1], BASE_PATH || "/");
  });

  it("stores neither the code nor the cookie's token", async () => {
    const email = staffEmail("stored");
    const cookie = sessionCookie((await requestCode(email)).headers);
    const [row] = await queryDatabase("SELECT * FROM vote_email_proofs WHERE email = $1", [email]);
    const stored = JSON.stringify(row);
    assert.ok(!stored.includes(await mailedCode(email)));
    assert.ok(!stored.includes(cookie.split(".")[1]));
  });

  it("does not send a second code to the same browser within a minute, and the first still works", async () => {
    const email = staffEmail("again");
    const cookie = sessionCookie((await requestCode(email)).headers);
    const code = await mailedCode(email);
    const again = await requestCode(email, { cookie });
    assert.equal(again.status, 200);
    assert.equal(again.body.alreadySent, true);
    assert.equal(await mailedCode(email), code);
    assert.equal((await enterCode(code, cookie)).status, 200);
  });

  it(`sends at most ${CODES_PER_HOUR} codes an hour to one address, even when asked all at once (429)`, async () => {
    const email = staffEmail("flooded");
    const replies = await Promise.all(Array.from({ length: CODES_PER_HOUR + 4 }, () => requestCode(email)));
    assert.equal(replies.filter((reply) => reply.status === 200).length, CODES_PER_HOUR);
    const refused = replies.filter((reply) => reply.status === 429);
    assert.equal(refused.length, 4);
    assert.ok(Number(refused[0].headers.get("retry-after")) > 0);
    assert.equal((await requestCode(staffEmail("neighbour"))).status, 200, "another address is not affected");
  });

  it(`sends at most ${CODES_PER_DAY} codes a day to one address, so a patient guesser gets nowhere (429)`, async () => {
    const email = staffEmail("patient");
    for (let sent = 0; sent < CODES_PER_DAY; sent += 1) {
      await queryDatabase(
        "INSERT INTO vote_email_proofs(token_hash, email, code_hash, code_expires_at, created_at) VALUES ($1, $2, '', now(), now() - interval '5 hours')",
        [`${email}-${sent}`, email],
      );
    }
    assert.equal((await requestCode(staffEmail("sweeper"))).status, 200, "clearing out old codes must not reset the count");
    const refused = await requestCode(email);
    assert.equal(refused.status, 429);
    assert.match(refused.body.error ?? "", /tomorrow/);
    await queryDatabase("UPDATE vote_email_proofs SET created_at = now() - interval '25 hours' WHERE email = $1", [email]);
    assert.equal((await requestCode(email)).status, 200);
  });

  it("says so when the mail server is down, and does not count that code (503)", async () => {
    const email = staffEmail("outage");
    for (let attempt = 0; attempt <= CODES_PER_HOUR; attempt += 1) {
      const result = await requestCode(email);
      assert.equal(result.status, 503, JSON.stringify(result.body));
      assert.equal(result.headers.get("set-cookie"), null);
    }
  });

  it("says so when the mailbox can't take mail for now, instead of leaving the person waiting (503)", async () => {
    assert.equal((await requestCode(staffEmail("full"))).status, 503);
  });
});

// Another website can make a visitor's browser post a form here, but only as text or form data.
describe("a form posted from another website", () => {
  const post = (path: string, body: unknown, cookie = "") => fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "content-type": "text/plain", "x-forwarded-for": uniqueIp(), cookie },
    body: JSON.stringify(body),
  });

  it("sends no code, changes no cookie and casts no vote (400)", async () => {
    const asked = await post("/api/finalists/code", { email: staffEmail("cross-site") });
    assert.equal(asked.status, 400);
    assert.equal(asked.headers.get("set-cookie"), null);

    const email = staffEmail("cross-site-code");
    const cookie = sessionCookie((await requestCode(email)).headers);
    assert.equal((await post("/api/finalists/code/verify", { code: await mailedCode(email) }, cookie)).status, 400);
    assert.equal((await post("/api/finalists/vote", { email, votes: [] }, await proveEmail(staffEmail("cross-site-vote")))).status, 400);
  });
});

describe("entering a code", () => {
  it("opens the ballot for the address the code was sent to, once", async () => {
    const email = staffEmail("proven");
    const before = sessionCookie((await requestCode(email)).headers);
    assert.equal((await readBallot(before)).status, 401, "asking is not enough");
    const code = await mailedCode(email);
    const entered = await enterCode(code, before);
    assert.equal(entered.status, 200, JSON.stringify(entered.body));
    assert.equal(entered.body.email, email);
    const after = sessionCookie(entered.headers);
    assert.notEqual(after, before, "a fresh token, so one planted beforehand is worth nothing");
    const ballot = await api<{ email?: string }>("/api/finalists", { cookie: after });
    assert.equal(ballot.status, 200);
    assert.equal(ballot.body.email, email, "the page shows who is signed in");
    assert.equal((await readBallot(before)).status, 401);
    assert.equal((await enterCode(code, before)).status, 400, "a code works once");
    assert.equal((await enterCode(code, after)).status, 400);
  });

  it("refuses anything that is not six digits (400)", async () => {
    const cookie = sessionCookie((await requestCode(staffEmail("shape"))).headers);
    for (const code of ["", "12345", "1234567", "abcdef", "١٢٣٤٥٦", 123456]) {
      assert.equal((await enterCode(code as string, cookie)).status, 400);
    }
  });

  it("accepts a code pasted with spaces around or inside it", async () => {
    const email = staffEmail("pasted");
    const cookie = sessionCookie((await requestCode(email)).headers);
    const code = await mailedCode(email);
    assert.equal((await enterCode(` ${code.slice(0, 3)} ${code.slice(3)} `, cookie)).status, 200);
  });

  it(`stops after ${TRIES_PER_CODE} wrong tries, even when they arrive together (400)`, async () => {
    const email = staffEmail("guessed");
    const cookie = sessionCookie((await requestCode(email)).headers);
    const code = await mailedCode(email);
    const guesses = await Promise.all(Array.from({ length: TRIES_PER_CODE }, () => enterCode(wrongCode(code), cookie)));
    assert.deepEqual(guesses.map((guess) => guess.status), Array(TRIES_PER_CODE).fill(400));
    assert.equal((await enterCode(code, cookie)).status, 400, "the right code comes too late");
    const fresh = await requestCode(email, { cookie });
    assert.equal(fresh.body.alreadySent, undefined, "a used-up code can be replaced at once");
    assert.equal((await enterCode(await mailedCode(email), sessionCookie(fresh.headers))).status, 200);
  });

  it("works only in the browser that asked for it (400)", async () => {
    const email = staffEmail("victim");
    assert.equal((await requestCode(email)).status, 200);
    const code = await mailedCode(email);
    const other = sessionCookie((await requestCode(staffEmail("attacker"))).headers);
    assert.equal((await enterCode(code, other)).status, 400);
    assert.equal((await enterCode(code)).status, 400);
  });

  it("refuses a code that has run out (400)", async () => {
    const email = staffEmail("slow");
    const cookie = sessionCookie((await requestCode(email)).headers);
    await queryDatabase("UPDATE vote_email_proofs SET code_expires_at = now() WHERE email = $1", [email]);
    assert.equal((await enterCode(await mailedCode(email), cookie)).status, 400);
  });

  it("keeps the person signed in on that browser for 30 days, whoever asks for a code meanwhile", async () => {
    const email = staffEmail("returning");
    const cookie = sessionCookie((await requestCode(email)).headers);
    const entered = await enterCode(await mailedCode(email), cookie);
    const days = Number(/Max-Age=(\d+)/i.exec(entered.headers.get("set-cookie") ?? "")?.[1]) / 86_400;
    assert.ok(days >= 30, `the browser keeps the cookie for ${days} days`);
    await queryDatabase("UPDATE vote_email_proofs SET created_at = now() - interval '29 days' WHERE email = $1", [email]);
    const [proof] = await queryDatabase("SELECT proven_until > now() + interval '29 days' AS lasts FROM vote_email_proofs WHERE email = $1", [email]);
    assert.equal(proof.lasts, true);
    assert.equal((await requestCode(staffEmail("someone-else"))).status, 200, "asking for a code clears out old ones");
    assert.equal((await readBallot(sessionCookie(entered.headers))).status, 200);
  });

  it("stops being proof after its time (401)", async () => {
    const email = staffEmail("lapsed");
    const cookie = await proveEmail(email);
    assert.equal((await readBallot(cookie)).status, 200);
    await queryDatabase("UPDATE vote_email_proofs SET proven_until = now() WHERE email = $1", [email]);
    assert.equal((await readBallot(cookie)).status, 401);
  });
});

describe("updating the portal while people vote", () => {
  it("keeps every proof, although each update runs all the migrations again", async () => {
    const cookie = await proveEmail(staffEmail("mid-update"));
    const migrate = fileURLToPath(new URL("../../scripts/migrate.mjs", import.meta.url));
    await promisify(execFile)(process.execPath, [migrate], { env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL } });
    assert.equal((await readBallot(cookie)).status, 200);
  });
});

// The server's nginx passes on a single portal cookie, so both have to fit in it.
describe("an admin who also votes", () => {
  it("keeps the admin session while proving an address, and the proof after signing out", async () => {
    const both = await proveEmail(staffEmail("admin-votes"), await loginAsAdmin());
    assert.equal((await api("/api/nominations", { cookie: both })).status, 200, "still signed in");
    assert.equal((await readBallot(both)).status, 200, "and can vote");

    const signedOut = sessionCookie((await api("/api/auth/logout", { method: "POST", cookie: both })).headers);
    assert.equal((await api("/api/nominations", { cookie: signedOut })).status, 401);
    assert.equal((await readBallot(signedOut)).status, 200);
  });

  it("gives a voter no admin access", async () => {
    const cookie = await proveEmail("admin@r4cglobal.org");
    assert.equal((await api("/api/nominations", { cookie })).status, 401);
    const token = cookie.split(".")[1];
    assert.equal((await api("/api/nominations", { cookie: `culture_session=${token}` })).status, 401);
  });
});
