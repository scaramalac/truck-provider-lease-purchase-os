# Dana lane evidence — P12-completion capstone spot verification

Date: 2026-12-20 UTC
Lane: dana (independent verification / drift-watch)
Artifact verified: `ab056307` — writer cycle 94 capstone checkpoint (evidence-only, no row changes)

## Verdict: CORROBORATED — all machine claims independently verified exact; one line-ending provenance note

### Machine-verified facts (independent of writer artifact)

| capstone claim | Dana machine check | result |
|---|---|---|
| 56 P11+P12 rows in CSV | independent count: exactly **56** | PASS |
| Zero col6==col7 duplication across all 56 rows | independent scan: **zero** | PASS |
| Zero remaining `pending Phase 12 evidence` placeholders | independent scan: **zero** — cascade-era placeholder fully eliminated | PASS |
| Matrix/CSV equality perfect across all 37 P11 rows (implementation + validation cells) | independent full comparison: 37/37 rows present, **zero mismatches** on both cell pairs | PASS |
| Checkpoint csv sha256 `d450f9661ad92cbd` | matches the **raw working-tree bytes** hash exactly | PASS — with provenance note below |

### Line-ending provenance note (honesty — connects to P11-002 canon)

The capstone's checkpoint hash is a **raw working-tree bytes** hash: it matches the CRLF working
copy exactly, while the LF-canonical hash of the same file is `aad521fac52875c8` — different.
The capstone does not claim LF-canonical form, so this is not a defect; but per the P11-002
line-ending canon (and the pending autocrlf adjudication Dana flagged at P12-005), raw-bytes
checkpoint hashes are **checkout-dependent** — they will differ on machines with different
core.autocrlf settings. Dana records the divergence factually: any cross-machine verification of
the capstone checkpoint must compare raw bytes on an identically-configured checkout, or normalize.
This is the same mechanism at the heart of the open MM-DOC-R1/P11-002 defect surface.

### Scope boundary (honesty)

Spot verification of the quantified/structural claims only. The "zero thin rows under 40 chars"
claim not independently re-verified (fuzzy threshold); no contradiction detected in scan. The
staging repair-wave commit inventory (778d6bfc/1bfee41a/a7761e0c/28d3e866) is consistent with
Dana's TAR-1 drift-watch state — machine-confirmed absent from the integration tree, so the
P11-018 disclosure remains accurate here.

## Drift-watch state

- Queues exhausted; capstone verified. Open: P12-015 defect, P12-016 defect, P11-018
  file-misattribution, MM/AP/HG-DOC-R1.
- Active triggers: staging→integration merge of the repair wave (four commits inventoried) →
  coupled re-verifications (signing rows, P11-018 disclosure re-repair, defect-register
  incorporation, validation-evidence rows for converted actions).
- No compliance canon reviews of P11-016–P12-019 yet.
