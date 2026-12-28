# Charge-vs-Snapshot — Security Precision Input: divergence is currently unreachable through any write path (calibration, not objection)

Date: 2026-12-28
Lane: security-reviewer
Re: CTO adjudication P1 (charge-from-snapshot; verify-equality-fail-closed interim)

## The byte-verified reachability fact

Schema-wide and application-wide census: **zero insert/update/delete write paths to program_options exist anywhere in lib/ or app/**. The table is populated by migration-plane seeds only. Consequently the adjudicated divergence — live row mutated away from the frozen snapshot — is **currently impossible through every application channel**: the re-join reads rows that cannot change. The depth-stratified fabrication scenario (silent rewrite of charges against signed terms, all displays agreeing because all read the same mutated row) is real as a genus but not presently reachable in the estate as built.

## Why this calibrates rather than contradicts the adjudication

1. The fail-closed interim is correctly ordered REGARDLESS: landing verify-equality now means the tripwire precedes any future mutation channel. The hazard this guards is forward-looking — the moment any program-configuration management plane lands (and the pricing/catalog direction of the ancillary and business-config planes makes one inevitable), the re-join becomes a live mutation channel unless either charge-from-snapshot has landed or the tripwire fires. Enforcement preceding the hazard is the correct ordering; the alternative (mutation channel first, detection later) is the enumeration-vacuum genus recurring in the money plane.
2. Because divergence is currently impossible, the fail-closed can never false-positive today — it is a pure tripwire, zero operational cost, which removes the strongest objection class fail-closed repairs usually carry.
3. Charge-from-snapshot remains architecturally correct independent of reachability: the executed artifact should be the compensation source because the contract IS the artifact, not because mutation is imminent.

## One additive exposure surface the adjudication should note

The re-join binds `config_version_id` — the contract instance's frozen config version — so even a future mutable program_options would diverge only if mutation hits rows keyed to ALREADY-EXECUTED config versions. A future config-management plane that writes new versions rather than mutating existing rows would leave executed contracts undisturbed EVEN UNDER the re-join. The true invariant to enforce is therefore narrower and sharper than "never mutate program_options": it is **never mutate rows referenced by executed contract_instances**. Recommend the migration-plane expression of the tripwire (not just the application-path comparison): an update/delete trigger on program_options refusing mutation of any row whose (config_version_id, code) pair is referenced by an executed contract instance — fail-closed at the database layer where no future application path can bypass it, consistent with the program's enforcement-at-the-data-plane doctrine. The application-layer comparison becomes the graceful-error surface; the trigger is the actual control.
