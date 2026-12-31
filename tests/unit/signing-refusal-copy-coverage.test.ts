import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { signingOperatorMessage } from '@/lib/legal-workflow/signing-action-errors';

// Key-drift silence genus coverage instrument (angel census 2026-12-31): the typed
// closed union bound the MAP but not the EMISSION — plain-string redirect literals
// bypassed it silently and two keys rendered null at the document-execution ceremony.
// This instrument censuses emission keys against map keys directly, per the registered
// census rule: never infer coverage from typed closedness.
const actionsSource = readFileSync('lib/actions/legal-workflow.ts', 'utf8');
const stepUpSource = readFileSync('lib/actions/step-up.ts', 'utf8');
const errorsSource = readFileSync('lib/legal-workflow/signing-action-errors.ts', 'utf8');

function emissionKeys(): Set<string> {
  const keys = new Set<string>();
  for (const match of actionsSource.matchAll(/signingErrorRedirect\([^,]+,\s*'([a-z-]+)'\)/g)) keys.add(match[1]!);
  // dynamic errorCode emissions are typed ControlledSigningErrorCode — bound by the compiler.
  return keys;
}
function stepUpKeys(): Set<string> {
  const keys = new Set<string>();
  for (const match of stepUpSource.matchAll(/errorParam\}=(step-up-[a-z-]+)/g)) keys.add(match[1]!);
  return keys;
}
function mappedKeys(): Set<string> {
  const mapBlock = /const operatorMessages: Record<ControlledSigningErrorCode, string> = \{([\s\S]*?)\n\};/.exec(errorsSource)?.[1] ?? '';
  return new Set([...mapBlock.matchAll(/'([a-z-]+)':/g)].map((m) => m[1]!));
}

describe('signing refusal copy coverage — key-drift silence genus instrument', () => {
  it('every statically emitted key resolves to an operator message — no silent keys', () => {
    const mapped = mappedKeys();
    const unmapped: string[] = [];
    for (const key of [...emissionKeys(), ...stepUpKeys()]) {
      if (!mapped.has(key)) unmapped.push(key);
      expect(signingOperatorMessage(key), `key ${key} must resolve`).not.toBeNull();
    }
    expect(unmapped).toEqual([]);
  });
  it('the two repaired ceremony-plane keys resolve with nothing-was-recorded honesty', () => {
    for (const key of ['presentation-approval-input-invalid', 'no-documents-awaiting-presentation-approval'] as const) {
      const message = signingOperatorMessage(key);
      expect(message).not.toBeNull();
      expect(message?.toLowerCase()).toContain('no approval event or document transition was recorded');
    }
  });
  it('emission bypass class closed — no plain-string signing_error redirect literals remain in the actions plane', () => {
    const plain = actionsSource.match(/redirect\(`[^`]*signing_error=(?!`\$|\$\{errorCode\})[a-z]/g);
    expect(plain ?? null).toBeNull();
  });
  it('map keys are a superset of emissions — union closed over both planes', () => {
    const mapped = mappedKeys();
    for (const key of emissionKeys()) expect(mapped.has(key)).toBe(true);
  });
});
