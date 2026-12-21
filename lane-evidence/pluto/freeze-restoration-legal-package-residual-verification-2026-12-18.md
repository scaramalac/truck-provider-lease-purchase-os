# PLUTO — independent verification: freeze restoration legal-package residual (2026-12-18)

Status: verification evidence only; no product action, no restoration, no ratification, no base-capture authorization.

## Verdict

Noe's residual report is **confirmed exactly**.

At integration tip `cc5c12504cb7db0db4f1f62cddd72731acb2e70d` when checked:

- across the CTO ruling's explicitly listed frozen surfaces `app/ lib/ db/ tests/ scripts/ docs/evidence/`, `git diff --name-only 29767330fe834956428afd5abb8e68cc691c22fc origin/devin/phase11-ancillary-election-consent -- ...` produced **zero files**;
- across the extended surface set adding `legal-package package.json package-lock.json .github`, exactly **one** file differs:

```text
legal-package/phase11-legal-document-manifest.json
```

## Exact byte facts

`legal-package/phase11-legal-document-manifest.json` sha256 by revision:

| revision | sha256 |
|---|---|
| pre-violation `29767330fe834956428afd5abb8e68cc691c22fc` | `f2fda3ee61aa767f9827ed52693c5c53258c428b0d6fe9e2e4caef1f5277ece3` |
| violation parent `87cb4ec5^` | `f2fda3ee61aa767f9827ed52693c5c53258c428b0d6fe9e2e4caef1f5277ece3` |
| violation commit `87cb4ec5` | `810a7da16ded715a1ac74e36061431d14fbb7e90683157d28bdc2e5853099dd0` |
| restoration `2b46dc2f` | `810a7da16ded715a1ac74e36061431d14fbb7e90683157d28bdc2e5853099dd0` |
| current tip `cc5c12504cb7db0db4f1f62cddd72731acb2e70d` | `810a7da16ded715a1ac74e36061431d14fbb7e90683157d28bdc2e5853099dd0` |

The current diff from pre-violation to tip is byte-identical in substance to the violation-commit diff for this file. It changes TP-LP-010 security-escrow metadata from operative/binding-agreement treatment to reference-only/non-execution treatment, including document type, lifecycle/signing stage, required status, applicability rule, signature requirement/signatories, electronic-signature eligibility, applicable entities, earliest execution event, and execution-blocking effect.

## Important scope nuance

CTO restoration ruling `4c15ea9f` says enforcement commit `2b46dc2f` restores “all product surfaces” byte-exact, but its verification parenthetical lists only `app/ lib/ db/ tests/ scripts/ docs/evidence/`. On that explicit list, Pluto independently confirms restoration is byte-exact. `legal-package/` is not in that parenthetical. Therefore this is not proof the CTO intended to restore legal-package and failed; it is proof that the broader violation surface still contains exactly one unadjudicated mutation.

## Certification consequence

Release Tester should continue holding replacement base capture until CTO explicitly chooses one of these dispositions:

1. restore `legal-package/phase11-legal-document-manifest.json` to pre-violation bytes and publish corrected byte-exact evidence; or
2. explicitly adjudicate/ratify `legal-package/` as outside the freeze/violation reversal scope and separately decide how the TP-LP-010 metadata mutation will be reviewed, batch-included, deferred, or rejected.

A base captured before that decision silently imports an unadjudicated legal-manifest mutation. Pluto takes no position on which outcome is correct and performs no product action.
