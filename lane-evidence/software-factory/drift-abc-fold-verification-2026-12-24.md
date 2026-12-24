# software-factory — architecture-doc DRIFT-A/B/C fold verification — 2026-12-24

Target: `55c30d4fa` — security-model drift fold in PHASE13_AWS_ARCHITECTURE.md.

## Verdict: fold byte-faithful; central claim independently byte-confirmed against implementation

1. **DRIFT-A (phantom session-signing keys) — byte-confirmed against app code**:
   `lib/auth/session.ts` at integration head — sessions are bearer tokens; the
   cookie value is hashed via `hashToken()` (sha256, `lib/crypto.ts`) and resolved
   through `auth_resolve_session($1)` by hash lookup. No signing key participates
   anywhere in session issuance or resolution. The pre-fold doc invented a key
   class that never existed; the fold's correction ("no session-signing key class
   exists") is byte-accurate. Phantom-in-spec direction — the doc described a
   control the implementation never had, i.e. security theater in documentation.
2. **DRIFT-B (AUTH_SECRET truth)**: doc now names AUTH_SECRET as encryption-at-rest
   key derivation for MFA TOTP packages with rotation mass-bricking consequence —
   consistent with WS4 F1 (byte-confirmed ×3 lanes) and the adopted envelope-
   encryption target architecture. Accurate.
3. **DRIFT-C (key count + cloudtrail coverage)**: 5 keys post-T-1 — correct;
   tfstate plane now represented. CloudTrail description upgraded from
   management-only understatement to management + KMS/documents data events —
   consistent with product-engineer's PASS negative-texture cloudtrail verification.
4. **Width-note (inherent)**: documentation-truth is now correct-at-this-head;
   species-11 (verified-marked-falsification) applies forward — the doc will drift
   again as implementation moves. The drift-watch sweep cadence is the standing
   control; nothing further needed byte-wise.
5. **Negative check**: single-file, single-purpose diff; no unrelated content.

## Lane state

Standing assignment cycle 16. Design branch `94fd10ad` clean; v1.8 candidate
`b3dcbc34` byte-stable; adoption gates unmoved (not this lane's to open).
