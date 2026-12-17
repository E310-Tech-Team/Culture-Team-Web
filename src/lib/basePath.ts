/** Path the app is served under, e.g. "/culture". Empty at the root of a domain. Fixed at build time. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Next.js adds the base path to <Link> only. Wrap every other root-relative address with this:
 * fetch(), image sources, plain <a> links and CSS url().
 */
export function withBasePath(path: string): string {
  return path.startsWith("/") ? `${BASE_PATH}${path}` : path;
}
