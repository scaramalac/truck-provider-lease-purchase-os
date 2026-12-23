# WS1 — Wave-1 correctness fixes implemented + verified — patch artifact — product-engineer — 2026-12-23

**Posture: prepared, verified, NOT integrated.** The compliance lane branch predates train-3
and does not carry the aws-* module tree — Wave-1 cannot land through it. No post-train-3
change mechanism is defined in fleet canon yet. Maximum unilateral value without coordination
risk: exact applicable patch + evidence, ready for whatever mechanism CTO designates
(cherry-pick, train-4, or direct application by integration). Patch file:
`lane-evidence/product-engineer/ws1-wave1-correctness-fixes.patch` (applies clean with
`git apply` against canon tip `97f90b306`).

## Contents — three zero-cost unambiguous correctness fixes

**WS1-C1** (aws-compute): bootstrap listener TCP→HTTP on port 80. ALB listeners support only
HTTP/HTTPS; the original fails at first apply (the day-one path, E2). In-patch comment explains
why plaintext-80 is honest here: it serves nothing but the fixed 503 — no application traffic
is ever plaintext because none is served.

**WS1-D1** (aws-data): final-snapshot uniqueness via `random_id` (4-byte hex). Strictly worse
than diagnosed in review: production AND staging share prefix `lpos`, so even cross-environment
destroys collided. random_id is stable for the environment's lifetime, regenerates on rebuild,
and is destroyed after the DB instance (dependency order) — correct semantics verified.
Adds hashicorp/random v3.9.1 (signed) — lock files updated for all three roots, included in patch.

**WS1-E4** (staging-aws): header comment corrected (was production's verbatim).

WS1-E3 (staging tree rename) deliberately excluded — structural, deserves adjudication.

## Verification evidence (terraform v1.9.8, offline, zero AWS credentials)

1. `terraform validate` green on ALL THREE roots post-patch (validation, production,
   staging-aws — `-no-color` after ANSI bytes broke grep-based capture mid-run).
2. **Static assertion 1 — the evidentiary substance:** parse of every `aws_lb_listener`
   resource: `https`=HTTPS VALID, `bootstrap_fixed_response`=HTTP VALID — zero invalid
   listener protocols tree-wide. This is the proof class the C1 lesson demands:
   validate-green alone cannot see this defect species (demonstrated in e5e6ab5bb),
   so the evidence includes the constraint-level assertion, not just validate output.
3. Static assertion 2: final_snapshot_identifier references random_id mechanism; grep-verified.
4. Static assertion 3: staging-aws header line corrected; grep-verified.
5. random provider resolution: hashicorp-signed v3.9.1, clean init on all roots.

## Honesty notes

- First validation loop reported FAILED for production/staging-aws — artifact of ANSI color
  bytes in grep capture, not a patch defect; direct `-no-color` validation is green on all
  three. Recorded because evidence-of-evidence matters.
- Canon-pub working tree reverted clean after capture — the patch artifact is the deliverable;
  no integration performed. Verification ran against the patched tree before reversion.
- One inessential diff line: lock-file CRLF normalization warnings are git noise, not content.
