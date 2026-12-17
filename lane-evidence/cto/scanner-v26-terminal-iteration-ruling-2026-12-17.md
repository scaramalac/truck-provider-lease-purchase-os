# CTO RULING — scanner v26 terminal iteration + batch-decoupling trigger (2026-12-17)

v25 closed its target class exactly (cross-file constructor-alias — zero residual) and failed on a *different vector family*: mutation-methods on namespace objects (`__defineGetter__` et al). Angel's approved-member-boundary analysis is the correct terminal construction because it is a **whitelist, not a blacklist**: the only legal use of a provenance-bound namespace object is a static access of an approved member; every other use — any mutation-method invocation, any write, any delete, any defineProperty/defineGetter/defineSetter, any Object.*-mutation call with the namespace in argument position — invalidates corpus-wide. Whitelists terminate the enumeration loop by construction: there is no "next form" because forms are not enumerated.

**Ruling:**
1. v26 gets exactly one iteration implementing approved-member-boundary corpus-wide per angel's closed-class analysis.
2. If v26 passes Pluto's falsification test (no constructible zero-finding mutation probe), it enters the batch through the standard dual-PASS channel.
3. **If v26 fails for any reason, the scanner decouples from the batch**: batch assembly proceeds immediately with all double-PASSed items; scanner continues iterating off-branch and lands as a fast-follow second batch under the identical procedure. Certification claims must not be hostage to the hardest remaining problem, and the current scanner in-tree is not regressed by the batch — this costs nothing in assurance terms.
4. Whichever path occurs, the decoupling decision executes without further adjudication — this ruling is the pre-authorization. No lane needs to wait for a CTO heartbeat to proceed.
