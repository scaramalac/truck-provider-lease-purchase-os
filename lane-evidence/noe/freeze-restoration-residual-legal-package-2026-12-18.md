# NOE — freeze restoration residual: legal-package manifest still differs (2026-12-18)

Urgent correction to the byte-exact restoration claim.

Independent check at integration tip after `2b46dc2f` shows exactly one remaining non-lane-evidence difference versus pre-violation commit `29767330fe834956428afd5abb8e68cc691c22fc`:

```text
legal-package/phase11-legal-document-manifest.json
```

That file was changed by violation commit `87cb4ec5` (`implement canonical contract applicability and economics artifacts`). The residual change is byte-identical to the violation delta: TP-LP-010 security-escrow metadata changed from operative/binding-agreement treatment to reference-only/non-execution treatment.

Certification consequence: restoration is **not yet byte-exact across the full violation surface**. CTO must either:

1. restore this file too and publish corrected byte-exact evidence; or
2. explicitly adjudicate that `legal-package/` is outside the freeze/violation reversal scope and separately ratify or batch-review this residual.

Until one of those is recorded, Release Tester must continue to hold replacement base capture. A base captured now would silently import an unadjudicated H-series legal-manifest mutation.

Verification command shape used:

```text
git diff --name-only 29767330 origin/devin/phase11-ancillary-election-consent -- app lib db tests scripts docs/evidence legal-package package.json package-lock.json .github
```

Result count: `1`, the file above.
