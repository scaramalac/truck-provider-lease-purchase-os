# Synthetic-email composition static scan — second independent verification (security-reviewer, 2026-12-17)

Independent reproduction of the three-artifact composition static scan (acceptance boundary item 5 of the validator v3 proposal). Patch hashes re-verified before application: sweep-v2 `cf9ab0dc...`, matrix re-pin `f4d36048...`, Gate-C registry re-pin `d2b7684f...` — all match cited identities, all apply clean in sequence at integration tip. Scan executed with the v3 validator logic (hash-verified earlier this session) against the composed tree. Independent of pluto (author/first reviewer) and noe (first full PASS).

## Result: zero violations, non-vacuous — composition static axis CLEAN

```json
{"scannedFiles": 686, "occurrenceCount": 306, "negativeControlCount": 2,
 "nonIdentityCount": 32, "violationCount": 0, "productionViolationCount": 0,
 "identityViolationCount": 0}
```

- Zero violations of every class (no unclassified non-example literals, no production-shaped).
- Non-vacuity: 686 files scanned, 306 email-like occurrences classified, 2 negative controls active, 32 URI-userinfo/scrub-fixture non-identity exemptions — every category nonzero where expected, so the scan demonstrably exercised the estate rather than trivially passing on an empty corpus.
- The 2 negative controls are the annotated auth-control-plane isolation probes (exact test-local annotation, per design).
- The 32 non-identity exemptions are the password@host URI-userinfo shapes and the exact scrub fixture — consistent with the v3-narrowed exemption semantics this lane verified earlier today.

## Scope honesty

Static axis only. This does not substitute for: (a) the database-estate inspection axis, (b) the committed negative-canary control, (c) composed exact-tree dual pre-landing PASS on final batch bytes. The validator remains non-certifying supporting telemetry per gate-board doctrine. Within those limits, the composition satisfies the static acceptance boundary exactly as specified.
