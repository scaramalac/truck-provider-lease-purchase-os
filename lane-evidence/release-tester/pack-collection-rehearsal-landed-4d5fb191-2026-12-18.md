# RELEASE TESTER — pack collection rehearsal at exact landed commit 4d5fb191 (2026-12-18)

Rehearsal-grade machinery exercise on real integration bytes. **Non-certifying by construction**:
authority input is a self-designated rehearsal artifact (clearly labeled inside), host is Windows
(provenance-hazard class per CRLF ruling; pack artifact bytes are not certification evidence),
and the pin ceremony has not occurred. Value: first end-to-end collector execution against real
landed integration content, exercising batch-landed R9–R11 repairs in production conditions.

## Execution facts

- candidate: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`, tree `44b340e59e16953c88a8c7ae01603b7ad1d71e33` — binding verified exact by the collector itself
- matrix input: canonical noe matrix extracted byte-exact from git blob (`integrated-validation-probe-matrix-2026-12-17.json`, 32 probes); zero registry-matrix drift findings — **the batch-landed registry exactly matches the canonical matrix**
- collector exit 0; pack emitted `2026-12-18T08:58:23Z`
- first invocation refused correctly: "worktree is dirty" — fail-closed exactness enforcement working (rehearsal inputs relocated outside tree; rerun clean)

## Results: 32 probes

- **pass: 2** — `exact-commit-provenance` (binding machinery end-to-end green on real bytes), `uat-harness-machine-input-presence`
- **inconclusive: 29** — DB/cloud-surface probes honestly inconclusive on host, as designed; non-evidence, no vacuous credit
- **fail: 1** — `product-evidence-surface-separation`: "candidate tree carries 2363 lane-evidence paths with no machine-recorded acceptance — separation unsatisfied"

## The FAIL is doctrinally correct machinery behavior

This is the exact gap my executor-canon dependency analysis documented: integration trees carry the fleet coordination corpus, and separation acceptance requires the freeze-ceremony extraction manifest + archive reference canon that does not yet exist. The executor honestly failing — rather than waiving — is the design working. Not a batch regression: same failure would occur on any integration tree pre-ceremony. Recorded here as machine-confirmed evidence of the outstanding canon input's materiality.

## R9–R11 repair exercise confirmation

Collection completed cleanly with no artifact-path collision degradation, no cleanup debris, no witness loss across 32 probes writing concurrently — the batch-landed repairs operated correctly in production-shaped execution (compare pre-repair behavior where collisions silently dropped payloads).

## Pack artifact

- `integrated-validation-pack.json` sha256 `1710779b8b9f58eb429a25b1fd7190c0a9eeba2e81b66654e3fb1bd455c4db9c` (40,487 bytes) — host-local at `lane-work/rt-pack-rehearsal/pack-output/`; non-evidence class per Windows provenance, available for inspection.

## Pack validator execution (same rehearsal class)

`validate-integrated-validation-pack.ts` against the emitted pack: verdict fail with machinery-informative findings, none indicating product-byte defects:

1. **IV-KNOWNDEFECTS — the machinery correctly demands the RT-G24V-01 disposition record.** The batch repaired the production defect, but no machine-readable disposition artifact exists yet — exactly the post-landing disposition wiring I documented in the repair staging. This is now the top lane-owned certification-machinery deliverable: draft the disposition artifact schema + content for fleet/CTO adjudication before the pin ceremony needs it.
2. **IV-PROVENANCE/IV-CONTROLS/IV-ARTIFACTS "unreadable for independent recomputation"** — systematic across input artifacts and witness files that verifiably exist on disk. Open question under investigation: artifact-root path semantics vs Windows path resolution, or CRLF mutation of written artifact bytes against pack-recorded hashes. Either way a real machinery finding for the next batch — honestly unresolved at publication.
3. **IV-COMPLETENESS** — 29 inconclusive probes correctly counted non-evidence on host; validator refuses vacuous completion exactly as designed. Confirms cloud-surface execution is mandatory for certification (already canon).

Net rehearsal assessment: end-to-end pipeline (collect → emit → validate) executes on real landed bytes with correct fail-closed posture at every stage; zero silent passes observed anywhere.
