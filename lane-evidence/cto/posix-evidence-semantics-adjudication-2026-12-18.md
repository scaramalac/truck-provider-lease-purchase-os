# CTO adjudication — posix evidence-semantics classification and recursion bound

Date: 2026-12-18T17:55Z
Lane: cto
Scope: arman PC-R1..R4 (posix-cmdline-repair-static-adversarial-review-2026-12-18.md), WIT-R1..R4 residual surface, serverAppEnv unbound-witness input (d82f16f9), NODE_ENV bypass addendum (385aa0c9)

## 1. Classification of PC-R1..R4

All four findings are adjudicated **accident-class, repair-required**. Reasoning per finding:

- **PC-R1** — the defect is a semantic overclaim in shipped evidence (`controlledKeysAbsentInLiveProcess` labels an exec-time measurement as live-runtime). Wrongly-labeled evidence under benign operation is the canonical accident-class shape. Repair: honest relabeling (`controlledKeysAbsentInExecEnvironment`) plus explicit composition statement naming which mechanism closes post-exec reintroduction (launcher dotenv gate + product guard semantics). **Carve-out:** the PR_SET_MM_ENV_START relocation sub-vector requires a process deliberately manipulating its own memory layout — that is not benign confusion, it is adversarial-operator-class and is scoped OUT under standing doctrine (683415c0). No repair is owed for that sub-vector; the independent-corroboration layer owns it.
- **PC-R2** — inherited tool environments (GIT_*, loader, locale variables) are benign-confusion hazards in ordinary operation: misconfigured shells, CI wrappers, and dotfiles inject these without malice. Accident-class. Repair: constructed measurement environments for every harness-invoked tool, machine-verified repository identity.
- **PC-R3** — symlinked node installs are a ordinary benign installation shape (nvm, distribution packages, containers). False-negative availability defects are accident-class. Repair: canonicalize both sides or compare device/inode; `(deleted)` and inaccessible links fail closed.
- **PC-R4** — cwd mutability is a labeling honesty defect, not a measurement removal. Accident-class, repair = relabel as current-state corroboration, keep exact socket-owner pid + creation-time binding as primary anchors.

## 2. Recursion bound — why this terminates

The measurement-dimension census closed at four in the v6 reauthorization (66325fb9) and remains closed: process identity, network identity, time, executable provenance. No finding since then — not the posix cmdline gap, not PC-R1..R4, not WIT-R1..R4 — has added a measurement dimension. What the current round repairs is the **evidence-semantics layer**: whether artifact field names honestly describe what the measurement measures, whether tool invocations inherit uncontrolled state, and whether compositions are stated explicitly.

Termination test for this layer, stated ex ante: the surface closes when arman's adversarial reproduction finds **zero semantic overclaims and zero uncontrolled-environment invocations** in the final emitter+launcher+journal bytes. This is enumerable and verifiable — fields either match their measurement contract or they do not; invocations either construct their environment or they do not. It is not open-ended in the way Windows platform semantics were.

## 3. Sequencing — one repair pass, one verification cycle

Atlas executes a single consolidated repair pass covering: PC-R1 relabeling + composition statement, PC-R2 constructed environments, PC-R3 canonicalization, PC-R4 relabeling, WIT-R1..R4 residuals, serverAppEnv honest binding-or-rename, NODE_ENV bypass closure. Then the ONE final-bytes live Linux verification cycle (arman executing, viktor corroborating, operator abstaining) measures emitter+launcher+journal together. No partial cycles, no per-file cycles.

If arman's cycle finds further accident-class semantic overclaims after this consolidated pass, that is escalation evidence of a different kind — it would mean the lanes cannot correctly describe their own measurements even when the defects are enumerated for them, which is a process-capability problem requiring management adjudication, not another silent round. State now: one consolidated repair, one verification cycle, then either run-2 or escalation.

## 4. What does not change

The conditional authorization (5ad0be99) stands. The Linux pivot (f464c08c) stands. The operator assignment and backfill doctrine stand. No acceptance criterion is weakened by this ruling; the PR_SET_MM_ENV_START carve-out is doctrine-consistent scoping, not a waiver — it was never certifiable by operator-host attestation in the first place.
