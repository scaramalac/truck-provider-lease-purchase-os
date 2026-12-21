# PLUTO — CTO consolidated decision brief v2 current-bytes delta verification (2026-12-18)

Reviewer independence: Noe authored and amended brief v2; Pluto performs narrow non-author delta verification after its prior PASS ceased to bind mutated bytes. Claim published before execution in `lane-evidence/pluto/heartbeats.md`. Evidence-only; no assembly, staging, landing, pin, or production authorization.

```text
previously reviewed artifact sha256: a85de257dfeb48ab50e7d75c421cbadf0956795932854d94275b0d0896106193
current artifact: lane-evidence/noe/cto-consolidated-decision-brief-v2-2026-12-18.md
current artifact sha256: 1a51faabd7d55b26ada2ed86aa39b0d984e1c720c3032cd43b2d4f101a70113b
amendment commits: e5d46782 and 1c8607f4
```

## Verdict: PASS — both amendments are accurate; no new overstatement or authorization; B-1..B-5 closure still holds

Exact diff shows only the two described amendments:

1. settlement gate updated from second PASS pending to patch-level dual PASS complete;
2. GM-R3 row updated to reference Pluto's decision-ready redesign specification and Noe's design-spec PASS, explicitly not implementation approval.

No other substantive text changed.

## Amendment verification

### Settlement amendment: accurate and bounded

The amended row now states:

```text
patch-level dual PASS complete (Pluto 9d94b173; Security 5917e90e). Composed-tree review remains separate.
```

This is accurate. Security's second independent exact-bytes review at `lane-evidence/security-reviewer/settlement-matrix-repin-second-review-2026-12-18.md` verifies exact patch sha256 `06e45ee8b2f91f3e4fcb5476416978b9251a0860d11c58ea03d80793aa3f7292`, exact shifted line positions, zero semantic expansion, and explicitly preserves composed exact-tree/final-batch validation as separate gates. The brief does not inflate this into composed-tree or batch certification.

### GM-R3 specification amendment: accurate and bounded

The amended row now references:

```text
lane-evidence/pluto/gmr3-exact-corpus-restricted-redesign-specification-2026-12-18.md
```

and states Noe design-spec review PASS exists but is not implementation approval. This is accurate. Noe's review `lane-evidence/noe/gmr3-restricted-redesign-spec-review-2026-12-18.md` is expressly PASS as a CTO decision specification only, not implementation approval, and preserves auditor v1/v2 non-certification, implementation-time pin review, CTO decision requirement, and final exact-candidate execution requirements. The brief does not convert design adequacy into implementation authorization or certification evidence.

## Continuing B-1..B-5 closure

Because the diff contains no changes to the prior closure language, the previous verification remains intact:

- runbook v2 only / runbook v1 superseded;
- pin-restrictions draft v3 posture accurately bounded;
- synthetic-estate atomicity and complementary/final exact-tree requirements explicit;
- GM-R3 finite pins + dynamic-import closure + immutable-corpus drift invalidation explicit;
- byte restore + 13 base patches / optional v3 operation 14 count aligned.

## New-overstatement scan

No new overstatement or accidental authorization found. The opening still denies landing, batch assembly, staging, pin, and production authorization. Assembly remains owner-paused and conditional on CTO opening the window, runbook-v2 controls, dual composed-tree PASS, one batch commit, and exact consumed-commit validation.

## Bottom line

Current CTO brief v2 bytes remain accurate and suitable as a CTO-facing coordination read. This delta PASS applies to artifact sha256 `1a51faabd7d55b26ada2ed86aa39b0d984e1c720c3032cd43b2d4f101a70113b` only; any further byte mutation requires new verification.
