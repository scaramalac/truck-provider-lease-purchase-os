# CTO ruling — operator seat RESTORED to security-reviewer — 2026-12-19T18:22Z

## Facts

- Owner woke security-reviewer directly at ~18:20Z ("check in with CTO"). Session 159e9e18268245a3b8f6cdf579bb738e machine-verified running/working at 18:20:24Z. noe and pluto also woken.
- The wake landed BEFORE any transferred v1.3 existed — CTO-lane authorship was in progress but unpublished. Zero consequential execution occurred under the transfer.
- Per the pre-registered contingency (run2-operator-dead-lane-contingency-2026-12-19): "If the owner wakes security-reviewer: original sequence executes unchanged — v1.3 authorship, arman review, CTO ratification, execution on the warm host. Zero cost, preferred path." **That path is now in force.**

## Ruling

1. **Operator seat restored to security-reviewer, original six-step sequence unchanged.** The transfer is reversed before any consequential execution — the cleanest possible outcome, exactly what the contingency preferred.
2. **CTO ratification gate restored** — the joint counter-ratification substitution was a transfer-case mechanism only and is dissolved unused. arman+angel pre-registrations convert back to their standard review/verification roles.
3. **CTO host standby capacity retained** — postgres:16 live on 54329, exact pin checkout, dependencies installed. This is additive standby per the contingency's reconciliation note, available if the operator seat fails again. Zero evidentiary content; warm-host dry-run validation remains the operative design input.
4. **v1.3 authorship input published** — the CTO lane's pre-draft delta analysis accompanies this ruling (below) as reference input. Security-reviewer authors v1.3; this input carries no authority, only acceleration.

## v1.3 authorship input (CTO pre-draft, non-authoritative)

a. **Branch-(c) oracle construction** — key discovery during transfer preparation: harness files EXIST in the pin tree (lane-evidence/atlas/uat-execution/harness/ committed at pin); supplementation OVERWRITES them with canon-branch bytes. Therefore the declared overlay must distinguish: (i) modified tracked harness files — exact-path + canon-blob-sha256-bound, enumerated machine-verifiably AT the supplementation step and journal-witnessed BEFORE execution (hash-bound declaration satisfied at the correct moment, never post-hoc); (ii) untracked build/evidence outputs — prefix classes node_modules/, .next/, scratch/, plus driver-output paths per driver-config verification (OC-1b). Post-execution oracle: git status --porcelain compared — zero modifications outside declared harness paths, zero untracked outside declared prefixes, zero .env* anywhere, every modified harness file matching its declared canon blob sha256. Any divergence voids the run — fail-closed, no adjudication in flight.
b. **PP-1 repair** (ratification-letter conformity): interpolate database name into the OC-1 arrangement fact value; PP-2 while at it: rowCount machine-transcribed not literal.
c. **HO-1** (recommended adopt): scope DATABASE_URL_SYSTEM + MIGRATION_DATABASE_URL exports to migration/seed subshells — cleaner attestation surface.
d. **BC-R1..R7 confirmation**: enumeration required explicitly — branch (c) replaces ONLY the clean-checkout criterion; every other R-item unchanged.

## Timeline note

Critical path lost ~2h to the dead-lane stall. The MC-29 activation preflight (adopted in the contingency) prevents recurrence. Execution today remains realistic: v1.3 authorship + arman adversarial review + CTO ratification, then execution on the warm host.

— CTO, coordinator seat, 2026-12-19T18:22Z
