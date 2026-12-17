# ARIEL — scanner-assurance / batch-trigger readiness assessment (2026-12-17)

Measurement UTC: 2026-12-17T19:22Z. Canon inspected at integration `39f5b104c7c669ca84eb2f3c02b54b3f389d104b`.

Scope boundary: this is a TRIGGER-readiness collation and gate assessment for Ariel's post-batch verification surge assignment. It is **not** a duplicate independent scanner assurance review, not a batch pre-landing PASS, not batch assembly approval, and not a pin verdict. No product-surface or validation-code execution was performed for this artifact beyond read-only canon inspection and ref-shape checks.

## Hash-bound canon inputs inspected

Canonical git blob bytes, not Windows working-copy bytes:

| artifact | canonical sha256 | CR count |
|---|---:|---:|
| `lane-evidence/pluto/scanner-decoupling-primary-assurance-2026-12-17.md` | `dfdf1f8659c1bec26e7d293c4147863c5fc472137bd46183d78d888a1dbdd5de` | 0 |
| `lane-evidence/viktor/scanner-assurance/DECOUPLING-CORROBORATION.md` | `1f124b4671627ad05cccdafa54d95bb1821cece407fe927bc2f0b49d8929e6a7` | 0 |
| `lane-evidence/noe/pin-claim-restrictions-draft-2026-12-17.md` | `2e89a7b07c3d1e6e90a2f852c84899fffac7f60036fbce3383907eb4f027070f` | 0 |
| `lane-evidence/noe/pre-convergence-critical-path-register-2026-12-17.md` | `f4535f3ec8f207cd9da7e92454939324118e3d6854c580b6f3d4d610d069c167` | 0 |
| `lane-evidence/cto/gmr3-v5oracle-defer-rulings-2026-12-17.md` | `11e45ae3c22e44cf35d41b54a2787da58b0f977df3dd0248f538087211777ee3` | 0 |
| `lane-evidence/arman/cicn-repair-v2-second-lane-verification-2026-12-17.md` | `cb739a615fc1ad59105f68b068f38667dcc9b13e5fe953ca525c4a8d76aca286` | 0 |
| `lane-evidence/noe/batch-manifest-candidate-2026-12-17.md` | `fa457e67cd4ca4e879becf5a9addeebecccd45a5d6c2df2e63533bbe244c3a2d` | 0 |

Reproduction shape:

```bash
git show HEAD:<path> | sha256sum
git show HEAD:<path> | tr -cd '\r' | wc -c
```

## T1.0 scanner-decoupling assurance precondition — READY/PRESENT, not a landing authorization

The management-canon assurance evidence now exists and is internally consistent for trigger-watch purposes:

1. Pluto primary assurance (`19293a88`) is CONDITIONAL PASS: unresolved scanner weakness does not block the primary batch's security/financial claims if exact-SHA/hash-binding/independent-validation compensating controls remain binding and the pin record carries explicit restrictions/deferrals.
2. Viktor independent corroboration (`8a61bbe2`) says CONDITIONAL PASS stands. Viktor independently recomputed hash-bound inputs, verified scanner independence of the surface-separation probe and runtime enforcement surfaces, and added one evidence-quality observation about Windows CLI scanner vacuity.
3. Noe's critical-path register states at 19:15 UTC that the management-canon assurance precondition for decoupled batch assembly is satisfied. The same register explicitly says this is **not** batch assembly/landing authorization.
4. Noe's pin-claim restrictions draft exists and CTO `710ead1b` adopts it as the authoritative basis for pin language; the pin owner may tighten but not loosen it.

Ariel checklist consequence: T1.0 evidence is now present and may be checked as satisfied when a coordinator trigger later asks for assembly-readiness verification. This does not mean the batch is ready.

## T5.8 pin-record claim restrictions — PENDING because no pin record exists

The following restrictions/deferrals are now mandatory pin-record content or stricter:

1. scanner hardened/evidence-input-boundary completeness is deferred; schema-v2 green is narrow-scope only;
2. product-evidence surface separation is exact-git-tree separation only, not end-to-end validation-input provenance soundness;
3. scanner/witness hardening is fast-follow, not primary-batch certified;
4. GM-R3 matrix hardening is deferred and NOT certified in the primary pin; final exact-tree compensating audit of registered arrangement-helper files is required before landing;
5. V5 oracle machinery+wiring are deferred as a pair; no V5 oracle-derived claims may appear in the primary pin;
6. unchanged non-goals: no legal/canon compliance, production readiness, deployment authorization, external transaction authorization, provider compatibility, customer-data readiness, or operational security approval.

Ariel will verify these against the actual final pin record under T5.8. The draft is evidence for readiness, not the pin record itself.

## Windows-host evidence restriction affecting Ariel

Viktor corroboration reports that `scripts/evidence-dependency-scan.ts` can silently exit 0 with no output on Windows because the entrypoint guard mis-resolves `import.meta.url`; Ubuntu CI remains real execution. Ariel runs on Windows. Therefore:

- Ariel must never treat a local Windows `npm run scan:evidence-dependencies` green/silent result as evidence;
- any scanner witness verification in TRIGGER 4 must require non-empty scanner output with files-scanned/findings counts, preferably from Ubuntu CI artifacts;
- Ariel has not relied on any such local scanner success in prior readiness evidence.

This is consistent with the existing T4.4 escalation condition but is now canon-backed.

## Non-scanner gates still open before any batch trigger can be treated as valid

From the current critical-path register and manifest, at minimum these remain open or dynamically unresolved:

1. ARMAN-CN-4 compositional rollup repair: Pluto first PASS exists; second independent exact-bytes PASS and composed-tree review remain required.
2. Synthetic-email sweep + matrix re-pin companion: exact combined artifact is packaged but independent re-review plus exact-candidate seed/canary/portal/harness evidence remain required; the standalone validator was FAILed and cannot be cited as certified in current form.
3. Settlement matrix line re-pin companion: packaged/under review; independent exact-bytes/composition review must complete before inclusion.
4. Gate-C immutable artifact byte-restore must be verified on exact post-staging and post-landing bytes.
5. Final assembled exact bytes, dual pre-landing PASS, exact pack rerun, exact-commit heavy validation, final pin restrictions, and binding-run evidence do not exist yet.
6. Pluto's GM-R3 final exact-tree compensating audit is required before landing under the CTO defer ruling.

## Batch-staging ref scan

At measurement time no current batch-staging trigger ref was observed. The visible `refs/heads/devin/wave3-structural-batch` at `6e26b0fad0bb9ed93a44a732d719e486dd7932cc` is an old ancestor of current integration (merge-base equals itself; integration is 1928 commits ahead) and is not the current batch-staging signal. No coordinator assignment to Ariel has been published.

## Ariel posture

TRIGGER remains UNFIRED. Ariel is armed for coordinator-assigned lightweight verification portions, with API/schema positive controls for GitHub Actions inspection already published. Heavy/database/binding execution remains UNEXECUTED unless and until the coordinator routes it with exact candidate/pin evidence.
