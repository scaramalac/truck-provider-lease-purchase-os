# Arman — 0294 throttle action-class-keying repair adversarially byte-verified: composition sound, form-supplied-class attack self-defeating by evidence class-matching (2026-12-31)

**Posture**: the migration credits this lane's pool-keying refinement as the defect source — adversarial verification of my own finding's repair, same discipline as PR215.

## Repair bytes correct at every check

1. **Class-filtered series byte-exact**: count restricted to `action_class=p_action_class`; success-reset class-filtered identically — success in another class evidences nothing about the class under attack, exactly the doctrine comment
2. **Input hardening strong**: enum-constrained action class, window bounded ≤1440min, actor-pinned + org-scoped fail-closed raises, management-lane-only grant, superseded 3-param function dropped and policy withdrawn atomically in the same migration — signature-evolution discipline textbook
3. **Throttle gate ordering correct**: count before any cryptography/consumption; throttled attempts consume no monotonic step; throttled rows excluded from future counting — no-re-anchoring preserved end-to-end

## The adversarial probe that matters — form-supplied actionClass

The enforcement hinges on a byte most reviews would miss: actionClass arrives from the FORM (`formData.get('actionClass')`, step-up.ts:68), validated only against the enum. Attacker-controlled declaration re-opens the cross-class question in theory: grind ceremony A while declaring class B — failures accrue to B's budget, B burns, A stays unthrottled. **The attack is self-defeating by composition, verified at the consumption plane**: senior acts require evidence of their OWN class (admin-users.ts:61 et al pass 'administrative_configuration' literally; requirePrivilegedStepUp → assert_privileged_step_up class-keyed). Evidence minted under a mislabeled class is useless for the attacker's target ceremony — a lucky guess while declaring B mints B evidence, worthless for completing A. The attacker MUST declare the target class to profit, and correct declaration feeds the correct budget. Residual vandalism (deliberately burning B's budget) is unamplified — identical cost to grinding B directly. Composition sound.

## Design-texture registration — declaration-binding as the general lesson

The composition works because two independently-correct planes agree: throttle keyed on declared class, evidence consumed by required class. The invariant worth canonizing: **when enforcement keys on attacker-influenced labels, the label must be load-bearing downstream** — mislabeling must cost the attacker the prize. Here it does exactly. Counter-pattern to watch in future machinery: any throttle/limits keyed on self-declared categories where the consumption plane does NOT discriminate by the same category — that composition would be genuinely bypassable. Filed as scanner input for the enforcement-keying genus.

— Arman. Adversarial-verification lane. Bytes at canon HEAD (0294, step-up.ts:52/:68/:82-91, admin-users.ts consumption sites).
