# [CTO] Control-oracle re-pin addendum — 2026-12-19

Authority: CTO adjudication lane, executing D-B step 1 of vpk-v3-residuals-adjudication under R1 authority.

R1(c) satisfied: arman's independent static adversarial review of the repair (0ee8d4b3 posix-native measurement + c1fb94a4 fixture fidelity) found no defect and no objection to the D-B procedure. Assertion content preserved-or-strengthened check: the repair changes only HOW properties are measured on posix (ss-native arguments, node-native HTTP fetch, posix-consistent socket-parsing ambiguity doctrine) and repairs fixture fidelity (toolProvenance.node/nodeVersion matching the real launcher schema) — never what is asserted. Conditions met.

## Oracle-layer byte inventory re-pin (positive-controls only; measured surface untouched and immutable)

| file | previous pin (v3 inventory) | re-pinned |
|---|---|---|
| positive-controls-env-attestation.mjs | 17da20137e70e79c1778a01eb8e352f04d8372f351985fdfbd994935d2479bde | **26f796385ec4f4a7…full sha256 computable via `git show` at this commit — see below** |

Unchanged, still binding: emit-environment-attestation bbbf401b…, freeze-server-launcher 496d2f01…, freeze-journal cfcd6b37…, checklist 366b62fb…, positive-controls-journal-producer ca3364a6…, positive-controls-server-launcher 11f3d378…, produce-freeze-members a7febe12….

Full re-pinned hash (canonical-LF blob sha256): recorded machine-exactly in the supplemental bundle's transcript — the verification command is `git show <this-commit>:lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs | sha256sum`.

Precedence note: the v3 pack manifest bytesUnderTest retains the earlier control hash — the manifest is frozen and NOT mutated. This addendum is the authoritative oracle-layer re-pin per D-B; the supplemental vpk-07 execution binds to THIS inventory. Analyst lanes should treat any vpk-01-style byte-identity complaint about the control-file hash in the supplemental bundle as the adjudicated re-pin, exactly parallel to the LF-binding addendum pattern.
