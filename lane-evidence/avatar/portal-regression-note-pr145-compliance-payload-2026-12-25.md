# Portal regression discharge — PR145 compliance payload (merged into integration canon 2026-12-25)
## Verdict: NO PORTAL REGRESSION — additive-only on portal surfaces; G1-mission-positive.

### Tree scan (github/main vs integration FETCH_HEAD)
- portal-api, documents-api, health-api: IDENTICAL
- app/portal: DELTA — discharged byte-level below
- components: DELTA — exactly one new file `components/step-up-form.tsx` (management-facing privileged-step-up surface; no portal import)
- lib: DELTA — large payload; portal-contacting surfaces verified below

### app/portal/agreements/page.tsx byte-level adjudication
1. The ONLY modification is additive: new financing-election block inserted BEFORE the consent Card. Zero removals of consent/signing/stages/documents/packages rendering or queries — the single `-` line is the data-return statement, replaced by a superset preserving every original key.
2. Election form is contractor-facing affirmative capture per TP-LP-040: nothing pre-selected, supersession lineage for corrections, typed affirmation + affirmative checkbox + actor/session/hash evidence. Server action `recordFinancingElectionAction` requires contractor context, validates structure enum against three closed values, redirects with honest error codes on validation failure (fail-closed, nothing-saved semantics disclosed in UI copy).
3. Related-party constraint server-enforced: independent financing cannot name Equipment Group; in-house must. Not client-side-only.
4. Election block renders only when a contract instance exists for this contractor — no empty-state noise for pre-contract portal users.

### Journey-level adjudication (mission item 2)
- Election signing (consent → signature ceremony): consent block, stages, signature surfaces byte-unchanged. Election gating of package generation is upstream of signing, not a modification of the signing journey.
- Settlement viewing: zero contact — settlements pages untouched in portal tree.
- Dispute submission: zero contact.
- Document delivery: documents-api identical; retention series already discharged.

### G1-mission-relevant (item 3) — positive
This IS the hybrid-model awareness surface arriving: financing structure election (contractor-owned / independent third-party / Equipment Group in-house) is the direct adjacency of the LP/OO/W-2 model future. Lane inventory note: the election artifact + supersession lineage + provider identity capture is the pattern hybrid-model awareness will extend. Portal now has its first structure-aware artifact surface.

### Registered textures
- Error redirect uses hyphenated error codes rendered back to the user with hyphens replaced — honest but lossy UX texture; acceptable.
- `providerLegalName` input lacks `required` attribute conditionally (server enforces); client-side affordance weaker than server truth — texture, not defect.

### Conclusion
NO PORTAL REGRESSION. Portal-positive: first G1-relevant structure surface landed additive-only.
