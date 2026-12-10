# KPI, Governance, Workflow, and Notification Systems

Status: synthetic-data implementation complete for the current development foundation. This document describes implemented controls and their limits; it is not legal approval, operational verification, audit completion, or production readiness.

## Operating KPIs

The Operating KPIs module uses source records in the development database and stores period snapshots through server-side actions. Metrics preserve methodology, numerator/denominator, source summaries, cohort or period boundaries, computed timestamps, and data-quality status. Missing or unsupported measurements display `insufficient_data`; the application does not substitute zero for missing actual operating results.

Implemented metric families include:

- lease completion and early-exit rates for mature synthetic cohorts;
- median weekly contractor net earnings and negative-settlement frequency from posted/corrected settlement source records;
- time to ownership, title-administration time, escrow refund-cycle measurement, and dispute-closure time;
- IFTA filing/payment deadline compliance and supplemental-insurance evidence currency;
- explicit insufficient-data states for maintenance-reserve sufficiency, load-decline rate, deadhead percentage, and post-title retention when authoritative source series or mature cohorts do not exist.

Snapshots support trend comparison and drill-down review. Management alerts are human investigation signals only. They must never be used for automatic punishment of contractors for rejecting freight, filing complaints, exercising contractual rights, or engaging in protected non-retaliation activity.

## Governance and compliance platform

The governance register separates documented policy, implemented software, operational control, independent verification, deficiency, corrective action, and legal approval. A control cannot be marked `verified` without evidence, enforced in both server actions and database constraints.

Implemented registers include:

- legal/compliance controls and control-event history;
- risk register;
- corrective actions with evidence-gated verification;
- regulatory change register;
- conflict-of-interest register;
- non-retaliation fields on contractor disputes;
- launch-readiness and evidence references.

Current statuses are intentionally conservative. They do not represent independent attorney approval, annual audit completion, operational verification, or regulatory compliance.

## Shared workflow engine

Workflow definitions cover onboarding, document collection, contract approvals, renewals, maintenance, payment monitoring, negative settlements, escrow funding/refunds/quarterly interest, complaints, equipment assignment/return, early payoff, lease completion, title transfer, regulatory reviews, annual audits, and corrective actions.

Workflow instances carry:

- assigned owner;
- trigger description;
- deadline;
- status;
- contractor or organization-level subject;
- escalation level;
- evidence reference;
- approval timestamp/user when completed;
- immutable workflow-event audit history.

Evidence-required workflows cannot be completed without a supporting document reference. This is enforced by server action validation and a database trigger. Escalation rules are stored as control metadata and are not automatic adverse-action mechanisms.

## Notifications

In-app notifications are real PostgreSQL-backed records linked where applicable to workflows or KPI alerts. Recipients can mark their own notifications read. Contractor actors are denied access to management notification rows by row-level security.

Email, SMS, and push integrations are adapter placeholders only. They remain disabled because external credentials and production infrastructure are not configured. The application does not claim production external notification delivery.

## Validation

Automated coverage verifies:

- migration presence and schema integrity;
- evidence requirements for governance verification;
- evidence requirements for workflow completion;
- contractor denial for management notification rows;
- KPI missing-data behavior and snapshot persistence;
- workflow, notification, and governance UI rendering through browser tests.

## Remaining gates

The following remain outside this synthetic implementation and require independent evidence before activation: attorney approval, regulator/agency verification, annual independent audit, actual operating-data integrations, production email delivery, managed object storage, real contractor enrollment, real financial transactions, real escrow movement, bank payments, binding contracts, and title transfer.
