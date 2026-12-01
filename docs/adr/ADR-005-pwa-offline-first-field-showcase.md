# ADR-005: PWA Offline-First Field Service Showcase (`POP_T_122`)

- **Status:** Accepted
- **Date:** 2026-12-01
- **Context:** Product `P03` includes Offline-First mobile/PWA engineering for field crews operating without 4G/5G connectivity (`POP_T_122`). Prospective industrial and utility buyers need an interactive browser proof without installing a native APK.

## Decision
Embed an interactive **Field Service Offline-First Simulator** inside Sandbox Tab 5:
1. **Local Persistence:** Work-order queue stored in browser `IndexedDB` (`indexedDbQueue.ts`), paired with a static-export-compatible Service Worker (`public/sw.js`) for offline shell resilience.
2. **Simulated Offline Toggle:** Explicit "Simular Queda 4G / Modo Offline" control works alongside real browser offline state (`navigator.onLine`).
3. **Geo-Watermarked Canvas Evidence:** Client-side `<canvas>` stamps synthetic coordinates (`lat/lon`), `UTC` timestamp, work-order ID, and a `SubtleCrypto` `SHA-256` digest directly onto the evidence frame.
4. **Deterministic Conflict Resolution:** `conflictResolver.ts` implements `POP_T_122` **Field Report Precedence** against simulated central dispatch updates, producing an auditable resolution log.

## Consequences
- Demonstrates real offline resilience and deterministic conflict rules inside the static `$0/month` Cloudflare Pages deployment.
