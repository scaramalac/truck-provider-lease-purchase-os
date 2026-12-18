import './load-env';
import crypto from 'node:crypto';
import { migrationDb, migrationOwnerDbClient } from './fixture-db';
import { getEnv } from '@/lib/env';
import {
  evaluateSyntheticEmailEstate,
  inspectSyntheticEmailDatabase,
  scanSyntheticEmailLiterals,
  SYNTHETIC_EMAIL_SCAN_SURFACES
} from '../tests/helpers/synthetic-email-estate';

function enabled(value: string | undefined) {
  return /^(1|true|yes)$/i.test(value ?? '');
}

type NegativeProbeArrangement = {
  userId: string;
  probeEmail: string;
};

async function arrangeNegativeProbe(probeEmail: string): Promise<NegativeProbeArrangement> {
  const expectedScratchDatabase = process.env.SYNTHETIC_EMAIL_SCRATCH_DATABASE;
  if (!expectedScratchDatabase) {
    throw new Error('SYNTHETIC_EMAIL_SCRATCH_DATABASE must exactly name the disposable scratch database before the negative probe may arrange committed synthetic state');
  }
  return migrationOwnerDbClient(async (db) => {
    const database = await db.query<{ database_name: string }>('select current_database() database_name');
    if (database.rows[0]?.database_name !== expectedScratchDatabase) {
      throw new Error('synthetic-email negative probe refuses to arrange state outside the explicitly declared disposable scratch database');
    }
    await db.query('begin');
    try {
      const inserted = await db.query<{ id: string }>(
        `insert into users(email,full_name,password_hash,status,mfa_required) values($1,'Synthetic email negative probe',null,'invited',false) returning id`,
        [probeEmail]
      );
      const userId = inserted.rows[0]?.id;
      if (!userId) throw new Error('negative-probe user insertion did not return an id');
      await db.query('commit');
      return { userId, probeEmail };
    } catch (error) {
      await db.query('rollback').catch(() => undefined);
      throw error;
    }
  });
}

async function cleanupNegativeProbe(arrangement: NegativeProbeArrangement) {
  await migrationOwnerDbClient(async (db) => {
    await db.query('begin');
    try {
      await db.query('delete from users where id=$1 and email::text=$2', [arrangement.userId, arrangement.probeEmail]);
      await db.query('commit');
    } catch (error) {
      await db.query('rollback').catch(() => undefined);
      throw error;
    }
  });
}

async function runNegativeProbe() {
  if (getEnv().APP_ENV === 'production') throw new Error('synthetic-email negative probe is prohibited in production');
  const productionShapedDomain = `truckprovider${'.com'}`;
  const probeEmail = `synthetic.negative.${crypto.randomUUID()}@${productionShapedDomain}`;
  const arrangement = await arrangeNegativeProbe(probeEmail);
  try {
    const observed = await migrationDb(async (db) => inspectSyntheticEmailDatabase(db));
    if (!observed.users.nonExampleEmails.includes(probeEmail)) {
      return { status: 'fail' as const, detail: 'inserted production-shaped synthetic user was not detected through the migration-owner conformance oracle inspection' };
    }
    return { status: 'pass' as const, detail: 'migration-owner conformance oracle detected the committed production-shaped scratch user; arrangement was deleted after detection' };
  } finally {
    await cleanupNegativeProbe(arrangement);
  }
}

async function main() {
  const staticScan = scanSyntheticEmailLiterals(process.cwd(), SYNTHETIC_EMAIL_SCAN_SURFACES);
  const staticOnly = enabled(process.env.SYNTHETIC_EMAIL_STATIC_ONLY);
  const database = staticOnly ? undefined : await migrationDb(async (db) => inspectSyntheticEmailDatabase(db));
  const negativeProbe = enabled(process.env.SYNTHETIC_EMAIL_NEGATIVE_PROBE)
    ? await runNegativeProbe()
    : { status: 'not-requested' as const };
  const evaluation = evaluateSyntheticEmailEstate({
    staticScan,
    database,
    databaseRequired: !staticOnly,
    negativeProbe
  });
  console.log(JSON.stringify({
    status: evaluation.status,
    failures: evaluation.failures,
    staticScan: {
      surfaces: SYNTHETIC_EMAIL_SCAN_SURFACES,
      scannedFiles: staticScan.scannedFiles,
      occurrenceCount: staticScan.occurrenceCount,
      negativeControlCount: staticScan.negativeControlCount,
      nonIdentityCount: staticScan.nonIdentityCount,
      violationCount: staticScan.violationCount,
      productionViolationCount: staticScan.productionViolationCount,
      identityViolationCount: staticScan.identityViolationCount,
      violations: staticScan.violations.map(({ path: filePath, line, column, email, surface, detection, classification }) => ({ path: filePath, line, column, email, surface, detection, classification }))
    },
    database: database ?? { status: staticOnly ? 'not-run-static-only' : 'not-run' },
    negativeProbe,
    acceptanceBoundary: 'migration-owner conformance-oracle inspection proves seeded synthetic users/contractors and active company_owner identity domains as nonsecret estate data only, not runtime application behavior; portal/legal-signing/lifecycle/runtime harness regression remains separate executable evidence'
  }, null, 2));
  if (evaluation.status === 'fail') process.exitCode = 1;
}

main().catch((error) => {
  console.error(JSON.stringify({
    status: 'error',
    error: error instanceof Error ? error.message : String(error)
  }, null, 2));
  process.exitCode = 1;
});
