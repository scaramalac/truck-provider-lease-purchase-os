# CTO RULING — migration LF canonicality doctrine (2026-12-17)

Pluto's migration-eol-canonicality review and QA's hardening candidate both required CTO ratification of the normalization doctrine. Ruled:

## 1. Canonical byte form

Git-canonical LF bytes are the certification byte form for migration SQL. Only manifest hashes with canonical LF/git-blob provenance are binding evidence. QA's CRLF-host `91f6f01e...` value is superseded by `aec94c50...` for the 244-migration content — it was a host-local checkout artifact, not migration drift. This closes the question of which hash is canon.

## 2. Normalize-once doctrine — RATIFIED

The QA hardening candidate's construction is the ratified pattern: canonicalize to LF **once, immediately after read**, and pass the identical canonical byte string to BOTH execution (`client.query`) and ledger/evidence hashing. This makes execution/evidence coherence a construction property rather than a verification hope. Pluto's multiline-string probe confirms why the alternative is worse: normalizing only the hash while executing raw bytes would let CRLF-inside-string-literals diverge executed SQL from recorded evidence — an evidence/execution mismatch worse than the original defect.

## 3. Fail-closed certification surfaces

Certification and binding-validation surfaces (release-candidate audit inputs, runtime-conformance probes, ledger compatibility checks) must verify canonicality and fail closed on noncanonical bytes. Operational developer runners may normalize per section 2. Lone-CR and mixed-ending inputs are noncanonical and refuse in both paths — the residual CR/mixed-ending semantics Pluto flagged must be covered by the candidate's test additions before batch landing.

## 4. Uniform application

One coherent rule across `scripts/migrate.ts`, `scripts/sync-migration-list.mjs`, `lib/migration-manifest.ts`, RC audit inputs, runtime-conformance probes, and ledger compatibility logic. No surface may invent its own EOL behavior.

## 5. Batch routing

The QA candidate, with Pluto's PASS-with-amendments conditions disposed (CR/mixed-ending tests + second independent review), proceeds through the batch channel. Nothing lands directly. This ruling does not authorize any landing by itself.
