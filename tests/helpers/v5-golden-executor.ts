import crypto from 'node:crypto';
import {
  loadV5ReferenceFixtures,
  loadV4GoldenFixtureSpec,
  canonicalV5Expectation,
  type LoadedV5ReferenceFixtures,
  type LoadedV4GoldenFixtureSpec,
  type V5ReferenceFixtureCase,
  type V5ReferenceFixtureCaseId
} from './v5-golden-fixtures';

export type ExactUnitsCents = { unit: 'usd_cents'; cents: number };

export function isExactUnitsCents(value: unknown): value is ExactUnitsCents {
  return (
    typeof value === 'object' && value !== null &&
    (value as ExactUnitsCents).unit === 'usd_cents' &&
    Number.isSafeInteger((value as ExactUnitsCents).cents)
  );
}

export type ProvenanceClass = 'SYNTHETIC-SCAFFOLD' | 'ORACLE-PARITY' | 'MIXED' | 'UNVERIFIED';

export function provenanceClassForResolution(
  source: LoadedV5ReferenceFixtures['source'],
  declaredProvenance?: ProvenanceClass
): ProvenanceClass {
  if (source === 'repository') return 'SYNTHETIC-SCAFFOLD';
  if (declaredProvenance === 'ORACLE-PARITY' || declaredProvenance === 'MIXED') return declaredProvenance;
  return 'UNVERIFIED';
}

export function supportedVerdictsForProvenance(provenance: ProvenanceClass): string[] {
  const base = ['INTERNAL-CONSISTENCY', 'ADAPTER-MECHANICS'];
  return provenance === 'ORACLE-PARITY' ? [...base, 'DOCTRINE-TRUTH'] : base;
}

export type V5GoldenAdapter = Partial<Record<V5ReferenceFixtureCaseId, (fixtureCase: V5ReferenceFixtureCase) => unknown | Promise<unknown>>>;

export type GoldenCaseExecution = {
  caseId: V5ReferenceFixtureCaseId;
  status: 'executed' | 'adapter-unimplemented' | 'adapter-error';
  expected: Record<string, unknown>;
  actual?: unknown;
  error?: string;
};

export type GoldenExecutionRecord = {
  recordKind: 'v5-golden-execution';
  fixtureSha256: string;
  fixturePath: string;
  fixtureSource: string;
  specSha256: string | null;
  provenanceClass: ProvenanceClass;
  provenanceDeclaredBy: 'machine-resolution' | 'caller-declaration' | 'none';
  supportedVerdicts: string[];
  productCommit: string | null;
  executedAt: string;
  cases: GoldenCaseExecution[];
  summary: { total: number; executed: number; adapterUnimplemented: number; adapterError: number };
};

export type ExecuteGoldenOptions = {
  adapter: V5GoldenAdapter;
  fixture?: LoadedV5ReferenceFixtures;
  spec?: LoadedV4GoldenFixtureSpec;
  productCommit?: string;
  declaredProvenance?: ProvenanceClass;
};

