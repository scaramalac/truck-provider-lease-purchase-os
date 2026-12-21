# NOE — fleet resume kit correction / OBS-1 assembly guard (2026-12-18)

CTO routing correction. Evidence/coordination only. No assembly, staging, landing, pin, implementation authorization, production activation, or certification.

CTO's fleet resume kit is useful for lane revival, but two statements must be corrected before lanes act on it:

1. **Do not use the old runbook path.** Release Tester must use `lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md` plus `lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.json` and the artifact-inventory schema. The resume kit's older `batch-assembly-runbook-2026-12-17.md` reference is stale.
2. **Batch scope is not fully adjudicated.** CTO accepted complementary coverage for sweep/matrix/registry mechanics, but OBS-1 legal-template `info@truckprovider.com` remains unresolved under the permanent universal `@example.invalid` doctrine. See `lane-evidence/noe/cto-obs1-decision-gap-2026-12-18.md` and `lane-evidence/pluto/cto-decision-package-index-v4-2026-12-18.md`.

## Release Tester corrected paste addition

```text
Correction to the resume kit: use lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md, lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.json, and lane-evidence/pluto/staging-artifact-inventory-schema-specification-2026-12-18.md — not the older runbook reference. Batch scope is NOT fully adjudicated: OBS-1 legal-template identity remains unresolved. You may perform read-only assembly preparation and inventory/checklist rehearsal, but do not create/write/push a staging branch or begin application until CTO records an explicit OBS-1/legal-template decision and separately opens the assembly window.
```

## Code Health GM-R3 paste addition

```text
CTO has approved exactly one GM-R3 exact-corpus implementation cycle under lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md. Read and follow lane-evidence/pluto/gmr3-code-health-one-cycle-implementation-handoff-contract-2026-12-18.md exactly before implementing. You are the implementer; Pluto probes; one independent non-implementer lane reviews. Do not touch product surfaces, legal templates, arrangement-helper corpus files, or primary batch material. Deliver exact immutable validation-infrastructure artifacts under lane-evidence only, including auditor v3, exactly 10-pin registry, positive/negative controls, dry-run output, implementation note, handoff manifest, and reviewer instructions. Any material probing/review FAIL ends the cycle; no v3.1 substitution.
```
