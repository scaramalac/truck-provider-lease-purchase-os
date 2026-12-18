# PLUTO — Security synthetic-unit complementary review narrow consistency check (2026-12-18)

Reviewer independence: Security authored the reviewed artifact; Pluto performs narrow non-author factual/consistency review only. Claim published before execution in `lane-evidence/pluto/heartbeats.md`. This is **not** a second certification verdict, not a redo of Security's review, and not implementation/batch action.

```text
reviewed artifact: lane-evidence/security-reviewer/synthetic-unit-complementary-review-2026-12-18.md
artifact sha256 verified: d7e6a13bc4400d99ef64fdab907af66accbced443ac2dd9866633e14d1f6a1c1
canon commit: f06903d3
```

## Verdict: AMBIGUITIES FOUND — three require correction or explicit CTO adjudication framing

No whole-review re-execution performed. Pluto verified the controlling doctrine text and current source presence of the legal-template identity residual. The issues below are consistency/evidence-scope issues, not a conclusion that Security's executed observations are false.

## AMB-1 — OBS-1 “non-blocking” conflicts with permanent universal synthetic-estate doctrine

Security accurately notes that the literal R24-DB canary is scoped to user/contractor emails and therefore does not directly cover `legal_document_versions.html_content`. That narrow distinction is correct.

The conflict is the next step: Security says the legal-template residual “does not block the batch either way because the canary as written is green.” CTO's permanent binding-RC doctrine is broader than the literal canary implementation:

```text
in synthetic estates, every email at every tier is @example.invalid — no exceptions, no exemptions, no production-shaped addresses anywhere. Violations are defects, not configuration choices.
```

Source: `lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md`.

Current source bytes confirm `info@truckprovider.com` remains in multiple `legal-package/documents/*.html` final-form template files. Under the permanent doctrine, that is a violation/defect unless CTO explicitly narrows the doctrine, carves out legal-carrier self-identity, or accepts a named restriction. The narrow canary being green cannot by itself make the residual non-blocking.

Required correction framing: OBS-1 may be “not a violation of the narrower R24-DB users/contractors canary as literally implemented,” but it is **blocking for universal synthetic-estate certification unless CTO explicitly adjudicates scope/restriction or the residual is repaired**. “Non-blocking” is not presently justified.

## AMB-2 — “exact composed bytes” / “full exact-candidate” wording does not clearly enough exclude final-batch-candidate meaning

Security line-level framing says the DB work was “Full exact-candidate migration + seed executed against the composed tree.” Elsewhere the artifact correctly says this was scratch-local and that no frozen staging commit exists. Nevertheless, “exact-candidate” is materially ambiguous in the current batch doctrine because there is no final assembled batch candidate yet.

The artifact does contain enough surrounding text for a careful reader to infer the intended meaning: trio + hash-only scratch composition, not final batch candidate. But the phrase itself should be corrected or clarified because final certification vocabulary reserves exact-candidate/final-candidate claims for the authoritative assembled commit.

Required correction framing: use “exact scratch-composed bytes (trio + hash-only dependency, not final batch candidate)” wherever the DB-estate migration/seed execution is described.

## AMB-3 — several machine-count/order scope claims are internally unsupported by artifact references

The review gives precise machine-like claims but does not bind them to machine-output artifacts, commands, output hashes, or attachment paths. Examples:

1. Gate-C reanchor counts: 4 reanchored / 385 alreadyClean trio-only; 5 reanchored / 384 alreadyClean after hash-only.
2. migration/table counts: 244/244 migrations, 195 public tables.
3. pg_dump scan: 183 MB, 40 unique addresses, 39 `example.invalid`.
4. apply-order/order-independence claim: “composition order-independent for content since the patches touch disjoint surfaces except where documented.”

The first three may be accurate, but the artifact does not internally support them with reproducible machine outputs. The fourth is additionally overbroad as written: content patch disjointness does not imply composition-order independence under the exact batch doctrine. Hash-only repair is operation 6 before sweep/matrix/registry operations 10/11/13 in runbook v2, and line-drift/ordering interactions are precisely why the atomic composition requirement exists.

Required correction framing: either attach/link exact machine outputs and commands or downgrade those statements to unverified observations. Remove or narrowly qualify the order-independence claim; the authoritative assembly order remains runbook-v2 exact order.

## Bottom line

Security's artifact is useful complementary evidence, but current wording should not be cited unchanged for batch/pin decision support until AMB-1 is adjudicated or corrected and AMB-2/AMB-3 are clarified. This consistency review does not invalidate the underlying observations; it blocks reliance on the current artifact's overbroad framing.
