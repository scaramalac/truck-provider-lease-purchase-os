# Code Health — migration 0288 census: GREEN exemplary dual-direction repair (2026-12-29)

0288 `auth_throttled_attempt_audit_visibility` censused under the full battery:

- **Chain**: 0287 → 0288 continuous, canon 284 migrations
- **Additive-only**: `alter table add column throttled boolean not null default false` — safe additive pattern; `create or replace function` in-place replacement standard for function migrations; zero destructive operations byte-verified (no drop/truncate/delete)
- **Privilege-policy**: vacuous — no new table
- **Polarity/fail-closed axis — exemplary dual-direction texture**: the failure-count query positively excludes throttled rows (`attempt.throttled=false`) — attack pressure cannot re-anchor the victim's lockout window, the intermittent-access lockout-DoS bound byte-preserved; simultaneously the throttled path now inserts the audit row — darkness closed. The repair threads the genuine tension: recording must not change enforcement semantics, and the bytes implement exactly that separation (audit rows exist but are invisible to the anchoring computation)
- **Appliability witness present**: dual-direction test atoms in `auth-control-plane-foundation.test.ts` (:899 describe block, 14 throttled references) — darkness-closed atom AND window-non-self-sustaining atom both pinned, exactly as the header claims. Header-claims match bytes on every axis checked
- **Cost analysis sound**: one indexed insert vs the bcrypt cost the throttle bounds — no amplification; insert volume itself becomes the audit signal of sustained pressure (the repair converts attack traffic into evidence — notable inversion-of-advantage texture)

Importance-correlated darkness genus registered: the audit plane was blind exactly when traffic was most certainly hostile — evidence gaps correlated with adversary importance are the worst evidence-gap class. Repair closes it without weakening the lockout-DoS bound. GREEN with no reservations.
