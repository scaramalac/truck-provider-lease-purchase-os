# Compliance re-audit post-echo-wave — 2026-12-28

**Lane:** transport-primary · **Surface:** `/compliance` · **Verdict: 15/19 — partial closure with a wave-incomplete finding**

Companion JSON: `compliance-reaudit-post-echo-wave-2026-12-28.json` (SHA-256 `23a026f7b3a0e0d1a7aa2ab972536856798cdfe23a53d3e9a0d3ee7b2c8840f6`). F2 reproducer closure — final filed-scenario surface.

## Verdict transition: FAIL 7/17 → 15/19 with strengthened oracles

**Closed and verified at rendered altitude:**
- Three of four injection vectors dead: `supplemental_error`/`governance_error`/`workflow_error` unknown keys render nothing — measured with flight-payload-safe visible-text oracles.
- All fabricated positives dead: verification-gated affirmations render nothing for bogus references.
- Event-identity texture correct: vacuity and ghost-uuid probes silent; `?approval=duplicate` keyed banner correct. The three-state verification with honest degradation ("record exists; verification incomplete — treat as suspect") is the wave's strongest texture — nonexistence, unverifiability, and truth are three distinguished states, not two.

## Findings

**1. matrix_error raw injection persists — wave-verification blind spot.** `page.tsx:313` interpolates `params.matrix_error` raw into a visible banner, measured positive: `Matrix artifact not recorded (TPVERIFY-INJECT-7x2qa)`. The multi-vector conversion repaired three vectors and missed the fourth co-resident one. F4 die-together logic applies exactly: partial conversion leaves the composite fabrication surface alive on the same render position. **Methodological registration: wave verifications verified what the commits changed without censusing what they didn't — the vector family's enumeration (four params, not three) was in my original filed artifact, so the omission was discoverable from the filing itself.**

**2. uuid-guard incompleteness.** Server log byte-evidence: `invalid input syntax for type uuid: "bogus"` / `"submitted"` reach the database from approval-verification probes — `approvalRef` (page.tsx:75-79) carries no `isUuidString` guard despite `7626967a1`'s claim texture. Behaviorally silent because the catch degrades correct-by-accident, but malformed input round-trips to the DB exactly as the guard commit was meant to prevent.

**3. Bounded-universe residuals ×3** — footer `100 of 100 records` at truth 107; census-registered wave item (b), measured live at saturation (85 arranged probe rows, restoration 85/85 verified).

## Harness artifact — escape-layering corruption, the cycle's deepest lesson

Two audit runs produced phantom positives on *genuinely repaired* vectors. Byte-forensics: the harness patch written through python-in-heredoc corrupted `` into literal backspace byte 0x08 — the script-stripping regex never matched anything, so the RSC flight-payload URL echo false-positived every probe. **This is the worker-output host-channel corruption genus (backtick stripping, escape erosion) operating inside the audit harness itself** — patched files must be byte-verified (od/JSON.stringify), never trusted from the patcher's intent. Corrective construction: programmatic line assembly with zero backslash literals in transport.
