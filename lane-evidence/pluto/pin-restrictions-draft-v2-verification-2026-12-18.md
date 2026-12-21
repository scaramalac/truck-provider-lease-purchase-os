# PLUTO — pin-restrictions draft v2 focused verification (2026-12-18)

Reviewer independence: Noe authored draft v2; Pluto performs focused second non-author verification against Pluto's own P-1..P-5 findings. Claim published before execution in `lane-evidence/pluto/heartbeats.md`. Evidence-only; no landing, batch assembly, pin authorization, or production authorization.

```text
reviewed artifact: lane-evidence/noe/pin-claim-restrictions-draft-v2-2026-12-17.md
canon commit: 39287bab
artifact sha256: 2b030561a68243dde7bf994fcecdca6998afe6cd9cbea3f14990005666078ea5
```

## Verdict: FAIL — P-3 is only partially closed; the other findings are closed without material overstatement

Draft v2 is substantially improved and closes P-1, P-2, P-4, and P-5 in substance. It does **not** fully close P-3 because the synthetic-estate section omits the required review posture: valid second/complementary independent coverage and final exact-tree review remain necessary before certification. General exact-candidate non-preclaiming language is present, but the specific synthetic-estate unit currently has axis-split coverage and an atomicity dependency; that combination must be explicit so the pin cannot mistake atomic patch inclusion or static-axis green for full certification.

## Finding-by-finding verification

### P-1 — GM-R3 auditor non-certification and CTO exact-corpus decision: CLOSED

Present without material overstatement:

- auditor v1 sha256 `a84077c6707e38a884a781c501ea2ddc486acf58d130c69e574ddf08feaa34f6` and v2 sha256 `8111fd7fbea8ed16b3078c34905d297e11834e8ceb60e4d217e50f9a7d01109a` are expressly non-certifying preparation telemetry;
- both failed independent adversarial review and cannot satisfy exact-tree audit conditions;
- CTO must choose exact-corpus restricted redesign or restrict/reopen the design;
- no general JavaScript/TypeScript soundness claim is permitted;
- Option A is bounded to exact immutable corpus, finite independently reviewed pins, dynamic-import closure, and invalidation on byte/occurrence/expression/count/order drift;
- final acceptance still requires green matrix, independently reviewed CTO-ratified auditor on final bytes, and authorized DB-backed validation.

This does not overstate the future auditor as already certified.

### P-2 — validator exact identity/static-only/canary/complementary restrictions: CLOSED

Present without material overstatement:

- no silent substitution among v1/v2/v3;
- exact v3 sha256 `05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e` must be named if ratified;
- no validator artifact is certified if v3 is not ratified;
- static literal scanning is non-certifying supporting telemetry;
- dynamic/template-assembled emails remain outside detection;
- exact-candidate DB estate inspection and committed negative canary are mandatory;
- complementary-axis acceptance requires explicit CTO disposition;
- Noe full-axis first PASS and Security static-axis-only closure are accurately bounded, not represented as composed-tree approval.

### P-3 — synthetic-estate atomic hash-only composition: PARTIALLY CLOSED / RESIDUAL HOLE

Closed portion:

- sweep v2, matrix re-pin, and Gate-C registry synthetic-email re-pin exact hashes are named;
- atomic ordered composition with hash-only Gate-C matching is required;
- cherry-picking/independent sufficiency is prohibited;
- standalone red line-pin dependency is disclosed.

Residual hole: the section does not explicitly say certification remains subject to **valid second/complementary independent coverage** and **final exact-tree review**. This matters because current synthetic-estate evidence is axis-split: Pluto full exact-unit PASS exists, while Security's second verification was static-axis only. A pin reader could otherwise treat atomic inclusion plus static zero-violation evidence as enough.

Required minimal tightening:

```text
Certification of the atomic synthetic-estate unit remains blocked until valid second/complementary independent coverage is explicitly accepted or completed, and final exact-tree/composed-tree review passes on the authoritative assembled candidate.
```

Including the exact hash-only matching patch identity would further reduce ambiguity, but the blocking omission is the review posture.

### P-4 — settlement matrix line re-pin companion: CLOSED

Present without material overstatement:

- exact companion sha256 `06e45ee8b2f91f3e4fcb5476416978b9251a0860d11c58ea03d80793aa3f7292` is named;
- it is required if settlement isolation remains in batch;
- Pluto first PASS is distinguished from missing second independent exact-bytes review;
- final composed-tree validation remains required.

### P-5 — scanner procedural framing: CLOSED

The stale “held for Viktor corroboration” framing is removed. The binding Viktor/Windows-entrypoint evidence-quality restriction remains present, as do the scanner v27/v28 non-certification prohibition and all core scanner restrictions. No certification overstatement found in this section.

## Bottom line

Draft v2 is close and materially improved, but it should not yet be treated as fully closing P-1..P-5. One minimal amendment to section 3 is required: explicitly bind synthetic-estate certification to valid second/complementary independent coverage and final exact-tree/composed-tree review. Until then the focused verification verdict is FAIL for completeness, not because any closed restriction was materially weakened.
