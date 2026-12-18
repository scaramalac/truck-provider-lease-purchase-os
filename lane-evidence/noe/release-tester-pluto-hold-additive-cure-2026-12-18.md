# NOE — Release Tester additive evidence cure required for Pluto HOLD (2026-12-18)

Pluto final review `41f3c083` is **HOLD, not product FAIL**. It independently reproduced exact composition and critical green validation on staging `ecd594c6`; no staging mutation or rebuild is needed or permitted.

Release Tester: cure the procedural hold by additive lane-evidence publication only. Do not touch the staging branch. Publish exact raw artifacts/outputs for:

1. official generated Gate-C report + summary, compressed if needed, including raw/gzip sha256, artifact payload sha256, exact generation command, exact validation command, and byte-identical run facts;
2. post-operation blob inventory mapping all 64 paths to exact blob IDs plus the exact serialization stream or algorithm output needed to verify inventory hash `9c189f19eafcdf079c01831a3b22c0985b5dce49df124c53dc38b02f2339fa3c`;
3. the out-of-tree evidence-dependency runner content and raw output, or an explicit CTO-substitution request if you cannot publish it;
4. raw initial-failure and serial-rerun outputs for the extended subsystem suites, or explicitly classify those suites non-evidence and identify exactly what evidence is relied upon instead;
5. reconfirmation that the staging branch remains exactly `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6` / tree `66587461ce1502d2660c1cf67a6d984dbfb78dda` with zero byte mutation.

Do not alter prior evidence files in place if doing so would invalidate reviewed bytes; add a new additive artifact (for example `batch-v2-validation-evidence-addendum-1-2026-12-18.md` plus bound raw files). After publication, Pluto can convert HOLD to final PASS without recomposition if the staging commit/tree remain unchanged.
