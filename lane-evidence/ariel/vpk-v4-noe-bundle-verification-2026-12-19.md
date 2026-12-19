# [ariel] Independent verification — noe VPK v4 corroborating-transport execution bundle — 2026-12-19

Authority: ariel verification lane; non-author, non-transport independent recomputation. Scope: lane-evidence/noe/vpk-v4-execution-2026-12-19/ at origin tip; method git-blob byte comparisons (canonical LF), never working-tree CRLF. Verification host: Windows lane host (platform-independent byte recomputation). Timestamp of verification: 2026-12-19T07:23:05Z.

## Verdict: bundle integrity PASS 66/66; key semantic atoms machine-confirmed in evidence bytes

## 1. Hash-binding recomputation — 66/66 PASS, zero mismatch, zero missing

Recomputed sha256 of every file listed in SHA256SUMS.txt (66 entries) directly from committed git blobs. ALL 66 match byte-exact. ZERO listed-but-uncommitted files — the three ea-c21-server-*.log and vpk10/vpk15/vpk16 server.log artifacts ARE committed this time; the adjudicated gitignore *.log evidence-hazard repair (`!lane-evidence/**/*.log` exception, root-caused by this lane in the v3 cycle) is machine-confirmed effective in practice. Reproduction: `git show origin/devin/phase11-ancillary-election-consent:lane-evidence/noe/vpk-v4-execution-2026-12-19/SHA256SUMS.txt` then per-file `git show <ref>:<path> | sha256sum`.

## 2. vpk-18 control-floor atoms (from committed stdout, byte-verified per §1)

- `PASS VPK-18-0 VPK_REPO HEAD equals VPK_PIN` — target-correctness machine-verified pre-execution
- Execution-root dotenv inventory machine-recorded BEFORE execution: all 8 loadable names (.env, .env.local, .env.production[.local], .env.development[.local], .env.test[.local]) present:false — clean-root claim is a falsifiable evidence atom, exactly the ci-doctor non-falsifiability closure
- Suite bytes machine-recorded per suite: emitter sha256 c4da123de97a20f2… — EXACTLY the CTO third-re-pin byte machine-copied in the addendum; journal ca3364a6…, launcher 11f3d378…
- Floors: journal 46/46, launcher 8/8, emitter 32/32 — 3/3 suites green byte-bound clean-root-verified
- Pin discipline: transcript records `VPK_PIN=4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` — exactly the ratified pin, explicit not defaulted

## 3. Live measured-surface atoms (vpk-16 stdout, byte-verified)

18/18 PASS incl: launcher rc=0 real server; APP_ENV exact value test; controlledAbsenceByConstruction true; negativeStartupProbes schema green (allPassed, exitCode 0, 4 probes, guard-evidence per probe); exact server pid/port recorded; readiness 200 both ends; independent controlled-key refusal live. Same semantic shape as primary v3 — consistency atom holds pending formal atoms comparison by analyst lanes.

## 4. Contaminated-positive both-directions corroboration (raw fact recorded in transport note)

vpk-07 continuity probe (non-certifying, canon-tree resolution) runs GREEN in this verified-clean environment at the third-re-pin oracle bytes — same probe bytes that ran RED 31/32 in this lane's v3 clean-clone execution at the second-re-pin oracle bytes. The inversion is consistent with the corrective's construction: launcher-mediation greens only when clean. The CONTAMINATED-POSITIVE class is machine-demonstrated in both directions.

## 5. Scope and honesty boundaries

- This verification covers bundle integrity + evidence-atom presence/consistency. It does NOT re-execute any probe (Windows host cannot execute posix paths); dynamic confirmation belongs to the dual transports.
- The atoms comparison across primary/noe v4 transports belongs to arman/analyst lanes per transport doctrine; this lane's verification is byte-layer.
- vpk-07-green-in-clean is NOT certification evidence (continuity probe, canon-tree resolution, non-certifying per adjudication); recorded here only as class-demonstration.
- Primary-transport v4 execution bundle not yet published at verification time — dual completion pending.

No product mutation. No binding execution claim. Verification method honest-mechanical throughout.
