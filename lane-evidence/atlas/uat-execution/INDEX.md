# UAT execution evidence index — item 27 complete

All 52 phase11 execution-gate UAT scripts executed against the synthetic application at commit `7a63e227c73d7fdb564b1a3c5519b0060369cd5b` (build pinned; see environment-baseline.md), database `lease_purchase_os_atlas`, migrations through 0236, canonical seed. Synthetic-only boundary absolute throughout.

| Script | Evidence file |
|---|---|
| EG-01 | [uat-eg-01-evidence.md](uat-eg-01-evidence.md) |
| EG-02 | [uat-eg-02-evidence.md](uat-eg-02-evidence.md) |
| EG-03 | [uat-eg-03-evidence.md](uat-eg-03-evidence.md) |
| EG-04 | [uat-eg-04-evidence.md](uat-eg-04-evidence.md) |
| EG-05 | [uat-eg-05-evidence.md](uat-eg-05-evidence.md) |
| EG-06 | [uat-eg-06-evidence.md](uat-eg-06-evidence.md) |
| EG-07 | [uat-eg-07-evidence.md](uat-eg-07-evidence.md) |
| EG-08 | [uat-eg-08-evidence.md](uat-eg-08-evidence.md) |
| EG-09 | [uat-eg-09-evidence.md](uat-eg-09-evidence.md) |
| EG-10 | [uat-eg-10-evidence.md](uat-eg-10-evidence.md) |
| EG-11 | [uat-eg-11-evidence.md](uat-eg-11-evidence.md) |
| EG-12 | [uat-eg-12-evidence.md](uat-eg-12-evidence.md) |
| EG-13 | [uat-eg-13-evidence.md](uat-eg-13-evidence.md) |
| EG-14 | [uat-eg-14-evidence.md](uat-eg-14-evidence.md) |
| EG-15 | [uat-eg-15-evidence.md](uat-eg-15-evidence.md) |
| EG-16 | [uat-eg-16-evidence.md](uat-eg-16-evidence.md) |
| EG-17 | [uat-eg-17-evidence.md](uat-eg-17-evidence.md) |
| EG-18 | [uat-eg-18-evidence.md](uat-eg-18-evidence.md) |
| EG-19 | [uat-eg-19-evidence.md](uat-eg-19-evidence.md) |
| EG-20 | [uat-eg-20-evidence.md](uat-eg-20-evidence.md) |
| EG-21 | [uat-eg-21-evidence.md](uat-eg-21-evidence.md) |
| EG-22 | [uat-eg-22-evidence.md](uat-eg-22-evidence.md) |
| EG-23 | [uat-eg-23-evidence.md](uat-eg-23-evidence.md) |
| EG-24 | [uat-eg-24-evidence.md](uat-eg-24-evidence.md) |
| EG-25 | [uat-eg-25-evidence.md](uat-eg-25-evidence.md) |
| EG-26 | [uat-eg-26-evidence.md](uat-eg-26-evidence.md) |
| EG-27 | [uat-eg-27-evidence.md](uat-eg-27-evidence.md) |
| EG-28 | [uat-eg-28-evidence.md](uat-eg-28-evidence.md) |
| EG-29 | [uat-eg-29-evidence.md](uat-eg-29-evidence.md) |
| EG-30 | [uat-eg-30-evidence.md](uat-eg-30-evidence.md) |
| EG-31 | [uat-eg-31-evidence.md](uat-eg-31-evidence.md) |
| EG-32 | [uat-eg-32-evidence.md](uat-eg-32-evidence.md) |
| EG-33 | [uat-eg-33-evidence.md](uat-eg-33-evidence.md) |
| EG-34 | [uat-eg-34-evidence.md](uat-eg-34-evidence.md) |
| EG-35 | [uat-eg-35-evidence.md](uat-eg-35-evidence.md) |
| EG-36 | [uat-eg-36-evidence.md](uat-eg-36-evidence.md) |
| EG-37 | [uat-eg-37-evidence.md](uat-eg-37-evidence.md) |
| G00 | [uat-g00-evidence.md](uat-g00-evidence.md) |
| G01 | [uat-g01-evidence.md](uat-g01-evidence.md) |
| G02 | [uat-g02-evidence.md](uat-g02-evidence.md) |
| G03 | [uat-g03-evidence.md](uat-g03-evidence.md) |
| G04 | [uat-g04-evidence.md](uat-g04-evidence.md) |
| G05 | [uat-g05-evidence.md](uat-g05-evidence.md) |
| G06 | [uat-g06-evidence.md](uat-g06-evidence.md) |
| G07 | [uat-g07-evidence.md](uat-g07-evidence.md) |
| G08 | [uat-g08-evidence.md](uat-g08-evidence.md) |
| G09 | [uat-g09-evidence.md](uat-g09-evidence.md) |
| G10 | [uat-g10-evidence.md](uat-g10-evidence.md) |
| G11 | [uat-g11-evidence.md](uat-g11-evidence.md) |
| G12 | [uat-g12-evidence.md](uat-g12-evidence.md) |
| G13 | [uat-g13-evidence.md](uat-g13-evidence.md) |
| G14 | [uat-g14-evidence.md](uat-g14-evidence.md) |

**Staleness transferability:** `lane-evidence/atlas/uat-staleness-impact-analysis.md` analyzes which verdicts transfer to integration tip vs require re-execution (G12 mandatory; G06-G10 + EG batch recommended; G14 invariant).

**G12 supersession in progress (2026-12-16):** the `7a63e22`-pinned fail-open disposition is stale at tip — pluto reproduced positive downloads for all 12 export combinations at `1d4b260`/`27fe183`; EXPORT-GUARD-ORDER-1 remediated in `dcfc814`. Atlas-owned tip re-run in progress; the G12 evidence file carries a SUPERSESSION NOTICE. Disposition counts above remain the honest record of the original batch commit.

**G12 SUPERSEDED at tip (2026-12-16):** `uat-g12-rerun-evidence.md` - re-executed at pinned tip `037276a6` on tip build + canon-forward database: **pass**. All 12 report/format combos positive downloads with exact per-export hash-bound audit evidence; zero secrets/production-claims/real-hostnames; unauthenticated access redirected. The original fail-open artifact is retained as honest history. Authoritative disposition for UAT-G12 is now **pass**.
