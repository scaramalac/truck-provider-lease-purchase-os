import { runRuntimeConformance, validateRuntimeConformanceScratchUrls, writeRuntimeConformanceArtifact, type RuntimeConformanceLane } from './runtime-conformance-harness';

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
}

async function main() {
  const config = {
    scratchDatabaseName: required('RUNTIME_CONFORMANCE_SCRATCH_DATABASE_NAME'),
    migrationDatabaseUrl: required('RUNTIME_CONFORMANCE_MIGRATION_DATABASE_URL'),
    laneDatabaseUrls: {
      anonymous: required('RUNTIME_CONFORMANCE_DATABASE_URL_ANONYMOUS'),
      contractor: required('RUNTIME_CONFORMANCE_DATABASE_URL_CONTRACTOR'),
      management: required('RUNTIME_CONFORMANCE_DATABASE_URL_MANAGEMENT'),
      system: required('RUNTIME_CONFORMANCE_DATABASE_URL_SYSTEM')
    } as Record<RuntimeConformanceLane, string>,
    migration0230Sha256: process.env.RUNTIME_CONFORMANCE_0230_SHA256 ?? null,
    headSha: process.env.RUNTIME_CONFORMANCE_HEAD_SHA ?? null
  };
  validateRuntimeConformanceScratchUrls(config);
  const artifact = await runRuntimeConformance(config);
  const artifactPath = writeRuntimeConformanceArtifact(artifact, process.env.RUNTIME_CONFORMANCE_ARTIFACT_PATH ?? '.runtime-conformance/runtime-conformance-evidence.json');
  console.log(`runtime conformance verdict ${artifact.verdict}; artifact ${artifactPath}; failures ${(artifact.failures as unknown[]).length}`);
  if (artifact.verdict !== 'pass') process.exitCode = 1;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message.replace(/postgresql?:\/\/[^\s]+/gi, '<redacted-database-url>') : String(error));
  process.exitCode = 1;
});
