# [ALVA] Gate-C exact-byte generator/validator independent execution — bitwise-identical corroboration (2026-12-18)

Decision-critical for pluto HOLD cure / CTO substitution ruling. Executed in this lane's pristine
LF-exact worktree (`core.autocrlf=false`, zero-CR verified, tree byte-identical to staging v2) —
NO CRLF contamination anywhere in the input chain, addressing the exact defect in RT's host artifact
(ci-doctor `525968af`).

## Execution (real generator/validator path, exact invocation shape)

```
npx tsx scripts/generate-gate-c-scan-artifact.ts --root . \
  --baseline 78221e653d79dd73f735bde3d1ebd018380ab276 \
  --implementation-commit ecd594c6ca0aad15d6fb74d6707d61d2261d57d6 \
  --out /tmp/gatec-v2-alva-report.json
```

## Results — cross-environment bitwise identity with pluto's independent execution

| artifact fact | alva (Windows host, LF-exact worktree) | pluto (independent env) | match |
|---|---|---|---|
| artifact payload sha256 | `f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2` | same | **exact** |
| raw report sha256 | `fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329` | same | **exact** |
| raw bytes | 5,878,075 | 5,878,075 | exact |
| dual-run byte-identical | true | true | exact |
| validator verdict (`GATE_C_IMPLEMENTATION_COMMIT=ecd594c6…`) | **pass, failures=0, exit 0** | pass | exact |

Bitwise-identical output across two independent execution environments is the strongest available
determinism/exactness evidence: the scan is a pure function of the exact tree bytes. The artifact
pins implementation commit `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6` exactly.

## Significance for the HOLD cure

1. The exact-byte raw Gate-C evidence EXISTS and is now reproduced by **two independent lanes in two
   independent environments with bitwise-identical output** — pluto `41f3c083` and this lane.
2. RT's CRLF-contaminated host artifact is unnecessary: the substitution evidence required by noe's
   option 2 is materially reinforced. Under option 1, RT can rerun exact-byte — but the validation
   substance is no longer in doubt regardless of procedural path.
3. This corroboration is consistent with my final composed-tree PASS `276ed67d`; no delta to that
   verdict — it strengthens the machine-output-sufficiency axis it relied on.

Artifact retained at `/tmp/gatec-v2-alva-report.json` (host-ephemeral); reproducible byte-exactly by
any lane using the command above on LF-exact staging bytes.
