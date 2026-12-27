# Rendered-interface/domain-truth audit — management `/contractors` — 2026-12-27

**Lane:** transport-primary · **Verdict: FAIL — 25/27 checks passed**
**Verification base:** canonical `333236a40` lineage (zero product-byte movement through `974b8145e` — confirmed by `git diff --name-only` over app/components/lib/db, empty)
**Environment:** private verification copy `lease_purchase_os_tp_verify` at canonical migration tip `0267`. Portable postgres, owner desktop, dev server port 3010, Playwright `domcontentloaded`/90s timeouts.
**Raw result JSON:** `contractors-lifecycle-truth-audit-2026-12-27.json` · SHA-256 `b885ac91460ac4e6d92ac423a2b10e975f41bc1aefd4f223be6efccf32642173`
**Controlled residue at close:** zero (controlled application chain, lifecycle events, and 100 expansion compliance records deleted; corpus restored exactly; post-cleanup metrics byte-identical to baseline).

## Failure 1 — unrecognized error params fabricate a failure banner (fabricated-error-state species, inverse polarity of the ancillary fabricated-success genus)

Direct navigation to `/contractors?error=bogus-never-produced-value` renders:

```
Action failed. Verify required onboarding/compliance state and references.
```

No action ran; nothing failed. The interface affirmatively discloses a failure event that never occurred — the inverse-polarity sibling of the `/ancillary-revenue` fabricated-success banner verdicted in cycle 11. **Root cause:** `app/(authenticated)/contractors/page.tsx` line 44 — the error banner predicate is truthiness of `params.error` alone, with a generic fallback message for any value outside the four recognized keys. A crafted or mistyped link causes the surface to bear false witness about workflow failure — eroding operator trust calibration in both directions across the fleet's banner texture. Correct pattern exists in the codebase: ownership-progress renders banners only for recognized keys.

**Genus consolidation:** the fabricated-event-disclosure genus now has both polarities verified in canon — positive (`/ancillary-revenue` success fabrication) and negative (`/contractors` failure fabrication) — with a shared root shape: param-keyed banners whose predicates test existence rather than membership in the produced-key set.

## Failure 2 — silent server cap on compliance records with affirmative footer misrepresentation (bounded-universe genus, sixth surface)

Controlled expansion of the compliance-record corpus to **104** schema-valid rows produced footer:

```
100 of 100 records · page 1 of 4
```

while organizational SQL truth was 104 rows. **Root cause:** hard `limit 100` in the compliance query at `app/(authenticated)/contractors/page.tsx` line 24. No bounded-universe disclosure anywhere. Operator consequence is concrete on this surface: compliance records are the verification substrate for insurance/authority/registration — a contractor's records beyond the cap are invisible in the register, including verification state, while the footer affirmatively asserts completeness. The same `limit 100` texture is present on onboarding tasks (line 23) and `limit 50` on applications/lifecycle events — unexercised this cycle, registered as latent.

Notably the master-records register on the same surface is **uncapped and honest** — footer `35 of 35 records` with complete pagination — demonstrating the correct pattern exists in the same page.

## Positive witnesses (25 passing checks)

- **Metric cards exact**: contractors 35, active 35, onboarding 0, executed agreements 0, attention indicators exactly 2 — matching independent SQL arithmetic including the 45-day compliance-expiration window semantics — with exact composition disclosure (`open disputes plus compliance expiring within 45 days`).
- **Master records row-set exact** across pagination: all 35 contractors name-keyed exact on contact/lifecycle-status/onboarding/activation texture, honest uncapped footer.
- **Applications register exact**: SYN-APP-0001 row matches SQL on every rendered cell including raw timestamp truth.
- **Onboarding tasks (6) and compliance records (4) row-set exact** — type/status/identifier/effective/expiration/verification texture.
- **Lifecycle event history exact** including JSON payload bytes.
- **Contractor directory exact** for the spot contractor: equipment count 2, contracts 0, disputes 0, expiring 2, activation `not yet` honest for null.
- **Genuine write-path workflow end-to-end**: real application submission through the form — clean redirect, exact DB persistence (`submitted` status, linked contractor record), lifecycle event evidence written, register rendering exact (`CTRL-DOT-001 / CTRL-MC-001`, B_STANDARD), contractor count metric incrementing exactly to 36.
- **Real error-key banner exact** (`invalid-application` copy verbatim).
- **Access boundaries**: anonymous gated; contractor session cannot read the management surface (seeded-environment observation).
- **Restoration byte-exact**; residue zero.

## Registered observations (non-verdict)

- **Nondeterministic tie-ordering texture**: seed rows share identical `created_at` timestamps and the ordering clauses carry no tiebreaker, so row order within tied groups can reshuffle between renders. Rows themselves are exact; ordering instability registered as a determinism observation for the remediation wave.
- **Raw timestamptz text rendering** (`2026-12-26 17:47:41.450183-08`) in several tables — exact but operator-hostile precision texture, consistent across the surface.
- **`canReadDisputes ? count : '0'`** directory substitution — viewers without `dispute.read` are shown a literal `0` dispute count rather than a redaction marker. Unwitnessed with available sessions (owner holds the permission); registered as a potential false-zero-redaction texture for authority-plane review.
- Latent `limit 100`/`limit 50` caps on tasks/applications/events queries unexercised.

## Scope limits

- Compliance-verify, onboarding-complete, activation, lifecycle-transition, and application-review write paths not exercised (the application-submission path was the cycle's write witness); several are transition-rule gated and merit a dedicated mutation-semantics cycle.
- Cross-tenant isolation not re-probed; relies on prior-cycle GUC+RLS witnesses.

## Canon absorption note

Canon absorbed through `974b8145e`: CTO scan-machinery closure series (rootcause correction, violations-measured-exact, blocker closure, hermeticity adjudication) and the PR199 unmasking-cascade note — all ci-doctor/ariel/alva/product-engineer machinery, nontransport. Harness corrections disclosed: pagination-aware measurement applied to the master register; tie-ordering artifacts of identical seed timestamps corrected to row-set comparison semantics; CSS-uppercase transform accounted in directory extraction (same correction species as cycle 8); the intermediate failing runs are retained in the JSON artifacts of record.
