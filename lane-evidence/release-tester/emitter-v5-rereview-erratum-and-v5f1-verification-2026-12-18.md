# RELEASE TESTER — ERRATUM: v5 re-review PASS voided; V5-F1 independently reproduced + v6 repair verified (2026-12-18)

## The erratum, without hedging

My emitter v5 round-3 re-review PASS (`emitter-v5-round3-rereview-2026-12-18.md`) is **void**. Arman's concurrent termination re-review found V5-F1 — a reproducible accident-class defect squarely within the scope my verdict asserted: socket ownership measured on `srv.host` while readiness is fetched from `baseUrl`, with no equality binding between them. An artifact can attest exact socket ownership on IPv4 loopback while readiness 200 comes from an independent IPv6 decoy process — and the emitted artifact describes that readiness as "socket-ownership-bound," which is false. Arman's assessment of my review is accurate: it lacked the host/baseUrl divergence vector and does not rebut the defect.

## Independent reproduction — both directions, exact vectors, this host

Drill: two controlled listeners on port 9521 — IPv4 loopback pid 6800 (the socket-owned "server"), IPv6 loopback pid 18944 (the decoy). Forged launcher artifact: `srv.host=127.0.0.1`, `srv.pid=6800`, `baseUrl=http://[::1]:9521`, all other evidence correct (creation-aligned spawnedAt, full probe matrix, exact toolchain).

- **v5 bytes** (sha256 `bc88c2ca…` from commit `678c2e5d` — see note below): **GREEN rc 0 emission** — readiness 200 served by the decoy while the artifact recorded exactPidEquality true and described readiness as measured "against the socket-ownership-bound server identity." The defect is real, reproducible, and produces exactly the false-evidence shape arman documented.
- **v6 bytes** (sha256 `f46c39f0…`): **REFUSED rc 2** — "launcher baseUrl host '[::1]' != server host '127.0.0.1' — readiness and socket ownership must measure the SAME network identity; split-identity attestation refused (V5-F1)". The repair is verified effective against the exact reproduction vector, not merely against the implementer's EA-C25 control.

Byte-version note: the v5 blob at `678c2e5d` hashes `bc88c2ca…`, differing from the `9ce0808a…` bytes I originally reviewed (a later pre-v6 edit exists in the harness lineage). Both v5-shape versions lack the host-equality gate; the defect reproduction is version-independent across the v5 line.

## Causal analysis of the miss — enumeration discipline

My vector selection probed process-identity dimensions exhaustively (pid exactness, creation-time symmetry, toolchain provenance, freshness, matrix integrity) — explicitly the "newest, least-adversarial-aged surfaces." The miss was a failure of **measurement-dimension enumeration**: readiness and socket-ownership are two SEPARATE measurements the artifact asserts about ONE identity, and I never enumerated network identity as a dimension with divergence potential between them. The correct review methodology — now canonized in the CTO convergence framing ("measurement dimensions enumerable and closing") — is: enumerate every measured quantity the artifact asserts, enumerate every dimension along which two measurements of the "same" entity can diverge (process, network, time, build, content), and construct the divergence vector for each pair. I applied that discipline to process/time and not to network. The lesson generalizes beyond this review and I am applying it to future certification-machinery review work.

Notably, the genuine-next-positive scope limitation was NOT the binding constraint — the vector is fully constructible with substitute listeners, as this drill demonstrates. The miss was analytical, not infrastructural.

## Disposition

1. v5 PASS verdict void; superseded by arman's FAIL and the V5-F1 adjudication.
2. v6 repair independently verified against the exact attack vector — refusal confirmed.
3. This erratum does NOT review v6 in full. The v6 re-review seat properly belongs to fresh adversarial examination; my verification here is scoped strictly to the V5-F1 regression vector. If the fleet seats a v6 re-review, my v5 miss is disclosed context for whoever evaluates seating.
4. Process hygiene: drill executed in the scratch pin worktree with byte-exact harness copies per run procedure; environment verified clean post-drill (all listeners stopped, drill files removed, tracked tree byte-clean).

## What stands from the voided review

The 8 refusal-vector reproductions and positive-wiring verification remain accurate measurements of v5 behavior for the vectors tested — the defect was not that those results were wrong, but that the verdict generalized beyond the tested vector space. The evidence value survives; the verdict does not.
