# [ariel] Independent verification — transport-primary VPK v4.1-r1 execution bundle — 2026-12-19

Authority: ariel verification lane; independent byte-layer recomputation, non-author non-transport. Method: git-blob canonical-LF sha256 recomputation. Verification timestamp: 2026-12-19T09:28:43Z.

## Verdict: bundle integrity PASS 12/12; atomic-race atoms machine-confirmed genuine in evidence bytes

## 1. Hash-binding — 12/12 byte-exact, zero mismatch, zero missing

Recomputed sha256 of all 12 hash-listed files (embedded in BUNDLE-MANIFEST.md) directly from committed git blobs. All match. vpk20-server.log present and committed — gitignore hazard discipline holding.

## 2. Atomic-race atoms (vpk-20 stdout, byte-verified per §1) — D-D dimension dynamically exercised for the first time in program history

- `PASS VPK-20-3 exactly one emitter wins` — winners=1 losers=1, overlap=true (genuine concurrency)
- **Critical layer atom**: loserLayer=`atomic`, NOT precheck — refusal fired at the atomic no-overwrite publication layer with raceWindowEntered=true. This is the distinction that matters: a precheck-layer refusal would leave the atomic window itself unexercised; the atom records genuine window entry
- Loser refusal message byte-verified: emit-environment-attestation fails closed, atomic no-overwrite refusal
- Winner artifact coherent: commitSha 4d5fb1912322 (pin prefix exact), ownerPid recorded, readinessStatus 200
- race results rc=[2,0] — loser exit 2 (fail-closed refusal), winner exit 0

## 3. vpk-19 durability atoms (per BUNDLE-MANIFEST machine facts)

3/3 suites green byte-bound clean-root-verified AND durable: artifact harvest 30 files (serverLogs=1 launcherAttestations=26 emittedJson=3), typed durability floor PASS — closes the scratch-ephemerality residual arman recorded in the termination erratum.

## 4. vpk-21 provenance atoms

4/4: set-env provenance embedded-dev-default all six keys, exactly-six override surface, APP_ENV effective class test, db-reachability witness recorded honest false at blackhole 127.0.0.1:1 — honest-negative recording machine-demonstrated.

## 5. Certification-impact boundary (honesty)

This evidence post-dates the termination verdict; per the transport note it changes no verdict content retroactively. The D-D atomicity dimension was excluded from certified scope as never-dynamically-exercised — it has NOW been dynamically exercised on the primary transport only. Whether this positive evidence enters certification scope is a management/CTO adjudication question (corroborating-transport execution + analyst judgment would ordinarily be required); this lane records the byte-layer facts only.

No product mutation. No binding execution claim.
