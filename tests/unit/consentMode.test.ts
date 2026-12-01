import { describe, expect, it } from "vitest";
import {
  CONSENT_DEFAULT_INLINE_SCRIPT,
  CONSENT_STORAGE_KEY,
  buildConsentPreferences,
  readStoredConsent,
  saveConsentPreferences,
} from "@/lib/security/consentMode";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key) => store.get(key) ?? null,
    key: (index) => Array.from(store.keys())[index] ?? null,
    removeItem: (key) => {
      store.delete(key);
    },
    setItem: (key, value) => {
      store.set(key, value);
    },
  };
}

describe("consentMode", () => {
  it("defaults all non-essential Consent Mode v2 signals to denied", () => {
    expect(CONSENT_DEFAULT_INLINE_SCRIPT).toContain("ad_storage: 'denied'");
    expect(CONSENT_DEFAULT_INLINE_SCRIPT).toContain("analytics_storage: 'denied'");
    expect(CONSENT_DEFAULT_INLINE_SCRIPT).toContain("ad_user_data: 'denied'");
    expect(CONSENT_DEFAULT_INLINE_SCRIPT).toContain("ad_personalization: 'denied'");
  });

  it("persists and revokes preferences cleanly in storage", () => {
    const storage = createMemoryStorage();
    const granted = buildConsentPreferences(true, true, "1.0.0", "2026-12-01T00:00:00Z");
    saveConsentPreferences(granted, storage);
    expect(readStoredConsent(storage)).toEqual(granted);

    const revoked = buildConsentPreferences(false, false, "1.0.0", "2026-12-01T01:00:00Z");
    saveConsentPreferences(revoked, storage);
    expect(readStoredConsent(storage)?.analytics).toBe(false);
    expect(readStoredConsent(storage)?.marketing).toBe(false);
    expect(storage.getItem(CONSENT_STORAGE_KEY)).toContain("1.0.0");
  });
});
