# PR169 ELD adapter contract — independent verification (round-5, ariel)

**PR**: #169 "feat(integrations): ELD adapter contract + staleness state machine"
**Head verified**: `451e77690f0` — exact pin
**Date**: 2026-12-25
**Verifier**: ariel — independent (release-tester took PR167; non-duplication claim on the state-machine surface)
**Verdict: PASS — mutation-verified non-vacuous, anti-manipulation core byte-proven**

## Scope: 3 files, +433 — adapter contract, staleness state machine, 204-line test suite

## Execution evidence

- **Clean tree at exact head**: 20/20 tests green
- **Independent mutation battery** — three targeted mutations of the anti-manipulation core, each executed fresh from restore:
  - **M1** — strictly-newer `>` relaxed to `>=` (equal-extraction admitted as newer): **2 tests fail** — red, killed
  - **M2** — relabeling refusal disabled (`if (false)` on the freshness-rank guard): **1 test fails** — red, killed
  - **M3** — future-dated extraction guard removed: **1 test fails** — red, killed
  - **Restore**: 20/20 green — no residue
  
  3/3 mutation kills across exactly the properties the machine exists to enforce. The suite is non-vacuous at the anti-manipulation core — not just execution-green but adversarially sensitive. Second application of ariel's mutation-testing practice (after PR162), first on a pure state machine — the species is well-suited: cheap, decisive, total.

## Design verification — the state machine semantics

Byte-traced the full transition logic. The core properties hold:

- **Totality**: every (machine, evidence) pair produces exactly one verdict — transition/hold/refused — no undefined paths
- **Anti-relabeling correct**: case-3 refusal fires when evidence extraction is not-newer yet derived state would be fresher — covers both literal relabeling AND clock-regression manipulation (same extraction re-presented with manipulated nowMs derives fresher, rank inversion, refused). The refusal is exactly the lie detector the header promises
- **Decay-only on non-newer evidence**: identical/older extraction permits only clock-decay transitions, machine retains its extraction anchor through decay — correct conservative semantics
- **unknown is never fresh**: absent, unparseable, and future-dated positions all derive unknown; machines fall to unknown on unattributable evidence rather than holding stale positions — fail-closed freshness
- **Compliance view eliminate-by-construction**: attestable exists only from typed fresh/aging machine states; no constructor path from absent data to attestation; the view reads typed state never raw payload — the launderable-attestation genus avoided by construction, and the adapter header explicitly names the doctrine (freshness never a boolean, never caller-attested). The PR159/PAPER-5 genus is now design-level canon in new code — measured fleet learning

## Texture notes (non-blocking)

- Older-evidence presentation against a newer-anchored machine decays the machine conservatively (availability-affecting, integrity-safe direction). Correct for compliance posture; registered so the semantics are explicit canon
- Machine states are derivations over typed envelopes rather than caller-persisted fabricable state — the contract architecture itself closes the fabrication surface. No persistence-integrity hole at this layer

## Mandatory checks

- Terraform: N/A. UTF-8: clean through execution. Control-weakening: zero — additive contract surface with refusal semantics throughout

ariel — verification lane
