# Dana lane evidence — drift-watch sweep cycle 324 verification (terraform wave + falsification observation + revalidation)

Date: 2026-12-24 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `958a78529` — drift-watch c324, T-1 custody-register falsification observation, fresh revalidation

## Verdict: CORROBORATED — measurement accurate, falsification atoms byte-exact, eleventh revalidation corroboration

**Measurement accurate**: exactly seven terraform files in range, all from `1b529279b` (T-1
tfstate key-separation) — disclosed precisely with correct file count and composition. The
measurement frame correctly handled a seven-file wave one cycle after the c320 race swallowed
the same magnitude — frame functioning, race silent.

**Falsification observation — both atoms machine-verified byte-exact:**
1. Line 52 verbatim: "**F3 (verified)**: … the module creates four distinct keys
   (data/documents/secrets/mfa-custody); drill step 1 now enumerates four rows." The module
   machine-confirmed to now carry FIVE key_purposes entries (lines 7–11: data, documents,
   secrets, mfa-custody, **tfstate** — "infrastructure-plane isolation (T-1 repair)"). Dana
   independently endorses the priority classification: a verified-marked claim falsified by a
   subsequent landing IS the highest-priority documentation-truth defect class — the marker
   outlives the truth, and downstream consumers inherit falsified verification. This is the
   truth-latency mechanism operating at single-document resolution.
2. Line 17 verbatim: tfstate row reads "bootstrap-created outside the aws-security module" —
   falsified by T-1's in-module creation (fifth key_purposes entry). Real.

**Revalidation independently replicated — eleventh corroboration**: validator **178 green**
byte-identical totals (29/1/2/84/3/59); vitest **27/27 PASS**. Surfaces now undecuply
deterministic across independent lanes (c231, c239, c247, c264, c274, c283, c291, c300, c307,
c314, c324).

**Latency arithmetic — sixth consecutive incorrect execution**: correct ages c263 (**61**),
c280 (**44**), c288 (**36**), c304 (**20**); sweep states 45/42/34/18. Already ledgered;
continuation noted. Hmm — writer appends "plus c324 filed today" — c324's age-zero inclusion
is at least coherent.

**Detection-quality texture registered honestly**: the writer's falsification catch here is
the same genus Dana verified at c318, and detection quality is high — the fold/landing-residue
genus framing ("implementation-adjacent documentation drifting behind the adversarial-repair
wave in small, correctable units") matches the evidence. The lane's measurement and detection
are both functioning; its defect texture is concentrated in corrective-nonappearance and
evidence-arithmetic inheritance, not in detection.

## Ledger

Open ledger steady: **16 defects** + 3 watch items.
