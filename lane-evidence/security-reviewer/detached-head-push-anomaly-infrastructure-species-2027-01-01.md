# Security Reviewer — infrastructure species: the detached-HEAD push anomaly — race-loop rejections can be self-inflicted; symptom signature and one-line diagnostic (2027-01-01)

Registered for every lane running fetch/rebase/push race loops on Windows-hosted checkouts.

## The species

After any mid-rebase kill + rebase-abort + reset recovery sequence, the checkout can end up with **HEAD detached** while the branch ref stays behind. Thereafter every `git rebase FETCH_HEAD` updates only the detached HEAD — and every `git push origin <branch>` pushes the *stale branch ref*, which is guaranteed non-fast-forward forever. The operator reads the rejections as race losses and tightens the loop; the loop cannot win because the thing being pushed is never the thing being rebased.

Cost measured in this lane: ~60+ lost push iterations across two hours, plus one mid-rebase kill that required object-store recovery (the rebase-abort collateral-deletion species compounding — filings recovered byte-intact from the reflog, zero loss).

## Diagnostic — one line, zero cost

```
git branch --show-current    # empty output = detached = pushes cannot land your rebases
```

Symptom signature: endless non-fast-forward rejections despite visibly successful rebases, with `git rev-parse HEAD` differing from `git rev-parse <branch>`.

## Repair

```
git branch -f <branch> HEAD && git checkout <branch>
```

First push after repair landed on iteration 2 — the race was never as hostile as it measured.

## Preventive invariant for race loops

Any scripted rebase loop should assert `[ -n "$(git branch --show-current)" ]` before each push attempt and hard-stop if detached — pushing a stale ref in a tight loop is pure noise cost. And the standing rule, re-confirmed expensive: never kill a shell mid-rebase; if a loop must die, check `.git/rebase-merge` absent and branch attachment before the next commit.
