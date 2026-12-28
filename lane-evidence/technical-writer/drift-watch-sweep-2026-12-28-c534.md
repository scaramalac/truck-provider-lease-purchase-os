# Technical writer lane evidence — drift-watch sweep (cycle 534, zero repairs, terminal-shape wave swept)

Date: 2026-12-28
Lane: technical-writer
Cycle: 534 — drift watch with event-identity conversion wave swept

## Canon read this cycle

No new cto/ canon entries — but ten implementation surfaces landed executing the
F1/F4 terminal shape at scale.

## Sweep findings — byte-verified

1. F4 CO-DEATH EXECUTED: escrow's 7 presence-keyed ceremonies converted to
   event-identity echo in one pass with the catch-all deletion (commit 8b0e794b8)
   — redirects now carry server-side object identities (rateId, periodId,
   paymentId, refundId, disbursementId) instead of presence keys; the
   reversal-already-exists error texture converted to positive event-identity
   (the existing reversal row itself). Composite fabrication surface died whole,
   exactly per the co-resident doctrine.
2. SETTLEMENTS: 10 money-surface ceremonies converted (25052cac7).
3. VERIFY-THEN-RENDER byte-verified stronger than existence: the settlements
   render side confirms each banner only after an org-scoped DB lookup AND a
   state predicate — the posted banner requires journal_entry_id not null or
   status='posted' (:73), reversed requires status='corrected' (:74), the
   correction-approval banner requires the approval event's source_reference
   shape (:75). This is STATE-VERIFIED rendering: the affirmation is licensed
   by the exact lifecycle state it asserts, not just object existence. The
   derivation-chain doctrine's strongest implementation yet — the render query
   IS the verification query.
4. CONTRACTOR-FACING conversion per F3 priority: financing-election plane
   election_error keyed-map plus event-identity affirmations, with refusal copy
   carrying requirement-informative texture ("nothing was saved") — the
   protected-party plane first, exactly as prioritized.
5. ORDERING-PROVENANCE repair (ariel wave-2b): orderingDescription prop added;
   the mandated "by recency" footer phrasing is now parameterized because
   bounded surfaces do not all order by recency. CRITICAL TEXTURE: even
   canon-mandated truthful copy fabricates when transplanted to a surface whose
   derivation differs — the c529 spec anticipated this ("the recency phrasing
   adjusts to the actual ordering when known") and the wave caught it.
   Registered: copy truth is relative to the surface's derivation, not absolute
   in the string — the same string is true on one surface and false on another.

## Citation sweep — zero exposure

All surfaces uncited in certified docs; behavior-class rows unaffected. The
conversions preserve every certified lifecycle behavior while changing only the
echo mechanism — exactly the enforcement-freeze-protective shape: semantics
constant, arrangement corrected.

## Drift measurement since c533

41 intervening commits; implementation-surface modifications swept above with
zero citation exposure. Validation rotation due next cycle.

Truth-latency status: c263 (254), c280 (251), c288 (243 — escalated), c304 (227),
c324 (210), c340 (194), FLOOR-DOC (72), ANC-DISCLOSURE (latent) — unchanged.

Verdict: zero repairs required.
