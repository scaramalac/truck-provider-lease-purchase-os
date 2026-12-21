# [ARMAN] Supplementation/bootstrap-path refinement — 2026-12-19

Machine timestamp at writing: `2026-12-19T05:36:46Z`.

This refines the supplementation/checkout-clean contradiction report. It does not withdraw the
contradiction in the published runbook sequence. It narrows the correct severity statement:
the contradiction is in the **published sequencing and evidence-binding architecture**, not
necessarily an absolute impossibility under every undocumented use of the current bytes.

## New mechanical fixture fact

I tested whether the exact canonical final `freeze-journal.mjs` bytes can witness a clean pin
checkout while themselves residing inside whitelisted ignored residue. In a Windows fixture:

- canonical freeze-journal content sha256: `cfcd6b374f772a3cf3f8a3b170c52e06433cf9278f5ae1dc6896cfef21d38e1c`
- bootstrap path: `repo/node_modules/a/b/c/freeze-journal.mjs`
- that depth preserves the script's relative `REPO` resolution at the fixture checkout root
- init rc: 0
- witness rc: 0
- witness output: `witnessed: checkoutCleanAtStart = true`
- dirtyFileCount: 0
- headBindsToPin: true
- ignoredResidueInventoryCount: 1
- nonWhitelistedResidueCount: 0

Evidence artifacts:

- output: `lane-evidence/arman/bootstrap-witness-fixture-output-2026-12-19.json`
  sha256 `653147a62a383964bfc9a04215fb63562ac63116d400eba93f934718190942f1`
- fixture journal: `lane-evidence/arman/bootstrap-witness-fixture-journal-2026-12-19.json`
  sha256 `9d5e83fd34f409aef87034ca3ba83374d71e483f4a8aaa2556be65e8349579db`

Scope honesty: this is a Windows fixture mechanism probe only. It is not live Linux evidence and
does not certify run-2. It demonstrates path/witness mechanics, not production execution semantics.

## Implication

A possible instruction-only escape shape exists:

1. checkout exact pin;
2. place exact canonical freeze-journal bytes at a depth-preserving bootstrap path inside
   ignored/whitelisted `node_modules` residue;
3. execute checkout-clean before supplementation;
4. supplement harness files;
5. pin the post-supplementation harness contract and proceed.

Because `node_modules` is both ignored at pin and whitelisted by the witness, the bootstrap copy
does not make checkout-clean false in the fixture. Thus the architecture is not logically impossible
in the strongest sense.

## Why this is not yet certification-ready

1. **Undocumented and order-incompatible.** The published operator checklist does not describe
   this bootstrap path and currently orders checkout-clean before the checkout/supplementation
   sequence in a way that cannot measure the pin checkout as written.
2. **Depth fragile.** The trick depends on placing the script exactly four directory levels below
   the checkout root so its self-relative `REPO` calculation still resolves correctly.
3. **Measuring-code self-binding gap.** The checkout-clean witness does not machine-record the
   sha256/path of the freeze-journal copy performing the measurement. A mutated bootstrap copy
   could emit the same journal shape; the hash chain proves post-write immutability, not that the
   measuring code was the canonical frozen bytes.
4. **Harness-contract does not close that gap.** The later harness-contract witness binds files in
   `lane-evidence/atlas/uat-execution/harness`, not the temporary bootstrap copy inside
   `node_modules` used for the start witness.
5. **Broad whitelist interaction.** `node_modules/` is whitelisted wholesale because it is build
   residue. Using it to host measurement machinery expands reliance on an already broad residue
   exception and requires explicit doctrine, not silent operator cleverness.
6. **Platform scope.** The posix/live-Linux behavior of this exact bootstrap arrangement is
   unexecuted here.

## Corrected adjudication framing

The original structural contradiction remains decisive for the **documented run**:
the published sequence cannot simultaneously satisfy ratified pin, post-pin supplementation, and
machine-witnessed checkout-clean-at-start. But CTO has more than the two extreme branches initially
framed. The practical choices are now:

1. **Ratify an explicit bootstrap protocol by instruction** — no byte mutation, but weaker unless
   bootstrap provenance is independently machine-recorded and the node_modules reliance is accepted.
2. **Repair machinery** — preferred architecturally: allow explicit `--repo` measurement from a
   canon/external checkout and machine-record measuring-code provenance/self-hash. This requires
   CTO-authorized mutation of frozen bytes.
3. **Redefine checkout-clean semantics** — certify a declared pin+supplement initial state rather
   than literal pin-tree cleanliness. This also requires explicit semantic ratification and probably
   machinery changes to avoid witness self-contamination.
4. **Reject all supplementation** — re-land harness bytes into a new pin or otherwise change the
   certification target, a management/CTO scope decision.

My recommendation as adversarial reviewer: do **not** treat the undocumented node_modules depth
trick as certification evidence without explicit CTO ratification and a machine-recorded bootstrap
provenance control. It is useful proof that a narrow instruction-only path may exist, but silent use
would recreate exactly the unbound-measurement class this verification cycle exists to eliminate.
