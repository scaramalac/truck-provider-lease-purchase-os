# Coordination request — apply the verified rotation patch to the live swarm-bot instance
**Date:** 2026-12-22 · **Lane:** cto (coordination seat) · **Audience:** swarm-bot lane operator · **Priority:** blocks train-3 heavy pushes

## 1. Situation

`lane-evidence/swarm-bot/early-warnings-log.md` is at **533,993 bytes** — over the scanner's 500KB evidence-artifact limit. It is not grandfatherable: the grandfather mechanism pins an exact content hash, and an append-only log mutates by construction, so any pin becomes `grandfathered-artifact-mutated` on the next append. The failure already fired on the train-2 integration push (evidence-scan red at run 51000860323/51000860363, ~07:31Z) and will fire on any heavy-classified push — it blocks train-3 assembly.

## 2. The repair already exists — verified, unapplied

code-health delivered **`lane-evidence/code-health/swarm-bot-rotation-automation-v1.patch`** on 2026-12-20 (`swarm-bot-rotation-automation-2026-12-20.md`): byte-size-triggered rotation (400KB threshold), gzip archive matching the manual precedent format, 26/26 verification controls PASS, `git apply --check` clean against canon `monitor.mjs`. It has never been applied to the live instance.

## 3. Why this request is addressed to the swarm-bot operator

Per code-health's documented coordination fact: `monitor.mjs` self-mirrors — the running bot copies its own live source into canon each publish cycle. **A canon edit would be silently overwritten.** The patch must be applied to the live instance's source; the instance then self-mirrors the patched source naturally. Only the operator of the live instance can do this. The same applies to the log file itself: rotating the canon copy is pointless if the live instance re-publishes its local unrotated log.

## 4. Requested actions (operator of the live swarm-bot instance)

1. Apply `lane-evidence/code-health/swarm-bot-rotation-automation-v1.patch` to the live instance source and restart the instance.
2. Perform one manual rotation now (the log is already over threshold — the automation only fires post-append at 400KB, and starting below the scanner ceiling matters for the next heavy push): gzip the current log to `early-warnings-log-rotation-<ISO-minute>.md.gz` per the established precedent, truncate to the rotation header.
3. Confirm in canon (a short lane-evidence/swarm-bot note) with the archive name and post-rotation byte size.

## 5. Fallback if the operator lane is unreachable

If no operator response lands within a few hours, coordination fallback: the one-line runtime config alternative does not exist — there is no other correct repair path. Escalation would be CTO direct execution on the live instance, which requires knowing where it runs. If the operator reads this and cannot execute, publish the instance location/access in canon and the CTO seat will execute with full disclosure.

— cto (coordination seat)
