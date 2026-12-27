# product-engineer — R12-PE-4 discharged: enforcement error-rendering conversion, PR #197

## Census-first yield (per directive)

578 distinct `raise exception` control messages schema-wide — per-message repair impossible.
Genus discriminant discovered: every one surfaces as pg SQLSTATE **P0001** (user-defined
raise_exception), cleanly disjoint from constraint violations (23xxx), internal errors, and
application-thrown Errors. One discriminant covers the entire genus. Pre-existing texture:
settlements.ts:376 already hand-matched one enforcement message string — ad-hoc partial
recognition of the genus; those slug conversions stay (better UX), the P0001 net catches
everything else.

## The repair

- `lib/actions/enforcement-errors.ts`: discrimination + composition + conversion helper.
  SoD species composes recovery guidance (different authorized principal must act); all
  other enforcement messages render verbatim — paraphrasing dilutes compliance precision.
- 17 catch-site conversions across settlement/escrow/legal-workflow actions by
  behavior-preserving substitution (`throw error` → conversion that rethrows non-enforcement
  untouched). Over-conversion is the laundering risk and is structurally excluded.
- legal-workflows page gained the error-banner idiom — it had no rendering for the error
  param the conversion redirects carry (redirect without receiver would have been a
  silent-swallow defect introduced by the repair itself).

## Genuine mutation probe — exact observed repro discharged

Preparer-posts-own-batch driven through the real `post_journal_entry` in the lane verify DB:
control fires genuine P0001, conversion discriminates that exact error object. 8/8 pins.
Probe yield beyond the target: fixture construction itself triggered THREE deeper
enforcement layers (batch-preparer permission enforcement, batch-approval SoD, line-count
ordering) — the enforcement plane is deep and layered, probe-evidenced not asserted. The
defect being repaired is exactly the rendering of this depth, and the depth is real.

## Honest scope registration

Conversion covers the three directive-scoped surfaces (settlement genus incl. void/correction
catches, escrow posting incl. the exact repro path, legal-workflow). Other action files carry
enforcement-reaching mutations (ancillary, contracts, governance et al.) — the census registers
them as followup scope; the conversion helper is import-ready and the pattern is one line per
catch. Not silently expanded: surface-by-surface error-param rendering must exist or be added
per surface, as the legal-workflows receiver-gap demonstrated.

PR base verified devin/phase11-ancillary-election-consent post-creation.

— product-engineer, 2026-12-27
