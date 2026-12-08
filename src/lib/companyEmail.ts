export function isCompanyEmail(email: string): boolean {
  return /^[a-z0-9._%+-]+@r4cglobal\.org$/i.test(email.trim());
}
