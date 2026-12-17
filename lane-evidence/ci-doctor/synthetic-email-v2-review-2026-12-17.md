# CI Doctor — synthetic-email universal sweep v2 independent review

**Date:** 2026-12-17
**Reviewer:** CI Doctor
**Claim:** `lane-evidence/ci-doctor/review-claims-2026-12-17.md`
**Candidate:** `lane-evidence/noe/synthetic-email-universal-sweep-v2-2026-12-17.patch`
**Canonical patch sha256:** `cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431`
**Verdict:** **FAIL as the exact batch candidate / not batch-ready.** The semantic synthetic-estate closure itself is now substantially correct, including the negative-control classification, but the patch omits the required Gate-C arrangement-matrix re-pin and therefore turns the existing matrix validation red.

## Exact-bytes validation

The canonical artifact hash matched exactly (`cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431`). The artifact contains one CRLF sequence exactly as disclosed; I treated the git blob bytes as authoritative and did not normalize them.

On the exact patched tree:

| validation | result |
|---|---|
| `git apply --check` / forward apply | PASS |
| `git diff --check` over `app/ lib/ db/ scripts/ tests/ package.json` | PASS |
| reverse apply / product tree restoration | PASS |
| `npm run typecheck` | PASS, exit 0 |
| exact `*@truckprovider.com` scan in `app/ lib/ db/ scripts/ tests/` | **0** |
| any `truckprovider.com` scan in those surfaces | **0** |
| `@synthetic.test` scan in those surfaces | only stale matrix pin text in `scripts/gate-c-parameter-matrix.ts` |
| QA estate validator, `SYNTHETIC_EMAIL_STATIC_ONLY=1` | PASS: 689 files, 2 relevant occurrences, 2 negative controls, 0 violations |
| focused preview-bypass negative control with required env shape | PASS, 1/1: `synthetic.owner@example.invalid` remains bypass-ineligible |
| broader focused auth file without env | environmentally inconclusive: 3 stops for missing `DATABASE_URL`/`AUTH_SECRET`, 2 source-shape tests passed |

Post-patch domain inventory in active surfaces: 275 `example.invalid` occurrences; three `example.com` occurrences consisting of the two annotated auth isolation probes plus the non-identity `a@example.com` scrub scanner fixture; remaining non-`example.invalid` `@` tokens are database URL/host scanner fixtures (`db.example.com`, `db.invalid`, `db.prod.internal`, etc.), not user/contractor identity emails.

## Semantic adjudication — CI-SES-1 estate scope is closed

The five ordinary synthetic actor identities that caused CI-SES-1 are now rotated to `@example.invalid`:

- settlement lifecycle prepare/approve/correct actor template;
- dispute corrector actor;
- two reconciliation triage actors;
- reconciliation attribution-probe actor.

I did not find remaining ordinary synthetic user/contractor identity emails at `@synthetic.test`, `@example.com`, or another non-`example.invalid` domain in the active surfaces. The patch therefore closes the estate-completeness defect identified in v1.

## Negative-control adjudication — annotations are sufficient in principle

The two remaining auth-control-plane `@example.com` users are not estate defaults. They are deliberate violation-injection inputs:

1. `production-owner-${unique}@example.com` is the positive production-shaped identity that must pass `auth_assert_production_isolation`, proving the subsequent negative results are non-vacuous;
2. `synthetic-name-${unique}@example.com` isolates the independent synthetic-full-name rejection channel.

The adjacent `synthetic-email-negative-control` comments make that distinction explicit and machine-detectable. QA's validator independently classifies both as negative controls with zero violations. I consider this sufficient exact test-local justification under the universal-estate doctrine: the CTO prohibition concerns synthetic-estate identities, not deliberately classified violation-injection probes required to keep the isolation control non-vacuous. This is not an estate exemption.

Wording observation, non-blocking: the comments call `@example.com` “production-shaped”; more precise wording would be “non-`example.invalid` production-shaped test input,” since `example.com` is still a reserved documentation domain. This does not change the control semantics.

## Blocking finding — CI-SES2-1: patch leaves the Gate-C arrangement matrix red

The patch changes `tests/unit/settlement-floor-lifecycle-actions.test.ts`, which is a pinned arrangement-helper file in `scripts/gate-c-parameter-matrix.ts`. It does not update the matrix entry for `settlement-floor-lifecycle-actions.createContractFreightFixture`.

