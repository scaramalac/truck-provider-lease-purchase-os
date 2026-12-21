# ROB — RR-061 independent audit @ tip f85aa28

Verifier: cumbersome-fluorine (Rob), verification standby
Subject: `bb453b1` deferred purchase-credit application accounting, integrated tip
`f85aa28b8f167182fe4da7c1ff5d2fe99558549d`
Verdict: **CONFORMANT** — agrees with Pat (CONFORMANT, `5a57015`) and Gino (PASS,
`971398c`); adds execution-level + tooling findings.

## What I executed (not read-through)

| check | result |
|---|---|
| `purchase-credit-rr061.test.ts` on merged tip | **5/5 PASS** (430s — heavy fixture, not a defect) |
| `tsc --noEmit` on f85aa28 | PASS |
| `legal-parity` + `settlement-tractor-payment-linkage` | 55/55 PASS |
| Gate-C replication on f85aa28 (corrected driver) | **0 violations**, byte-identical, pinned, ready=true, 324 registry entries |
| `schema/fsck` hygiene | tip objects fetched clean |

## Peer-evidence concurrence + additions

- Pat's journal-topology, $9,000 oracle, forfeiture-exclusion, RLS/claim findings —
  independently reproduced via the running spec + projection queries; agreed.
- Gino's 4320 forfeiture-income exposure — agrees it is ledger-truthful accounting of
  binding canon; counsel-matrix item (C-0), not implementation defect.

## My additional findings

### A. `postPurchaseCreditResolution` matches my Q4 reference standard
Schedule `for update of ps` lock, `source_reference` dedup with type-conflict throw,
`openCents <= 0` fail-closed bound, completion precondition (all non-waived
installments paid), journal+event atomic. No gap of the I-1..I-8 classes — this is
the pattern the escrow interest-pay/calc actions should adopt.

### B. Emergent protection on the title-event dedup gap (narrows Q4 finding I-5)
`recordTitleTransferEventAction` still lacks an idempotency key on the event insert,
**but** on the `final_payment_confirmed`+`completed` path a double-submit now creates
a second title event → second resolution with new `source_reference`
(`purchase-credit-completion-${titleEvent.id}`) → `openCents <= 0` throw → whole txn
rolls back. The resolution guard transitively dedups the completion path. Other
event types remain undeduped (I-5 stands for those).

### C. Tooling defect found + fixed in MY replication (documented for rigor)
First f85aa28 scan reported **5 violations** — investigation showed my driver copied
scanner files from my checkout (a48b6cf registry) instead of the scanned worktree,
so it ran a STALE registry (missing scan-294/295/296, scan-087 pinned at pre-bb453b1
line). Canonical semantics: `copyScannerOutside(scanRoot, dependencyRoot)` — scanner
source = scanned tree, deps = repo. Driver corrected (`lane-evidence/rob/tooling/
_scan-driver.mjs`); rerun → 0 violations. Lesson: any independent scan replication
must source scanner files from the scanned tree, else registry drift produces
phantom violations. The a48b6cf artifact remains valid (checkout was coincidentally
at tip state).

### D. Environmental: local DB provisioning notes
Spec needed: (1) residue drops (`purchase_payment_method_elections`,
`purchase_payment_applications`, `settlement_tractor_payment_allocation_intents`,
`linked_tractor_settlement_line_append_only`) — leftover pre-integration 0232 scratch
apply on `lease_purchase_os`; (2) `purchase_credit_final_settlement_projection`
recreated (cascade-dropped by the residue drop); (3) `align_runtime_privileges` re-run
for all 4 runtime roles (policy rows 0234/0235 register → physical grants issue via
the align fn). All environmental; zero tree implications.

## Tooling portability note (carried from Q1)
Canonical wrapper `spawnSync npx` fails on Windows (`ENOENT`, Node ≥20.12.2 .cmd
restriction) — wrapper is POSIX-only. My `--scan-core` replication (node +
`tsx/dist/cli.mjs`, outside-tree copy) is the faithful workaround.
