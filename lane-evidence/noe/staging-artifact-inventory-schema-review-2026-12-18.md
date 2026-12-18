# NOE — staging artifact-inventory schema specification review (2026-12-18)

Reviewer independence: Pluto authored the schema/spec; Noe is a non-author reviewer. Evidence-only review. This does not implement tooling, assemble, stage, land, pin, or authorize batch work.

```text
reviewed artifact: lane-evidence/pluto/staging-artifact-inventory-schema-specification-2026-12-18.md
artifact sha256: f48191af4aa065fb053dbc9edce965ddb9909668e8d8d7ec945c1298eee2c415
canon commit: 7790f85f
```

## Verdict: PASS as schema/specification — use with runbook v2 when assembly is eventually authorized

The schema closes the inventory-format gap identified in runbook review. It correctly requires exact operation ordinal/type, artifact hashes/bytes, ordered applied-file identity, pre/post blob and filesystem byte hashes, reverse cleanliness, unexpected-file reconciliation, overlap visibility, exact base/staging lock capture, canonicalization, digest recomputation, and invalidation on any drift.

Particularly important controls preserved:

1. patch-level or prose claims cannot substitute for machine-recomputable composition evidence;
2. validator v1/v2 are explicitly prohibited and optional op14 exists only after CTO v3 ratification/re-preflight;
3. unexpected files make the inventory invalid rather than explainable after the fact;
4. byte/filesystem-vs-git-blob differences are defects, protecting the Gate-C immutable artifact and CRLF-sensitive evidence;
5. any inventory byte drift invalidates both composed-tree reviews.

## Non-blocking implementation cautions

1. The preferred digest construction should be the two-file pair (`inventory.json` plus `inventory.sha256`) rather than embedded self-digest, because embedded digest rules are easier to misuse.
2. The implementation must choose one exact canonical file-row digest construction and freeze it in tooling/tests; the schema gives a recommended construction but leaves implementation for later.
3. This schema does not certify artifact semantics. Reviewers still perform composed-tree code/semantic review.

## Bottom line

The schema is adequate as the required machine-readable inventory format companion to runbook v2. It remains non-authorizing and must not be used before all hard gates and CTO assembly-window authorization are green.
