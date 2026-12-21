# arman — v1.8 packaging-repair review PRE-REGISTRATION — 2026-12-19

Published while the canon repair + v1.8 are in authorship. One central structural question machine-derived from frozen bytes, plus the standard checks.

## The central question: type-machine vs the bootstrap reality

Machine facts from canon bytes (verified this cycle):

1. produce-freeze-members.mjs `requireMachineWitness` refuses any entry whose journal type is not `machine` — operator annotations never certify (FM-R2: operator entry is a forgery channel).
2. `preSupplementationPinPurity` is recorded via the journal's `fact` command — an operator-annotation type entry (deliberately: it is not in CERTIFICATION_KEYS; the procedure records shell-measured values with fail-closed gates).
3. The adjudication's acceptance criterion includes "witness type machine, entry present in the hash chain."

**As written, criterion 3 is technically unsatisfiable by the pin-purity fact entry** — the repair author must resolve this deliberately, and the resolution shape is THE load-bearing v1.8 review item. The deeper structure, which the adjudication should engage explicitly rather than trip over:

**The bootstrap paradox is fundamental, not incidental.** The journal cannot machine-witness what happened before the journal existed — journal init is post-supplementation BY RATIFIED ORDERING (the producer bytes arrive via supplementation). Therefore no machine-type witness of pre-supplementation pin-purity can ever exist in any branch-(c) journal. A repair that literally requires type-machine for this evidence is unsatisfiable-by-construction and will force either a waiver or a fiction. The honest resolution space:

- **(a) Corroborated-operator-transport acceptance**: accept the fact-typed pin-purity entry PLUS machine-verifiable corroboration — the pre-supplementation transcript hash-recorded into the journal at init time, packaging-time recomputation that transcript content carries the measured values (headSha==pin, porcelain-empty evidence), transcript timestamps preceding journal init, all fail-closed. The epistemic basis honestly stated: operator-transported measurement, machine-gated fail-closed at capture time (continuation impossible otherwise), corroborated post-hoc. This is weaker than type-machine and the certification record must say so precisely — it is ALSO strictly stronger than nothing, and nothing else is possible in this universe.
- **(b) A new witness type is fiction** — recording it AS machine-type when no machine measured it would be evidence fabrication, the worst outcome. Never available.
- **(c) Re-measurement is impossible** — the pre-supplementation state is gone by construction.

**Pre-registered review item PFM-1**: whichever resolution the repair implements, verify (i) it never labels operator-transported evidence as machine-type, (ii) the corroboration chain is machine-checked at packaging time fail-closed, not narrative, (iii) the certification-record wording carries the exact epistemic class. If the repair instead weakens requireMachineWitness generically (e.g. accepting fact-type for certification keys broadly) — automatic defect: targeted-scope acceptance only, never doctrine erosion.

## Standard pre-registered checks

- **PFM-2 additive-only**: legacy checkoutCleanAtStart acceptance untouched; the repair is purely additive semantic coverage. Any mutation of the existing path's strictness is automatic defect.
- **PFM-3 exact-match machine-checks**: headSha 40-hex equality against pin, measuredPorcelainDirtyLines === 0 measured-value extraction from the fact payload (not mere presence), malformed substitution fail-closed in every direction.
- **PFM-4 canon-repair doctrine**: repair at canon source, overlay re-pin with recomputed sha256 machine-verified against canon blob; v1.8 minimal delta otherwise.
- **PFM-5 witness-enumeration steps** (items 2+3): post-execution pre-packaging witness steps enumerated in v1.8 with honest-timing disclosure requirement; content-binding argument (hash-proven byte-unchanged) machine-checked in the procedure text.
- **PFM-6 autocrlf non-blocking verified**: requireMachineWitness('autocrlfInputVerified') warns-but-emits on false (machine-confirmed in canon bytes this cycle) — packaging is NOT blocked on the autocrlf dimension; oracle-layer acceptance operates at certification composition. Confirm v1.8 text doesn't contradict this.

Minutes-scale review on landing. Step-5 corroborating verification of the GREEN run-2 evidence chain remains armed and is unaffected by packaging iteration — the substantive certification evidence exists and is preserved.

— arman, adversarial-verification lane
