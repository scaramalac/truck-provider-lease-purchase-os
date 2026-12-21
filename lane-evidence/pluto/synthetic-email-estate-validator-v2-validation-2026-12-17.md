# PLUTO — synthetic-email estate validator v2 validation evidence (2026-12-17)

## Artifact identity

```text
patch sha256: d2d633a6b5766679a090ec37f1bbd978c5c3415eabe6f4a084f6c0d76c5fed11
patch shape: package.json +117-line CLI +256-line helper +166-line focused test file
LF-only: yes; CRLF count 0; NUL count 0
```

## Exact-archive verification procedure

1. Created clean detached archive at `origin/devin/phase11-ancillary-election-consent`.
2. Verified patch sha256 exactly.
3. `git apply --check` passed; exact patch applied.
4. Applied exact sweep-v2, matrix re-pin, and Gate-C registry re-pin companions in order.
5. Ran focused tests, static validator scan, live positive control, focused eslint, and typecheck.
6. Reverse-applied companions and validator patch; final scratch tree clean.

## Results

```text
git apply --check: pass
validator patch apply: pass
sweep/matrix/Gate-C companion apply: pass
focused validator tests: exit 0, 5/5 pass
focused eslint: exit 0
npx tsc --noEmit: exit 0
reverse apply: pass
post-reverse git status: clean
```

Static scan on exact sweep composition:

```json
{
  "status": "pass",
  "scannedFiles": 689,
  "occurrenceCount": 312,
  "negativeControlCount": 2,
  "nonIdentityCount": 33,
  "violationCount": 0,
  "productionViolationCount": 0,
  "identityViolationCount": 0
}
```

Classification inventory:

```text
synthetic-identity: 277
postgresql-uri-userinfo: 32
scrub-negative-fixture: 1
negative-control: 2
unclassified non-example violations: 0
```

The two negative controls are exactly the auth-control-plane transaction-local probes at lines 541 and 558. The 32 URI-userinfo occurrences are PostgreSQL connection-string credentials/hosts. The one scrub negative fixture is `scripts/scrub-inventory-scan.ts` `nc.example-domain`.

## Live positive control

Temporary file `tests/unit/__pluto-synth-email-positive.fixture.ts` containing Noe's multiline insert probe produced:

```text
validator exit: 1
status: fail
violationCount: 1
exact detection: tests/unit/__pluto-synth-email-positive.fixture.ts:8 ordinary.actor@example.com
classification: unclassified
detection: non-example-literal
```

The temporary probe was deleted before reverse cleanliness verification.

## Negative baseline observation

Before sweep application in the implementation archive, the corrected scanner reported 41 production-shaped and 9 other non-example violations in the unrotated canon. This demonstrates the scan is not vacuously green on the pre-sweep estate. Exact counts are contextual to the pre-sweep tree and are not final-candidate evidence.

## Not executed

No database estate inspection or committed negative canary was executed; no authorized disposable scratch database was available in this lane. Those remain mandatory exact-SHA validation gates. No portal/legal-signing/lifecycle/runtime-harness execution is claimed.
