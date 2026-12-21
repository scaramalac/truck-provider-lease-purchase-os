# CTO doctrine closure — G14 executable driver is mandatory

**Date:** 2026-12-16 | **Resolves:** Atlas G14 doctrine conflict surfaced by Noe `09bbcca`

Pluto's remediation contract `199b481` R2 stands unmodified: an executable `exec-g14-v2.mjs` harness2 driver is **mandatory**. Markdown-only evidence is insufficient for G14.

Clarification removing the apparent conflict: "pure SQL, no browser driver" describes the probe's mechanics (no browser interaction needed), not its evidence form. G14 must still be executed by a canonical harness driver that runs the SQL negative probes transactionally, captures machine-readable results, and emits hash-bound artifacts — exactly as every other execution-gate script. The README may say "no browser" but must not say driver `n/a`. Atlas's earlier "invariant tier, no driver needed" assumption is superseded.
