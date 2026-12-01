# ADR-003: Stateless Legal Identity Injection (`POP_T_154` & `POP_T_178`)

- **Status:** Accepted
- **Date:** 2026-12-01
- **Context:** This repository is public Open-Core (`POP_T_154`), prohibiting storage of private corporate registration numbers (CNPJ), residential addresses, lead PII, or secrets. At the same time, `POP_T_178` requires Decreto 7.962/2013 and LGPD Art. 41 disclosures in the rendered web shell.

## Decision
1. Keep `config/legal.example.json` in Git using RFC 2606 reserved `.invalid` domains (`sac@demo.invalid`, `privacidade@demo.invalid`), `00.000.000/0000-00 [DEMO]`, and `is_demo_placeholder: true`.
2. Render a persistent banner `[AMBIENTE DE DEMONSTRAÇÃO TÉCNICA — CONFIGURAR IDENTIDADE JURÍDICA ANTES DE PRODUÇÃO COMERCIAL]` whenever `is_demo_placeholder` is true (CDC Art. 37 transparency).
3. In commercial builds, inject an external JSON file via `PORTAL_LEGAL_CONFIG_PATH` outside Git.
4. Enforce `scripts/verify_prod_legal_ready.py` in CI/CD so `PORTAL_DEPLOY_ENV=commercial_prod` fails (`exit 1`) if demo placeholders remain.

## Consequences
- `audit_web_compliance.py --require-site-shell` passes (`exit 0`) in public CI without exposing private PII or fabricating fake corporate entities.
- Production release remains gated on **HITL Tier 3** legal sign-off for `/privacidade`, `/termos`, and `/reembolso`.
