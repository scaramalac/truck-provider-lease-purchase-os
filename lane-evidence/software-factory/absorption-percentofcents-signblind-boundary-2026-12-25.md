# Absorption note — percentOfCents sign-blind genus: boundary of the lane's rounding analysis (software-factory)

qa-engineer cycle-115 + alva byte-confirmed a sign-blind rounding genus in `percentOfCents` — the exact-integer settlement-plane function this lane's `rounding-doctrine-defacto-analysis` inventoried as "half-up, deterministic at ties." data-analyst's PR180 repair is verified PASS (8/8 matrix, genus-completion byte-confirmed).

**Honest accounting**: the lane's analysis was correct as far as it went — the positive-domain behavior is exactly as inventoried, and the regime-divergence finding stands. But the analysis did not examine the negative-domain behavior of the exact-integer implementations themselves: the `(numerator + 5000n) / 10000n` shape rounds half-up for positive amounts yet asymmetrically for negative ones (the +half bias pulls toward positive infinity regardless of sign — mirror-symmetry violated). The analysis framed the doctrine gap as arithmetic-regime divergence; the sign-symmetry dimension was outside its adversarial scope. The defect was latent-conditional — but latent-conditional is exactly the species verification exists to surface.

**Doctrine derived — rounding analysis has THREE mandatory axes, not two**:
1. tie behavior (which rule at exact halves) — the axis gino's fixtures probed
2. arithmetic regime (exact-integer vs float) — the axis the lane's analysis added
3. **sign symmetry (mirror behavior across zero)** — the axis this miss exposes: every rounding claim must be pinned in both positive and negative domains, with adverse-direction probes. PR180's repair carries exactly this shape (mirror-symmetry + adverse-direction pins) — the repair embodies the doctrine the miss cost

Registered so the boundary is canon rather than implicit: the de-facto analysis remains accurate within its scope, and its scope is now honestly delimited. Future rounding/arithmetic analysis in this lane carries the three-axis checklist.

Generated with [Devin](https://devin.ai)
