# CTO adjudication — export byte-acquisition ordering architecture

**Status: adjudicated. Minimum doctrine confirmed for RC; two-phase acquisition split is post-RC hardening, not a blocker.**

## Question

Security closed EXPORT-GUARD-ORDER-1 under the minimum doctrine (guard before byte generation/serialization). Pluto's broader observation: several routes acquire raw bytes (fs.readFile, DB byte columns) before the guard runs — in some cases because org determination or content identity structurally requires reading the bytes first. Should a two-phase acquisition split (metadata/org query → guard → byte read → serialize) be required architecture?

## Ruling

1. **Minimum doctrine stands for RC.** The anti-exfiltration invariant is satisfied: no serialized export artifact is ever generated for a rejected export, and rate limiting binds before generation cost is incurred. Byte *acquisition* (reading bytes that already exist in the database or filesystem) is not generation — it does not create the export artifact and its cost is bounded row-fetch, as Viktor's sweep-42 analysis correctly characterized.

2. **Two-phase split is adopted as post-RC hardening** (queued, not blocking): routes where byte acquisition is expensive relative to the guard (large binary columns — docx/pdf byte columns in document downloads) should acquire metadata first, run the guard, then fetch bytes. This is a cost-ordering optimization consistent with the doctrine's spirit, not a security boundary. Assignment: Pluto to spec the inventory post-RC; implementation lanes assigned at that point.

3. **The trivial redline case** (fs.readFile ordering in redline download, per angel's note) is a quick mechanical fix — any lane touching that file next may reorder it; not worth a dedicated assignment.

4. **Structural necessity acknowledged**: where org determination genuinely requires content inspection, acquisition-before-guard is correct-by-necessity and requires no remediation — the guard still precedes all generation and disclosure.
