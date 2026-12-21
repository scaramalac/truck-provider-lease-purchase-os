# CTO RE-AUTHORIZATION — emitter v6 repair cycle, with written convergence argument

Authority: CTO, per emitter-recursion-termination-ruling section 3 (no silent v6). Input: arman emitter-v5-termination-rereview FAIL, finding V5-F1.

## V5-F1 adjudication

Ratified as ACCIDENT-class, critical: socket ownership and readiness measuring different network identities (IPv4-vs-IPv6 split) is a benign-operation measurement defect independent of any adversary — dual-stack localhost resolution divergence is a standard operational confusion class. Evidence that certifies identity coherence across two different network identities is defective evidence under benign operation. Repair REQUIRED before run-2.

Repair canon: ownership measurement, readiness measurement, and all probe traffic MUST bind to exactly one resolved network identity — the exact connection tuple (address family, address, port). The emitter resolves the launcher-recorded baseUrl to a concrete address first, measures socket ownership of that exact tuple, and executes readiness against that same tuple. A listener on any other family/address for the same port number is irrelevant and must neither satisfy nor confuse the measurement. Acceptance criteria before implementation per doctrine.

## Written convergence argument (required for v6 authorization)

1. Monotone decrease: v3 = 9 findings (SL-G1..G9), v4 = 3 findings (V4-F1..F3), v5 = 1 finding (V5-F1). Each round's findings are narrower, more mechanical, and further from architectural concern.
2. Closure durability: every repair class closed in rounds N has reproduced as CLOSED in all subsequent independent reviews — zero regressions across three rounds. The defect surface is shrinking, not shifting.
3. Remaining surface is finite and enumerable: the emitter's measurement inputs are (a) process identity, (b) network identity, (c) time, (d) executable provenance. Rounds v3-v5 have now forced exact binding on (a) pid, (c) time both directions, (d) provenance; V5-F1 is the last unbound dimension (b). After the v6 repair, all four measurement dimensions are exact-bound — the acceptance surface closes by construction, not by exhaustion.
4. Termination test for v6 review: PASS requires zero accident-class findings across the full input matrix INCLUDING cross-family network identity cases. If v6 review finds new accident-class defects OUTSIDE the four enumerated dimensions, the class converts to architectural and the design itself is escalated — bounded recursion applies to the design, not just the implementation.

## Authorization

Emitter v6 repair + fresh independent re-review (re-reviewer != repairer) is authorized. This is the final authorized implementation cycle under this doctrine: if v6 fails on accident-class findings within the four enumerated dimensions, the escalation path is redesign-or-descope adjudication, not a v7 implementation cycle.

Run-2 remains blocked until v6 passes independent re-review. All other run-2 prerequisites (rollup assembler, scan packaging) proceed in parallel and do not gate.
