import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

export { isCompanyEmail, readCompanyEmail, readPersonalEmail } from "./companyEmail";

export function createOpaqueToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function createCode(): string {
  return String(randomInt(1_000_000)).padStart(6, "0");
}

/**
 * Six digits can be guessed from a plain hash in no time. Hashed with the token, which only the
 * browser holds, a copy of the database gives nothing away, and no other browser can use the code.
 */
export function hashCode(token: string, code: string): string {
  return hashToken(`${token}:${code}`);
}

export function sameHash(left: string, right: string): boolean {
  return left.length === right.length && timingSafeEqual(Buffer.from(left), Buffer.from(right));
}

function configuredAdminEmails(): Set<string> {
  return new Set((process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean));
}

export function isValidEmailAddress(email: string): boolean {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function hasConfiguredAdminEmails(): boolean {
  const allowed = configuredAdminEmails();
  return allowed.size === 3 && [...allowed].every(isValidEmailAddress);
}

export function isAdminEmail(email: string): boolean {
  const allowed = configuredAdminEmails();
  return hasConfiguredAdminEmails() && allowed.has(email.trim().toLowerCase());
}

export function hasConfiguredAdminAccessPassword(): boolean {
  return Buffer.byteLength(process.env.ADMIN_ACCESS_PASSWORD ?? "", "utf8") >= 32;
}

export function verifyAdminAccessPassword(candidate: string): boolean {
  const configured = process.env.ADMIN_ACCESS_PASSWORD ?? "";
  if (!hasConfiguredAdminAccessPassword() || candidate.length > 512) return false;

  const configuredHash = createHash("sha256").update(configured).digest();
  const candidateHash = createHash("sha256").update(candidate).digest();
  return timingSafeEqual(configuredHash, candidateHash);
}
