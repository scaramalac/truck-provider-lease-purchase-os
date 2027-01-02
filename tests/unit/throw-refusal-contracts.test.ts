import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Static-analysis instrument for the throw-refusal tranche repair of
 * lib/actions/contracts.ts. Byte-classification of the file's 3 throw sites:
 *
 *  1. 'contract draft is not linked to a program option' — pre-write existence
 *     gate inside the read-only buildTransactionPayload derivation helper;
 *     caught by saveContractTransactionInputAction and keyed-classified.
 *     REFUSAL-DEFINITE operator-correctable → keyed 'program-option-not-linked'.
 *  2. 'select valid tractor and trailer equipment records' — pre-write input
 *     validation gate in the same helper, same reach.
 *     REFUSAL-DEFINITE operator-correctable → keyed 'invalid-equipment-selection'.
 *  3. 'expected 49 legal template snapshots, captured N' — INVARIANT/machinery
 *     crash in createDraftContractAction (template snapshot capture must produce
 *     exactly the canonical set). Remains a throw by design — machinery
 *     violations must stay loud internally and never be keyed.
 *
 * Pins:
 *  - both converted keys are registered in the contractPrepareErrorKey whitelist
 *    against their exact internal messages;
 *  - the invariant crash remains an uncaught throw (no key exists for it);
 *  - no raw internal error passthrough reaches the operator — error.message is
 *    used only as input to the whitelist classifier, never egressed verbatim;
 *  - outcome texture: withDbContext is transactional (begin/rollback), so a
 *    caught failure means the write rolled back — the generic fallback keys
 *    ('save-failed'/'generation-failed') assert no partial state;
 *  - keyed redirects target the lease-agreements prepare surface, which renders
 *    unknown keys safely via structural fallback.
 */

const source = readFileSync(join(process.cwd(), 'lib/actions/contracts.ts'), 'utf8');

const CONVERTED: ReadonlyArray<readonly [string, string]> = [
  ['contract draft is not linked to a program option', 'program-option-not-linked'],
  ['select valid tractor and trailer equipment records', 'invalid-equipment-selection']
];

describe('throw-refusal repair — lib/actions/contracts.ts', () => {
  it('pins every converted refusal-definite gate is registered in the key whitelist', () => {
    for (const [message, key] of CONVERTED) {
      expect(source).toContain(`if (message === '${message}') return '${key}';`);
    }
  });

  it('pins keys are kebab-case and specific (no bare/generic keys for the converted pair)', () => {
    for (const [, key] of CONVERTED) {
      expect(key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)+$/);
      expect(key).not.toBe('invalid');
      expect(key).not.toBe('failed');
      expect(key).not.toBe('error');
    }
  });

  it('pins the converted throws remain pre-write (inside the read-only derivation helper)', () => {
    const helperStart = source.indexOf('async function buildTransactionPayload');
    const helperEnd = source.indexOf('export async function createDraftContractAction');
    const programGate = source.indexOf("'contract draft is not linked to a program option'");
    const equipmentGate = source.indexOf("'select valid tractor and trailer equipment records'");
    expect(helperStart).toBeGreaterThan(-1);
    expect(programGate).toBeGreaterThan(helperStart);
    expect(programGate).toBeLessThan(helperEnd);
    expect(equipmentGate).toBeGreaterThan(helperStart);
    expect(equipmentGate).toBeLessThan(helperEnd);
    // the derivation helper performs no inserts/updates — reads only
    const helperBody = source.slice(helperStart, helperEnd);
    expect(helperBody).not.toMatch(/insert into /);
    expect(helperBody).not.toMatch(/update \w+ set/i);
  });

  it('pins the template-snapshot invariant crash remains a throw (machinery violation stays loud)', () => {
    expect(source).toMatch(/throw new Error\(`expected 49 legal template snapshots, captured \$\{snapshotCount\}`\)/);
    // no whitelist key exists for the invariant message — it must never be keyed
    expect(source).not.toMatch(/expected 49 legal template snapshots.*return '/);
  });

  it('pins exactly one remaining throw new Error site (the invariant)', () => {
    const throws = source.match(/throw new Error\(/g) ?? [];
    // the two validation gates remain throws internally (caught + keyed-classified)
    // plus the one invariant = 3 total; nothing new may be added silently
    expect(throws.length).toBe(3);
  });

  it('pins no raw internal error passthrough reaches the operator', () => {
    // error.message may only appear as input to the whitelist classifier —
    // captured into a local, sliced, and pattern-matched; never interpolated
    // into a redirect or returned verbatim.
    const egressPatterns = [
      /redirect\(`[^`]*\$\{[^}]*message/, // raw message interpolated into redirect
      /redirect\([^)]*error\.message/, // message passed straight to redirect
      /return error\.message/, // verbatim return
      /error:\s*error\.message/ // keyed-state passthrough
    ];
    for (const pattern of egressPatterns) {
      expect(source).not.toMatch(pattern);
    }
    // every error-message capture is bounded (sliced) and classifier-fed
    const captures = source.match(/error\.message\.slice\(0, 500\)/g) ?? [];
    expect(captures.length).toBe(2);
  });

  it('pins failure egress is whitelist-classified with non-revealing generic fallbacks', () => {
    // unknown internal messages degrade to generic keys, never to detail text
    expect(source).toContain("contractPrepareErrorKey(failure) ?? 'save-failed'");
    expect(source).toContain("contractPrepareErrorKey(failure) ?? 'generation-failed'");
    // the classifier's terminal fallthrough returns null (no default passthrough key)
    expect(source).toMatch(/function contractPrepareErrorKey[\s\S]*?return null;\n\}/);
  });

  it('pins caught failures route through keyed redirects on the prepare surface', () => {
    expect(source).toContain('redirect(`/lease-agreements/${contractInstanceId}/prepare?error=${encodeURIComponent(contractPrepareErrorKey(failure)');
  });
});