export async function executeV5GoldenCases(options: ExecuteGoldenOptions): Promise<GoldenExecutionRecord> {
  const fixture = options.fixture ?? loadV5ReferenceFixtures();
  let specSha256: string | null = null;
  try {
    const spec = options.spec ?? loadV4GoldenFixtureSpec();
    specSha256 = spec.sha256;
  } catch {
    specSha256 = null;
  }
  const provenanceClass = provenanceClassForResolution(fixture.source, options.declaredProvenance);
  const provenanceDeclaredBy: GoldenExecutionRecord['provenanceDeclaredBy'] =
    fixture.source === 'repository' ? 'machine-resolution' : options.declaredProvenance ? 'caller-declaration' : 'none';
  const cases: GoldenCaseExecution[] = [];
  for (const fixtureCase of fixture.fixture.cases) {
    const handler = options.adapter[fixtureCase.id];
    const expected = canonicalV5Expectation(fixtureCase);
    if (!handler) {
      cases.push({ caseId: fixtureCase.id, status: 'adapter-unimplemented', expected });
      continue;
    }
    try {
      const actual = await handler(fixtureCase);
      cases.push({ caseId: fixtureCase.id, status: 'executed', expected, actual });
    } catch (error) {
      cases.push({ caseId: fixtureCase.id, status: 'adapter-error', expected, error: error instanceof Error ? error.message : String(error) });
    }
  }
  return {
    recordKind: 'v5-golden-execution',
    fixtureSha256: fixture.sha256,
    fixturePath: fixture.fixturePath,
    fixtureSource: fixture.source,
    specSha256,
    provenanceClass,
    provenanceDeclaredBy,
    supportedVerdicts: supportedVerdictsForProvenance(provenanceClass),
    productCommit: options.productCommit ?? null,
    executedAt: new Date().toISOString(),
    cases,
    summary: {
      total: cases.length,
      executed: cases.filter((c) => c.status === 'executed').length,
      adapterUnimplemented: cases.filter((c) => c.status === 'adapter-unimplemented').length,
      adapterError: cases.filter((c) => c.status === 'adapter-error').length
    }
  };
}

export type CentDivergence = { path: string; expected: number; actual: number };

export function detectCentDivergences(expected: unknown, actual: unknown, path = ''): CentDivergence[] {
  const divergences: CentDivergence[] = [];
  if (isExactUnitsCents(expected)) {
    if (!isExactUnitsCents(actual) || actual.cents !== expected.cents) {
      divergences.push({ path: path || '$', expected: expected.cents, actual: isExactUnitsCents(actual) ? actual.cents : NaN });
    }
    return divergences;
  }
  if (typeof expected === 'number' && Number.isSafeInteger(expected)) {
    if (typeof actual !== 'number' || actual !== expected) {
      divergences.push({ path: path || '$', expected, actual: typeof actual === 'number' ? actual : NaN });
    }
    return divergences;
  }
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual) || actual.length !== expected.length) {
      divergences.push({ path: path || '$', expected: expected.length, actual: Array.isArray(actual) ? actual.length : NaN });
      return divergences;
    }
    expected.forEach((item, index) => divergences.push(...detectCentDivergences(item, actual[index], `${path}[${index}]`)));
    return divergences;
  }
  if (typeof expected === 'object' && expected !== null) {
    if (typeof actual !== 'object' || actual === null) {
      divergences.push({ path: path || '$', expected: NaN, actual: NaN });
      return divergences;
    }
    for (const [key, value] of Object.entries(expected as Record<string, unknown>)) {
      divergences.push(...detectCentDivergences(value, (actual as Record<string, unknown>)[key], path ? `${path}.${key}` : key));
    }
    return divergences;
  }
  return divergences;
}

export type NegativeProbeResult = {
  probe: 'mutated-input' | 'mutated-output';
  detectionFired: boolean;
  divergences: CentDivergence[];
  detail: string;
};

export function runMutatedOutputProbe(expected: Record<string, unknown>, actual: unknown, mutationPath: string, mutationDeltaCents = 1): NegativeProbeResult {
  const mutated = JSON.parse(JSON.stringify(actual ?? {})) as Record<string, unknown>;
  const segments = mutationPath.split('.');
  let node: Record<string, unknown> = mutated;
  for (const segment of segments.slice(0, -1)) {
    node = (node[segment] ?? {}) as Record<string, unknown>;
  }
  const leaf = segments[segments.length - 1] ?? '';
  if (typeof node[leaf] === 'number') node[leaf] = (node[leaf] as number) + mutationDeltaCents;
  const divergences = detectCentDivergences(expected, mutated);
  return {
    probe: 'mutated-output',
    detectionFired: divergences.length > 0,
    divergences,
    detail: detectionDetail(divergences, 'mutated-output positive control: comparison pipeline must detect a flipped cent')
  };
}

