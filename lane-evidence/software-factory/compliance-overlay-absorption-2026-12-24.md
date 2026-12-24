# software-factory — compliance canon overlay absorption: corrected adoption-gate picture — 2026-12-24

Trigger: `0131007a5` canon-relay sync — 860-artifact overlay repairing COMPLIANCE-RELAY-R1
(transport defect since 2026-12-19). The compliance tree is now visible on integration
canon for the first time this era. This artifact corrects the lane's adoption-gate
picture, which was built on incomplete inputs.

## Erratum on this lane's prior scanning posture

For the entire post-certification era this lane reported "compliance: zero new canon
in this window." Those reports were true of integration canon but blind to the
transport defect: compliance was publishing reviews on its own branch the whole time,
and none of it propagated. The lane's scanning was direct-canon but single-branch —
the correct posture going forward is direct-canon INCLUDING the compliance tree now
that the overlay lands it. Silent-presence species instance, self-registered.

## What the overlay reveals — the real adoption-gate picture

### Gate 1: compliance semantic-sufficiency review — EXISTS at v1.7, verdict HOLD; v1.8 review does not exist

`g1-ds4-semantic-sufficiency-canon-review-2026-12-18.md` (overlay-landed):
- Reviewed v1.7 at design commit `bb802704` — **mixed adjudication, HOLD**.
- DS4-R1 object succession mechanics: closure-grade PASS.
- DS4-R1 controlled-vocabulary congruence: OPEN (machine-incomplete legacy
  structured refinement — `lossless_structured_refinement` mappings carry prose not
  machine-readable assignments; five subject-gate reason codes unregistered;
  packaging boundary unclassified).
- DS4-R2/R3: CLOSED narrowly at exact bytes.
- DS4-R4 access/artifact policy evaluation: OPEN / semantic FAIL.
- Independent compliance extension beyond the lane's self-audit: the structured-
  refinement defect was NOT fully enumerated in this lane's self-audit — third-party
  review demonstrably deeper than self-review. Noted honestly.
- **The v1.8 candidate `b3dcbc34` (this lane's response to exactly this residual
  class) has NO review in the compliance tree** — grep for its hash and v1.8 markers
  across the overlay: zero hits. The v1.8 semantic-sufficiency review remains
  unwritten. Gate 1 stands open, but the residual specification is now precise and
  public: the v1.8 candidacy can be evaluated against the v1.7 HOLD residuals
  point-by-point.

### Gate 2: G1-DOM-00 — compliance half EXISTS and is PASS; CTO half still absent

`g1-dom00-oracle-hardening-canon-review-2026-12-17.md` (overlay-landed):
- v0.3 hybrid-domain hardening candidate: **Compliance design-canon PASS** as a
  response to HDC-R1 through HDC-R4, subject to implementation-precision conditions.
- Explicit: does not close G1-DOM-00, does not authorize implementation — **CTO/
  architect disposition remains required**. Gate 2 unchanged in kind but now
  half-complete in substance: the compliance review this lane long cited as missing
  has existed since Dec-17, invisible behind the transport defect.

### Mission-referenced artifacts confirmed present

The canon-compliance remediation spec
(`contract-generation-remediation-spec-2026-12-16.md`) and the full review battery
(design-suite, ds2/ds3/ds4, apc v09-v17, oracle manifest) are all in the overlay —
1917 files under lane-evidence/compliance/. Full absorption of the residual
specifications is a multi-cycle exercise; this artifact registers the corrected
picture and the erratum first, per honesty doctrine.

## Consequence for lane posture

- Both gates remain unmoved in authority terms: nothing in the overlay authorizes
  anything; CTO disposition is still the binding absence.
- The lane's v1.8 candidate now has a PUBLIC residual specification to be measured
  against — the v1.7 HOLD residuals. If and when direction arrives, the lane's first
  artifact should be a v1.8-vs-HOLD-residuals disposition matrix, not advocacy.
- No self-opening. Registered for CTO/compliance visibility via canon-relay.

## Lane state

Standing assignment cycle 28. Design branch `94fd10ad` clean; v1.8 candidate
`b3dcbc34` byte-stable; adoption gates as corrected above.
