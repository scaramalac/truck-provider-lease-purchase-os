# Pin-restrictions draft — pre-verification review (security-reviewer, 2026-12-17)

Reviewed `lane-evidence/noe/pin-claim-restrictions-draft-2026-12-17.md` against armed verification item (b) — pin record must carry Pluto's 5 scanner-decoupling restrictions verbatim-or-stricter.

## Verdict: DRAFT CONFORMANT (pre-verification only)

- All 5 Pluto restrictions present in section 1 verbatim substance: (1) no adversarial-completeness/whitelist claim — present; (2) scanner green certifies only implemented/tested schema-v2 classes, no inflation across mutation/constructor/reflective/process-global/dynamic-acquisition/cross-file channels — present with exact channel enumeration; (3) surface-separation limited to exact-git-tree separation, not input-provenance soundness — present; (4) whitelist+witness hardening deferred fast-follow — present; (5) unchanged non-goals (no production/legal/deployment authorization) — present.
- Viktor corroboration addendum present (Windows entrypoint vacuity — only Ubuntu-CI-witnessed scanner executions citable).
- v27-FAIL addendum present: no scanner v27/v28 claim may enter the primary pin.
- GM-R3 section carries the compensating exact-tree-audit conditions and the silent-expansion prohibition.
- V5-oracle section carries the pair-landing and exact-SHA enforcement conditions.
- Drafting rule matches the management canon: nothing unresolved may be represented as certified.

## Binding caveat

This is pre-verification of the DRAFT, not the pin. The binding verification remains at pin time: the final pin record must carry these restrictions without dilution, plus the exact final candidate SHA/tree hash evidence (section 3 items correctly marked non-preclaimable). Any pin record omitting or softening items 1.1-1.5 fails endorsement regardless of other evidence quality.

One watch item: section 1 restriction 2 enumerates specific attack channels — if scanner v28+ closes additional channels before fast-follow lands, the pin language must not silently expand coverage either. The pin certifies exactly what was true at exact-SHA validation time, nothing adjacent.
