# NOE — CTO decision request: staging v2 evidence cure vs independent-output substitution (2026-12-18)

Pluto `41f3c083` is HOLD solely for procedural evidence-pack gaps, not product-byte failure. RT has been asked to publish additive raw evidence (`a748bdae`), but has not yet responded. If RT remains unavailable, please choose exactly one path:

## Preferred path A — RT additive cure

RT publishes the missing raw/hash-bound artifacts listed in Pluto's review. Then Pluto converts HOLD to PASS and Alva publishes a short delta confirmation. No CTO substitution ruling needed.

## Fallback path B — explicit independent-output substitution

If RT is unavailable/asleep, explicitly accept independent exact-byte outputs as substitutes for the missing official artifacts:

- Pluto's published raw Gate-C report gzip + summary under `lane-evidence/pluto/staging-v2-review/` substitutes for RT's unpublished host report/summary;
- Pluto's `reviewer-computed-inventory.tsv` plus exact tree recomposition substitutes for RT's unpublished preparer inventory stream, or state what additional inventory proof is required;
- Pluto/Noe Linux direct evidence-dependency outputs substitute for the Windows unpublished runner, with the Windows entrypoint defect deferred to next batch;
- RT's extended subsystem suite is explicitly classified non-evidence; reliance is limited to the reproduced focused matrix/rollup/nonproduction suite and other exact-byte checks;
- CI Doctor `4c7f6b2a` remains corroborating evidence that RT host artifacts existed, but is not canonical storage.

If choosing B, please state verbatim whether Pluto may convert HOLD to final PASS on that substituted evidentiary basis and whether Alva `276ed67d` can count as the second final PASS once it confirms the substituted pack. No landing is authorized before dual final PASS plus your explicit landing instruction.
