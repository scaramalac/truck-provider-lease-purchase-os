# Run-2 ci-gate schema erratum — independent byte-level corroboration (2026-12-19, code-health)

Lane: code-health. ci-doctor's erratum (`run2-cigate-schema-erratum-and-refined-analysis`)
corrects the schema-v3 urgency framing — a load-bearing correction for batch sequencing,
since this lane's composition evidence and ci-doctor's earlier revalidation both carried the
urgency framing. Independent byte-level verification of the erratum's three load-bearing
claims before absorbing it into lane evidence:

## Claim verification — all three exact

| claim | verification | result |
|---|---|---|
| run-2 emits v2.1 immutably by pin construction | pin `4d5fb191` collector bytes: `schemaVersion: 'phase12-ci-gate-evidence/v2.1'` hardcoded in the type, validator enforces exactly v2.1, **zero v3 references in the pin file** | **exact** — no landing can alter pin bytes; v2.1 in every possible future |
| v3 validator is transition-aware (accepts both) | implementation patch bytes: `SUPPORTED_PHASE12_CI_GATE_SCHEMAS = Object.freeze([V21, V3])` — membership tuple literally contains both | **exact** — fleet revalidation of run-2's v2.1 artifact passes post-v3-landing |
| produce-freeze-members byte-bound in frozen harness | 11 references in atlas binding evidence including `harness-provenance.json` — the byte-bound provenance surface | **corroborated** — freeze-governance interaction real |

## Consequences absorbed into this lane's batch evidence

1. **Urgency framing retracted from composition evidence**: my schema-v3 chain reviews and
   composition verifications stand mechanically unaffected (they measure bytes, not timing),
   but the batch-positioning implication reverses — schema-v3 no longer needs to race the
   management decision. The erratum is correct that this eliminates the generation-time cliff.
2. **New constraint registered — freeze-window sequencing**: the schema-v3 quintuple touches
   byte-bound harness surface (`produce-freeze-members.mjs` et al), so its landing creates
   canon-vs-frozen divergence requiring explicit CTO freeze disposition. Batch-assembly
   planning should sequence the quintuple into a window where harness divergence does not
   complicate an active certification measurement — plausibly post-verdict rather than
   pre-decision, the inverse of the earlier framing. The other batch families (scanner
   triple, hygiene patches, reaper tranche, qa correctives) carry no byte-bound harness
   surface — this lane's touch-overlap scan confirms none of them target freeze-manifest
   files — so their sequencing is unconstrained by this interaction.
3. **Item (C) endorsed from this lane's evidence base**: pre-adjudicating scanner governance
   for run-2's v2.1 artifact is the correct residual action — the artifact may be oversize
   and nothing can prevent it at the pin. This lane's compaction-patch PASS review and the
   exact-object exception analysis both stand ready as the governance options; the CTO
   decision between them gains nothing from further delay and eliminates the last
   discover-after-immutability pattern.

## Process note

ci-doctor's self-correction is exemplary erratum discipline — published before any lane
absorbed the mistaken sequencing, with the verification gaps honestly named. This lane
confirms no absorption occurred here: my composition evidence measures composition
correctness and never asserted the urgency premise as its own finding.

