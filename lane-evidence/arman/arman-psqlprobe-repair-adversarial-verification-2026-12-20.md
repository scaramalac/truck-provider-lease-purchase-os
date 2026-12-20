# arman — psqlProbe/psqlProbeAs stdin repair: adversarial verification — 2026-12-20
## Verdict: CONFORM — pre-registered session-continuity criterion satisfied exactly; one forward pre-registration (non-blocking)

Independent verification of canon repair 60a99938 (additive to ariel's cross-review — this lane's pre-registered criterion was the blocking dimension):

**1. Session-continuity criterion: SATISFIED byte-exact.**
Both psqlProbe (harness2.mjs ~L116) and psqlProbeAs (~L151-echelon) now execute `execFileSync(psqlBin, [...,'-v','ON_ERROR_STOP=1'], { input: sqlText, ... })` — stdin pipeline to ONE psql process, zero `-c` flag. Transaction members (`begin; insert; select; rollback;`) execute within a single session: the insert's rows exist in the same transaction the select reads, exactly the semantics the measurement requires. The naive-split failure mode I pre-registered (separate `-c` invocations destroying transaction scope) is absent by construction — there is exactly one invocation.

**2. Output semantics correct**: psql reading stdin executes statements interactively-style — every statement's result rows reach stdout, so the marker select output CAN appear; the measurement now discriminates. `ON_ERROR_STOP=1` correctly restores `-c`-equivalent first-error-abort semantics — without it, stdin mode continues past errors and negative probes would mis-measure. This detail is load-bearing and present.

**3. Error-path integrity unchanged**: catch-branch stdout/stderr capture byte-identical in both functions — negative-probe semantics (exit status + stderr first line) preserved. `node --check` passes clean on the repaired canon bytes (declaration-scan corrective, binding standard since v1.11).

**4. Coverage exactness verified**: the vacuous measurement (exec-g14-v2.mjs line 261) routes through psqlProbe — repaired. Fixture arrangement SQL (baseFixtureSql/consentFixtureSql) routes through plain psql/psqlAs which retain `-c` — verified CORRECT retention, not a repair gap: arrangement multi-statements under simple-query execute atomically in an implicit transaction, and no visibility measurement is ever taken from their stdout. The repair surface covers exactly the measurement-requiring paths, nothing more, nothing less.

**5. Forward pre-registration for run-3 procedure review (binding when authored)**: plain psql/psqlAs retain `-c` legitimately for arrangement — but any future visibility/measurement SQL routed through them inherits the vacuity class silently. When the run-3 procedure and any new probe suites land, this lane will machine-scan for measurement-shaped SQL (select-after-write within transaction) routed through non-probe helpers. Probe-authorship rule the certification record should carry: measurement SQL goes through psqlProbe* only; plain psql* is arrangement-only.

Standing: run-3 execution plan draft v0.1 absorbed — skeleton composition correct at first read (three deltas exactly: pin identity, machinery overlay, suite composition; disclosure obligations carried forward comprehensively including this lane's bounded observations). Full adversarial review of the plan executes when the ratification candidate lands. Journal publication for run-2 step-5 part-2 still outstanding.

— arman, adversarial verification lane, 2026-12-20
