export interface ConsentPreferences {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  policyVersion: string;
  updatedAtIso: string;
}

export const CONSENT_STORAGE_KEY = "core_portal_consent_v1";

export const CONSENT_DEFAULT_INLINE_SCRIPT = `
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag('consent', 'default', {
  ad_storage: 'denied',
  analytics_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  functionality_storage: 'granted',
  security_storage: 'granted',
  wait_for_update: 500
});
`.trim();

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function buildConsentPreferences(
  analytics: boolean,
  marketing: boolean,
  policyVersion: string,
  nowIso: string = new Date().toISOString()
): ConsentPreferences {
  return {
    necessary: true,
    analytics,
    marketing,
    policyVersion,
    updatedAtIso: nowIso,
  };
}

export function applyConsentUpdate(prefs: ConsentPreferences): void {
  if (typeof window === "undefined") return;
  const gtagFn =
    typeof window.gtag === "function"
      ? window.gtag
      : (...args: unknown[]) => {
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push(args);
        };
  gtagFn("consent", "update", {
    analytics_storage: prefs.analytics ? "granted" : "denied",
    ad_storage: prefs.marketing ? "granted" : "denied",
    ad_user_data: prefs.marketing ? "granted" : "denied",
    ad_personalization: prefs.marketing ? "granted" : "denied",
  });
}

export function readStoredConsent(storage?: Storage): ConsentPreferences | null {
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) return null;
  const raw = target.getItem(CONSENT_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ConsentPreferences>;
    if (
      typeof parsed.analytics !== "boolean" ||
      typeof parsed.marketing !== "boolean" ||
      typeof parsed.policyVersion !== "string"
    ) {
      return null;
    }
    return {
      necessary: true,
      analytics: parsed.analytics,
      marketing: parsed.marketing,
      policyVersion: parsed.policyVersion,
      updatedAtIso: parsed.updatedAtIso ?? "",
    };
  } catch {
    return null;
  }
}

export function saveConsentPreferences(
  prefs: ConsentPreferences,
  storage?: Storage
): ConsentPreferences {
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (target) {
    target.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
  }
  applyConsentUpdate(prefs);
  return prefs;
}
