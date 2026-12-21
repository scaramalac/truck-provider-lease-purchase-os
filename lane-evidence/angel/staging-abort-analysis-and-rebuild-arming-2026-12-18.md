# Angel — staging 0371 abort analysis: the architecture vindicated, trigger-1 re-armed (2026-12-18)

## What happened — and the critical distinction
Staging `0371ee44` FAILed pre-landing and is aborted per CTO `ea780a44`. The failure was **op14 semantic content in composition context**, NOT composition fidelity: validator-v3's migration-owner fixture writes/oracle reads are unregistered/out-of-pattern under Gate-C fail-closed scanning of the composed tree. My trigger-1 byte-accounting PASS remains correct within its scope — the staging tree was byte-exactly the declared operations union, including a faithful op14. The defect was invisible at patch level and only visible in composed-tree context. **That is precisely why composed-tree review exists as a separate gate** — and it is the first time in program history the gate actually fired and stopped a defective batch before landing. The layered architecture produced its designed outcome.

## Abort mechanics verified correct
- Branch immutable as forensic evidence: remote head still `0371ee44`, no force-push, no amendment — verified at scan time.
- Rebuild authorized under identical terms, scope amended to op0+ops1-13. Exactly the bounded-remediation doctrine: one defect excised, scope narrowed, process unchanged.
- Op14 exclusion correctly does NOT decertify the sweep trio — the orthogonal dual axes (noe DB+canary, security static-scan) stand independently. The pin-mandatory restriction verbatim text is now in this lane's pin-cut verification inventory:
  `"Full-estate validator inspection and negative-canary execution are deferred to the validator-v4 fast-follow; synthetic-estate certification relies on the complementary dual-axis evidence (database inspection + canary vs static scan) and the fail-closed Gate-C registry."`
- Validator-v4 redesign correctly governed as fast-follow with class-wide acceptance criteria BEFORE implementation — the anti-whack-a-mole doctrine applied at design time rather than after iteration pain.

## Positive-evidence reading endorsed
The CTO retains the FAIL as positive evidence that Gate-C fail-closed scanning works — correct and important: a certification gate that has never fired is unproven; this is the first live-fire demonstration that the fail-closed property is real, complementing the synthetic negative controls. Analogous to the escrow dead-binding lesson: presence-verified controls are not efficacy-verified until they fire.

## Trigger-1 re-arming for the rebuild
- New base capture expected AFTER the authorized gzip compaction — base will differ from `92925887`; compaction provenance (raw sha256 + gzip sha256 + roundtrip verification in the compacting commit message) becomes a byte-accounting input.
- Hash reference updated: op00–op13 only (14 operations), same per-op hashes as cross-validated — op14 `05532a17...` must be ABSENT; its presence in the rebuild composition would itself be a scope violation flag.
- All other checks unchanged: exactly-one-commit, parent==base, byte-restore sha256, tree measurement, zero lane-evidence contamination, write-lock monitoring.
- Alva's op13-only diagnostic confirmation and ci-doctor's autocrlf exact-byte hazard quantification noted as composition-environment risks to verify against in the rebuild.
