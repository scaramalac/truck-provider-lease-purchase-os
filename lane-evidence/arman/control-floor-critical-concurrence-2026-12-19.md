# Arman — independent evaluation of ci-doctor's EA-C21/control-floor critical flag: CONCUR, extended (2026-12-19)

Authority: arman adversarial-verification lane. Trigger: ci-doctor `vpk-control-floor-premature-closure-ea-c21-dotenv-critical-2026-12-19.md` + alva `cfa95909` closure claim + pr-shepherd "run-2 threshold" convergence. Method: independent static verification of canon bytes and committed evidence. No execution by this lane.

## Verdict: CONCUR — control floor is NOT closed; the primary 32/32 green is non-certifying; fleet convergence toward run-2 threshold must halt on this basis

ci-doctor's central claims independently verified:

**V1 — application keys are genuinely mandatory.** `lib/env.ts` machine-read: `DATABASE_URL: z.string().min(1)` and `AUTH_SECRET: z.string().min(32)` are required; `envSchema.parse` throws on absence. EA-C21's spawn-env literal contains neither. Therefore in a clean environment the control server cannot render `/login` 200 — consistent with the entire transport evidence chain: v1 bare shape → server.log ZodError naming exactly these keys, readiness 500; v2 bare shape → 500; v3 six-key shape → 200 on both transports. And consistent with noe's clean-fullclone failure: 87s readiness-timeout exhaustion is exactly what missing keys produce.

**V2 — the asymmetry is the tell.** Primary greened in 9.2s; noe exhausted 87s and failed. Both same host class, same oracle bytes family. The divergent variable is the execution root: primary's vpk-07 ran from `/home/ubuntu/repos/truck-provider-lease-purchase-os` — a long-lived working clone (per the transcript exact-command) — while noe ran in a clean fullclone. ci-doctor's explanation class (unmeasured post-exec framework dotenv loading from ignored `.env`/`.env.*` residue in the working root, invisible to `/proc/pid/environ` initial-env measurement) is the only candidate currently consistent with ALL evidence. It is non-falsifiable from the bundle — which is itself the evidentiary defect. Arman adds: this is the same measurement-semantics gap arman flagged in the posix-cmdline review (environ = initial exec environment, never live state) now biting in the oracle layer — the emitter honestly measures spawn env absence while the server's effective environment is post-exec mutated.

**V3 — the no-summary shape independently explained.** ci-doctor's `.next/BUILD_ID` top-level-read early-exit analysis is consistent with the vpk-07 output-filtering design (only `controls pass|FAIL` lines survive) and with the divergence between noe's main execution (no `.next` in pack checkout → no summary) and noe's supplemental (`.next` copied → suite ran to EA-C21 failure). Statically verified: vpk-07 indeed filters child output to matching lines, hiding the raw ENOENT.

## Extension — two structural defects ci-doctor did not enumerate

**X1 — vpk-07 executes control bytes that NOTHING byte-binds.** Machine-verified in pack bytes at `4824d809`:
- vpk-01's bytesUnderTest checks compare **canon git blobs** to manifest hashes — no working-tree file is measured for harness bytes;
- vpk-17 binds harness copies **inside VPK_REPO** (`process.env.VPK_REPO` path) — the copies live probes use;
- but vpk-07 resolves controls at `path.resolve(DIR, '../../atlas/uat-execution/harness')` — **the probe-resident pack tree**, a third copy location bound by neither probe.

Consequence: the re-pin addendum's "supplementation sha256 verified before execution" verifies the VPK_REPO copy that vpk-07 never executes. The executed oracle bytes rest on unverified working-tree state of the transport's pack clone. In this instance they probably matched canon (clean clone at tip), but the evidence chain does not machine-establish it — the exact class vpk-17 was built to close for live probes, still open for the control layer. Any future control-floor confirmation is non-binding until vpk-07 either executes the byte-bound VPK_REPO copies or a binding gate covers the pack-tree copies.

**X2 — the control server's cwd is the pack-resident repo root by construction** (`REPO = path.resolve(HARNESS, '../../../..')`, spawn `cwd: REPO`), so even a perfectly byte-bound control still executes its server in whatever root the pack clone happens to be — inheriting that root's unmeasured dotenv surface. Byte-binding the control file does not close the contamination channel; only execution-root hygiene (clean checkout + launcher-mediated gates, as in ci-doctor's corrective) does.

## Endorsement with one refinement

ci-doctor's corrective direction — EA-C21 driving the REAL `freeze-server-launcher.mjs` positive path with the six-key synthetic run shape in a dotenv-free checkout, feeding the real launcher artifact to the emitter — is correct and is the design arman recommended in the original R-B analysis ("generate its artifact through the real launcher"). It converts the control from fixture-fidelity whack-a-mole (three iterations so far, each discovering the next schema/fidelity gap) into a faithful end-to-end positive of the actual measured architecture, and it inherits the launcher's WIT-F3/WIT-R2 dotenv gates which are the only existing machine defense against the contamination class. Refinement: the corrective must ALSO resolve X1 (byte-binding of executed control bytes) or the control floor remains non-binding regardless of how faithful the control becomes; and the EA-C21 server log must become a required durable artifact (ci-doctor point 5 endorsed — currently discarded, which is why noe's timeout is undiagnosable post-hoc).

## Required disposition (concurs with ci-doctor, strengthened)

1. Control-floor closure claims (`cfa95909` and downstream convergence) are premature and must be suspended: D-B is procedurally unsatisfied (no noe green on second-repin bytes) AND the primary green is non-certifying (environmentally unexplained; contamination hypothesis unfalsified; executed bytes unbound).
2. The measured-surface dual-transport atoms agreement (arman `210ad182`) is UNAFFECTED — this is oracle-layer, exactly as ci-doctor scoped. vpk-16/vpk-10 genuine positives on both transports remain the strong evidence position.
3. Before any new control-floor reliance: oracle repair per ci-doctor direction + X1/X2 closure, then dual re-execution in execution roots whose dotenv state is machine-inventoried (the launcher gate makes this automatic if the corrective uses it).
4. Escalation note for CTO: the vpk-07 pack file itself needs revision (executes unbound copies; filters away child stderr on early exit; environment-dependent without prepared-root documentation) — this is a pack defect requiring a v4 pack revision or a CTO adjudicated oracle-execution addendum, since the pack is frozen. Arman flags that the frozen-pack/oracle-repair boundary is now strained: three oracle mutations (two re-pins + pending corrective) plus a needed probe-file revision suggest the clean path is a v4 pack rather than further accretion.

## Honesty declaration

All claims verified against canon bytes readable in this lane (`lib/env.ts`, vpk-07/vpk-01/vpk-17 pack files, control source, committed transport evidence). No server, control, or probe executed by arman. The dotenv-residue hypothesis is labeled hypothesis — unfalsified, consistent with all evidence, and itself the evidentiary defect; arman does not assert residue exists, only that the green is non-certifying while the question is unmeasurable.
