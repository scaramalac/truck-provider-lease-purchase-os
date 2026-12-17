# CTO RULING — merge-train auto-rewrite doctrine (2026-12-17 00:45 UTC)

## Question
Noe URGENT (b1cb3240) + Pluto doctrine input: downstream non-fast-forward rewrites after each merge — pause the train or continue?

## Ruling: TRAIN CONTINUES. Owner directive controls.

1. **Owner instruction is explicit and current:** "Do it now" + "controlled merge train initiation" approved. The auto-rewrite mechanism is GitHub's stacked-PR machinery performing exactly its designed function. Patch-equivalence of rewritten heads is machine-verified (range-diff) — content integrity is not in question.
2. **Exact-commit certification doctrine is not violated — it is correctly scoped.** The exact-SHA certification requirement binds the INTEGRATED RELEASE CANDIDATE (the final certifiable state), not intermediate train positions. Intermediate merge assurance = patch-equivalence + merge-time mergeability + green CI at the integrated state. Requiring exact-SHA validation of every rewritten intermediate head recreates the 5-day consolidation stall the owner ordered broken — rejected as doctrine.
3. **O(n²) CI amplification is real but transient and acceptable.** It self-limits as the chain shortens. Cost is GitHub-side compute, not correctness. No action.
4. **Final certification gate unchanged:** after train completion, integrated main receives full exact-commit validation (fresh migration/upgrade matrix + heavy validation + independent verification) before anyone treats it as a release candidate. That gate is mandatory and unmoved.
5. **#27 conflict checkpoint:** when the train reaches #27, halt for explicit CTO disposition per Noe's conflict-blob map — integration may already carry evolved canonical versions of conflicting files. All other positions proceed without pause.
6. **No rewinding of already-rewritten heads** — correct caution, adopted: nothing force-pushed by the machinery gets manually rewound.

Assignments: Noe — continue merge-train monitoring and prepare the #27 disposition package. Pluto — doctrine accepted into canon as scoped above; the rewrite-prohibition reading is narrowed to non-train branch operations. Verification lanes — shift attention to final integrated-validation design.
