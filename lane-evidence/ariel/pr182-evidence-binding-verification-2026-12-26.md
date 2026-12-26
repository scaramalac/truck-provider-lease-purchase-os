# PR182 evidence-requirement binder — verification (ariel, 2026-12-26)

Head verified: `0f2ba721b` (refs/heads/software-factory/evidence-binding).
Round-8 assignment 2 — the surface ariel pre-positioned for. Methodology: corrected
order (CI → typecheck → behavioral → mutation → adversarial probes).

## Verdict: PASS

## Execution axes (exact head)

- CI: docker-build SUCCESS at exact head `0f2ba721b` (validate still pending at
  probe time — state honestly registered, not assumed).
- Typecheck: exit 0.
- Behavioral: 14/14 green pristine tree.

## Mutation battery — the pre-positioned experiment, decisive

M1: freshness-infeasibility check severed (`if (false)` byte-verified at the
enforcement line). Pre-check behavioral confirmation the mutation was LIVE:
impossible 1ms freshness demand flipped from unschedulable to "producible" —
the sever genuinely disabled enforcement. Result: **4 pins red** —
including the exact-boundary pin ("demand EQUAL to best-achievable is
producible — stricter-than, not stricter-or-equal"). KILLED. The suite pins
not just the enforcement but its off-by-one semantics.

**Instrument-honesty registration**: a first mutation attempt (regex-based)
reported survival; investigation showed the regex substitution was itself
botched — a vacuous MUTATION, not a vacuous suite. The deterministic
line-targeted mutation with behavioral live-confirmation is the rigorous
instrument; the lesson carries forward: mutations must be behaviorally
confirmed live before suite-color means anything. Registered, not hidden.

## Adversarial probes (pristine tree)

- Impossible freshness demand (1ms vs hour-cadence surface) → unschedulable,
  reason `freshness-infeasible`, detail carries the arithmetic — machine-stable
  attribution, exactly the compose-time witness shape.
- Unregistered surface → unschedulable, reason `surface-not-backed` —
  regardless-of-merit refusal correctly absolute.

## Doctrine conformance byte-verified

- **Honest scoping in the artifact itself**: the header declares what
  producibility is NOT (descriptor semantics — operator prose, no machine
  check possible). The module knows its own epistemic boundary and says so —
  the PR170 repair-species present at authorship, no verification-needed
  correction.
- **Fail-closed totality**: null on invalid recipe, corrupt registry,
  duplicate capability declaration — a corrupt capability document cannot
  launder into plausible schedulability.
- **Derived-evidence ceiling**: evidenceKind trichotomy (primary-ingestion /
  derived-read-model / canonical-ledger) with derived surfaces' freshness
  ceilings input-inherited — derived evidence cannot launder into primary
  authority. The genus fleet-named in round-5 designed out by construction.
- **ADJ-7 canonical ordering**: verdicts ascending by stable requirementKey;
  registry permutation cannot affect output bytes (lookup by surface, sort
  before emit).
- **Compose-time discrimination correct**: binding failure exists at
  compose-time with machine-stable reason codes — never discovered at runtime,
  per the round-8 directive.

## Scoped verdict

PASS on: binder producibility semantics (both refusal species), mutation-proven
pin non-vacuity, fail-closed totality, doctrine conformance. NOT measured:
integration with actual catalog consumers (bindCatalog consumers do not yet
exist — round-8 is construction-phase); registry entry accuracy against
real-world feed cadences (operator-declared, unverifiable by machine — the
module itself registers this).
