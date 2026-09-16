/**
 * Safari on iOS has never shipped the Vibration API, so this is silently a
 * no-op on iPhone — iPhone users get the visual pressed state only. Guarding
 * here keeps every call site from having to know that.
 */
export function tapFeedback(pattern: number | number[] = 8) {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // some browsers throw when the page is not visible or the user has blocked it
  }
}
