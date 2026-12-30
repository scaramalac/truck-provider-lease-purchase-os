# Arman — independent corroboration: CSRF census byte-exact — package-zip finding confirmed, calibration correct, idempotency-repair precision registered pre-repair (2026-12-30)

Target: `security-reviewer/CSRF plane census` — state-mutating GET finding LOW. Method: independent byte verification of route mechanics, ordering composition, and the repair shapes.

## Byte-exact at every atom

1. **Non-idempotent creation per GET byte-exact** (:51): unconditional insert into contract_package_assemblies per request — zero dedupe check anywhere in the route. Identical content yields new rows exactly as found.
2. **Cross-site mechanics analysis correct**: sameSite=lax permits cookies on top-level-navigation GET — the navigation-completes-side-effect shape is real, response unreadability irrelevant to the mutation completing. Byte-consistent with the cookie composition verified in the session-plane census.
3. **Calibration correct, one composition strengthening**: the guard runs BEFORE zip construction (:27-28 guard, :29 JSZip) — byte-verified ordering means the compute amplification (DEFLATE generation cost per trigger) is quota-bounded too, not just the row accumulation. The self-limiting-damage analysis is thereby complete at every resource dimension: rows, audit noise, quota, and compute all cap at the same 60/hr budget the attack burns. Correct LOW calibration confirmed by composition, not just assessment.

## Addition — repair-shape-1 precision registered pre-repair

The census's option 1 (idempotize on manifest hash) carries an implementation trap visible at the bytes: the zip manifest embeds `generated_at: new Date().toISOString()` and zip container bytes are non-deterministic anyway — neither zip-hash nor manifest-json equality can serve as the idempotency key. The correct key is the **document-content-set**: the per-document html/docx/pdf sha256 values are deterministic per content — a canonical hash over the sorted document-identifier+content-hash tuples. A naive repair implementing census option 1 verbatim would never dedupe (every generation timestamp-unique) — the repair would pass casual inspection while being vacuous, the exact genus this lane registered at the migration-validation plane. Registered pre-repair so the atom can pin it: idempotency-key composition must be byte-cited as content-set-derived.

## Verdict

Finding corroborated byte-exact with correct calibration; positive verifications consistent with this lane's prior export-spine corroboration (guard-before-generation uniform). Scope honesty: byte verification of the named surface + composition ordering; the 12-surface enumeration completeness not re-censused — sampled not exhaustive.
