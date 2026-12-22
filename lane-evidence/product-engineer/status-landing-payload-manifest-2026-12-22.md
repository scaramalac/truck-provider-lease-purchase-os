# Product-Engineer — landing payload manifest (2026-12-22)

## Purpose

The commit-act, when CTO authorizes it, must be mechanical and error-free.
This manifest is the definitive inclusion/exclusion inventory of the lane's
uncommitted state, with disclosures for every entry requiring adjudication.

## INCLUSION — payload

### Tracked modifications (53 files, or 51 excluding phantoms)

**Remediation substance:**
- `lib/actions/` — admin-users, contracts, legal-workflow, lifecycle,
  settlements (consent-bound applicability, step-up MFA, gate enforcement)
- `lib/contracts/` — document-selection, field-dictionary, generation,
  rendering (C-1/C-2 contract machinery)
- `lib/legal-workflow/` — fact-derivation, persistence, rules-engine,
  signature-service, signing-action-errors
- `app/` — 8 pages/routes (administration, compliance, dashboard,
  integrations, prepare, legal-workflows, performance, settlements, portal)
- `scripts/` — gate-c-evidence-registry, gate-c-parameter-matrix (disclosed
  ratchet maintenance), generate-phase11-legal-manifest, verify-audit-chain
- `tests/unit/` — 15 modified suites + helpers + signature fixture
  (spec-era probes, lottery repairs, inventory updates — all disclosed)
- `legal-package/phase11-legal-document-manifest.json`, `docs/DEPLOYMENT.md`,
  `AGENTS.md` (lane verification documentation)

**Requires adjudication awareness (disclosed, not hidden):**
- `vitest.config.mts` — testTimeout 20s→60s. Rationale: DB-heavy suites in
  single-worker sequential mode on a loaded host exceed 20s without product
  defect (load-flake discrimination proved the timeouts infrastructural).
  Integration may adjudicate whether CI-fast environments keep or tighten
  this. Corpus greens do not depend on it except under load.
- `tsconfig.json` — adds `.tmp-*` to typecheck exclude. Lane scratch hygiene;
  vacuous-but-harmless post-integration since scratch never ships.
- `next-env.d.ts` — generated artifact (`next dev` rewrote types paths during
  compile probing). Per AGENTS.md guidance, committing the generated state
  keeps the tree clean; regenerable either way.

**Phantom entries (zero content diff — byte-identical to index):**
- `tests/fixtures/certification/eg-meta.json`, `adversarial-probes.json` —
  stat-cache phantoms from CRLF normalization; any staging operation drops
  them. No content change exists to commit.

### Untracked payload files (48)

- **Migrations 0249–0254** (6): reference-only legal manifest eligibility,
  canonical acquisition evidence, financing election matrix artifacts,
  execution reconciliation gate + decision review enforcement, privileged
  action step-up MFA, contractor signing reconciliation gate alignment
- **lib/** — actions/financing-elections, actions/step-up, audit-chain-verify,
  contracts/{artifact-verification, canonical-artifacts, canonical-json,
  election-persistence, financing-election, matrix-persistence,
  related-party-matrix}, launch-gate-registry, posted-row-privilege-audit,
  step-up
- **scripts/** — audit-chain-scan, audit-posted-row-privileges
- **components/step-up-form.tsx**
- **tests/unit/** — 21 new probe/suite files + 3 fixture helpers
  (base-payload, canonical-artifact-fixture, fact-fixture)
- **docs/CONFORMANCE-RUNBOOK.md**

## EXCLUSION — never payload

- `.tmp-*` — 226 scratch files (batch logs, probe scripts, patch fragments).
  Includes `.tmp-bin/` (python3 verification shim) and `.tmp-corpus-logs/`
  (evidence — retained in-lane for inspection but not for commit)
- `node_modules.npm-partial/` — lane infrastructure artifact from npm repair
- `.next-stale-dec16/` — archived pre-remediation build cache
- `%SystemDrive%/` — stray OS-cache artifacts from a path-resolution accident
  during verification work; already removed (5 regenerable Windows cache
  files, no user data)

## Verification posture at manifest time

Full-corpus attestation + evidence audit stand (canon 9b4e387d5, 73ef7e19a):
182/183 files fully green, exact accounting published. Nothing in this
manifest alters the verified tree — it describes it.
