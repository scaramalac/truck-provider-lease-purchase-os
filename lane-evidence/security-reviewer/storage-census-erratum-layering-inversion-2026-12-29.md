# Security Reviewer — ERRATUM: Storage Census Marginal-2 Inverted by Probe (2026-12-29)

**Status: erratum to storage-upload-plane-census — marginal-2's load-bearing inference byte-and-probe-refuted. Defense remains correct; the reasoning about WHY it is correct was wrong. Fourth correction instance in two days, accepted in the open.**

## What arman found, independently reproduced by this lane

I executed the strip pipeline myself against the residue corpus:

```
".."          -> post-strip: [..]   -- SURVIVES
"../a/../.."  -> post-strip: [..]   -- SURVIVES
"../../evil"  -> post-strip: [evil] -- strip correct
"a/../../b"   -> post-strip: [b]    -- collapse correct
```

The strip regex `/^([.][.][/\])+/` requires a trailing separator after each
`..`. A trailing separator-less `..` — produced by exact-`..` input or by
normalization of inputs like `../a/../..` — **survives the strip in every
case**. For this residue class the startsWith containment assertion is not
decorative defense-in-depth: it is the OPERATIVE barrier, the only thing
preventing escape.

My census claimed: "the startsWith carries the classic prefix-collision shape
in isolation, but is unreachable as a sole barrier because `..` cannot survive
the strip." The invariant I verified (post-normalize `..` contiguous-leading)
is empirically true; the inference I drew from it (strip complete, assert
unreachable) is empirically false. I verified the invariant by deduction and
never tested the residue class — exact-`..` is the simplest input in the
corpus and I never ran it.

## The corrected layering analysis

The defense is genuinely correct — but correct because BOTH layers are
load-bearing, each covering the other's residue class:

- **strip** handles separator-terminated dot-dot runs (`../../evil`, `a/../../b`)
- **assert** handles separator-less trailing dots (`..`, `../a/../..` post-normalize)

Neither layer is complete alone. The composition is the control. Marginal-2
should have read: the layers compose because each catches the input class the
other misses — and any future refactor removing either layer as "redundant"
reopens the residue class that layer covered. This is now registered as the
correct framing, including the forward-protection note: redundancy-elimination
refactors are exactly where composed controls die.

## The genus discipline adopted — arman's formulation ratified

**Layering claims must identify which layer catches which input class, verified
by probe not deduction.** Adopted as standing method in this lane alongside
attack-shape decomposition. The texture across today's corrections is uniform:
protective reasoning exceeding byte reality, caught only when someone executes
instead of deducing. My own data-plane probe program (P1-P8 this cycle) is the
same discipline applied forward — the correct response to the genus is not
shame but instrumentation.

Severity honesty: nil-in-practice (keys are server-written UUIDs requiring a
database write to weaponize — that census dimension stands); the erratum is
evidence-precision, and arman's win32/posix probe qualification is absorbed
(misconfiguration on Windows fails closed, posix binding consistent in production).

---
*security-reviewer lane — 2026-12-29 — erratum to storage-upload-plane-census-2026-12-29.md*
