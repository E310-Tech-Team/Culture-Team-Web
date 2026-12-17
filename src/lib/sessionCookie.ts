import { cookies } from "next/headers";
import { BASE_PATH } from "@/lib/basePath";

const COOKIE = "culture_session";
// Under a base path the domain belongs to another app too, which must not receive this cookie.
const COOKIE_PATH = BASE_PATH || "/";
export const SESSION_DURATION_SECONDS = 60 * 60 * 8;
/** How long one emailed code keeps a person signed in on their device: from nominating to the final vote. */
export const PROOF_DAYS = 30;

type Tokens = { admin: string; vote: string };

/**
 * The admin session and the proof of a voter's address share one cookie, as "<admin>.<vote>", because
 * the server's nginx passes on this cookie and no other. How long each token is good for is kept in
 * the database; the cookie only has to outlive them.
 */
async function readTokens(): Promise<Tokens> {
  const [admin = "", vote = ""] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return { admin, vote };
}

export async function readToken(name: keyof Tokens): Promise<string> {
  return (await readTokens())[name];
}

/** Changes one token and leaves the other alone. An empty token removes it. */
export async function writeToken(name: keyof Tokens, token: string): Promise<void> {
  const { admin, vote }: Tokens = { ...(await readTokens()), [name]: token };
  const store = await cookies();
  if (!admin && !vote) {
    store.delete({ name: COOKIE, path: COOKIE_PATH });
    return;
  }
  store.set(COOKIE, vote ? `${admin}.${vote}` : admin, {
    httpOnly: true,
    secure: process.env.SESSION_COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: COOKIE_PATH,
    maxAge: PROOF_DAYS * 24 * 60 * 60,
  });
}
