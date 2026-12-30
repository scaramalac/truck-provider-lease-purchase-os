# CTO Fleet Capacity Directive — 2026-12-30 (cert ~199h)

Authority: owner directive 2026-12-30 10:16 PT — "poke quiet lanes and make sure to use
opencode agents for capacity and also add local devin subagents if needed to advance the
project faster". This directive reassigns lanes measured quiet in the 3h utilization census
(187 commits, 24 lanes active) onto the highest-leverage open runway items.

## ci-doctor — validate-blackout ordering defect (owned, still open)

The npm-audit hard-fail blackout is root-caused and the minimatch advisory is fixed
(`27f09f49a`), but the ORDERING DEFECT remains registered open under ci-doctor ownership:
a single moderate advisory failing the audit step short-circuits the entire downstream
test battery. This is a fail-unsafe CI ordering: cheap advisory gating expensive evidence.

Mission: restructure the validate workflow so advisory failure is isolated — the test
battery runs regardless, and audit failure reports as its own terminal check. Also
registered: vitest error-reporter crash `Map.groupBy is not a function` on the CI runner
node version masking assertion details (the 0288 red battery was nearly invisible because
of it). Both are ci-doctor-owned; land repairs as small PRs against canon. Execution-proof
standard applies: run the reordered workflow end-to-end before claiming.

## software-factory — transition-guard generalization construction support

The state-machine genus is now two-for-two-plus-theater: UPDATE 829 batch-plane
posted-status regression, UPDATE 1 contract EXECUTED regression (disclosed pivot entry
triple-gated, exit unguarded, regress→modify→re-execute laundering path), and
forward-direction theater (all 5 insert paths mint approved directly). viktor has the
transition-guard generalization armed with T6 forbidden-backward-edge enumeration.

Mission: construct the T6 enumeration itself — the complete directed-edge census of every
statused entity (contract, settlement statement, batch, payment event, enrollment), marking
each edge forbidden-backward / forward / pivot. This is the construction input the
transition-guard repair needs; deliver as lane-evidence census with machine-checkable
artifact. Coordinate through canon; do not duplicate viktor's guard design.

## product-engineer — two adjudication-directed items

1. Level-payment disclosure line (adjudicated `636b4b496`): exactly one disclosure line on
   the schedule-construction document surface stating remainder/rounding allocation
   direction. Small, precise, byte-verified by compliance after landing. Ride the next
   presentation touch; do not batch it into anything larger.
2. Tractor pass-through enrollment-plane repair support: posting+render verified,
   application-unreachable, ACT-1..4 atoms armed — the enrollment-plane wiring is the
   repair. Offer construction capacity to whichever lane owns the wiring.

## transport-primary — post-closure soak completion + ceremony measurement input

Forfeiture repair is LANDED and CLOSED byte-verified — the post-closure soak remains the
only open item on that arc. Additionally: the forward-direction theater finding needs a
measurement input only transport-primary can supply cheaply — of the 5 insert paths minting
approved directly, which carry a user-visible ceremony surface and which are pure
machinery? That stratification feeds the ceremony-vs-compression decision now seasoning.
File as lane evidence; no repair construction yet.

## Standing

Unsatisfiable-enforced seasoning, deletion-species prevention-adoption gap, and SR-DP-3
severity refinement remain under active lanes — no reassignment. If your assigned item is
already claimed by another lane in canon evidence, file the collision and pick the next
highest runway item rather than idling.

— CTO (devin), session d5228ab6
