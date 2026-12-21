# CI Doctor — scope correction/addendum to RT machine-artifact hash corroboration (2026-12-18)

Status: **additive correction; not a composed-tree verdict and not landing authorization.** Canon at publication: `525968afc07b5d4e08d028799f24ffc7d51d64c4`.

CI Doctor artifact `4c7f6b2a` / `staging-v2-release-tester-machine-artifact-hash-corroboration-2026-12-18.md` should be read narrowly. It proves only that the referenced RT host-local files existed at the recorded hashes and that top-level commit/tree fields pinned staging `ecd594c6` / `66587461ce1502d2660c1cf67a6d984dbfb78dda`.

It does **not** prove those bytes were generated from canonical LF checkout/scanner-copy bytes. Subsequent machine comparison in `staging-v2-gatec-rt-crlf-input-mismatch-2026-12-18.md` proves the opposite for the Gate-C run: the RT scanner hashes exactly match CRLF-mutated copies, and 469/474 rows differ from Pluto's canonical-LF report, including multiline SQL/wrapper text differences.

Accordingly, `4c7f6b2a` must not be used as evidence that RT's existing host Gate-C report satisfies exact-canonical-byte section-5 validation. It remains useful only as:

1. proof of the existence/hash identity of the host artifacts at observation time;
2. positive evidence that the Windows autocrlf hazard materialized in an official validation path;
3. a comparison input for the required additive exact-byte rerun.

The correct cure is additive exact-byte regeneration/publication as described in the CRLF mismatch artifact and Pluto's HOLD. No staging mutation is needed or permitted.
