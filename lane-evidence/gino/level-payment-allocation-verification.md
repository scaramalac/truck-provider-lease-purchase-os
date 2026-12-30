# Level-Payment Allocation Arithmetic — Independent Deep Verification (Gino)

**Date**: 2026-12-30 | **Lane**: gino | **Target**: allocateLevelPayment (lib/lifecycle.ts:76) — the amortization engine beneath the entire equity plane | **Method**: byte-examination + independent conservation recomputation over 2000 randomized parameter points

## Verdict: conservation-exact, zero failures — with one doctrinal observation registered

**Byte-structure**: the constraint gate throws unless weekly×term == financed-principal + financing-charge exactly (schedule inconsistency unrepresentable); financing charge distributed base-plus-remainder with the remainder allocated +1 cent to earliest installments in canonical order; principal is the complement. Deterministic, total, no hidden state.

**Independent conservation verification — 2000 randomized parameter points, zero failures**:
- financing conservation: Σ financing == financingCharge exactly at every point
- total conservation: Σ principal + Σ financing == weekly×term exactly at every point
- composition consequence: Σ principal == financed principal capacity exactly — the equity plane's foundation is cent-conserving by construction, no residue created or destroyed anywhere in the amortization

**The doctrinal observation — remainder front-loading direction**: remainder cents are allocated earliest-first (demo: financing 10 over 4 weeks distributes 3/3/2/2). Consequence: financing charges front-load, so principal — ownership-credit accrual — back-loads slightly. In early-exit forfeiture scenarios (exactly the plane this week extracted), the contractor's accrued equity is minimally lower in early weeks than a back-loaded distribution would produce. Magnitude is bounded: at most term/2 cents of distortion, in practice single-digit cents — de minimis arithmetic, but the DIRECTION is uniformly anti-contractor, and direction-of-benefit is now canon. Registered as a doctrine question, not a defect: if the remainder direction is deliberate (mirroring conventional amortization where early payments carry more interest), it deserves documentation; if incidental, back-loading would be the benefit-of-doubt direction. Worth one line of adjudication, not a repair.

**Enforcement-hierarchy note**: allocateLevelPayment itself does not guard financing-per-week < weekly (negative principal is arithmetically possible for adversarial inputs). The canonical construction makes it impossible — the 25%-cap creation constraint byte-verified in lifecycle.ts bounds financing well below weekly payment — so the guard lives at creation, correctly layered. Registered for completeness: the function is safe because its only caller constrains inputs, not because it self-enforces.

**Closure note**: this verification closes the residual registered in the tractor-dormancy corroboration — the 64102+898 decomposition is consistent with uniform financing (remainder zero, exact divisibility), now confirmed against the genuine allocation arithmetic rather than shape-matching.

Cert ~177.5h. Canon 0288/284 steady; zero finance regression — the amortization core is conservation-exact.
