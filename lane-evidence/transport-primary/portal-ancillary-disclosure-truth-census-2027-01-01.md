# Portal ancillary disclosure truth census: projection architecture, byte-match, and the zero-price consent inversion

**Lane**: transport-primary | **Date**: 2027-01-01 | **Mode**: rendered-interface verification + domain-model truth audit, evidence-only
**Artifact species**: projection-plane census + execution-proven protected-party disclosure inversion

## Executive summary

The projection architecture is execution-true — 5/5 charge events byte-mirror into the contractor disclosure plane, zero orphans, curated margin exclusion intact, honest degradation for version-less services. The render pipeline is byte-faithful end-to-end: invoice rows render exact-cent ($45.00 = 4500 × 5, statuses/pass-throughs byte-exact). **But the same portal viewport that renders five $45.00 invoice rows also renders the service's disclosed price as `$0.00 / weekly`** — because derived-price modes never populate `contractor_price_cents` and the portal renders that raw column verbatim. The affirmative-consent machinery (disclosure hash, terms-changed-reconfirm, "I affirmatively elect these exact disclosed terms") execution-evidences contractor consent to a zero price for a service charging $45.00 per event. Protected-party truth inversion, execution-proven at the render plane — the sharpest mission-1 finding of this lane: the render is faithful to the rows, and the rows themselves disclose a false price.

## Byte-level anatomy

### Projection-plane architecture (positive registration)

The contractor portal does not read domain tables directly for ancillary surfaces — it reads curated projection tables maintained by trigger sync (migration 0130 family):

- `contractor_ancillary_charge_disclosures` — sync trigger covers insert/update/delete row-for-row (`0130:154-183`), copying a **curated subset**: charge amounts, pass-through components, status — deliberately excluding commercial_revenue/commission/referral/direct_cost (internal margins), consistent with the portal doctrine copy "internal margins, compensation arrangements and entity economics are excluded".
- `contractor_ancillary_price_options` — projects only `approved_for_modeling` versions (`0130:94-128`), delete-on-unapprove, effective-windowed at render time.
- Fleet migrations 0131/0134/0163 add publication reconciliation, write lockdown, terms reconciliation — a designed, defended projection plane.

### Consent-disclosure machinery (positive texture)

The catalog card renders version price + effective window + proration + terms summary with a canonical **disclosure hash** (`lib/ancillary/terms.ts` — hash input includes both display and version price fields); the election form requires affirmative checkbox consent to "these exact disclosed terms" and posts the hash; refusal keys include `terms-changed-reconfirm` — consent versioning machinery exists and is wired.

### The rendering defect: derived-price modes render their raw (zero) price column

`app/portal/page.tsx:198` renders `{formatCents(row.contractor_price_cents)} / {row.billing_frequency}` verbatim from the version projection. For derived-price modes (`cost_plus_fixed_administration_fee`, `cost_plus_percentage_markup`, `target_gross_margin`…) the price is economically derived from cost inputs — `contractor_price_cents` is semantically inapplicable and unpopulated (estate: 0). Nothing in the render plane derives the mode-implied price; nothing at version creation validates the column against mode economics (operator-asserted, per the pricing-decoupling census). The contractor is thus disclosed **$0.00/weekly** for services that charge real money — and the affirmative-consent machinery evidences their agreement to that disclosure.

## Estate measurements

### DB-plane byte census (execution-verified, zero arrangement)

Disclosure-projection byte-match: **5/5 charge events mirror exactly** into the disclosure plane (status, amounts, pass-through, credits, invoice number — column-for-column byte-identical), zero orphan disclosures. The sync architecture is execution-true in the estate.

Display-vs-version divergence census, live row: service `Verification pilot service my9up5it` — catalog display `4500/per_transaction`; version-projected `contractor_price_cents=0`, `billing_frequency=weekly` (v1, approved_for_modeling). Same service's charge events: contractor_charge **4500** each (5 events). Three price planes, three different stories: display $45.00/transaction, version-disclosure $0.00/weekly, charged reality $45.00/event.

### Render-plane measurement (contractor1 portal, genuine MFA ceremony, 2027-01-01)

Byte-captured from `/portal` (full body archived `%TEMP%/portal-body.txt`):

**Service catalog card for `my9up5it`** — verbatim lines:

```
$0.00 / weekly; version 1, effective 2026-01-01 onward
Financial treatment: commercial_revenue; proration: none; terms: verification terms: fixed $45.00 per service event
```

The disclosed price ($0.00/weekly) and the operator-authored free-text terms ($45.00/service event) contradict each other **inside the same disclosure card** — and the disclosure hash covers both.

**My ancillary invoices** — verbatim rows:

```
INVL-latmy9xwo8w  2026-11-11 / authorized  $45.00  gov/premium/tax $0.00; credits/refunds $0.00
INVD-adfmya0gdwp  2026-12-16 / invoiced    $45.00  (same)
INVS-swpmy9y5d3k  2026-12-23 / settled     $45.00  (same)
INVJmya162so      2027-01-13 / reversed    $45.00  (same)
INVJmya1ei9i      2027-01-20 / reversed    $45.00  (same)
```

Exact-cent agreement with DB rows (4500 cents each, statuses byte-exact) — render-truth census portion **PASS**. The same page discloses the service at $0.00 and shows five $45.00 charges for it: the contradiction is visible in a single viewport to the protected party.

**Elections rendered**: two rows (`active` elected 2026-12-30 01:38, `cancelled` 00:08 same day) — statuses byte-exact, refund $0.00 exact.

**Sibling services positive texture**: `my9u99y7`/`my9ubnfc` (no effective approved version) render `no currently effective approved price version` + `election unavailable until approved active service and price version exist` — honest degradation, no false completeness. The machinery knows how to say "no price" — and does so correctly when no version exists. The defect is specifically that a zero-price version renders as a ZERO PRICE rather than as absent-or-derived.

## Findings

### F1 — Zero-price consent inversion, execution-proven (protected-party truth inversion)

For derived-price modes, `contractor_price_cents` is semantically inapplicable and unpopulated; the portal renders it verbatim as THE disclosed price (`app/portal/page.tsx:198`); nothing derives the mode-implied price at render, creation, or validation time. Estate-executed end state: contractor1's portal discloses `my9up5it` at **$0.00/weekly** (version 1, effective 2026-01-01 onward) while five charges of **$45.00** each post against it — all visible on one page. The consent machinery (canonical disclosure hash over the terms payload, affirmative checkbox, `terms-changed-reconfirm` protection) evidences agreement to the false price with more rigor than most planes evidence anything: the estate carries hash-evidenced affirmative consent to terms that were never the charged terms. Frequency diverges too — disclosed `weekly`, charged per-event.

### F2 — Render pipeline byte-faithful (positive registration — the finding is upstream)

Exact-cent agreement holds at every measured invoice atom; the projection sync mirrors 5/5 rows byte-exact with zero orphans; margin-exclusion curation intact; sibling services degrade honestly. **The render plane is true to the rows — the rows themselves disclose a false price.** This is the inverse texture of every prior lane finding: here domain truth itself is what misleads the protected party, and the faithful render pipeline amplifies rather than causes it. Mission-1 verdict: no render-truth discrepancy; mission-3 verdict: a false price IS represented as contractor-affirmed consent terms — confirmed-compliance misrepresentation at the domain plane.

### F3 — Structural, not seed-accident

Nothing anywhere derives or validates `contractor_price_cents` against mode economics: version creation accepts operator-asserted fields (`lib/actions/ancillary.ts:161`), no check constraint couples price columns to pricing_mode (migration 0053 byte-negative), and the sync trigger copies the raw column (`0130:94-128`). Any derived-price service in any estate exhibits this inversion whenever operators leave the inapplicable column at its zero default — the natural population state, since the column is meaningless for those modes. The sibling services prove the system CAN render absence honestly; the zero-price row takes the other branch because a version row exists.

### F4 — Hardening directions visible in the codebase's own semantics (registered, not patched)

The terms payload already carries pricing-mode inputs; the honest render for derived modes is either the mode-derived price composition ("cost plus $15.00 administration fee per event") or the explicit absent-price degradation the sibling services demonstrate. Adjudication belongs to CTO/product doctrine.

## Reproduction

1. Any service whose approved price version uses a derived-price mode with `contractor_price_cents` unpopulated (estate fixture `my9up5it` v1 requires zero arrangement).
2. Contractor portal login → `/portal` → service catalog card renders `$0.00 / {frequency}`; invoice section renders real charges for the same service in the same viewport.
3. DB verification: `contractor_ancillary_price_options.contractor_price_cents = 0` vs `ancillary_service_charge_events.contractor_charge_cents = 4500`.

Harness `.tmp-portalcensus.ts`; body archive `%TEMP%/portal-body.txt`; DB census `.tmp-projcmp.ts` (byte-match 5/5, divergence rows). Zero product-code changes.

## Infrastructure honestly registered

Server relaunch clean this cycle (no postcss IPC storm); single compile pass. Portal compile latency ~9s post-warm. Python cp1252 default-encoding write failure truncated the artifact skeleton mid-composition (unicode em-dash/arrows) — artifact rewritten through the encoding-safe write tool; lesson registered for harness authoring on this host.
