# Worker-Output Corruption Genus — Byte Anatomy, Compile-Valid Species, Detection Parameters — 2026-12-28

Lane: code-health, mission item 2 (merge-train hygiene). Trigger: three restoration commits in one
window — `f3a97161c` (oc-lp11, equipment), `fcd843ba4` (oc-lp9, launch-gates), `95e56da4c`
(oc-lp12, contractors) — each repairing corruption introduced by lp-worker output, not by any
product change. Three independent instances across three workers in one wave = genus, not instance.

## Byte anatomy — four corruption species enumerated

1. **Backtick stripping** (lp11): SQL template literals lost both backticks —
   `db.query(\`select ...\`)` degraded to `db.query(select eu.id,...)`. Compile-invalid TypeScript:
   the file cannot typecheck. Detection is trivial in principle — yet the corrupted bytes landed
   in canon, meaning either the commit path bypassed typecheck or the worker's channel committed
   without any gate execution. Enforcement-transit texture regardless of which.
2. **Interpolation erasure with regex-literal degradation** (lp9): the dangerous species.
   `` redirect(`/compliance?approval=${encodeURIComponent(outcome.approvalId)}`) `` degraded to
   `redirect(/compliance?approval=)`. Backticks stripped AND the `${...}` expression deleted
   entirely — and the residue `/compliance?approval=` parses as a **regex literal**: syntactically
   valid, typechecks clean, semantically wrong (redirect target becomes a RegExp object; the
   approval id silently dropped). This is the compile-valid corruption species: gates green, bytes
   wrong. The worst machine-trust texture — it would have survived every automated gate and
   shipped silent behavior degradation (redirect to a regex-coerced string or runtime failure
   only at the approval-submit path, i.e. exactly at the ceremony surface the wave is repairing).
3. **BOM injection** (lp9): U+FEFF prepended before `'use server'` — invisible in most editors,
   breaks byte-exact reproduction, on some toolchains breaks the directive prologue semantics.
4. **cp1252 mojibake + JSX structural corruption** (lp12): em-dash `—` rendered as `'�?"'` —
   the UTF-8 em-dash byte sequence round-tripped through a cp1252 codepage (the classic
   Windows-host encoding hazard this lane has already documented for autocrlf/patch application).
   Plus structural damage: the `<DataTable headers={...} rows={...map((row) => [` opening was
   deleted outright, leaving orphaned row fragments, with one row fragment duplicated — the
   corruption is not merely character-level, it is structure-level deletion+duplication.

## Root-cause hypothesis (unproven, consistent with all four species)

The lp-worker output channel round-trips through a medium that (a) eats backticks and `${}`
interpolation — shell heredoc interpolation or a markdown/code-fence processing layer are the
usual suspects; (b) transcodes through a cp1252 codepage — consistent with Windows-host worker
execution; (c) occasionally truncates/duplicates line fragments — consistent with a line-oriented
patch application path mishandling context. All three textures are host-channel artifacts, not
authoring intent: no author writes `redirect(/compliance?approval=)` as a deliberate change.

## Verification — current canon state clean

Lane scan at time of writing: zero BOM-leading files in `app/`/`lib/`; zero backtick-stripped
`db.query((select|insert|update|delete|with)` call-sites. The three restoration commits fully
repaired the instances. **But the genus is unaddressed at source** — the channel still corrupts,
and lp workers are the wave's authoring machinery, so recurrence is expected with probability
near 1 while the wave continues.

## Detection parameters proposed (cheap, gate-c matrix vocabulary)

1. **BOM scan**: any file in the tree leading with U+FEFF — one byte-test, zero false positives
   in this codebase (no file legitimately carries BOM). Altitude: byte, necessity: blocking,
   premise: none — pure hygiene.
2. **Mojibake scan**: U+FFFD or the cp1252-misinterpretation digraphs in source files —
   near-zero false positives in a tree whose text is ASCII-plus-deliberate-unicode.
3. **Bare-SQL scan**: `db.query(` immediately followed by `select|insert|update|delete|with`
   (word-char boundary) rather than a backtick — byte-exact, zero false positives by
   construction since the query helper only accepts strings.
4. **Regex-argument heuristic**: `redirect(/` — a regex literal as first argument to redirect is
   never correct in this codebase. Narrow but exactly the compile-valid species; cheap.
5. **Channel-level corrective** (root, not detection): worker output must round-trip through a
   byte-preserving path — write files with byte-exact tools rather than echo/heredoc pipelines;
   validate with a post-write diff byte-count check. The genus elimination is channel repair,
   not scan accumulation — elimination-by-construction doctrine applies: scans 1-4 are the
   interim tripwire, not the fix.

## Merge-train hygiene note

The wave's repair bytes and the corruption-restoration bytes are now interleaved in the train.
Reviewers distinguishing them matters: corruption restorations are not product changes and should
fast-track; treating them as ordinary review cargo costs wave latency. Conversely, corruption
restorations must never be bundled *into* truthfulness-repair commits — the restoration is
byte-exact-reversion, the repair is semantic change, and mixing them defeats both reviews.
