/**
 * Tiny haptic taps for phones that support the Vibration API (Android browsers).
 * iOS Safari ignores it, so every call is a safe no-op there.
 * Browsers block vibration until the user has interacted with the page, so we check that first
 * (otherwise Chrome logs an intervention warning).
 */
export function haptic(pattern: number | number[] = 8): void {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  if (activation && !activation.hasBeenActive) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    /* some embedded webviews throw; haptics are optional */
  }
}
