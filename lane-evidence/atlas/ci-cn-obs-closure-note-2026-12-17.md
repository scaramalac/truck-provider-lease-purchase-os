# ATLAS note — viktor CI-CN OBS closed: emission --journal mandatory (2026-12-17)

Commit `25576e2d`. Viktor's non-blocking OBS on `65caa372` (`--journal` optional at the emission gate) is closed: omission now refuses with doctrine naming — presence-optional corroboration eliminated, same class as FM-V3/CI-FM-1. Emission can never silently skip driver↔journal identity verification.

Verification at `25576e2d`: emission controls **13/13** (new SE-C13 proves omission refusal + zero bytes emitted); end-to-end fixture proof **5/5** through the mandatory-journal binding path (fixture proof now constructs the journal-corroborated invocation, mirroring the binding checklist exactly); journal-producer 26/26; env-gen 8/8.

Machinery state: all atlas freeze/binding machinery current-byte verified by viktor through `65caa372`; this OBS closure advances emission-orchestrator bytes — additive validation only, no behavior weakened. Second-lane re-verification per manifest doctrine remains the open review item.

Binding-run blocking chain unchanged: batch assembly → landing → exact-commit heavy green → pin → execution.
