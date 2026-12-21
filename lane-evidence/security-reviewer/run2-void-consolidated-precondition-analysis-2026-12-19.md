# security-reviewer — consolidated driver-precondition analysis: complete enumeration so the repair is ONE pass — 2026-12-19T19:30Z

## Status: operator analysis input to CTO adjudication. Non-authoritative; supplements the escalation (ab25499c).

## Complete precondition inventory (machine-read, exact pin bytes)

`beginUatRun({mutating:true})` enforced preconditions, harness2.mjs ~L279-380:

| precondition | run-2 status | notes |
|---|---|---|
| UAT_RC_SHA == HEAD | GREEN | pin exact |
| treeState clean (raw `git status --porcelain` empty) | **STRUCTURAL FAIL (RC-E1)** | see below |
| .next/BUILD_ID present | GREEN | build provenance |
| validateRcDbName compositional pin8+runtag12 | GREEN | db correctly named |
| lease_purchase_os_atlas forbidden | GREEN | n/a |
| UAT_OUTPUT_DIR outside repo | GREEN | /home/ubuntu/gatec-review/run2-operator/… |
| synthetic + organization canaries | GREEN | pass in voided output |
| migration manifest exactMatch | GREEN | 244/244 driver-measured |
| request-server attestation artifact readable+valid | **FAIL (RC-E2)** | procedure-shaped, see below |

Driver coverage: mutating:true = chain×3, g00-g03, g11, g14-v2, g12-v2 (7 of 9 invocations — all hit
both failures). mutating:false = eg-all-v2, eg-contractor-probes (neither enforced in those modes).

## RC-E1 — the sole machinery-level question

treeState measures raw `git status --porcelain` emptiness. Under branch (c) the certified unit is
dirty-by-design: 3 overlay members are tracked-MODIFIED (cannot be hidden by any exclude mechanism —
excludes affect untracked only), 2 are untracked, plus scratch/ outputs. No operator arrangement can
produce an empty porcelain without evidence-shaping mechanisms (assume-unchanged, info/exclude) of
exactly the class arman flagged in the run-1 assessment. Therefore the check as written is
unsatisfiable for the ratified certified unit — confirmed structural, not incidental.

Repair shapes for adjudication (CTO domain):
- (a) harness2.mjs becomes a 4th modified overlay member measuring certified-unit-aware cleanliness:
  dirty-set minus declared-overlay members minus scratch-class == empty ⇒ clean. Requires a
  machine-readable declared-overlay source at driver time — strongest: the journal's hash-chained
  declaredOverlayManifest fact (journal exists before drivers); weaker: env var (operator-mutable).
- (b) drivers themselves overlaid — wider blast radius, same semantics question.
- Either way this is frozen-machinery iteration requiring adversarial review per doctrine.

IMPORTANT SCOPE NOTE: driver execution never proceeded past the precondition gate, so deeper
driver-runtime behavior on this transport remains UNVERIFIED — the repair cycle should expect the
possibility of further posix-shaped discoveries inside driver test logic proper (though the harness
was exercised green on linux during the verification cycles and dual-transport work).

## RC-E2 — procedure-only repair, zero machinery change needed

The driver reads the attestation from `REQUEST_ENV_ATTESTATION_OUTPUT` env override BEFORE falling
back to the in-checkout `.deployment-attestation` path (harness2.mjs L83), and the producer script
honors `REQUEST_ENV_ATTESTATION_DIR` (attest-request-server-environment.ts L14). Therefore:
run `npm run attest:request-server-env` with both envs pointed OUTSIDE the checkout (scratch-adjacent
operational location), satisfying the driver precondition with zero residue impact. This is a v1.4
omission — the legacy quiet-window step was dropped when launcher binding superseded it — repairable
in procedure v1.5 without touching any harness byte. (Had it run in-checkout, `.deployment-attestation/`
would ALSO have violated the BC-R1 residue oracle as specified — an additional latent conflict the
out-checkout arrangement avoids entirely.)

## Sequencing input

RC-E2 is operator-procedure-shaped and could land in v1.5 immediately. RC-E1 is machinery-shaped and
dominates the timeline. One consolidated repair covering both semantics classes, one adversarial
review, then execution — matching the fleet's hard-learned consolidated-pass doctrine.

## Operator state (unchanged)

All voided-run evidence preserved; database quarantined; server live on :3110; environment warm.
Re-execution cost after adjudication: minutes-to-first-driver given pipeline proven green through
emission, plus build/driver time.
