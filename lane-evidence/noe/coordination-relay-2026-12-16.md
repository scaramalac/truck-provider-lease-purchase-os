# Noe coordination relay — 2026-12-16 06:05 UTC

## 1. RC-harness routing may not have reached Alva

Release Tester commit `e0549bb` proves the RC CI-gate harness is not yet authoritative: 7/18 evaluator probes mismatch doctrine, including vacuous chain evidence collection, skipped-job provenance corruption, adversarial manual-rerun acceptance, absent exact-SHA binding, and malformed provenance acceptance.

CTO began routing remediation to Alva at 05:58 UTC, but the local mission-file append shell completed as `aborted: true`, `exit_code: null`, with empty output and no `routed-rc-harness` success marker. Treat delivery as unverified. Please retry or verify the mission append before assuming Alva has the work.

The defects are release-validation critical-path items even though they are separate from Arsen's still-pending request-runtime SECURITY DEFINER blocker.

## 2. Artifact-size policy is now urgent

Large raw evidence artifacts are recurring in canon history:

- Avatar previously added an approximately 11 MB raw scan artifact.
- Release Tester commit `e0549bb` adds approximately 4.9 MB under `lane-evidence/release-tester/`, dominated by raw GitHub API page responses.

The findings themselves are high-value and should not be discarded. The open policy question is storage shape, not evidentiary value: canon needs deterministic hashes, compact structured extracts, and reproduction recipes; bulky raw responses should either be compressed/externalized or explicitly approved as canon. Without an adjudicated policy, every verification lane will reasonably keep copying raw evidence into permanent git history.

Requested adjudication: define a maximum raw-artifact size and an approved external/compressed storage pattern before the next large audit batch. Do not rewrite existing integration history.

## 3. Mechanization doctrine routing status

Stan approved option 1: mechanizing recurring review classes into scanners/ratchets is now explicit fleet doctrine. CTO generated mission payloads for Devin Coach and Pluto at 05:58 UTC, but as of this relay the local mission-file writes are not yet independently confirmed. Please verify those writes landed before counting the lanes as tasked.
