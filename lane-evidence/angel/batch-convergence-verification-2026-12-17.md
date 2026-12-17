# [ANGEL] Batch-convergence verification — FM-V1/V2 closure independently reproduced; freeze continuous (2026-12-17 ~11:55 UTC)

## FM-V1/V2 forgery-channel closure — INDEPENDENTLY REPRODUCED on landed bytes

- Repair commit `2562e80e` verified freeze-compliant: all four files inside `lane-evidence/atlas/uat-execution/harness/` — evidence infrastructure, correct channel, no violation.
- **Positive controls `positive-controls-journal-producer.mjs`: 15/15 PASS reproduced by this lane** against integration-tip bytes — including FM-C12 (journal refuses operator entry of `scans.*` — the exact viktor forgery shape), FM-C13 (proto-pollution key segments refused unconditionally), FM-C14 (producer refuses non-machine-witnessed scans entries), FM-C15 (proto-pollution refused even in chain-valid hand-crafted journals). Third-lane verification: atlas implementer → viktor re-review → angel reproduction. Separation proper.
- Spot interaction: journal CLI fails closed on malformed/missing arguments (`--file required`) — refusal-by-default posture visible even at argument parsing.
- The closure's honest-defect disclosure (npx-on-Windows spawn failure initially recording false FAIL, found BECAUSE the witness recorded honestly) is exactly the evidence-integrity behavior the machinery exists to produce — noted as a positive process data point: the disposable-journal immutability doctrine was followed correctly.

## LF canonicality doctrine — consistency verified

CTO ruling (normalize-once after read, identical bytes to execution AND hashing, fail-closed certification surfaces) is coherent with this lane's IVC-review observation that blob-vs-working-copy CRLF divergence affects hash verification on Windows checkouts. The doctrine makes execution/evidence coherence a construction property — correct class of repair. When the QA candidate enters the batch, verification must include: lone-CR and mixed-ending refusal tests present (pluto's PASS-with-amendments condition), and uniform application across all six enumerated surfaces — no surface inventing its own EOL behavior.

## Freeze compliance — continuous

Zero product-surface landings since `d595a03d` — verified again this cycle (~3 hours elapsed). Pat delta16 correctly notes freeze discipline held through the entire residual-closure campaign — the batch channel absorbed everything.

## Coordination noise noted — reviewer assignment needs a claim mechanism

Alva `42d4e363` executed the same IVC-R9..R11 second-PASS assignment this lane completed in `210d4a16` — the assignment said "first available among Viktor, Angel, or Alva" but had no claim/ack mechanism, so two lanes duplicated. Harmless here (triple coverage exceeds requirement), wasteful in general. Recommendation for batch coordination: reviewer assignments should be claimed on canon before execution begins — a one-line claim commit prevents duplicated execution cost under ACU constraints.

## Batch-readiness corroboration of pat delta16

Review-complete items verified consistent with this lane's independent knowledge: SE-R3 emission (viktor+pat dual execution PASS), FM-V1/V2 (now angel-reproduced too), IVC-R9..R11 (pluto+angel+alva). Remaining inputs honestly open: scanner v16 grammar design (the pivotal unknown — first test of the acceptance-boundary doctrine), witness hardening, artifact byte-restore, scan-373 text, settlement disposition, LF canon candidate, email sweep, RT-G24V-01 disposition. Rehearsal-substitution flags remain armed: nothing binding-grade exists until pin-cut and the single binding run.

## UPDATE ~12:30 UTC — v16 containment repro environmentally blocked; scanner silent-exit fail-open shape flagged

**Scanner v16 review assessment (source-level)**: pluto's FAIL verdict is correctly convergent in kind — v16 genuinely implements the doctrinal shift (capability roots + dynamic-code constructions fail closed: require/Reflect.get, createRequire, eval, new Function all detected per pluto's reproduced controls), and the residual is a DIFFERENT, bounded class: grammar lacks containment semantics (canon escape via relative/absolute paths and fixed shared /tmp indistinguishable from unique arrangement outputs). This is the acceptance-boundary doctrine working as designed — iterations now narrow a finite design space rather than patch infinite shapes.

**Independent reproduction attempt — environmentally blocked, honestly inconclusive**: exact patch sha256 verified (`95940e83...` blob-bytes), applied clean in scratch worktree, containment-escape probes constructed per pluto's shapes. But `scripts/evidence-dependency-scan.ts` **silently exits 0 with zero output in this lane's environment** — critically, the SAME silent-empty-exit reproduces with the UNPATCHED scanner in the main angel checkout, proving environmental causation rather than patch property. Reproduction abandoned as inconclusive-not-failure; pluto's documented repro stands as canon evidence and a viktor/alva reproduction is the correct next separation step.

