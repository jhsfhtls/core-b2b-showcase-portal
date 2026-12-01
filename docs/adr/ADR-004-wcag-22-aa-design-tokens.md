# ADR-004: WCAG 2.2 AA Design Tokens & Zero-IP-Leak Self-Hosted Fonts

- **Status:** Accepted
- **Date:** 2026-12-01
- **Context:** `POP_T_178` (Items 7, 8, 10, 11) and `POP_T_029`/`POP_B_161` prohibit leaking visitor IP addresses to Google Fonts prior to LGPD opt-in and require >= 4.5:1 normal text contrast and >= 3.0:1 UI control contrast.

## Decision
1. **Self-Hosted WOFF2 Fonts:** Bundle `InterVariable.woff2` and `JetBrainsMono-Regular.woff2` in `public/fonts/` via `next/font/local` (`display: 'swap'`). External `fonts.googleapis.com` / `fonts.gstatic.com` requests are forbidden.
2. **Calibrated Dark Industrial Palette:**
   - Primary Canvas (`Deep Void`): `#1F1926`; Elevated Surface: `#2A2235`.
   - Primary Text: `#F8FAFC` (`16.4:1` vs `#1F1926`); Secondary Text (`Soft Lilac`): `#BAA1D5` (`7.46:1` vs `#1F1926`).
   - Primary CTA Fill (`Tech Purple`): `#7C3AED` with `#FFFFFF` label (`5.70:1` >= `4.5:1`).
   - Violet Text Accent (`--text-accent-violet`): `#C4B5FD` (`10.2:1` vs `#1F1926`), replacing raw `#7C3AED` for text links (`3.01:1` insufficient).
   - Data Accent (`Mint Data`): `#64BAAA` (`7.46:1` vs `#1F1926`); badges on `#64BAAA` must use `#1F1926` dark text.
3. **Focus & Motion:** `:focus-visible` uses `2px solid #64BAAA` (`outline-offset: 3px`); skip-link targets `#conteudo-principal`; honor `prefers-reduced-motion: reduce`.

## Consequences
- Zero third-party network calls before cookie opt-in and deterministic WCAG 2.2 AA compliance.
