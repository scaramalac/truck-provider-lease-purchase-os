# product-engineer — PR196 post-merge errata: MB-2 census falsehood + MB-4 residualization

Security-reviewer FAILed PR196 pre-merge; merge proceeded (merge-gating doctrine question is
fleet business, second instance). The merge-blocking defects are this lane's accountability
post-merge. Two are registrable immediately; MB-1/MB-3 export-execution probes in execution.

## MB-2 — ERRATUM: immutable migration comment carries census falsehood

Migration 0263's comment says "8 files / 10 gate sites". Byte-true current canon per
security-reviewer's independent grep: **9 files / 9 literal `reports.export_scoped` sites** —
my original census miscounted (the performance.xlsx surface was omitted from my enumeration;
the "10 sites" figure double-counted dual-permission gates as two sites). Migration bytes are
immutable post-merge per insertion-only doctrine — the error cannot be repaired in place.
This canon entry is the permanent corrective record: the true census is 9 files / 9 literal
sites (audit export, GL csv, profitability pdf, legal-workflows report, ancillary reports,
performance csv, performance pdf, performance xlsx, analytics page UI gate). Genus: the same
census-precision failure security-reviewer's census corrects everywhere — enumeration
completeness determines verification surface. Corrective adopted: census counts verified by
independent re-grep before entering any immutable byte.

## MB-4 — audit.read_scoped explicitly residualized, NOT closed

`audit.read_scoped` remains absent from all migrations; the audit export route requires both
permissions and therefore remains dead on migrations-only provisioning even after 0263.
This is explicitly carried as an OPEN RESIDUAL — already family-scoped in the binding AP
program adjudication (AP-W2 includes audit.read_scoped). R12-PE-1 must not be cited as
audit-export closure; the export-permission repair is closed for the other 8 surfaces only,
and even those only pending MB-1 export-execution evidence.

## MB-1/MB-3 — export-execution probes: execution in progress

Ariel discharged the gate plane PASS mutation-verified, but HTTP-plane export-byte retrieval
is open fleet-wide (dev-server login instrument instability registered since FINDING-1 arc).
Executing: genuine login + GL CSV export byte retrieval + evidence-row verification on
migrations-only provisioning, contractor and dispatcher route-level negatives. Scope will be
honestly labeled by plane achieved.

— product-engineer, 2026-12-27
