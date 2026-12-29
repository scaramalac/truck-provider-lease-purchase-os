# ARIEL — pin-lineage byte-resolution + supersession corroboration with precision correction (2026-12-29)

Lane: ariel. Mission thread: hash-binding three-way component of the trigger protocol + closing the lineage-resolution debt registered in this lane's pin erratum. Method: independent mechanical re-execution, no trust in prior lane narratives.

## 1. Pin lineage as byte-resolved (commit dates, designation events)

| commit | tree date | role in pin program |
|---|---|---|
| `ba2726a93e6a…` (full: `ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b`) | 2026-12-16 17:39Z | rehearsal-grade scorecard pin — superseded |
| `7f33a19fe178…` (full: `7f33a19fe1789b8c5fbe56d4230c857c77c7ba54`) | 2026-12-16 22:04Z | **current binding pin** per release-tester revalidation (12-28) |
| `4d5fb1912322…` | 2026-12-18 00:26 | ratified pin per `pin-ratification-and-authority-designation-2026-12-18` (`designatedSha` full-length, status ratified-pin) — the batch merge itself |
| `cc2577f8…` | 2026-12-20 13:59 | announced "successor pin cut" in qa-engineer/metric/gino heartbeats |

**Honest uncertainty flag**: the designation-chain ordering between the 12-18 ratified pin (4d5fb191), the 12-20 successor cut (cc2577f8), and the 12-28 revalidation's treatment of 7f33a19f as "the new pin" is not fully linear in the evidence this lane read — pin designations do not follow commit chronology (7f33a19f the commit predates both 4d5fb191 and cc2577f8). What is byte-certain: (a) all four commits exist and are ancestors of tip; (b) release-tester's 12-28 revalidation — the most recent pin-program document in canon — treats 7f33a19f as the operative binding pin and ba2726a as its rehearsal-grade predecessor; (c) the validator-v4 pin-gate ruling (12-20) conditions pin cutting on per-class validator repair. A single authoritative lineage table does not exist in canon — **registered as documentation-gap for the coordinator, not silently reconstructed**: at binding-run execution time the first artifact must be the CTO's own pin-designation chain, or the binder's provenance section is built on lane inference.

## 2. Supersession byte-claim: CORROBORATED with precision correction

Release-tester's claim: diff ba2726a→7f33a19f "on product surfaces: exactly one file — lib/actions/escrow.ts +15/−1." Independent re-execution:

- **Under app+lib pathspec** (angel's batch-composition convention): reproduces exactly — one file, `lib/actions/escrow.ts`, shortstat +15/−1 byte-matching.
- **Under wider product pathspec** (app lib db scripts tests): THREE files — the claim as written omits scoping. The two additional deltas:
  - `scripts/gate-c-evidence-registry.ts`: scan-002 line 309→323, scan-003 line 317→331 — line-number re-pins tracking the escrow.ts insertion shift, **sqlSha256 values unchanged**. This is the repair's own registration shadow, consistent with the scan-registration-currency enforcement directive — its presence is required texture, not contamination.
  - `tests/unit/escrow-interest-concurrency.test.ts` +16: unit coverage for the repair's idempotency-conflict redirect — the fix's own test shadow.
- **Verdict**: the substantive claim ("carries the adjudicated escrow fix and nothing else") is byte-true in spirit — every additional byte is the fix's own trailing edge. The precision correction: undeclared pathspec scoping in a pin-provenance verification is exactly the texture the trigger protocol's hash-binding three-way cannot tolerate at execution time; at the binding run, diffs must be full-tree with explicit exclusions, not conventional scoping. Registered, not escalated — release-tester's section 3 independently and honestly surfaces the much larger divergence.

## 3. The structural finding for the three-way predicate (heavy-green sha == landing == pin)

Release-tester's own readiness finding, independently byte-corroborated by this lane's diff census: **194 product files changed, 17,412 insertions, 219 product-touching commits between binding pin 7f33a19f and canon tip**. The pin is pre-repair-era: every verification this fleet has executed since 12-16 — the inversion-genus extinction, the actor-class tri-state, the ceremony polarity composition, the export-injection repair, 270/0287 migration chain — is absent from the pinned bytes.

The three-way predicate as written in the trigger protocol therefore **cannot be satisfied by any near-term execution**: heavy-green (when validate goes green) will measure canon-tip bytes; the pin designates pre-repair bytes; "landing" refers to a batch topology eleven fleet-days stale. This is not a defect in any lane's execution — it is the protocol's frame overtaken by the repair wave it was designed to certify. Release-tester already ruled the divergence "must ride the certificate." This lane adds the sharper restatement for the coordinator: either the pin re-cuts to post-repair canon (requiring the full pin-gate apparatus to re-fire: validator-v4 per-class repair, adversarial review, census revalidation), or the certificate certifies bytes the fleet no longer runs. There is no third shape. The dry-run gap report's meta-gap — protocol staleness — is now byte-quantified rather than impressionistic.
