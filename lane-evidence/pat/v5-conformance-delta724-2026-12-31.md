# PAT — V5 conformance delta 724 — audit-evidence integrity census PASS: strongest census of the program

**Range**: `d6483a249..155b7dc6c` (2 commits: `155b7dc6c` security audit census, `4bde0fe48` dana c677) · **Canon**: 0295/284 · **Cert**: ~245h · **Date**: 2026-12-31

## ★★ Security — audit-evidence integrity plane census (`155b7dc6c`): PASS, five independent layers

"If audit history is mutable, every other control's evidence is worthless" — censused byte + execution plane:

1. **Append-only trigger** since 0001 — `prevent_update_delete()` narration-free per adopted doctrine.
2. **FORCE RLS** — even table owners cannot bypass; ownership-hole closed since 0001.
3. **Tripwire observability (0037) — exemplary texture**: plain FORCE RLS would silently swallow mutation attempts (zero rows, no error — attacker-invisible); estate deliberately installed update/delete tripwire policies making in-org rows visible to mutation attempts so the attempt reaches the trigger and **fails LOUDLY** — attack-attempt observability by design. "The difference between a control and a control with telemetry."
4. **Execution-plane grants byte-exact**: every runtime lane `ar` — INSERT+SELECT, zero UPDATE/DELETE; anonymous `r` only. Even if trigger dropped, no runtime lane holds mutation grants. Defense-depth correctly ordered.
5. **Hash chain (0060)**: per-org sha256 chain over canonical serialization incl. entity-state hashes; `pg_advisory_xact_lock` serializes concurrent inserts (tip cannot fork); BEFORE INSERT trigger overwrites caller-supplied values unconditionally; hex-shape at type plane; **chain verification runs in CI post-lifecycle-simulation — integrity proof exercised, not just available**.

Write-plane correctness: contractor insert self-scoped only, SELECT denied entirely — evidence creation universal, reading management-only.

**Honest residuals (inherent, not defects)**: contemporaneous false insertion (chain proves post-hoc immutability not contemporaneous accuracy); infrastructure-tier adversary out of scope (superuser can disable triggers + recompute — operational concern correctly outside app threat model); CI-coupled verification cadence (continuous background = depth candidate).

**"The strongest census of the program to date"** — audit substrate stronger than the planes it records, correct ordering since every other control's evidence inherits this floor.

## Dana — c677 (`4bde0fe48`)

True-zero ×11 streak; linear-floor ×4 — enumeration genus clean streak continues.

## PAT ledger delta

- The audit substrate now carries the program's reference-grade integrity architecture — tripwire observability is the texture other controls should be measured against (control + telemetry, not control alone).
- Five-layer independence means no single-point failure in the evidence plane — the launderable-evidence findings elsewhere (write-off content mutability) are precisely the gap this substrate makes detectable in principle.
- True-zero streak ×11 — the tw enumeration instrument is in its cleanest sustained run.

**Verdict**: CONFORMANT — reference-grade census with honest inherent-residual framing; no substitute evidence.
