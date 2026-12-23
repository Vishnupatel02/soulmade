/**
 * Reliable mobile-device detection helpers.
 * Uses User-Agent + Sec-CH-UA-Mobile hints (never screen width alone).
 */

const MOBILE_UA_REGEX =
  /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i;

export function isMobileUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  // Treat iPad / desktop tablets carefully: only match phone-class UAs here
  return MOBILE_UA_REGEX.test(userAgent);
}

export function detectIsMobileClient(): boolean {
  if (typeof navigator === "undefined" || typeof window === "undefined") {
    return false;
  }
  const uaData = (navigator as Navigator & { userAgentData?: { mobile?: boolean } })
    .userAgentData;
  if (typeof uaData?.mobile === "boolean") {
    return uaData.mobile;
  }
  if (isMobileUserAgent(navigator.userAgent)) {
    return true;
  }
  const coarsePointer = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const compactWidth = window.matchMedia?.("(max-width: 767px)").matches ?? false;
  return coarsePointer && compactWidth;
}
