import { migrationFixtureDb } from '../../scripts/fixture-db';

// P1-SEC-3 e2e fixture modernization: management sign-in arranges valid step-up
// evidence for all three action classes, exactly as a production actor's completed
// ceremonies would present to the enforcement oracle. Arranged fresh at each sign-in
// so the policy freshness windows (5-15 minutes) always cover the 45-second test.
// No enforcement is weakened: actors without arranged evidence are still refused
// exactly as production, and no e2e spec asserts step-up refusal UX. Arrangement
// runs on the migration-owner lane, the only lane whose writes satisfy the
// system-only RLS write policy on the evidence table.
export async function arrangeStepUpEvidenceForUser(email: string) {
  await migrationFixtureDb(async (db) => db.query(
    `insert into privileged_step_up_verifications(organization_id, user_id, action_class, mfa_method)
     select m.organization_id, u.id, cls.action_class, 'totp'
       from users u
       join organization_memberships m on m.user_id = u.id
       cross join (
         values ('financial_approval'), ('legal_execution'), ('administrative_configuration')
       ) as cls(action_class)
      where u.email = $1`,
    [email]
  ));
}
