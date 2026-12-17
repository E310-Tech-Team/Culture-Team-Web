/**
 * No "+": ada+1@ and ada+2@ reach the same mailbox, so each would be one more vote for Ada.
 * No "%": some mail servers pass mail for ada%example.com@ on to ada@example.com.
 */
export function isCompanyEmail(email: string): boolean {
  return /^[a-z0-9._-]{1,64}@r4cglobal\.org$/i.test(email.trim());
}

/** The address in the one form it is stored and compared in, or null when it is not a company address. */
export function readCompanyEmail(value: unknown): string | null {
  return typeof value === "string" && isCompanyEmail(value) ? value.trim().toLowerCase() : null;
}
