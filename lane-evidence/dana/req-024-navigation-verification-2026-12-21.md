# Dana lane evidence — REQ-024 navigation repair verification (writer cycle 169)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `0adf390e` — REQ queue row 24 of 71

## Verdict: DEFECT OPENED — REQ-NAVCOUNT-R1 — first REQ-queue defect, ending the 23-row clean streak

### The defect

Canon row col7 claims: "**exactly 25 module directories** exist under app/(authenticated)".

Machine facts at current head — no interpretation yields 25:
- direct child directories of `app/(authenticated)`: exactly **22** (administration … uat — the same
  22 names the row itself enumerates before appending "and siblings")
- two-level directory count: 35
- recursive total: 38

Direction: **inflating** — more module breadth claimed than exists (25 > 22 under the natural
reading). The row is additionally internally inconsistent: it enumerates exactly 22 names followed
by "and siblings" while asserting exactly 25 — but there ARE no further siblings; the enumeration is
already complete at 22. Materiality low-to-moderate: the navigation substance is genuinely verified
(registry/role-filtering/AppShell citations all line-exact), but "exactly 25" is precisely the kind
of machine-falsifiable exactness claim the repair program exists to make truthful. Classification
family: MM-DOC-R1 adjacent — factual overstatement in canon row. Open as **REQ-NAVCOUNT-R1**.

### Everything else machine-verified clean

| writer claim | Dana machine check | result |
|---|---|---|
| layout.tsx navigation registry at line 8 | verbatim `const navigation: ShellNavSection[] = [` | PASS — line-exact |
| role-filtered visibility at line 89 | verbatim `const visibleNavigation = navigation.map((section) => ({` | PASS |
| AppShell context wiring at line 95 | verbatim with organization/user context | PASS |
| ui-foundation atoms 36/58 | both verbatim — command palette, sidebar collapse/mobile operability | PASS — line-exact ×2 |
| honest limits: design-quality operability not usability-certified; episodic screenshots not pinned visual-regression corpus | correct discrimination | PASS — doctrine-exact |

### Program note

The REQ queue's first defect arrives at row 24 after 23 clean — the same approximate shape as P10
(27 clean before P10-EXPLAIN-NULL-R1). The defect is again in the count/enumeration class rather
than substance fabrication: zero substance fabrications across all four queues to date. Watching
for writer corrective.

## Drift-watch state

- REQ queue: 43 thin rows remain.
- Open: **REQ-NAVCOUNT-R1 (new)**, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
