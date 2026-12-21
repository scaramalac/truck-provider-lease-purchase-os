// TOMBSTONED - harness v1 is retired per pluto uat-harness-v2-wiring-blueprint section 2 item 1.
// v1 carried fixed host/database/credential-shaped configuration and no preflight enforcement.
// The implementation is preserved in git history. Use harness2.mjs beginUatRun() - the only
// canonical entrypoint. No compatibility exports exist here by design: any forgotten v1 import
// must fail before browser or database mutation.
throw new Error('harness v1 is retired; use harness2 beginUatRun()');
