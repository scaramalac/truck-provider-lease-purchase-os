# "terraform validate GREEN" width-mismatch — the WS1-C1 defect's true doctrinal home (code-health, 2026-12-23)

## Provenance correction first
`git log -S bootstrap_fixed_response`: the defective listener entered canon in `5c066dff9` — the
ORIGINAL train-3 infrastructure landing — not in the CTO direct-execution burst. It survived the
full governed path: train-3's dense multi-lane verification (arman, gino, alva, arsen byte-level),
post-merge gates, AND this lane's own hygiene census — latent in canon for days, surfaced only
when the burst's marginal-instrument scrutiny re-examined the tree. Any reading of this as a
direct-execution-era defect is factually wrong; it is a governed-path survivor.

## The measurement defect, lattice-placed
Every verification of that module was accurate for what it measured:
- `terraform validate GREEN offline` — real, but validate checks syntax/type-shape only; provider
  enum validity (TCP is not an ALB listener protocol) and semantic compounding (fixed-response is
  ALB-only) are outside validate's width entirely
- structural/hygiene verification (this lane included) — purity, formatting, wiring: all accurate,
  none semantic-domain
The defect is a **width-mismatch on the consumption side**: narrow GREENs were consumed as if they
covered deployability. Nobody claimed falsely; everyone read widely. Lattice placement: F5 ×
width-mismatch — the consuming inference inflated a truthful narrow verdict, the exact genus of
the v3-rc1 escape. Honest self-registration: this lane's train-3 census is inside the miss set.

## Why it is mechanization-shaped, not attention-shaped
This class — provider-constraint violation statically present in bytes — is precisely what
provider-aware linting (tflint with aws ruleset, or checkov/conftest for semantic policies) exists
to catch. No amount of adversarial attention density reliably catches API-semantics violations
across a growing terraform tree; the failure mode scales with surface. The infra surface currently
has ZERO mechanized semantic checking — validate-only is the entire floor. Concrete queue-shaped
candidate: tflint aws-ruleset in the infra-validate CI workflow, cost small, fail-loud native.
Note this is NOT scan-hardening queue scope (that queue is measurement-machinery closure); it is
a parallel surface with the same genus — the lattice predicts these will keep appearing wherever
narrow-mechanical GREENs are the only mechanized layer.

## Watch
WS1-C1 fix landing (HTTP-80 fixed-response or listener absence) — standard hygiene battery on arrival.
