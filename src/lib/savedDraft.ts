/** Drafts kept on the visitor's own device, so a dropped connection or closed tab loses nothing. */
export type DraftStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export const DRAFT_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export function saveDraft(key: string, value: unknown, storage: DraftStorage = window.localStorage, now = Date.now()): void {
  storage.setItem(key, JSON.stringify({ savedAt: now, value }));
}

export function clearDraft(key: string, storage: DraftStorage = window.localStorage): void {
  storage.removeItem(key);
}

/** The saved value, or null when there is none, it is damaged, or it is past its time limit. */
export function loadDraft(key: string, storage: DraftStorage = window.localStorage, now = Date.now()): unknown {
  const raw = storage.getItem(key);
  if (raw === null) return null;
  try {
    const draft = JSON.parse(raw) as { savedAt?: unknown; value?: unknown } | null;
    if (typeof draft?.savedAt === "number" && now - draft.savedAt <= DRAFT_TTL_MS) return draft.value ?? null;
  } catch {
    // Damaged data is dropped below.
  }
  storage.removeItem(key);
  return null;
}
