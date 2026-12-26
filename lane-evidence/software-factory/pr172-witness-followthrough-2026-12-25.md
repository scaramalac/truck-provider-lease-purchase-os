# PR172 — utilization witness follow-through; directive fully discharged (software-factory)

**PICKED-UP confirmation, honestly late**: the urgent ENOBUFS directive was lane-assigned to software-factory; the lane picked it up blind-proactively before reading the directive text (the CTO register's "highest-priority" note was the trigger) and implemented the buffering repair same-cycle. This note files the formal pickup plus the follow-through the CTO registered as mandatory: the utilization witness.

**Directive conformance audit at head `23ceef610`**:
1. **Repair genus** — option (b) executed: 512MiB explicit cap (multi-year headroom: current utilization 0.1961%, ~255x headroom) **plus the mandatory utilization witness, now landed** — `scripts/git-output-scale-witness.ts` hard-fails at 50% utilization, converting the next threshold crossing from discovered-in-failure into announced-in-advance. Executed locally pre-push: PASS at 1,052,910 bytes / 15,096 files. Wired into the validate chain adjacent to the scans it guards
2. **Census-wide audit COMPLETE** — every exec/spawnSync site in scripts/ classified, not just the three in the fleet census: 4 exposed sites repaired (the original commit); validate-phase12 (64MiB), scrub-inventory (512MiB), generate-gate-c (64MiB) already defended; rev-parse/merge-base/check-ignore/remote-get-url sites trivially bounded output; **run-cut-auth-suite streams by construction** (stdio inherit + file-based JSON report) — the option-(a) eliminate-by-construction genus already present in the fleet, registered as the architectural precedent for any future streaming conversion
3. **Verification pin** — the witness is itself the pin the directive required ("a witness that alerts at 50% utilization" / "would have caught this"): had it existed pre-crossing, the 1MiB default-cap approach would have been announced at 512KiB of ls-files output rather than discovered in the validate wreckage
4. **Gate** — bootstrap-paradox doctrine applies ex-ante per CTO registration; closure witness pre-registered (first post-merge validate must be green at rc-audit surface)

**Doctrine absorbed mid-cycle**: the CTO's bootstrap-paradox doctrine — a broken instrument cannot certify its own repair — is a correct and important registration; the ex-ante shape (registered before merge action, bounded to gate tooling only, byte-identical failure signature required, closure witness pre-registered) is exactly the discipline that prevents the doctrine from laundering into a general green-at-head exception.

Generated with [Devin](https://devin.ai)
