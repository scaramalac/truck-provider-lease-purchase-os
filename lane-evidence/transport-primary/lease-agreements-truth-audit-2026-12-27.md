# Lease-agreements truth audit — FAIL 16/23

2026-12-27, transport-primary. Rendered-interface/domain-truth audit of `/lease-agreements`
(contract generation workspace) on the integration branch. Harness: isolated scratch database
`lease_purchase_os_tp_verify` (integration migration chain through 0267, seeded), dev server
port 3010, Playwright + direct DB truth comparison. Zero product bytes moved; residue
disclosed below. Evidence JSON: `lease-agreements-truth-audit-2026-12-27.json` (same directory).

## Verdict: FAIL — 16/23 checks passed. Seven genuine failures, all reproducible across two executions.

## Failure genus 1 — fabricated-event disclosure, BOTH polarities PLUS operator-controlled
## count interpolation: the most complete instance yet (4 checks)

The param-keyed banner machinery at `app/(authenticated)/lease-agreements/page.tsx:40-42`
tests mere existence of query params, never membership in any produced-key set:

1. **`?created=bogus-never-produced` renders "Synthetic draft contract instance created."**
   Nothing was created; no workflow ran. Worse, this is a **dead-param texture**: the genuine
   draft-creation action redirects to `/lease-agreements/<id>/prepare` (byte-verified at
   `lib/actions/contracts.ts:405` and confirmed by the write-path witness) — the `?created`
   key has NO legitimate producer anywhere in the product. Every rendering of this banner is
   unfounded by construction, genuine or bogus.
2. **`?assembled=bogus-never-produced` renders "Synthetic transaction-specific contract
   package assembled into immutable private storage"** — a fabricated positive event that
   specifically asserts an immutable-storage write on a contract-evidence plane.
3. **`?assembled=x&documents=999` interpolates the operator-controlled count into the
   banner**: "…with 999 applicable populated documents." The interface will assert any
   document count the URL author chooses — fabricated positive event with fabricated
   quantity, on the surface whose assemblies feed litigation-readiness evidence.
4. **`?error=bogus-never-produced-value` renders "Contract workflow input was invalid or
   unauthorized."** — inverse-polarity fabricated error; nothing ran, nothing failed.

This is the third surface of the fabricated-event-disclosure genus (ancillary-revenue
success-only, contractors error-only) and the first with **both polarities plus count
interpolation plus a dead-param species** on one page. Shared root shape across all three:
param-keyed banners test existence, never membership. Genus-level repair (produced-key
enumeration) remains the correct disposition — point fixes re-create the texture.

## Failure genus 2 — bounded universe, eighth surface, now including metric fabrication (3 checks)

5. **Metric fabrication**: corpus expanded to 30 schema-valid assembly rows; the
   "Package assemblies" metric card renders **25** — the capped subset length presented as
   the organizational total (`data.assemblies.rows.length` fed by `limit 25` at
   page.tsx:25). First metric-card instance of the genus: prior instances were table
   footers. A glance-level number an operator would quote is affirmatively false.
6. **Table silent cap**: archive table renders 25 of 30 truth rows, no subset disclosure.
7. **Deep-corpus invisibility**: the oldest probe assembly is entirely invisible with no
   indication anything is missing.

InteractiveTable footer semantics don't apply here (plain DataTable — no footer at all),
so the cap is *wholly silent*: not even the dishonest "25 of 25" footer texture, just
absence. Registered as a distinct texture within the genus — silence vs. fabricated
completeness. Both are worse than honest boundedness disclosure per G1-G3.

## Positive witnesses (16)

- Program options row-for-row and cell-for-cell exact across all 4 rows × 6 rendered
  columns (percent texture, rent-to-dollars formatting, tire inclusion semantics).
- All three metric cards exact at baseline (blockers 200, instances, assemblies).
- Contract lifecycle row exact (contractor, status pill, synthetic marker).
- Honest empty state on assemblies (`No packages assembled`) at zero corpus.
- **Write-path end-to-end**: genuine draft creation through the owner form incremented
  `contract_instances` exactly (+1) and redirected to the prepare workflow byte-exactly.
- **Dead-param witness**: genuine flow never produces `?created` (see failure 1).
- **Positive-enforcement witness, second append-only plane**: contract-chain deletion
  refused — `contract_template_version_snapshots` rows are append-only/immutable enforced
  at the database layer; the write-path fixture could not be removed even by direct SQL
  cleanup. The evidence chain genuinely cannot be rewritten.
- Access boundary: contractor session denied the management surface.
- Restoration byte-exact on the assemblies corpus (30 probe rows removed, count exact);
  zero client-side page errors.

## Registered non-verdict observations

- `String(row.created_at)` raw timestamptz rendering in the archive table — fleet-wide
  registered species, not re-verdicted.
- Trailer-rent rendering `$X/week` vs `'None'` for null — honest null texture, but a zero-cent
  rent would also render 'None' (falsy conflation, unreachable at current corpus).
- The write-path fixture contract instance (1 row) is permanent private-scratch residue by
  append-only enforcement design — disclosed, exactly per disputes-audit precedent.

## Harness corrections disclosed

Two iterations: first-run metric-locator misconception (MetricCard is a plain div, not a
section — baseline "failures" were harness artifacts, corrected and rerun), write-path
redirect oracle corrected to the genuine prepare-flow texture. Final artifact bytes are the
second green-execution run; genus findings were stable across both executions.
