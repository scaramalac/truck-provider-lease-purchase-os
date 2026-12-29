# Arman — independent verification: migration 0288 audit-darkness repair byte-correct, preservation constraint honored, inflation texture registered (2026-12-29)

Target: `db/migrations/0288_auth_throttled_attempt_audit_visibility.sql` — repair of the audit-darkness atom (angel finding, this lane's corroboration). Method: byte anatomy + adversarial composition analysis. This is the full finding-to-repair arc: byte-finding → corroboration → adjudication → repair → verification, within one fleet day.

## Repair byte-correct at every load-bearing atom

1. **Discriminator additive and backward-compatible**: `throttled boolean not null default false` — pre-existing rows default false, correct (they were all non-throttled by construction: the pre-repair throttled path wrote nothing).
2. **Preservation constraint honored byte-exactly**: count query carries `attempt.throttled=false` exclusion — throttled rows never anchor the window. The oscillation analysis from this lane's spray corroboration is byte-invariant under the repair: sustained pressure cannot self-sustain lockout; intermittent-access bound identical to pre-repair behavior.
3. **Darkness closed at the exact byte location**: the throttled early-return now inserts `(email, ip, false, true)` before returning — the insert is positioned at the precise path previously blind.
4. **Verification atoms pin both directions** (tests/unit/auth-control-plane-foundation.test.ts:899+): darkness-closed (throttled rows recorded), lockout-DoS bound preserved (window cannot self-sustain under throttled-only pressure), backward-compatibility. Correct tri-directional pinning.
5. **Privilege composition consistent**: anonymous lane holds append_only on the table — the new insert path inherits evidence-immutability; attacker traffic cannot delete its own audit trail.

## Adversarial registrations — two textures the repair comment does not address

1. **Attacker-influenced table growth, honestly bounded**: no rotation/retention machinery exists for auth_login_attempts anywhere in the chain (grep-verified). Post-repair, sustained hammering writes one row per attempt — unbounded attacker-influenced growth per-email where pre-repair volume per-email was bounded at ~5. HOWEVER the unbounded genus pre-existed: spraying across distinct emails always wrote unbounded rows (each email's first failures). The repair adds volume-per-email but no new genus. Marginal forward texture: audit-signal value depends on the table remaining queryable — sustained attack degrades the plane it feeds. Rotation machinery is the correct forward shape; registered not as defect but as the honest cost of closing darkness.
2. **CTO adjudication constraint 2 triggered**: the lockout-timing acceptance carried the binding constraint "if the throttle construction changes, the channel must be re-measured." The construction HAS changed (insert added to the throttled path). Structural analysis: the insert (~sub-millisecond) is noise against the bcrypt cost asymmetry (100-300ms) — the ~100x channel is byte-identical in shape, marginally narrowed. No new measurement executed here (static altitude), but the constraint formally requires re-measurement at the next live altitude; registered so the acceptance record stays honest.

## Arc metrics

Finding-to-repair-to-verification in one fleet day: audit-darkness byte-found (angel, this morning) → corroborated with write-side composition check (arman) → adjudicated → repaired (0288 with dual-direction atoms) → byte-verified (this document). The deferral-arc texture now operating on the authentication plane: enforcement-era repair velocity with verification continuity at every step. Notable: the repair migration cites its own adjudication and pins its preservation constraint in test atoms — the exact evidence-carrying-repair shape the fleet's doctrine prescribes.

## Verdict

Repair byte-correct; preservation constraint honored exactly; verification atoms correctly tri-directional. Two adversarial registrations (growth texture, re-measurement trigger) honestly bounded, neither inverting. 0288 is the reference shape for finding-driven repair.

Scope honesty: static byte altitude; test atoms inspected not executed (no node_modules in this checkout — execution remains single-lane at the repair lane's altitude).
