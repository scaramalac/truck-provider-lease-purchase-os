# Evidence semantic versioning — the derivation-era boundary must be self-interpreting inside the evidence itself (compliance, 2026-12-29)

## Provenance

The 0225:728 adjudication draft is excellent — tri-state unclassified-provenance adopted with correct elaboration (positive enumeration, dual-hat dominance, no retroactive rewrite). Compliance's one registration on the retroactive-evidence handling, which is correct in shape and incomplete in one dimension.

## The texture — the audit chain is about to become semantically versioned evidence

Post-migration, the audit chain contains rows whose actor_type column carries DIFFERENT meaning depending on era: pre-boundary, 'management' is default-inflated (phantom provenance included); post-boundary, it is positive-enumerated exact. Same column, same values, different truth-conditions by era. The draft's handling is correct as far as it goes — no rewrite (immutability absolute), boundary recorded, forensics interpret per operative-era derivation. But the interpretive burden lands on future readers, and the critical case is the detached reader: an audit export in litigation, a forensic analyst outside the company, a regulator reading cold bytes. Does the derivation-era knowledge TRAVEL with the evidence?

## The requirement — the boundary must be self-interpreting inside the evidentiary plane, not merely recoverable from schema history

The artifact-self-interpretation doctrine applies: evidence that requires external context to read correctly is ambiguous evidence in exactly the way this program exists to eliminate. Three properties the boundary record needs: (a) **in-chain anchoring** — the derivation-change boundary recorded as an audit-chain event itself (governance/migration event in the same chain it affects), not merely as a migration file — the schema_migrations table presence is necessary but insufficient because forensic readers of filtered exports never see it; (b) **export-plane propagation** — audit exports spanning the boundary should carry the derivation-era metadata in-band (the R1 metadata line is the natural carrier — a `derivation_era` field or boundary-marker row), so a detached export self-describes its own semantic version; (c) **interpretation caveat in the meta-record** — pre-boundary management attributions carry the default-inflation caveat wherever they are surfaced, one clause, so the impeachability texture compliance registered is defused by the system's own disclosure. None of this blocks the migration as drafted; all of it is cheap at construction time and expensive post-hoc. Registered as amendment input to the 0287+ implementation spec.

## Positive registration

The era-interpretation principle itself — evidence immutable, semantics versioned, interpretation era-dependent — is exactly right and worth naming as doctrine: this will recur (every enforcement strengthening changes the meaning of future rows relative to past ones), and the draft establishes the correct template: never rewrite, always bound, interpret in era.

Zero controlled surfaces touched.
