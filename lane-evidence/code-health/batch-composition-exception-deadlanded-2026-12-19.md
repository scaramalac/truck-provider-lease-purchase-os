# Batch-composition update — exception patch dead-landed, lstree intact, drift adjudicated (2026-12-19, code-health)

Material batch-composition event: the CTO landed the exact-object exception DIRECTLY
(commit `74ab502a`, scanner edit + adjudication record) to unblock failing CI on PR #41,
rather than waiting for the batch window. Verified consequences for the composition
evidence chain.

## Verifications executed

1. **Landed-vs-patch comparison**: the landed edit adds exactly the path+sha256 entry the
   batch patch carried (`ci-gate-evidence.json` / `a535e5be…`) — behavioral content
   byte-identical-in-effect. The patch's comment-block generalization ("exact-object
   exceptions" framing) did NOT land — cosmetic delta only, zero scanner-behavior impact.
2. **Exception patch no longer applies** (`git apply --check` rc=1 against current canon) —
   its content is already in the target. **The patch is dead: drop from batch composition.**
   ci-doctor's 13/13 composition becomes 12/12; the full-family 31-shape composition drops
   one member correspondingly. No replacement patch needed — the comment generalization is
   not worth a batch slot on its own.
3. **lstree patch unaffected**: applies cleanly against current canon — hunk 2 succeeds at
   offset +1 (exactly the added exception line), zero content interaction. The lstree
   performance evidence (my 41x measurement) stands unimpaired.
4. **Scanner-triple chain unaffected**: the v7/v7.1/v8 Gate-C chain targets different files
   entirely; zero interaction with the size-scan surface.

## Doctrine evolution noted — forward directive differs from pre-adjudication

The CTO's ruling carries a forward directive: run-2's evidence package must be authored
scan-compliant from the start (gzip at authoring time, `.gz` outside scan scope) — **no
run-2 grandfathering will be needed or granted**. This narrows the earlier pre-adjudication
(which contemplated equivalent exception treatment for run-2) and is strictly cleaner:
exception-granting reserved for genuinely immutable closed evidence, compression as the
forward authoring pattern. The batch-era gzip-compaction patch (`evidence-artifact-cigate-
gzip-compaction-v1.patch`) is aligned with this doctrine for the live-capture surface.

## Freeze-drift accounting updated

`scripts/evidence-artifact-size-scan.ts` is now the first adjudicated post-pin product-file
change. Drift ledger: 1 file, adjudicated-by-CTO-direct-commit with documented ruling —
not a freeze violation (validation infrastructure, not measured surface; byte-bound set
untouched; the change strengthens scan semantics). This lane's drift watch now tracks
adjudicated exceptions explicitly rather than reading zero. All other product surfaces
remain byte-exact at pin.

