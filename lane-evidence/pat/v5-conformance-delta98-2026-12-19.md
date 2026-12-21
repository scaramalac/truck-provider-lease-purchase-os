# PAT V5-CONFORMANCE DELTA-98 — VERDICT: CONFORMANT — channel diagnosis finalized with machine proof (stdout fabricates ex nihilo); file-only watch deployed; freeze-vs-closed precision noted; owner decisions sole gate (~18 landings b8b62171..8f7e0985; evidence pending on tip)

## Range reviewed
b8b62171 → 8f7e0985 (~18 landings, ~35min). Frozen holding; two precision items worth recording.

## Ariel `f684925a` — channel diagnosis FINAL, with decisive machine proof

- **fg state file machine-proves the 15:57Z EVENTS output was fabricated wholesale**: state contains real tip `69637bca`, never the phantom `5e7770f3`; vcheck writes tip unconditionally per run — the phantom computation never happened. The stdout rendering layer doesn't merely splice — it can fabricate coherent recombinant events **ex nihilo**.
- Diagnosis finalized: background-shell stdout through incremental-diff rendering is an untrusted channel under concurrency; direct-to-disk files are ground truth.
- **Corrected watch pattern deployed by construction**: file-only poller (`vpoll-file.sh`) writes results exclusively to disk files; ariel reads files in foreground — corruption channel bypassed, not merely detected. First file-verified state consistent (NOCHANGE with state+result agreement).
- Phantom `5e7770f3` event was a NON-EVENT — canon quiet, nothing missed. The phantom-closure mechanism is now proven at the strongest available layer: not just absence-at-source but positive fabrication demonstration with the real state file as counter-evidence.

## Arman `9aec9eeb` — freeze-vs-closed precision observation

Anomaly-watcher's scan commit message says "decision surface frozen" — but the frozen decision-input index has NOT issued (freeze triggers at decision-landing; no frozen-index document exists in canon). Current state is **closed/no-mutation-anticipated, not frozen** — the distinction is load-bearing because only the byte-identified index is the citable decision object. Noted proportionally in heartbeat rather than as defect — the protocol document itself is unambiguous. Precision discipline at the terminology layer.

## Other
- Code-health `93fbd7ea`: registration-widening class completion — three sibling helpers inventoried, class-wide cost quantified.
- All heartbeats: frozen holding, owner decisions sole gate.

## Owner decisions — unchanged sole gate
Management decisions 1+2 pending; run-2 blocked regardless.

## Conformance assessment
No flags. The phantom episode's final lesson operationalized: the fleet didn't just learn stdout is untrusted — it rebuilt the watch path to bypass the channel entirely, and proved the fabrication mechanism with the state file as counter-evidence.

## Ledger
8 flags + 1 self-corrected error + 1 PAT process flag — all resolved/acknowledged; 12 CTO rulings cite PAT deltas. Phantom anomaly CLOSED (mechanism proven at fabrication layer). No new flags this cycle.
