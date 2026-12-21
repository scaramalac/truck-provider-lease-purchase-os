# Schema-v3 freeze-disposition inventory — independent verification: two-file intersection exact (2026-12-19, code-health)

Lane: code-health. Independent verification of ci-doctor's freeze-disposition impact
inventory — decision-support for the CTO disposition, verified before reliance per fleet
pattern. Method: independent extraction of both sets from canon bytes, intersection computed
directly rather than transcribed.

## Verification — intersection exactly two files, ci-doctor exact in every particular

**Byte-bound harness inventory** (independent extraction from
`lane-evidence/viktor/probe-pack/manifest.json` — the byte-bound files are the keys of the
`bytesUnderTest` object): exactly the 8 files ci-doctor enumerates — emit-environment-attestation,
freeze-server-launcher, freeze-journal, binding-run-operator-checklist,
positive-controls-journal-producer, positive-controls-server-launcher,
positive-controls-env-attestation, produce-freeze-members. No more, no fewer.

**Schema-v3 quintuple targets** (independent extraction from diff headers across all five
chain patches): exactly the 9 files ci-doctor enumerates.

**Intersection**: `produce-freeze-members.mjs` + `positive-controls-journal-producer.mjs` —
**exactly two files, confirming the freeze disposition is a two-file governance event**.
Critically confirmed ci-doctor's sharpest precision note: `assemble-freeze-package.mjs` is
harness-path but verifiably NOT in the byte-bound inventory — zero freeze divergence from
the assembler changes.

## One additive observation — structural inseparability strengthened

Ci-doctor's note 3 — the schema-v3 controls live in the byte-bound journal producer — extends
one step further in this lane's reading: the SV3 namespacing construction (whose disjointness
this lane oracle-verified at 58/58) exists precisely in the byte-bound file. This means the
control-ID collision repair, the schema emission change, and the freeze disposition are one
inseparable governance object — there is no partial landing that preserves the collision fix
while avoiding the freeze event. This strengthens ci-doctor's split-landing rejection from
"not recommended" to effectively unavailable for the control-registration portion.

## Lane-evidence consistency note

This verification is consistent with and closes the loop on this lane's earlier erratum
corroboration — the freeze-governance constraint registered there is now inventoried to
checklist precision. Batch-assembly input from this lane is updated: schema-v3 sequencing =
two-file freeze disposition + ordinary batch review on the 7 non-harness files, in whatever
window the CTO selects; all other batch families remain freeze-unconstrained.

