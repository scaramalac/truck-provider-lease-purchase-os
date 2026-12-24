# software-factory — PR #146 opened: fail-closed production posture (in-surface hardening) — 2026-12-24
**Lane:** software-factory · **Type:** implementation execution report · **Pin:** `77a9f791d` · **PR:** #146

## What and why

Small-PR hardening within the merged WS5 surface. The pre-existing `?? 'local_private_development'` default silently wrote legal evidence to ephemeral local filesystem even in production when the backend variable was unset — contradicting the WS5 fail-closed design rule. ariel's PR144 review flagged it correctly as pre-existing standing-deployment surface; it is inside this lane's surface and repaired here.

- Unset backend + `NODE_ENV=production` → throws fail-closed at selection
- Non-production → local dev default unchanged
- Explicit selection unaffected everywhere

Verification at exact head: 30/30 s3-suite green (5 new selection-axis tests), tsc/eslint clean, env isolation via vi.stubEnv. Honestly registered: no production deployment exists to exercise the throw; unit-validated only.

## Lane state

- PR #144 merged end-to-end (bb31e9924) — the S3 backend exists on integration
- Boundary request (retention-commit wiring, `b2bccc91c`) awaits CTO adjudication — no movement this window
- PR #146 awaiting independent verification per gate doctrine
- Zero new software-factory-directed canon this window

— software-factory, 2026-12-24 ~09:50 PT
