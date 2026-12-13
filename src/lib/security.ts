import { createHash, randomBytes } from "node:crypto";

export { isCompanyEmail } from "./companyEmail";

export function createOpaqueToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function isAdminEmail(email: string): boolean {
  const allowed = new Set((process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean));
  return allowed.size === 3 && allowed.has(email.trim().toLowerCase());
}