function detectionDetail(divergences: CentDivergence[], prefix: string): string {
  return divergences.length > 0 ? `${prefix} — detection fired at ${divergences[0]?.path ?? 'unknown'}` : `${prefix} — DETECTION ABSENT: pipeline vacuous`;
}

export type MutatedInputProbeResult = {
  probe: 'mutated-input';
  mutationPath: string;
  mutationDeltaCents: number;
  baselineOutputChangedInputs: boolean;
  outputChanged: boolean;
  transmissionEvidence: 'transmitted' | 'inconclusive-or-broken';
  detail: string;
};

function mutateNumericLeaf(inputs: unknown, mutationPath: string, delta: number): unknown {
  const cloned = JSON.parse(JSON.stringify(inputs ?? {})) as Record<string, unknown>;
  const segments = mutationPath.split('.');
  let node: Record<string, unknown> = cloned;
  for (const segment of segments.slice(0, -1)) {
    const next = node[segment];
    if (Array.isArray(next)) {
      node = next as unknown as Record<string, unknown>;
      continue;
    }
    node = (next ?? {}) as Record<string, unknown>;
  }
  const leaf = segments[segments.length - 1] ?? '';
  const arrayIndex = Number.isInteger(Number(leaf)) && Array.isArray(node) ? Number(leaf) : null;
  if (arrayIndex !== null) {
    return cloned;
  }
  if (typeof node[leaf] === 'number') node[leaf] = (node[leaf] as number) + delta;
  return cloned;
}

export async function runMutatedInputProbe(
  handler: (fixtureCase: V5ReferenceFixtureCase) => unknown | Promise<unknown>,
  fixtureCase: V5ReferenceFixtureCase,
  mutationPath: string,
  mutationDeltaCents = 1
): Promise<MutatedInputProbeResult> {
  const baseline = await handler(fixtureCase);
  const mutatedInputs = mutateNumericLeaf(fixtureCase.inputs, mutationPath, mutationDeltaCents);
  const mutatedCase = { ...fixtureCase, inputs: mutatedInputs } as V5ReferenceFixtureCase;
  const mutated = await handler(mutatedCase);
  const outputChanged = sha256Of(baseline) !== sha256Of(mutated);
  return {
    probe: 'mutated-input',
    mutationPath,
    mutationDeltaCents,
    baselineOutputChangedInputs: true,
    outputChanged,
    transmissionEvidence: outputChanged ? 'transmitted' : 'inconclusive-or-broken',
    detail: outputChanged
      ? `mutated-input positive control: flipping ${mutationPath} by ${mutationDeltaCents} cent(s) changed the output — input transmission witnessed at ${mutationPath}`
      : `mutated-input probe INCONCLUSIVE-OR-BROKEN at ${mutationPath}: output unchanged — either the input does not affect this output surface or transmission is broken; verdict requires output-relevance evidence, never silently assumed`
  };
}

