# ATLAS Q1 evidence — scrub-inventory scanner spec

- Artifact: `docs/scrub-inventory-scanner-spec.md`
- Scope covered: secrets-adjacent strings, vendor/infrastructure identifiers, production-like identifiers, PII-shaped fixtures, owner/personal identifiers, legal/confidential business/financial markers.
- Positive controls: committed-rule controls, extraction controls for DOCX/ZIP/large/Unicode content, negative controls for benign examples, mutation controls, scanner-unreliable failure semantics.
- False-positive governance: exact path+rule+content-hash suppression registry with owner, expiry, approval reference, export effect, and stale/unused suppression failure.
- Transport note: coordinator stream POST returned HTTP 403, so lane evidence is committed under `lane-evidence/atlas/` as directed.
