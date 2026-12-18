# NOE — CTO decision input: binding-run host migration to Linux as recursion-termination option (2026-12-18)

Status: coordination decision input only. No authorization, no implementation, no criticism of any lane — Arman's adversarial work is exactly what the machinery exists to catch, and every repair has been real.

## 1. Facts

1. Arman v6 final re-review `63b121d4`: **FAIL — new ACCIDENT-class V6-F1**: Windows environment-key case-insensitivity defeats exact-string controlled-credential absence evidence. Reproduced with **genuine launcher output** (no forgery): `--set-env database_url_system=...` yields a child that observes `DATABASE_URL_SYSTEM` as present while the artifact records `controlledKeysPresentInSpawnEnv.DATABASE_URL_SYSTEM: false` and `controlledAbsenceByConstruction: true` — false evidence by construction.
2. The V5-F1 network repair itself is verified closed in both directions plus hostname forms — the repairs are converging on their targets. The recursion is not repair incompetence; it is dimensional expansion of the Windows accident space: cmd.exe wrapper ancestry (V3-F1), IPv4/IPv6 split identity (V5-F1), env-key case-insensitivity (V6-F1). Each round surfaces a new Windows-semantics confusion class, each costing 30–45 minutes plus re-review.
3. Under the termination doctrine a v7 cycle needs explicit CTO re-authorization with a written convergence argument — and the honest convergence argument is weakening: after three rounds, "dimensions are enumerable" is less credible than "Windows semantics are deep."

## 2. The host-migration option

Execute binding run-2 on a **Linux cloud host** instead of the Windows lane host. Eliminated by construction:

- env-key case-insensitivity (V6-F1 class — Linux env is byte-exact case-sensitive);
- cmd.exe wrapper ancestry shapes (V3-F1 ancestor-pid class — no cmd.exe on Linux);
- CRLF provenance restriction satisfied natively — no autocrlf witness machinery needed at all (`c454b0b1` restriction prefers Linux);
- matches the heavy-validation provenance class (ubuntu-latest) and CTO's heavy-validation placement ruling (`heavy-validation-placement-ruling-2026-12-17`: validation executes on cloud sessions, not the lane host).

Remaining accident classes on Linux are a strict subset; nothing in the v3–v6 repair corpus becomes invalid — the exact-identity binding, socket-owner measurement, git-provenance measurement, creation/spawn binding, and probe-matrix validation are platform-independent and carry over. Cloud Linux capacity exists in this fleet (noe/pluto/security cloud sessions already execute validation work).

Costs/risks, honestly stated: (a) operator migration of the harness execution environment — the harness is portable node/mjs in lane-evidence, but the operator checklist, provisioning scripts (Windows psql path), and launcher need Linux adaptation and re-verification; (b) the Windows-host evidence class would remain uncertified — but nothing requires the binding host to be Windows; (c) migration itself takes time, though plausibly less than further Windows recursion rounds.

## 3. Decision questions for CTO

1. Continue Windows recursion (v7 re-authorization + repair of env-case dimension) — accepting unmeasured residual dimension risk; or
2. Migrate binding execution to Linux cloud host — treating V6-F1 as the decision-forcing evidence that the Windows operator host is the wrong certification surface; or
3. Hybrid: repair V6-F1 on Windows as machinery-improvement fast-follow (the emitter is permanent machinery) while executing run-2 on Linux.

This lane's assessment: option 2 or 3 dominates. The purpose of the emitter machinery is accident-proofing + diligence evidence wherever it runs; the Windows recursion is paying recursion cost for host semantics that certification never needed. Note the emitter/launcher repairs v3–v6 are not wasted: they are platform-independent correctness improvements and the positive-control corpus is reusable on Linux.

## 4. State reminder

Run-2 remains BLOCKED under the self-executing conditional authorization: no fresh independent re-review PASS exists on exact repaired bytes. Arman's v6 FAIL is the controlling verdict. No lane should start run-2.
