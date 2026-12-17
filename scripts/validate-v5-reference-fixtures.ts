import path from 'node:path';
import {
  loadV4GoldenFixtureSpec,
  loadV5ReferenceFixtures,
  V4_GOLDEN_SPEC_ENV,
  V4_GOLDEN_SPEC_ITEM_COUNT,
  V5_REFERENCE_CASE_IDS,
  V5_REFERENCE_FIXTURE_ENV
} from '../tests/helpers/v5-golden-fixtures';

try {
  const reference = loadV5ReferenceFixtures();
  const goldenSpec = loadV4GoldenFixtureSpec();
  console.log(JSON.stringify({
    status: 'valid',
    referenceFixtures: {
      sourceKind: reference.source,
      sourceFile: path.basename(reference.fixturePath),
      sha256: reference.sha256,
      byteLength: reference.byteLength,
      syntheticOnly: reference.fixture.status.toLowerCase().includes('synthetic'),
      caseCount: reference.fixture.cases.length,
      expectedCaseCount: V5_REFERENCE_CASE_IDS.length,
      caseIds: reference.fixture.cases.map((fixtureCase) => fixtureCase.id)
    },
    goldenFixtureSpec: {
      sourceKind: goldenSpec.source,
      sourceFile: path.basename(goldenSpec.fixturePath),
      sha256: goldenSpec.sha256,
      byteLength: goldenSpec.byteLength,
      syntheticOnly: goldenSpec.spec.status.toLowerCase().includes('synthetic'),
      itemCount: goldenSpec.spec.items.length,
      expectedItemCount: V4_GOLDEN_SPEC_ITEM_COUNT,
      itemIds: goldenSpec.spec.items.map((item) => item.id)
    }
  }, null, 2));
} catch (error) {
  console.error(JSON.stringify({
    status: 'invalid-or-missing',
    requiredEnvironmentVariables: [V5_REFERENCE_FIXTURE_ENV, V4_GOLDEN_SPEC_ENV],
    error: error instanceof Error ? error.message : String(error)
  }, null, 2));
  process.exitCode = 1;
}
