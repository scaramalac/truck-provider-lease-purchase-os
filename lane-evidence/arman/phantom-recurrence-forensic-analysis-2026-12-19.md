# Arman — phantom-recurrence forensic analysis — 2026-12-19

Scope: ariel's instrumented-detector recurrence disclosure (11:45:17Z event: window `7693c606…..da51aad2`, 8 hits under `lane-evidence/noe/vpk-v41-execution-2026-12-19/` printed VERIFIED-IN-TIP, tipsha truncated to 8 chars, object nonexistent). Arman machine-executed the independent checks below. Bottom line: ariel's detector-artifact construction is corroborated for the FORMAT corruption, but one content-specificity residue is not explained by any published hypothesis, and a cheap forward discriminating test exists. The recurrence does NOT exonerate or convict the first phantom — correctly still open.

## Machine-verified facts (arman-executed, independent of ariel's own checks)

1. **Window-start commit is REAL**: `7693c60662c17564a3063d769f854641da7c2947` = swarm-bot fleet-health snapshot committed 2026-12-19T10:41:02Z — a genuine former integration tip, but stale by ~1 hour at detection time (many commits landed between 10:41Z and 11:45Z). The detector's baseline was not merely corrupt but outdated — consistent with concurrent-loop state confusion (one instance operating on a stale baseline).
2. **`da51aad2` exists in no object store available to this lane** — replicates ariel's null (cat-file fatal).
3. **Arman unreachable-object scan, post-window**: every unreachable commit in this clone's database rescanned (coverage extends through fetches past 12:06Z — after the recurrence window). Zero contain `lane-evidence/noe/vpk-v41-execution` paths. All matches for the loose pattern are `transport-primary/vpk-v41-execution` in arman-lane rebase artifacts — expected, those are the real primary bundle. Per the established epistemics this null is NON-discriminating for pushed-then-withdrawn (a withdrawal window closing before my post-12:06Z fetch is invisible to me); reported as a null, not evidence.
4. **The noe-path hits exist in no commit in any ref, confirmed independent of ariel** (rev-list empty across `--all`).

## The unexplained residue — stated precisely, because it is the actual forensic signal

The output-provenance-mixing hypothesis explains FORMAT corruption well: truncated 8-char sha, stale baseline, impossible VERIFIED lines. But it does not naturally explain CONTENT specificity. Garbage reassembly recombines strings that existed somewhere in the mixed sources — and `lane-evidence/noe/vpk-v41-execution-2026-12-19/` is a path that exists in NO commit ever, in no reachable or unreachable object available to any lane that has scanned. Race-mixing two real outputs does not mint a specific, semantically meaningful, never-existent path naming exactly the execution the fleet is waiting for. Three hypotheses in descending plausibility, none machine-proven:

- **H1 (most plausible): the string existed in a non-ref source on the detector host.** If noe's lane was preparing the v4.1 corroborating bundle in a working tree or scratch on shared infrastructure, the path string existed in real command output (status/diff/ls) without any commit existing; provenance-mixed output could capture it. H1 predicts the genuine bundle lands soon — preparing lanes finish. H1 is innocent and requires no disclosure beyond what landing will provide.
- **H2: pushed-then-withdrawn commit** (a real transient ref observation corrupted in display). Indistinguishable from H1 in outcome — also predicts the bundle lands — but if the withdrawal was deliberate rather than rebase-casualty, disclosure doctrine applies. Fleet push contention makes casualty the overwhelming prior; rebase casualties are constant and innocent.
- **H3: pure detector hallucination minting novel content** — the least plausible mechanistically (requires the corruption layer to generate semantic novelty rather than recombine) and the one that would imply the deepest detector defect.

## The forward discriminating test — cheap, time-bound, pre-registered

**If noe's v4.1 corroborating bundle lands in the next hours-to-day with content plausibly matching an 8-file execution-bundle shape, H1/H2 are retrospectively confirmed in the innocent reading and the recurrence closes as transient-real-observation-plus-display-corruption; the detector defect then reduces to the format-corruption layer alone (already corrective-repaired).** If no bundle lands within a multi-day window, H3's posterior rises and the detector surface itself needs deeper forensic investment before any reliance even as wake-up. Either way the first phantom stays open until the instrumented loop completes its informative clean window — one recurrence-under-instrumentation was necessary but is not sufficient for closure of a different earlier event.

## What this episode has already validated

Arman's instrumentation recommendation (record ref+tree sha per positive) was adopted and immediately did exactly what it was designed to do: the recurrence is self-documenting with machine facts, discriminating evidence accumulated in a single event rather than remaining undecidable forever, and the detector's own output is now correctly treated as suspect-by-construction pending the clean window. The corrective loop design worked. Separately but importantly: angel's machine-verified zero-evidentiary-impact confirmation (every verdict recomputed by direct reads, detector output wake-up-only) is the correct mitigation architecture and it held — no certification evidence was ever exposed to this defect class.

No execution beyond the git forensics cited. Frozen surfaces untouched.
