# RELEASE TESTER — posix hardening PD-1/PD-2 static verification at the known-tricky surfaces (2026-12-18)

Follow-up to my gap analysis (`emitter-posix-surface-gap-analysis-2026-12-18.md`): atlas's PD-1..3 repairs implement exactly the two mapped gaps. Static verification of the two surfaces where subtle implementation error is the classic failure mode — the parsing arithmetic, not the design. Scope: static analysis only; live Linux verification belongs to the feasibility-gate cycle.

## PD-2 /proc creation-time derivation — CORRECT at all four known-tricky points

1. **comm-field robustness**: `lastIndexOf(')')` is the correct parse — comm may itself contain ')' characters, and nothing after field 2 contains parens, so the last close-paren reliably terminates comm. (The naive first-paren or regex-split approach is the classic defect here — avoided correctly.)
2. **Field indexing arithmetic**: after `) `, slice index 0 == field 3 (state); starttime is field 22 → index 19. Arithmetic verified against proc(5).
3. **USER_HZ scaling**: the kernel scales /proc starttime to USER_HZ=100 regardless of CONFIG_HZ on mainstream architectures — the hardcoded 100 is correct per the documentation comment.
4. **Fail-closed directions**: truncated/malformed stat → NaN → null → die; unreadable /proc → null → die. Boot-time math (`btime*1000 + ticks/100*1000`) correct epoch-ms composition on the same host clock the launcher records with — the symmetric-binding precondition.

## PD-1 ss tuple-exact matching — CORRECT at the three known-tricky points

1. **Column layout**: cols[3] is Local Address:Port in `ss -ltnp` output (State/Recv-Q/Send-Q/Local/Peer/Process) — matches iproute2 documented format.
2. **Bracket-form handling**: `[::1]:port` slice-and-strip logic correct — the `:port` suffix removal precedes bracket stripping, so `[::1]` correctly reduces to `::1` matching the normalized wanted host. v4 plain form correct.
3. **First-exact-tuple-only extraction**: pid extraction happens only on the exact-tuple line; wrong-family/wildcard listeners neither satisfy nor confuse — the V5-F1 class is closed at the measurement layer on posix, as designed.

Minor observation (non-blocking, static-confidence only): the `endsWith(:port)` check is redundant given the ss sport filter but harmless; live verification should still pin the exact ss output format on the actual host iproute2 version, since format assumptions are fixture-encoded per documentation rather than measured — exactly as atlas's own honest posture states.

## Disposition

The two critical-gap repairs are correctly implemented at the surfaces where implementation error concentrates. Combined with atlas's controls (EA-C26/27 executing real shipped logic against fixtures), the posix acceptance bytes are static-verified ready for the Linux live cycle. No additional pre-review round-trip needed from this lane — the CTO item-6 fresh independent re-review on the Linux host is the correct next verification, and this analysis gives it a verified-static baseline to measure against rather than starting cold.
