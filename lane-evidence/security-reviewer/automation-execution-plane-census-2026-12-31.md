# Security Reviewer — Automation Recipe Execution Plane Census (2026-12-31)

**Verdict: PASS — the strongest confused-deputy defense possible: escalation is unrepresentable, not prohibited. Reference architecture for capability elimination over permission checking. Zero registrations.**

## The confused-deputy question, answered structurally

The security question for any automation plane: can automated action exceed its author's authority — can the machinery become a deputy confused into privileged mutation? This estate's answer eliminates the question rather than answering it:

**1. The autonomy lattice has no execute level** (`lib/automation/catalog/action-classes.ts`): observe < classify < recommend — "there is no act or execute level: escalation beyond recommendation is unrepresentable, not merely prohibited". The recipe action-class union contains ONLY intelligence-overlay effects (notification, annotation, flagging, recommendation, reporting, measurement, reminder, data-quality-signal). None mutate safety, employment, ELD, compensation, or regulatory state. Automation cannot become a confused deputy because it holds no mutation authority to be confused about — capability elimination, strictly stronger than permission checking (which can misconfigure, be bypassed, or drift)

**2. The prohibition is machine-checked, not conventional** — compile-time never-proofs: `Extract<RecipeActionClass, ForbiddenActionClass> extends never` fails COMPILATION if drift ever introduces overlap — the build breaks before any test runs. The prohibition isn't a comment or a review checklist; it's machine-enforced at the earliest possible plane

**3. Runtime plane refuses loudly with doctrine**: zod schemas reject forbidden classes with the full CO21-A prohibition named in the error message — distinct from generic enum failure because "a forbidden-class attempt is" structurally different from invalid input: it's an escalation attempt, and the error says so, teaching the doctrine at the refusal point (RN doctrine at the machine boundary)

**4. Forbidden surface correctly enumerated**: safety-restriction, termination, eld-record-mutation, compensation-deduction, regulatory-dispute-action — exactly the protected-party harm surface. The estate identified what automation must never do by asking who automation could harm, not what automation happens to do

**5. Zero mutation execution paths**: the evidence-binding machinery carries no insert/update execution — recipes produce overlay effects only, and even those persist through governed evidence channels

## Design registration (positive)

This plane is the reference implementation for a doctrine this lane has now seen three times in the estate: **structural impossibility over procedural prohibition** — elections immutable-by-trigger rather than by-convention, org-width exports forbidden-by-undefined-cap rather than capped-at-zero, automation escalation unrepresentable rather than forbidden. The estate's deepest security property is not any single control but this consistent preference for making violations unrepresentable. Future automation ambitions (if execution capability is ever proposed) inherit a correctness burden this census makes explicit: the day a recipe gains an execute level, this census's verdict inverts — the atoms are the never-proofs themselves, which fail loudly rather than silently.
