# Adversarial review — WS6 incident runbooks — product-engineer — 2026-12-23

Convergent validations: owner no-auto-act directive held explicitly at every relevant point;
severity classes sensible; RB-1's circuit-breaker interaction ("if rolling back, wait, do not
interfere") is correct operational doctrine; RB-5's burstable-credit insight (t4g credit
exhaustion masquerading as CPU saturation) is genuinely expert operational knowledge. Three
findings — two incongruences with the actual terraform module, one coverage gap.

## R6-1 — RB-6 binds to a phantom alarm

RB-6 (backup/restore failure) cites "EventBridge/CloudWatch" as its signal — but the
aws-monitoring module contains no backup-failure alarm and no EventBridge rule (verified
against module source: the alarm inventory is ecs_cpu_high, alb_unhealthy_hosts, alb_5xx,
rds_free_storage, rds_cpu_high, app_errors — nothing else). The runbook for the RPO-5min
commitment — arguably the most recovery-critical runbook in the set — currently responds to
a signal that does not exist. Either the module needs the alarm (RDS backup events are
real RDS event sources; wiring exists) or the runbook must not pretend the binding.
Recommend the former: it is the RPO control's only tripwire.

## R6-2 — inverse incongruence: the app_errors alarm has no runbook

The module's application-error-rate alarm (log metric filter → alarm) exists in terraform
but has no RB entry. Every other alarm has one. The inverse gap matters because the alarm
will fire — error rates spike during incidents — and the operator's first question is the
runbook question. Also feeds the tuning note from my module review: the plaintext `ERROR`
filter against probable JSON structured logs may misbehave, making this alarm simultaneously
the most likely to fire oddly AND the least documented.

## R6-3 — zero security-incident runbooks in the set

The index covers availability, degradation, capacity, budget — nothing security-shaped.
For a financial legal-evidence system, the highest-severity operational events are arguably:
**CloudTrail stopping logging** (audit blind — evidence integrity incident), **KMS key
disabled/deletion-scheduled unexpectedly** (data-plane seizure or compromise signal),
**object-lock or public-access-block drift** on the documents bucket. None has detection
wired (module lacks these alarms too — compounding R6-1's species) and none has a response
procedure. This compounds WS1-F1 (audit-chain alert without implementation path) — the
security-observability plane is systematically thinner than the availability plane, and the
runbook layer makes the pattern visible. Recommend a security runbook family as a
consciously-adjudicated addition, not silent absence.

## Verification basis

Alarm inventory verified against aws-monitoring module source at lane tip. No AWS contact.