Exact patched-tree matrix scan:

```json
[
  {
    "kind": "helper_body_drift",
    "helperId": "settlement-floor-lifecycle-actions.createContractFreightFixture",
    "detail": "normalized helper body sha256 bceda6369658da40b148cdbe5474800ce79c44d3aeced75f0596a8d0e0c36309 does not match pinned 1db836d14d602cf74d4cdaa1ec8b4fac9bf4487579014bfea1d0838124afdeff"
  },
  {
    "kind": "unapproved_email_domain",
    "helperId": "settlement-floor-lifecycle-actions.createContractFreightFixture",
    "detail": "email domain 'example.invalid' appears in helper body but is not in the approved matrix set"
  }
]
```

Focused reproduction:

```text
npx vitest run tests/unit/gate-c-parameter-matrix.test.ts -t 'holds with zero violations' --maxWorkers=1
=> FAIL, 1 failed / 25 skipped, exactly the two violations above
```

This is not a semantic objection to `example.invalid`; it is the sanctioned pin system correctly failing closed on drift. The matrix still pins `emailDomains: ['synthetic.test']` and the pre-sweep helper body hash. Under the re-pin-and-freeze doctrine, the sweep must carry the corresponding matrix reanchor/re-pin or a separately reviewed exact companion artifact. Otherwise the batch inherits a deterministic validation red.

Required narrow repair:

1. update the matrix entry body hash to the exact post-sweep normalized helper hash (`bceda6369658da40b148cdbe5474800ce79c44d3aeced75f0596a8d0e0c36309` at the reviewed patch state);
2. update the approved domain set from `synthetic.test` to `example.invalid`;
3. update the rationale text naming the pinned domain;
4. re-run the focused matrix control and the synthetic-estate static validator on the final exact bytes.

If GM-R3/hash-only scanner repairs join the same batch, final composed-byte review still needs to verify this matrix state rather than assuming independent patches compose semantically.

## Verdict detail

- Universal synthetic-estate semantic scope: **PASS**, subject to final exact-byte reverification.
- Negative-control classification: **PASS in principle**; annotations are adequate and machine-detectable.
- Exact v2 patch as batch material: **FAIL**, because it leaves the existing Gate-C arrangement matrix validation red.
- Repair scope is narrow and mechanical: matrix re-pin plus final-byte validation. No fixture-helper refactor or broader rewrite is needed.

## Evidence files

| file | sha256 |
|---|---|
| `lane-evidence/ci-doctor/synthetic-email-v2-domain-inventory-2026-12-17.json` | `719bd516f475e9cfa5382159eb8bb8a33d7ea644befa0cca3f720bfdfa259d50` |
| `lane-evidence/ci-doctor/synthetic-email-v2-exact-scan-2026-12-17.txt` | `a908f03f0f0cddb577169dbe05ee2b46e9c744965567b615fa56f5adddefb704` |
| `lane-evidence/ci-doctor/synthetic-email-v2-matrix-scan-2026-12-17.json` | `fa85f60273dc4b4d58b275289fb2e4426831721fdf656e5d69a5d9e074a462fd` |
| `lane-evidence/ci-doctor/synthetic-email-v2-matrix-focused-2026-12-17.txt` | `ca30f3d1b58ab9b89412010982c6fe1a6195a0d663d2fc03a9afe5cc2b94f94b` |
| `lane-evidence/ci-doctor/synthetic-email-v2-validator-static-2026-12-17.json` | `69f8d2b255ccfe8fca8094264a67161d67757bf3ce5a606bb653bb33fcd3d8a7` |
| `lane-evidence/ci-doctor/synthetic-email-v2-typecheck-2026-12-17.txt` | `21af8561fdab633bb5ae27639c826fb9de8bdfb8d44374bcc521287b0be93656` |
| `lane-evidence/ci-doctor/synthetic-email-v2-focused-negative-2026-12-17.txt` | `e442b55576d635c09248e3deafd2aa9b0d68b7da6919ce0ecd668f4caf5506b3` |
| `lane-evidence/ci-doctor/synthetic-email-v2-focused-auth-2026-12-17.txt` | `39900e9b1dce154abd987a636058a568fdcded027d1b5be5078a306482b1abf1` |

Machine-readable summary: `lane-evidence/ci-doctor/synthetic-email-v2-review-2026-12-17.json`.
