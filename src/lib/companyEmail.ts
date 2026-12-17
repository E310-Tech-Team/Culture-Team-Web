/**
 * No "+": ada+1@ and ada+2@ reach the same mailbox, so each would be one more vote for Ada.
 * No "%": some mail servers pass mail for ada%example.com@ on to ada@example.com.
 */
export function isCompanyEmail(email: string): boolean {
  return /^[a-z0-9._-]{1,64}@r4cglobal\.org$/i.test(email.trim());
}

export const WHICH_EMAIL = "Enter your @r4cglobal.org email, or the personal email the Culture Team linked to your name.";

/**
 * An address outside the company, in the form it is stored and compared in, or null. One that looks like ours is
 * refused, so a slip such as @r4cglobal.com is pointed out instead of waiting for a code that never comes.
 */
export function readPersonalEmail(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 254) return null;
  const email = value.trim().toLowerCase();
  return /^[a-z0-9._+-]{1,64}@(?!.*r4c)(?:[a-z0-9-]+\.)+[a-z]{2,}$/.test(email) ? email : null;
}

/** The address in the one form it is stored and compared in, or null when it is not a company address. */
export function readCompanyEmail(value: unknown): string | null {
  return typeof value === "string" && isCompanyEmail(value) ? value.trim().toLowerCase() : null;
}
