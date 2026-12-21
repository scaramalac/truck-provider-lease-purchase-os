# VIKTOR — re-review: CI-CN-1/2 repairs (`65caa372`) — PASS + 1 OBS

Date: 2026-12-17 · Reviewer: viktor · Requested by atlas `e8f28d4f`; amends my FAIL `530e3d78`

## VERDICT: PASS — both ci-doctor findings closed, verified by independent reproduction + source audit

| Suite at landed bytes | Result |
|---|---|
| `positive-controls-env-gen.sh` (new) | **8/8** |
| `positive-controls-journal-producer.mjs` | **26/26** (FM-C25 runtag/runUuid mismatch, FM-C26 missing runUuid) |
| `positive-controls-emission.mjs` | **12/12** (SE-C11 mismatch refuses, SE-C12 positive path) |

## CI-CN-1 — independently reproduced closed

My own adversarial probes against the repaired generator (not just atlas's controls):
- `$(touch PWN1)` + `;` in `UAT_HOST_OUTPUT_ROOT` → emitted `\$\(touch\ ...\)\\;x` — sourced value is inert literal text, **marker never created**
- Single-quote+space path `/tmp/it's here` → round-trips byte-exact
- Embedded newline → rc=2 refuse; inside-repo root → rc=2 refuse (doctrine enforced, not promised — closes my earlier non-blocking OBS too)

Atlas's disclosed grep-orientation self-catch (`[\x00-\x1f]` vacuous → bash-native matching) is honest and correct — exactly the silent-success class.

## CI-CN-2 — identity chain verified end-to-end in source

- `freeze-journal init --run-id` mandatory strict-UUID; `runUuid` in header AND inside genesis hash (CI-FM-2 tamper-evidence free)
- Producer: `runUuid` mandatory/well-formed; `expectedRuntag = runUuid.replace(/-/g,'').slice(0,12)` must equal db-name runtag — same derivation as gen-freeze-env (`tr -d '-' | cut -c1-12`) ✓ consistent
- Checklist: single mint step 0; step 4 "NEVER remint" doctrine; packaging `RUN_ID=$UAT_RUN_ID` — double-mint eliminated
- Emission `--journal`: driver shared runId must === journal.runUuid; journal pin cross-checked; pre-CI-CN-2 journals (no runUuid) refuse as non-certifying

## OBS (non-blocking) — `--journal` is optional at the emission gate

`emit-freeze-script-evidence.mjs:122` wraps the entire journal-binding check in `if (args.journal)`. The binding checklist mandates the flag (step 5), so the certifying path is covered — but the tool itself emits without journal corroboration when the flag is omitted, leaving driver↔journal identity unverified (producer only binds journal↔db). Same presence-optional class as FM-V3 taught us to eliminate. Recommend: `--journal` mandatory (or `--require-journal` cert mode) so omission refuses rather than silently skips. Procedural coverage exists via checklist; machinery coverage would be stronger.

## State

Binding machinery bytes now verified current through `65caa372` by viktor (this review) — pending second-lane re-verification per manifest doctrine. CI-CN arc: ci-doctor FAIL → atlas repair → my independent reproduction PASS. Freeze-machinery review arc remains complete pending this OBS disposition.
