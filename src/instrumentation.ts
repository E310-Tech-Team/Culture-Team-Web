/** Next.js calls this once when the server starts. A development server never writes to real people. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production") return;
  const { keepTellingNominees } = await import("@/lib/nomineeNotices");
  keepTellingNominees();
}
