# PLUTO — pin-restrictions draft second non-author review (2026-12-18)

Reviewer independence: Noe authored the draft; Security pre-verified conformance; Pluto is a second non-author reviewer. Claim published before completion in `lane-evidence/pluto/heartbeats.md`. This is evidence-only review of `lane-evidence/noe/pin-claim-restrictions-draft-2026-12-17.md`; no landing, batch assembly, or pin authorization.

## Verdict: HOLES FOUND — conformant baseline, but not sufficient as final pin basis without explicit amendments

The draft correctly carries the core scanner-decoupling restrictions, V5 oracle defer restrictions, non-preclaiming rule, and management-canon prohibition on representing unresolved capability as certified. Security's pre-verification remains valid for that authoring-time scope. However, later evidence makes several sections materially incomplete or stale. If the pin owner copies the draft without amendment, the pin could omit binding restrictions or imply controls that do not currently exist.

## Material holes

### P-1 — GM-R3 section assumes an exact-tree compensating audit capability that is not currently certified

Section 2(3) says security/financial evidence is accepted only after an independent exact-tree audit finds no active forbidden capability-acquisition forms. After the draft was written, auditor v1 and v2 both FAILed independent adversarial review. Noe and Pluto now concur that v2 is non-certifying telemetry and no v3 shape-patch should proceed without CTO adjudication.

Hole: the draft does not say that auditor v1/v2 cannot satisfy this condition, nor does it restrict the condition to a future CTO-approved exact-corpus restricted auditor. A pin using the current wording could silently treat the condition as operationally available when it is not.

Required tightening: name auditor v1/v2 as non-certifying; state that GM-R3 defer remains blocked unless CTO either (a) ratifies the exact-corpus restricted redesign with finite legacy pins and independent review, or (b) explicitly restricts/reopens the GM-R3 compensating-control design. No general JavaScript/TypeScript soundness claim is permitted.

### P-2 — synthetic-email validator status is stale and does not pin exact artifact identity

Section 3 says the validator artifact is FAILed and cannot be cited unless corrected/re-reviewed. That was true for v1/v2-era evidence but is incomplete after validator v3. v3 has a distinct exact hash, Noe full-axis first PASS including DB estate/canary, Security static-axis OBS-1 closure, and a pending CTO complementary-axis/scope ruling.

Hole: the draft does not prohibit silent substitution among validator v1/v2/v3 and does not bind the eventually accepted artifact hash in the restriction language.

Required tightening: exact artifact identity must be explicit. If v3 is ratified, name sha256 `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e`; if not, state that no validator artifact is certified. In either case retain: static literal scanning is non-certifying; dynamic/template-assembled emails are outside static detection; exact-candidate DB estate inspection and committed negative canary are mandatory; complementary-axis review acceptance requires explicit CTO disposition.

### P-3 — synthetic-estate unit atomicity/hash-only dependency is missing

Section 3 still describes sweep v2 plus matrix re-pin as under independent re-review, but the later exact-unit review covers three artifacts: sweep v2, matrix re-pin, and Gate-C registry synthetic-email hash re-pin. Pluto's exact-unit PASS is explicitly atomic with the hash-only Gate-C matching repair because inserted comments shift pinned lines.

Hole: the draft does not prevent cherry-picking or partial ordering of the synthetic-estate artifacts. A final pin could incorrectly imply the sweep/matrix pair is independently sufficient.

Required tightening: state that the synthetic-estate unit is certifiable only as an atomic composition with the Gate-C registry hash re-pin and hash-only matching repair in the ordered batch, subject to final exact-tree review and valid second/complementary independent coverage.

### P-4 — settlement matrix line re-pin companion is omitted from open composition gates

The draft names ARMAN-CN-4 and synthetic estate as open/pending items but omits the settlement matrix line re-pin companion. That companion is a required composition repair: Pluto first PASS exists, while second independent review/composed-tree review remains required.

Hole: final matrix/rollup green could be preclaimed without naming the companion's exact inclusion and review dependency.

Required tightening: list the settlement matrix line re-pin companion as a required batch composition item until second independent exact-bytes review and final composed-tree validation complete.

### P-5 — scanner status framing is now stale even though the substantive restrictions are sound

The header says batch assembly remains held for Viktor scanner-decoupling corroboration. Current gate status records Viktor corroboration as complete and scanner-decoupling assurance green. This does not weaken the five scanner restrictions, which are present and must remain verbatim-or-stricter.

Required tightening: update procedural status so stale gating text is not confused with binding pin restrictions. Keep the Viktor/Windows-entrypoint evidence-quality restriction and the v27/v28 non-certification prohibition exactly.

## Non-hole confirmations

1. Scanner restrictions in section 1 are substantively verbatim-or-stricter relative to Pluto primary assurance and must not be loosened.
2. V5 oracle restrictions in section 3a are appropriately explicit: machinery+wiring are paired, deferred, nonbinding, and unavailable for certification claims until exact-SHA required-mode validation and independent review exist.
3. Section 3 correctly refuses to preclaim exact final candidate SHA/tree, collector bytes, pack rerun, heavy validation, witness-interference exclusions, and binding-run evidence.
4. The drafting rule is correct: every deferred item must be named and every restricted control must state exactly what it certifies.

## Bottom line

The draft remains a sound baseline but should not be treated as final authoritative pin language until P-1 through P-4 are tightened and P-5's stale procedural framing is corrected. The most important certification risk is P-1: current GM-R3 compensating-auditor bytes cannot satisfy the exact-tree audit condition, so the pin must not imply otherwise.