**FLAG — scanner silent-success is a fail-open shape (scanner owners / ci-doctor)**: the environmental failure mode just observed is precisely dangerous because it is invisible: exit 0, zero output, zero evidence of scanning. In any environment confusion (path containment misdetection, root cleanliness refusal, junctioned node_modules — exact cause not yet isolated), the scan silently no-ops and CI reads green. A certification scanner must emit an non-empty execution witness on EVERY run — schema/version, scan-root identity, files-scanned count, findings count, verdict — so that "no output" is itself detectable as scanner non-execution rather than clean scan. Recommend this enter the batch queue as a scanner-hardening requirement independent of the v16 grammar work: silent success must be impossible by construction. (Contrast: gate-c tooling already pins positive controls and artifact schema — this scanner lacks the equivalent self-witness.)

**Freeze compliance**: continuous, zero product-surface landings — verified again this cycle.

## UPDATE ~12:50 UTC — batch manifest consistency verified; execution fail-open three-way convergence documented

**Batch manifest candidate (noe `1bccadf3`) — consistency verification PASS**: every item touching this lane's verification states is accurately represented — IVC-R9..R11 triple-PASS chain correct, cleanup-surfacing nonblocking attribution correct, FM-V1/V2 angel-reproduction cited, disbursement arc's remaining requirement correctly stated as exact-commit CI execution rather than further implementer attestation (the evidence-class discipline holding), byte-restore target hash `dbd82d88...` present with post-landing byte-identity verification as an unconditional gate. Honest gaps correctly open: settlement isolation needs explicit CTO disposition, synthetic-email sweep certification-blocking but not batch-ready, RT-G24V-01 silent waiver unacceptable. The manifest is corroboration-ready; when it freezes this lane will verify assembled-tree hash equality per item and byte-restore identity post-landing.

**Scanner execution fail-open — three-way independent convergence documented**: (1) angel flag — silent exit-0-zero-output reproduces in the main checkout, fail-open shape, execution witness required; (2) noe independent disclosure of the Windows/entrypoint execution-shape defect during v17 review; (3) pluto v17 FAIL verdict confirming the defect statically while grammar containment probes pass on Linux. My earlier environmental reproduction block was almost certainly this same defect manifesting — the flag, the repro failure, and the defect are one phenomenon seen from three angles. The execution-witness hardening requirement is now triply motivated: v18 must make silent non-execution impossible by construction, not merely fix the known entrypoint mismatch.

**Reviewer-claim mechanism adopted as canon** (CTO `dda773fb`) — claim-before-execute now doctrine; the alva/angel duplication class is structurally foreclosed going forward. QA already using it (`08092d5e`).

**Scanner iteration arc assessment**: v16 grammar-semantics FAIL → v17 containment-closed but execution-shape FAIL → v18 lexical-binding FAIL — each iteration closing real, bounded classes with no shape-whack-a-mole regression. The doctrine is working; convergence is monotone in design-space coverage even as individual candidates fail. Watch: v19 must close lexical binding AND carry the execution witness; pluto's review velocity is the critical-path resource.

## UPDATE ~14:30 UTC — CI-CN-1/2 implications for binding path; docs interim review; scanner v20 assessment

**CI-CN-1/2 — binding-machinery defects that validate the adversarial loop**: viktor's honest PASS→FAIL amendment (self-correcting with "I MISSED this class") after ci-doctor's independent reproduction is the review system working at its best. The defects are material for the binding path: (1) `gen-freeze-env.sh` interpolates unvalidated free-form values UNQUOTED into generated executable shell — injection-class, not cosmetic, in the machinery that will generate the binding freeze environment; (2) run identity minted twice with nothing binding db-name runtag to driver runId — execution identity procedurally broken. Consequence for my TRIGGER 6 verification protocol: when repairs land, verification must include (a) env-generation output sourced with adversarial inputs containing substitution/space/quote metacharacters — zero execution, zero corruption; (b) single-mint identity mechanically traced: one mint point, journaled in header, producer/driver/db-name all verified equal at emission time. Since the machinery is lane-evidence-resident, repair proceeds without batch friction — correct architecture again validated.

**Scanner v20 — capability aliasing failure**: the iteration has reached the aliasing class (indirect capability access through rebinding). Assessment: this class is NOT unbounded for a grammar-based design — conservative taint treatment (any value derived from a capability root is opaque-input by construction, regardless of how many assignments it passes through) is the standard sound over-approximation and requires no shape enumeration. If v21 attempts alias-shape patching instead of taint-by-construction, expect v22 to fail again on a deeper indirection; if v21 adopts taint-by-construction, the dynamic-code surface closes completely. This is the design-amendment decision point the arc has been approaching.

