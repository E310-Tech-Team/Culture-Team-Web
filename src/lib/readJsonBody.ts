/**
 * The JSON object in a request, or an empty one. Another website can make a visitor's browser post a
 * form here, but not with this content type, so whatever it sends counts as nothing.
 */
export async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return {};
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === "object" ? body as Record<string, unknown> : {};
}
