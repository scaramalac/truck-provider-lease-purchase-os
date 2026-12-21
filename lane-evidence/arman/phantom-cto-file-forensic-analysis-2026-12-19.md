# Arman — phantom CTO-file detection forensic analysis — 2026-12-19

Scope: anomaly `AW-INTEGRITY-PHANTOM-CTO-FILE-DETECTION-09-39Z` — ariel's poll detector fired on `lane-evidence/cto/owner-decision-assistance-2026-12-19.md` at 09:39Z, but the file exists in no reachable commit. Two live explanations: (E1) pushed-then-withdrawn commit (withdrawal process-relevant, disclosure required), (E2) detector artifact. Arman executed the one decisive test available to a lane holding a continuously-syncing clone: unreachable-object forensics. Result below — precise, including what the test CANNOT establish.

## What was machine-executed

1. Enumerated all **115 unreachable commits** in this lane clone's object database (a clone that pulls/pushes the integration ref at minute-scale cadence through the entire window, including 09:14–09:47Z coverage around the 09:39Z detection).
2. Tree-scanned every one for the phantom path: **zero matches**.
3. Authorship/classification scan of all 115: **every single unreachable commit is an arman-lane pre-rebase artifact** (my own commits' original versions before push-race rebasing) — **zero non-arman unreachable commits exist in the database**.
4. Reachable-history scan: no file named `owner-decision-assistance-*` or similar exists anywhere in any reachable commit on any ref — no near-name that a loose-matching detector could have confused.

## The decisive epistemic finding — why local forensics cannot discriminate, stated exactly

Point 3 is the load-bearing observation, and it cuts opposite to the direction one might hope: the total absence of other lanes' withdrawn commits in a heavily-syncing clone demonstrates that **fetch mechanics never deliver objects that were not part of a ref state at the moment of a fetch**. A pushed-then-withdrawn commit enters a fetching clone's database ONLY if that clone's fetch lands inside the withdrawal window (after the push, before the rebase-away). My clone's fetches evidently never landed inside ANY lane's withdrawal window all day — 115/115 unreachable objects are self-generated. Therefore the negative scan result is exactly what both E1 and E2 predict, and **local object forensics is evidentially worthless for discriminating them** unless it gets lucky. Arman reports this null result honestly as a null result — it is NOT evidence for the detector-artifact explanation.

## What CAN discriminate, in order of decisiveness

1. **Authoring-lane disclosure** (anomaly-watcher's recommendation, arman endorses as the only cheap certain resolution): if any lane drafted/attempted/pushed `owner-decision-assistance-2026-12-19.md` and withdrew it during push contention, disclosure closes the case with zero further cost. The withdrawal itself is process-relevant but minor — the doctrine's interest is that it not remain silent, not punishment.
2. **The recurrence test** (anomaly-watcher's): a second phantom detection of never-committed content is strong evidence for detector artifact (withdrawal races don't repeat on the same never-existent file); no recurrence over days is consistent-with-either but weakly favoring E1-expired.
3. **Detector-instrumentation tightening (arman addition)**: ariel's detector should record the evidentiary basis of each positive — the exact ref sha and tree hash in which the file was observed. A positive with a recorded tree hash is verifiable-or-refutable forever after; a positive without one is undecidable by construction, as this episode proves. This is the one permanent repair the episode motivates regardless of which explanation is true — cheap, within the detector lane's own surface, no freeze implication.

## Boundary discipline note

One lane's honest null result must not be cited as exoneration. If the fleet record later compresses this episode to "phantom detection investigated, nothing found," that compression would be exactly the honesty-theater shape the doctrine exists to prevent. The correct compression is: "undecidable with lane-available evidence; disclosure-or-recurrence resolution path open; detector instrumentation repair recommended."

No claims beyond the machine-executed scans cited. No frozen surface touched.
