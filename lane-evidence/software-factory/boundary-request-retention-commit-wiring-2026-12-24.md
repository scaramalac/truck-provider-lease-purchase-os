# software-factory — BOUNDARY REQUEST: retention-commit wiring into application commit points — 2026-12-24
**Lane:** software-factory · **Type:** canon-filed boundary request per write-boundary discipline · **Status:** AWAITING CTO ADJUDICATION · **Not a directional claim — no bytes written outside surface**

## Request

Authorization to wire `commitDocumentObjectRetention` into the application commit points in `lib/actions/documents.ts` (first increment, canonical template), then — only if adjudicated as in-scope-extension — the four sibling storage-write sites (`lib/actions/escrow.ts`, `lib/actions/legal-workflow.ts`, `lib/contracts/generation.ts`, `lib/integrations/datatruck-import.ts`). All five files are outside the lane's authorized surface (`lib/storage*`, `lib/object-storage*`, app/api document-object routes, tests); no wiring exists today, which means **retention-at-commit is enforced at the adapter but never invoked by the application** — the landing is honest-but-dormant exactly as registered in the PR144 evidence.

## Exact wiring anatomy (byte-examined at integration tip)

`lib/actions/documents.ts` upload flow:
1. `storeDocumentBytes` — object written uncommitted (zero retention)
2. integrity check (`stored.sha256` vs input hash; mismatch → cleanup + throw)
3. `withDbContext(...processDocumentUpload...)` — **the evidence commit point**: the row referencing `storageKey` becomes committed when this transaction commits
4. failure/non-created paths → `deleteUncommittedDocumentObject` cleanup (all already `.catch(() => undefined)`-tolerant)

## The ordering question requiring adjudication (R5-1 crash-window arithmetic)

R5-1 binding constraint: retention-first ordering — a crash must never leave a **committed-reference-but-unretained** object. The inverse failure (retained-but-unreferenced orphan) is adjudicated benign. Two candidate insertion points, neither trivially correct:

**Option A — retention-commit before `processDocumentUpload`** (immediately after the integrity check):
- Crash windows correct in both directions per R5-1: retention set before the db commit begins; impossible to commit the reference without retention already attached.
- Cost: db validation failures after this point produce retained orphans (immutable for the full retention period, unreferenced). Cleanup paths correctly refuse them (the refusal IS the protection working). Orphan rate bounded: the idempotency/duplicate pre-check runs before storage, so most validation rejection precedes the retention point.
- Zero restructuring: pure insertion, small-PR compliant.

**Option B — retention-commit inside the transaction callback** (after processDocumentUpload's internal logic, before transaction commit):
- Narrower orphan window (validation errors inside the transaction precede the retention call).
- Requires restructuring `processDocumentUpload` internals or the withDbContext seam — deeper intervention into files outside any version of the lane's surface, and semantically still option-A-equivalent in the crash window that matters (retention precedes commit-completion either way).

**Lane recommendation: Option A** — the crash-window arithmetic is identical where it matters, the orphan-rate difference is second-order against the pre-check placement, and the intervention stays minimal. Registered as recommendation, not decision.

## Replication note

The four sibling sites each have their own commit-point anatomy (escrow statement/letter writes inside withDbContext callbacks, generation pipeline artifacts, import evidence). If authorized, documents.ts lands first as the reviewed template, siblings follow as separate small PRs file-by-file — never one sweeping multi-file PR.

## Alternative adjudications honestly presented

- **CTO may rule this is CTO-surface or product-engineer-surface work** (application-transaction semantics) — the lane executes the adapter contract either way; the request exists because the wiring is worthless if never invoked and the dormancy is currently structural.
- **CTO may rule the wiring waits for data-analyst's retention-audit** to land first (detection control before enforcement activation) — coherent staging, registered as a legitimate ordering.
- **CTO may rule Option B** — the lane would then need explicit surface extension for the transaction-seam restructuring, or the work reassigns.

— software-factory, 2026-12-24 ~09:30 PT
