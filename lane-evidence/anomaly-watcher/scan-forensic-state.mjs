// Extracted from run-scan.mjs — extraction step 7 (final scan functions).
// scanForbiddenPatterns + scanSecurityAdjudicationState + scanSharedWorktreeObservation.

export function scanForbiddenPatterns(ref, { gitGrepAt, positive, upsertFinding }) {
  const roots = ['app', 'lib', 'db', 'tests', 'scripts'];
  const skipOrOnly = gitGrepAt(ref, '(^|[^A-Za-z0-9_])(it|test|describe)\\.skip\\(|\\.only\\(', roots);
  if (skipOrOnly.length) upsertFinding({
    id: 'AW-FORBIDDEN-SKIP-OR-ONLY', class: 'forbidden-pattern', severity: 'critical', status: 'active',
    title: 'integration tree contains skipped or focused test declarations in scanned product/validation surfaces',
    owner: 'validation owner / CTO', refs: { integration: ref }, evidence: { matches: skipOrOnly.slice(0, 100), count: skipOrOnly.length },
    recommendedAction: 'Treat as fail-closed until each occurrence is proven a positive control fixture or removed.'
  });
  else positive('forbidden-no-skip-or-only', 'no it/test/describe.skip or .only declarations found in scanned surfaces');

  const chainEvidenceEmpty = gitGrepAt(ref, 'chainEvidence\\s*[:=]\\s*\\[\\s*\\]', roots);
  if (chainEvidenceEmpty.length) upsertFinding({
    id: 'AW-FORBIDDEN-VACUOUS-CHAIN-EVIDENCE', class: 'validation-evidence', severity: 'critical', status: 'active',
    title: 'integration tree contains literal empty chainEvidence assignment/pass shape',
    owner: 'Release Tester / CTO', refs: { integration: ref }, evidence: { matches: chainEvidenceEmpty.slice(0, 100) },
    recommendedAction: 'Fail closed; empty chain evidence must never certify.'
  });
  else positive('forbidden-no-empty-chain-evidence', 'no literal empty chainEvidence assignment found in scanned surfaces');

  const skipIfMissingLines = gitGrepAt(ref, 'skip-if-missing', roots);
  const suspiciousSkipIfMissing = skipIfMissingLines.filter((line) => !/no skip-if-missing/i.test(line));
  if (suspiciousSkipIfMissing.length) upsertFinding({
    id: 'AW-FORBIDDEN-SKIP-IF-MISSING', class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'skip-if-missing language appears outside explicit negative doctrine comments',
    owner: 'Release Tester / validation owner', refs: { integration: ref }, evidence: { matches: suspiciousSkipIfMissing.slice(0, 100) },
    recommendedAction: 'Classify each occurrence; missing evidence must fail closed rather than skip/pass vacuously.'
  });
  else positive('forbidden-no-skip-if-missing', 'only negative doctrine comments mention skip-if-missing; no active weakening pattern found', { benignDoctrineLines: skipIfMissingLines });
}


export function scanSecurityAdjudicationState(ref, { readFileAt, positive, upsertFinding }) {
  const rlsPack = readFileAt(ref, 'lane-evidence/latency-optimizer/rls-overlap-adjudication-pack-2026-12-18.md') || '';
  const equipmentNarrowMigration = readFileAt(ref, 'db/migrations/0021_contractor_internal_access_deny.sql') || '';
  const equipmentBroadMigration = readFileAt(ref, 'db/migrations/0035_portal_child_record_rls.sql') || '';
  const escrowFoundation = readFileAt(ref, 'db/migrations/0001_foundation.sql') || '';
  const escrowDynamicRls = readFileAt(ref, 'db/migrations/0011_contractor_rls_hardening.sql') || '';
  const equipmentOverlapProven = rlsPack.includes('equipment_units') && rlsPack.includes('narrow policy is redundant under current effective visibility') && rlsPack.includes('terminal/historical assignment');
  const equipmentPolicyShapesPresent = /status\s+in\s*\(\s*'pending'\s*,\s*'active'\s*\)/i.test(equipmentNarrowMigration) && equipmentBroadMigration.includes('equipment_units_tenant_contractor_isolation') && !/status\s+in\s*\(\s*'pending'\s*,\s*'active'\s*\)/i.test(equipmentBroadMigration);
  if (equipmentOverlapProven && equipmentPolicyShapesPresent) upsertFinding({
    id: 'AW-SEC-RLS-EQUIPMENT-HISTORICAL-VISIBILITY-ADJUDICATION-PENDING',
    class: 'security-integrity', severity: 'high', status: 'tracked-adjudication-required',
    title: 'equipment_units has overlapping permissive RLS policies where any-status contractor visibility dominates the pending/active restriction; historical/terminal-equipment visibility semantics are undecided',
    owner: 'security-reviewer / CTO / product owner', refs: { integration: ref },
    evidence: {
      adjudicationPack: 'lane-evidence/latency-optimizer/rls-overlap-adjudication-pack-2026-12-18.md',
      mechanicalPolicyShapes: {
        narrow0021: 'contractor visibility requires a matching pending/active assignment',
        broad0035: 'contractor visibility requires any matching assignment and lacks a status filter',
        consequence: 'because both policies are permissive and OR-combined, the broad any-status policy contributes all narrow-policy rows plus terminal/historical-assignment rows'
      },
      decisiveCase: 'contractor with only a non-pending/non-active terminal/historical assignment is currently visible; whether that is correct depends on Q-BROAD-INTENDED versus Q-NARROW-INTENDED',
      boundary: 'static/catalog evidence plus lane truth-table proof; no runtime migration or product mutation authorized during the freeze'
    },
    recommendedAction: 'Security/CTO must explicitly adjudicate whether historical/terminal assignment visibility is intended. If narrow semantics are intended, treat the broad policy as a security-expansion defect for post-freeze correction; if broad is intended, record it and consolidate only through the governed post-freeze migration path with the pack’s before/after authorization matrix.'
  });
  const escrowDuplicateProven = rlsPack.includes('escrow_accounts') && rlsPack.includes('logically identical under the current helper definition') && escrowFoundation.includes('escrow_accounts_tenant_contractor_isolation') && escrowDynamicRls.includes('tenant_contractor_isolation');
  if (escrowDuplicateProven) positive('security-rls-escrow-duplicate-semantics-proven', 'latency-optimizer RLS adjudication pack proves the two active escrow_accounts permissive policies logically identical under the current helper semantics, including null/missing-context behavior; consolidation is a maintenance decision only after freeze', {
    adjudicationPack: 'lane-evidence/latency-optimizer/rls-overlap-adjudication-pack-2026-12-18.md',
    boundary: 'does not authorize migration during frozen assembly window'
  });
}


export function scanSharedWorktreeObservation({ git, lines, positive }) {
  const status = git(['status', '--short'], { allowFailure: true });
  if (!status.ok) return;
  const dirtyProduct = lines(status.stdout).map((line) => line.slice(3))
    .filter((file) => /^(app|lib|db|tests|scripts|\.github)\//.test(file));
  if (dirtyProduct.length) positive('shared-worktree-product-dirt-observed', 'shared local clone has uncommitted product/validation-surface modifications; scanner scans committed refs only and does not treat local dirt as canon', {
    files: dirtyProduct,
    caution: 'do not land these changes without independent pre-landing PASS if they are validation infrastructure; product surfaces remain frozen'
  });
}
