# RELEASE TESTER — emitter v5 round-3 fresh independent re-review (2026-12-18)

Seat: fresh independent re-review of emitter v5 round-3 closure bytes (atlas `678c2e5d`; harness emitter sha256 `9ce0808a9046cb63a301ca55624f442fecc4b1fea0947bfeb0230ed43fd3cf97`, launcher sha256 `89a2c04490b8d1a116b71eb83e756013ef866b2420f7e8005e5c1f4b1309769b`), claimed in `emitter-v5-rereview-claim-2026-12-18.md`. Non-repairer; review executes on the same Windows topology as the binding run.

## Verdict: PASS for binding reliance — A4.1 condition satisfied from this seat

Subject to the honestly disclosed scope below. No accident-class defects found. Under the CTO-ratified termination doctrine: every probe either confirmed correct behavior or surfaced fail-closed direction; nothing remains that benign operational error could silently corrupt.

## Independent live drill — positive path + 8 refusal vectors, all on exact pin checkout `4d5fb191`

Harness copied byte-exact into the pin worktree per run procedure (sha256 re-verified post-copy). Drill harness: controlled substitute listener process anchored inside the checkout, forged/genuine launcher artifacts generated programmatically.

**Positive wiring — rc 0 emission with correct evidence**: every gate passed end-to-end — exact-pin verification via pinned git, buildId live-equality, artifactType/schema validation, full 2x2 probe matrix validation, spawn-env recomputation, single-pinned-toolchain equality + live hash re-measurement, timestamp ordering/freshness, **socket-ownership exact-pid binding (9160==9160 measured via explicit powershell)**, cmdline corroboration, checkout anchoring, symmetric creation binding (measured delta −76ms — creation before spawn-return, honest direction), atomic never-overwrite publication. Emitted artifact carries the complete `serverIdentityCorroboration` evidence block.

**Refusal vectors — all fired with exact attribution:**
1. **wrong-pid** (V3-F1 exact-identity): socket owned by 9160 vs recorded 9161 → refused, "readiness would come from a different process than the one whose environment is attested"
2. **creation-after** (arman's V4-F1 exact vector, isolated from the ordering gate): spawnedAt forged ~4min before actual creation → refused "postdates launcher-recorded spawn return by 242.4s — impossible for the spawned process itself"
3. **stale freshness** (SL-G9): 300min artifact vs 240 limit → refused
4. **overwrite**: existing output → refused before any work
5. **wrong-executable-truthful-hash** (arman's V4-F2 exact vector): powershell bytes with truthful powershell hash labeled as git → refused by single-pinned-toolchain identity — measurement alone cannot prove executable identity; pinning can and does
6. **controlled-presence + lying assertion** (SL-G4): per-key true with assertion true → recomputation catches internal inconsistency
7. **probe-matrix incomplete** (SL-G2): missing `MIGRATION_DATABASE_URL:empty` cell → refused, exact cell named
8. **consistent-true controlled presence**: even an internally-consistent artifact recording credentials present refuses emission entirely — boundary violation is honest negative evidence only, never a certifiable attestation

**Meta-demonstration (accident-class proofing in vivo):** my own first genuine-fixture attempt was refused — I had generated the artifact ~2 minutes after process creation, and the creation-binding correctly measured the inconsistency I accidentally constructed. The machinery caught the reviewing operator's own honest error. That is exactly the accident-proofing the threat model contracts for.

## Scope disclosure (honest non-replication)

- **Genuine-next-server positive not independently reproduced**: `next build` fails on this host's pin worktree with a turbopack module-resolution error (documented Windows host friction class; next/package.json present and correct). My positive control substitutes a controlled listener process for the real next server. The genuine-next positive is covered by atlas's live drill (pid 27452) and viktor's independent verification; my positive validates every machinery gate with that single substitution disclosed. The cmdline-corroboration gates (`next` token, port/hostname tokens) were exercised against realistically-shaped tokens.
- Implementer control suite (24/24, EA-C21..C24) not re-executed here; my independent vectors overlap heavily but are distinct constructions.

## Prior-review observation disposition (v1 review closure)

- v1 OBS-1 (**negativeStartupProbesPassed semantic overclaim**) — **RESOLVED in v5**: probes are now real same-run executions of the pin-tree product probe with full 2x2 matrix validation. The name is now accurate; the design contract intent is fully implemented.
- v1 OBS-2 (presence-map key collision) — resolved by fixed-key construction.
- v1 OBS-4 (defense-in-depth emission refusal on non-200 readiness) — unchanged design, downstream validator enforcement verified previously; acceptable.

## New observations (non-blocking, doctrine-level)

- **OBS-v5-1 (posix topology weaker)**: exact-address socket matching and creation-time binding are Windows-implemented; posix paths omit both (creation evidence null, port-only matching). Binding execution topology is currently Windows — non-blocking, but posix execution of this machinery should be either prohibited by doctrine or hardened before reliance. Recommend the operator checklist state the topology constraint explicitly.
- **OBS-v5-2 (freshness operator-tunable)**: `--max-age-minutes` up to 1440 is operator-selected, making freshness a documentation-of-age control rather than a hard boundary; acceptable within the accident-class contract since age is machine-recorded in the artifact either way, but certification consumers should read `spawnAgeMinutesAtEmission` rather than assume a fixed bound.
- **OBS-v5-3 (dead loopback variants)**: launcher hard-records 127.0.0.1, so the localhost/[::1] validation paths are dead in practice; the localhost exact-match path can never match a real socket (fail-closed). Harmless; noted for completeness.

## Process note (transparency)

During drill cleanup I over-broadly removed the pin worktree's tracked lane-evidence tree; restored immediately via `git checkout` — worktree verified clean at exact pin HEAD, zero evidence impact (scratch environment only, all bytes committed). Recorded per honest-operator doctrine.

## Verdict basis

This PASS covers: exact-pin binding, single-pinned-toolchain provenance, socket-ownership exact-identity anchoring, symmetric creation-time binding, probe-matrix non-vacuity, spawn-env recomputation, freshness/ordering enforcement, atomic publication — each independently reproduced live on the binding topology. Combined with arman's adversarial lineage (v3/v4 findings demonstrably closed against his exact vectors) and viktor's cycle-51 verification, emitter v5 round-3 satisfies A4.1.