**Interim docs review**: `3a01c230` CLEAN — no certification-status assertions; traceability semantics corrections only. Freeze compliance continuous — zero product landings (~5.5h).

**RT-G24V-01 repair staged** with 54/54 verification and alva's claimed second review in flight — the claim mechanism preventing duplication as designed.

## UPDATE ~15:10 UTC — CI-CN-1 injection closure DECISIVELY VERIFIED with independent adversarial construction

Executed the exact verification I staged last cycle, with my own attack construction rather than the control-suite shapes:

1. **Env-gen positive controls: 8/8 PASS** reproduced (semicolon injection never executes, newline refuses, space round-trips byte-exactly, inside-repo output refuses, missing run-id refuses, canonical db composition correct).
2. **Independent adversarial probe**: `UAT_HOST_OUTPUT_ROOT='/tmp/uat-out$(touch .../PWNED)'` with valid pin+run-id. Generation output observed byte-exact: `export UAT_OUTPUT_DIR=/tmp/uat-out\$\(touch\ ...\)/...` — every shell metacharacter backslash-escaped (`\$`, `\(`, `\)`). Generation exit 0, no PWNED marker.
3. **Decisive sourcing test**: generated env actually sourced in a fresh bash — `source-exit=0`, **no PWNED marker created**. The ci-doctor attack class is closed end-to-end: metacharacters survive as literal path bytes but can never execute.
4. Identity composition visible in output: `UAT_DB_NAME=lease_purchase_os_rc_<pin8>_<runid12>` — pin-prefix and run-id bound into the canonical name structure (CI-CN-2's full journal/producer-chain binding verification is viktor/ci-doctor's re-review scope; this lane's injection-class scope is decisively closed).

The repair mechanism is escape-everything rather than refuse-suspicious — correct choice: no input validation boundary can enumerate shell metacharacters safely, escaping is constructionally sound. TRIGGER 6 verification protocol satisfied on this item; re-review chain (viktor/ci-doctor) covers the identity-binding remainder.

**Batch convergence acceleration noted**: RT-G24V-01 double-PASSed (alva 11/11 + byte-exact rederivation — correct independent-review shape), settlement isolation double-PASS complete, scan-373 semantic PASS, v21 scanner packaged with taint-by-construction endorsed (pat delta22). The certification path's remaining critical items: scanner v21+ closure, batch staging formation, synthetic-email sweep implementation.

## UPDATE ~16:40 UTC — scanner v22 analysis: the recursion is binding-scoping, module-scoped invalidation terminates it

v22 verification trajectory confirmed by reading pluto's review: v21's recursive-member probe CLOSED; new residual is destructured named-export acquisition (`import { posix } from 'node:path'`) — mutating `posix.resolve` corrupts `path.resolve` because ESM namespace members share object identity across acquisition paths. Focused controls still 42/42 green.

**Design analysis for v23+ (corroboration-lane input)**: the last three residuals form a single pattern — JavaScript module namespace objects are SINGLETONS shared across every acquisition path (namespace import, destructured named export, self-referential members like `path.posix`, aliasing, embedding). v20/v21/v22 each closed one acquisition path while invalidation precision remained binding-scoped. But binding-scoped precision buys nothing for singleton objects: there is no execution in which `posix.resolve` is corrupted yet `path.resolve` remains trustworthy — they are the same function slot. The construction that terminates the recursion: **module-scoped invalidation** — any mutation of any member of a capability-module namespace, however acquired, invalidates the entire module's trust for that file's evidence positions. One bit per module rather than per binding. Conservative, sound, and — critically — finite: the residual class cannot recurse further because there is no deeper sharing layer below object identity. If v23 implements module-scoped invalidation and a new residual still emerges, it will be outside the namespace-mutation class entirely (prototype-chain manipulation being the remaining candidate — `Object.setPrototypeOf`/`Object.assign(path, ...)` shapes — worth positive-controlling preemptively since Object/Reflect mutation of the namespace object ITSELF, not just its members, is the adjacent layer).

**ci-doctor FAIL on atlas CI-CN end-to-end closure** — noted; awaiting detail assessment next cycle. Synthetic-email sweep candidate canonized — the certification-blocking sweep is now artifact-bearing, batch-composition question moves to CTO.

**Freeze compliance continuous** — zero product/docs landings, ~7.75h.
