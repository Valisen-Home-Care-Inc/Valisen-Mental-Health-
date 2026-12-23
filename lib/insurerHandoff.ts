/**
 * Carries the insurer chosen on the insurance page to the consultation form.
 *
 * It stays in this browser tab and is erased once read. It must never go in a
 * URL, a link label or an analytics event: page addresses and click text are
 * visible to Google Analytics and Google Ads.
 */
const KEY = "valisen_insurer_choice";
const MAX_AGE_MS = 60 * 60 * 1000;

type HandoffStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function saveInsurerChoice(storage: HandoffStorage, insurer: string | null, now = Date.now()): void {
  if (insurer) storage.setItem(KEY, JSON.stringify({ insurer, savedAt: now }));
  else storage.removeItem(KEY);
}

export function consumeInsurerChoice(
  storage: HandoffStorage,
  isAllowed: (value: unknown) => value is string,
  now = Date.now(),
): string | null {
  try {
    const raw = storage.getItem(KEY);
    storage.removeItem(KEY);
    if (!raw) return null;
    const { insurer, savedAt } = JSON.parse(raw) as { insurer?: unknown; savedAt?: unknown };
    if (typeof savedAt !== "number" || now - savedAt > MAX_AGE_MS) return null;
    return isAllowed(insurer) ? insurer : null;
  } catch {
    return null;
  }
}
