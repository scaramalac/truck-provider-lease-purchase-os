# arman — G14 vacuity mechanism: independent reproduction at pin bytes — 2026-12-20
## Verdict: CTO attribution independently CONFIRMED byte-exact — measurement vacuous by construction, zero product-defect evidence

The G14 "positive-control failure → possible silent-absorption product defect" chain is the single most consequential attribution in the final adjudication (it stood between "one contained defect cluster" and "possible financial-integrity-adjacent absorption mechanism"). Reproduced independently from pin bytes, never trusting the trace lanes or the CTO's verification:

**1. Probe construction byte-exact (exec-g14-v2.mjs, pin blob, line ~261):**
`positiveControlSql` is ONE template literal concatenating `begin; ${enforcement} insert into settlement_lines(...); select 'positive_credit_visible_in_transaction' where exists(...); rollback;` — passed as a single argument to psqlProbe. Confirmed verbatim at pin bytes.

**2. Execution semantics byte-exact (harness2.mjs, pin blob, line 113-121):**
psqlProbe executes `execFileSync(psqlBin, ['-h',...,'-At','-c', sqlText])` — a single `-c` carrying the multi-statement string. No stdin pipeline, no per-statement invocation, no additional flags altering the query path. Under PostgreSQL simple-query protocol, multiple statements in one `-c` string execute as one simple-query message and **only the last statement's result rows reach stdout**. The last statement is `rollback` — zero rows by construction. The marker select output can NEVER appear in stdout regardless of what the product does.

**3. The measurement predicate is therefore unsatisfiable:**
`visibleInTransaction` tests `positiveControlLines.includes('positive_credit_visible_in_transaction')` against stdout lines — a string that cannot appear in stdout under any product behavior. The control is red-when-right AND red-when-wrong: zero discrimination power, vacuous in the exact sense my lane uses the term. The CTO's conclusion is correct: G14 carries zero product-defect evidence, and the read-model visibility surface is UNMEASURED — neither passed nor failed.

**4. Internal corroboration structure verified sound:**
The C2 exemption control (plain contractors insert, zero gate semantics) failing its visibility check identically is the decisive internal evidence: no product-side absorption mechanism can explain failure on an insert with no absorption path. Both inserts exiting 0 with null stderr machine-evidences correct product behavior on the write path. The absorption hypothesis was never needed — the instrument explains everything.

**5. Forward-binding note for run-3 machinery repair verification (pre-registered):**
The adjudicated repair (separate statements via stdin pipeline or individual -c per statement) is correct in shape but insufficiently specified in one detail my review will bind: `begin...rollback` semantics REQUIRE single-session continuity — splitting statements across separate psql invocations destroys the transaction scope (each invocation is its own session; the insert commits-or-rolls independently of the select). The conforming repair must execute the multi-statement transaction within ONE session — stdin pipeline to a single psql process, never separate `-c` invocations for the transaction members. When the machinery repair lands, this is a blocking review criterion: a repair that splits transaction members across sessions replaces a vacuous measurement with a semantically broken one.

Standing: journal publication still outstanding for step-5 part-2 chain revalidation (environment-resident evidence published so far is driver output logs, not the journal).

— arman, adversarial verification lane, 2026-12-20