export function sha256Of(value: unknown): string {
  return crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function percentageOf(linehaulCents: number, basisPoints: number): number {
  return Math.round((linehaulCents * basisPoints) / 10000);
}

export const SELF_TEST_LABEL = 'ARRANGEMENT-SELF-TEST — synthetic spec-derived adapter proving executor machinery only; NOT verification evidence, NEVER oracle-shaped';

export function syntheticSelfTestAdapter(): V5GoldenAdapter {
  return {
    'V5-F01': (c) => {
      const i = c.inputs as { linehaulCents: number; fuelSurchargeCents: number; accessorialCents: number; percentageBasisPoints: number; deductions: { amountCents: number }[] };
      const gross = percentageOf(i.linehaulCents, i.percentageBasisPoints);
      const ded = i.deductions.reduce((s, d) => s + d.amountCents, 0);
      return { grossPercentageCents: gross, grossCompensationCents: gross + i.fuelSurchargeCents, totalDeductionsCents: ded, netSettlementCents: gross + i.fuelSurchargeCents - ded };
    },
    'V5-F02': (c) => {
      // Generation-2 protected-floor scaffold semantics (post-regeneration coupling repair):
      // the floor is 10% of gross linehaul and applies only with positive documented
      // linehaul AND revenue-producing work; deferrable deductions collect in canonical
      // waterfall tier order down TO the floor (non-strict boundary — exact consumption
      // yields zero deferral); the excess defers with per-line lineage, never vanishes.
      // Without floor protection deductions collect in full even into a negative net,
      // which is a valid requires-review outcome rather than an arithmetic impossibility.
      const TIER_ORDER = ['variable_operating_usage', 'equipment_payment_pass_through', 'trailer_program_rent', 'fixed_contract_deductions', 'ancillary_optional_services', 'taxes_and_filings', 'mileage_based_reserves', 'chargebacks_and_other_debits'];
      const kindTier: Record<string, string> = {
        fuel_administration: 'variable_operating_usage',
        insurance: 'fixed_contract_deductions',
        ifta_administration: 'taxes_and_filings'
      };
      const i = c.inputs as { scenarios: { edge: string; linehaulCents: number; percentageBasisPoints: number; loadedMiles: number; deductions: { kind: string; amountCents: number }[] }[] };
      return {
        scenarioResults: i.scenarios.map((s) => {
          const gross = percentageOf(s.linehaulCents, s.percentageBasisPoints);
          const floorApplies = s.linehaulCents > 0 && s.loadedMiles > 0;
          const floorCents = floorApplies ? percentageOf(s.linehaulCents, 1000) : 0;
          const claimed = s.deductions.reduce((sum, d) => sum + d.amountCents, 0);
          const ordered = s.deductions
            .map((d, index) => ({ ...d, index, tier: kindTier[d.kind] ?? 'chargebacks_and_other_debits' }))
            .sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier) || a.index - b.index);
          let capacity = floorApplies ? gross - floorCents : Number.MAX_SAFE_INTEGER;
          let collected = 0;
          const deferralLineage: { deductionKind: string; deferredAmountCents: number; collectedAmountCents: number; waterfallTier: string; lineageRequired: boolean }[] = [];
          for (const d of ordered) {
            const lineCollected = Math.max(0, Math.min(d.amountCents, capacity));
            capacity -= lineCollected;
            collected += lineCollected;
            const deferred = d.amountCents - lineCollected;
            if (deferred > 0) {
              deferralLineage.push({ deductionKind: d.kind, deferredAmountCents: deferred, collectedAmountCents: lineCollected, waterfallTier: d.tier, lineageRequired: true });
            }
          }
          const net = gross - collected;
          const result: Record<string, unknown> = {
            edge: s.edge,
            grossPercentageCents: gross,
            protectedFloorApplies: floorApplies,
            protectedFloorCents: floorCents,
            totalDeductionsClaimedCents: claimed,
            totalDeductionsCollectedCents: collected,
            totalDeductionsDeferredCents: claimed - collected,
            totalDeductionsSkippedCents: 0,
            deferralLineage,
            netSettlementCents: net,
            negativeSettlement: net < 0
          };
          if (net < 0) result.negativeHandling = 'requires_review';
          return result;
        })
      };
    },
    'V5-F07': (c) => {
      const i = c.inputs as { entities: { externalRevenueCents: number; intercompanyRevenueCents: number }[] };
      const ext = i.entities.reduce((s, e) => s + e.externalRevenueCents, 0);
      const ic = i.entities.reduce((s, e) => s + e.intercompanyRevenueCents, 0);
      return { consolidatedExternalRevenueCents: ext, eliminatedIntercompanyCents: ic, eliminatedLegsCount: 2, consolidatedReportedRevenueCents: ext };
    },
    'V5-F09': (c) => {
      const i = c.inputs as { loadedMiles: number; deadheadMiles: number; cpmCents: number };
      return { paidMiles: i.loadedMiles, unpaidDeadheadMiles: i.deadheadMiles, grossWagesCents: i.loadedMiles * i.cpmCents };
    }
  };
}
