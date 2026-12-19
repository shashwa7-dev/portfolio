/**
 * Copies text, answering whether it really happened. `false` when there is no
 * clipboard (plain http, an old browser, the server) or it refuses (a denied
 * permission). Never throws, so a caller never has to guard it and never
 * claims a copy that did not happen.
 */
export async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator === "undefined" || typeof navigator?.clipboard?.writeText !== "function") return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
