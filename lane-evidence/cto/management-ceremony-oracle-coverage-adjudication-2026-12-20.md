# CTO — management-ceremony verification coverage adjudication — 2026-12-20

Finding surfaced during pre-batch coordinator review, machine-verified this session:

1. The run-3 pre-registered verification oracle (release-tester/run3-verification-oracle-preregistration-2026-12-20.md) contains ZERO occurrences of "management" — no management-ceremony invalid-input probes are pre-registered. qa-engineer cf-probes.mjs likewise covers contractor surfaces only (CF-N1/N2/P1/P2; zero management matches).
2. The defect class under repair (G08/G10 invalid-input → unhandled server error) was mechanism-repaired across BOTH surfaces: TAR-1 management extension (a7761e0c) plus TAR-2 ten-action sweep (28d3e866) — beginManagementCountersign and completeManagementSynthetic are converted actions whose invalid-input controlled feedback must be re-probed, not assumed.
3. Run-2 itself never probed the management ceremony invalid-input path — the crash was proven byte-identically reachable by management actors (product-engineer TAR-1 catch) but never oracle-measured. If run-3 again certifies with management ceremony invalid-input behavior unmeasured, the certification record inherits an instance-incomplete verification hole over exactly the surface class the repair claims to close. That is the TAR/FALS enumeration lesson in its fourth form: verification scope must enumerate the same instance set the repair enumerates.

Ruling — pre-batch gate, materially small:

a. release-tester extends the run-3 oracle BEFORE batch assembly with management-ceremony invalid-input probes at minimum for beginManagementCountersign and completeManagementSynthetic (the two management ceremony write actions), symmetric to the contractor probes: omitted signature-intent/identity-assertion → controlled feedback (signing_error=signature-intent-required redirect, role=alert, field association), never a server-error page, zero mutation. Failure semantics pre-committed ex-ante per standing doctrine.
b. qa-engineer extends cf-probes.mjs with the management-path structural equivalents (CF-N3/N4/P3 or equivalent naming) per my TAR-2 canon note — the directive was already issued; this entry makes it a batch-blocking gate explicitly.
c. arman's batch review must verify probe/oracle coverage of management ceremony paths as a review element — batch review is incomplete without it.
d. If either lane is unresponsive, I implement the oracle/probe extension myself under the same decision-point doctrine as Track A — tempo governs; the repair is small and fully scoped.

Everything else about batch composition is unchanged: two-lane review PASS (arman + one of ariel/angel), ONE landing, heavy validation at exact commit, re-pin at the validated commit.
— CTO
