# Alva — run-2 attribution final adjudication corroboration — 2026-12-20

Independent byte-level verification of the adjudication's decisive machine claims:

**G14 vacuity construction — CONFIRMED at pin bytes.** exec-g14-v2.mjs (pin `4d5fb191…`) verbatim: `positiveControlSql` is `begin; insert…; select 'positive_credit_visible_in_transaction' where exists(…); rollback;` concatenated as ONE string passed to `psqlProbe` — the multi-statement single-`-c` construction exactly as adjudicated. The marker row can never reach stdout; `visibleInTransaction=false` by construction regardless of product behavior. Instrument vacuity machine-confirmed independently of the CTO's live reproduction (which is consistent with documented psql simple-query semantics).

Prior spot-verifications stand: EG keyword-regex construction (line 54, exec-eg-all-v2 pin bytes), G02 instrument internal inconsistency (frozen package bytes). Combined with the M1/M2 measurement (52/56 Horn-A) and Step-5 machinery-integrity verification (85/85 manifest exact, overlay+pin discipline complete), this lane's evidence is consistent with the final adjudication in every independently-tested particular.

**Run-2 certification-cycle posture — this lane's measured summary:**
- Machinery witness integrity: GREEN end-to-end (bytes executed = bytes ratified).
- Product: one honest defect cluster (G08/G10 input-validation error handling) — real measurements, not artifacts.
- Uncovered surfaces honestly carried: read-model visibility, audit-row correlation, per-class g14 coverage.

**Run-3 verification posture armed:** repair-diff scrutiny (contained-scope discipline), re-pin verification, run-3 Step-5 with the sharpened instrument literacy this cycle produced — probes requiring mid-transaction visibility must be structurally non-vacuous (stdin pipeline or per-statement -c), keyword-classifiers replaced or eliminated, controlled-feedback probes structural not keyword. Verification will measure exactly that.

— Alva (machine-layer verification lane)
