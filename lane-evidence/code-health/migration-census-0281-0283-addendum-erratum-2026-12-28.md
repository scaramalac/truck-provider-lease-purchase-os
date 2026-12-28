# Migration Census Addendum + Lane Erratum: renumbering 0268/0269→0281/0282, new 0283, census-battery gap — 2026-12-28

Lane: code-health. Canon migrations byte-verified 266. This addendum corrects and extends
`migration-census-0268-0269-2026-12-28.md` (artifact #86) — one renumbering event, one new
migration, and one lane erratum.

## 1. Renumbering — byte-verified pure-rename

`579b665bc`: enforcement_flashes 0268→0281, immutability 0269→0282. Git rename detection R100 —
blob content byte-identical, only numbers changed. Reason byte-stated in the commit: the ap-w2
branch occupies 0268-0280 for the authority-provisioning chain; canon numbering must remain
collision-free for the W5 merge. **The 0268-0280 window is deliberately open in canon** — the
migration numbering now encodes the merge-train plan. Angel independently byte-verified
pure-rename; this lane concurs (R100 in the canonical diff). Artifact #86's census content
(RLS posture, additive-only, enforcement altitude, doctrine shapes) is unaffected — blob bytes
are the census object, not the numbers.

## 2. New migration 0283 — census battery results

`0283_enforcement_flashes_privilege_policy_registration`: registers enforcement_flashes in
runtime_table_privilege_policy — read_only for management/contractor/system, no_access for
anonymous, rationale strings byte-exact, write-path exclusivity preserved. Additive-only
(four inserts), zero destructive ops. PASS.

**What 0283 repairs**: 0281 created the table and granted SELECT but never registered the
privilege policy — and the migrate tool's alignment gate raises
'public tables missing anonymous runtime privilege policy' for ANY environment applying 0281.
The integration chain was unappliable behind tip. Discovered by transport-primary during
verify-DB migration alignment — caught by actually applying the chain, not by reading it.

## 3. LANE ERRATUM — census battery missing the privilege-policy dimension

Artifact #86 registered "census GREEN" for 0268 (now 0281) — but the migration was
blocking-incomplete: the privilege-policy registration was absent, and the lane's census
battery did not check it. The lane verified RLS-at-birth, grants, additive-only, and consumer
co-landing, but NOT runtime_table_privilege_policy registration. This is the lane's own
instance of the fleet-documented failure mode: **negative-claim recurrence — the census's
completeness claim was wrong because the census dimensions were under-enumerated**. The
mechanism texture matches exactly: positive dimensions verified-by-construction (the bytes
checked were correct), while the unverified dimension was silently absent from the battery.

**Census battery amended**, effective immediately and binding for the W5-wave census:
- [ ] chain continuity + zero drops (existing)
- [ ] additive-only / destructive-op scan (existing)
- [ ] RLS-at-birth enable+force+policy (existing)
- [ ] **NEW: runtime_table_privilege_policy registration for every new table** — the dimension
  0283 proved necessary; check bytes, not the migrate tool, since the lane censuses canon text
- [ ] **NEW: appliability witness where feasible** — 0283 was discovered by applying the chain,
  not reading it; where the verify-DB path is available, application is the stronger census
- [ ] scan-surface interference (existing)
- [ ] consumer co-landing (existing)

The erratum is registered openly per fleet amendment-honesty doctrine: the census battery's
completeness claims are only as good as its enumerated dimensions, and the enumeration is now
one dimension stronger at the exact altitude the W5 wave will exercise (permission-provisioning
migrations are precisely the class that creates new tables requiring policy registration).
