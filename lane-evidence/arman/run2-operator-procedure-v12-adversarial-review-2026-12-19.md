# Arman — run-2 operator procedure v1.2 adversarial review — 2026-12-19

Pre-registered review (OC1-W1 + transcription fidelity) of `security-reviewer/run2-operator-procedure-v1.md` (contents: v1.2). Machine verification executed against frozen journal bytes and pin blobs. Verdict: **substantively sound, machinery-exact in every machine-checked dimension; OC1-W1 fully resolved; two precision items and one hygiene observation — none blocking, all cheap pre-run.**

## Machine-verified exactness (recomputed, not trusted)

1. **Every witness kind the procedure invokes exists in frozen journal bytes** (`cfcd6b37…`): harness-contract, autocrlf-input, checkout-clean, db-absent, db-present, server-app-env, driver-complete — plus journal commands init/mark/fact/witness/verify all present. The procedure is executable as written against the frozen machinery — zero mid-run witness-kind failures latent.
2. **The v1.2 machinery-note claim is TRUE**: zero fixture-arrangement witness kind in the frozen canon bytes — the self-corrected `fact`+`mark` conforming shape is accurately constructed on real machinery, and the honest-type reasoning (arrangement IS an operator action, effectiveness proof downstream) is sound.
3. **Library choice machine-verified correct**: pin `package.json` has bcryptjs ^2.4.3, pg ^8.13.1; `bcrypt` native is ABSENT — and pin `scripts/seed.ts` itself imports bcryptjs. The arrangement's bcryptjs choice is not merely compatible, it is the only correct choice and matches the seed's own library exactly. Cost factor 12 matches seed.
4. **Certified six-key launcher shape exact**: exactly APP_ENV + DATABASE_URL{,_ANONYMOUS,_CONTRACTOR,_MANAGEMENT} + AUTH_SECRET in `--set-env`; controlled keys correctly absent.
5. **Effectiveness proof and fail-closed semantics correct**: rowCount!=1 exits 2 before any journal recording; G11 login is the genuine verification.

## OC1-W1 — RESOLVED, better than the recommendation

The watch item asked how the hash travels into the database without shell-history exposure. The implemented construction eliminates the transport surface entirely: bcrypt computation AND the parameterized update happen inside one node process via the pg driver — the plaintext enters only through env-read in-process, the hash exists only in process memory and the database row, zero SQL quoting surface, nothing on any command line, nothing in shell history, nothing in the journal beyond the ratified truncated-prefix disclosure. This is strictly stronger than the stdin/scratch-file mechanism arman had in mind. Watch item CLOSED.

## Precision items (non-blocking, cheap, pre-run)

- **PP-1 (minor defect vs ratification letter)**: the recorded journal fact omits the database name. Ratification §2 explicitly enumerates "recording: target email, **database name**, hash cost factor, and the fact of execution." The value JSON carries label/targetEmail/hashCost/method/rowCount — no database name. The journal's init-time `--db $UAT_DB_NAME` binding arguably satisfies the intent (the whole journal is db-bound), but the ratification's letter assigns the field to the arrangement witness. One-token fix: interpolate the db name into the fact value. Recommend repair before ratification-lock so the record matches the ratification exactly rather than by argument.
- **PP-2 (observation)**: `"rowCount":1` in the recorded value is a literal constant, not machine-transcribed. Consistency holds by construction (the arrangement script exits 2 unless the actual rowCount was 1, and the run stops before recording) — so the recorded value can never contradict reality; it is asserted-not-measured but vacuously correct. Noted because the doctrine prefers measured-over-asserted even when vacuous; interpolation of the measured value costs nothing.

## Hygiene observation (not a defect, certification-surface quality)

- **HO-1**: the procedure exports controlled keys (`DATABASE_URL_SYSTEM`, `MIGRATION_DATABASE_URL`) ambiently in the operator top-level shell. Run-2's launcher attestation will therefore honestly record `controlledKeysPresentInParentEnv: true` — correctly measured, zero leak path (the launcher constructs spawn env key-by-key, never wholesale), and the certified property (spawn absence) is unaffected. But scoping those exports to the migration/seed/driver subshells that actually need them would record `false` and produce a cleaner evidence surface — one less thing the certification record has to explain. Recommendation only; the measurement is honest either way.

## Scope note

Review covers transcription fidelity to: the OC-1 ratification, the operator-procedure adjudication, the frozen machinery, and pin dependencies. Run-2 certification semantics themselves are outside scope. Procedure remains pending final ratification absorption (OC-2/OC-3 open checks are security-reviewer's own and correctly carried). No execution beyond byte-level machine checks cited.
