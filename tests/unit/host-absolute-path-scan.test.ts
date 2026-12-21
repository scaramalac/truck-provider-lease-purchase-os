import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { hostAbsolutePathFindingsInFiles, hostAbsolutePathFindingsInText, hostAbsolutePathScanEntrypoint, isScannedConfigOrCodeFile, runHostAbsolutePathPositiveControls } from '@/scripts/host-absolute-path-scan';

const windowsUserPath = 'C:' + '\\Users\\lane-operator\\lane-work';
const windowsForwardPath = 'D:/Users/' + 'lane-operator' + '/lane-work';
const posixHomePath = '/' + 'home' + '/lane-operator/repo';
const macHomePath = '/Users/' + 'lane-operator' + '/repo';

describe('host-absolute path scanner', () => {
  it('detects Windows user-profile paths in committed config/code text', () => {
    const findings = hostAbsolutePathFindingsInText(`const root = '${windowsUserPath}'`, 'next.config.ts');
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({ file: 'next.config.ts', kind: 'windows-user-profile', line: 1 });
  });

  it('detects forward-slash and case-insensitive Windows user-profile paths', () => {
    expect(hostAbsolutePathFindingsInText(`root=${windowsForwardPath}`, 'next.config.ts')).toHaveLength(1);
    expect(hostAbsolutePathFindingsInText(`root=${windowsUserPath.toLowerCase()}`, 'next.config.ts')).toHaveLength(1);
  });

  it('detects POSIX and macOS user-home paths', () => {
    expect(hostAbsolutePathFindingsInText(`root: ${posixHomePath}`, 'compose.yaml')).toHaveLength(1);
    expect(hostAbsolutePathFindingsInText(`root = "${macHomePath}"`, 'settings.json')).toHaveLength(1);
  });

  it('reports exact line and column for multi-line files', () => {
    const findings = hostAbsolutePathFindingsInText(`one\ntwo\npath = '${posixHomePath}'`, 'settings.ini');
    expect(findings[0]).toMatchObject({ line: 3, column: 9 });
  });

  it('does not fire on placeholder fixture users', () => {
    const fixture = ['<user>', 'username', 'example-user', 'test-user', 'placeholder'].map((user) => ('/' + 'home/') + user + '/repo').join('\n');
    expect(hostAbsolutePathFindingsInText(fixture, 'tests/fixture.ts')).toEqual([]);
  });

  it('does not fire on non-user-root absolute paths, relative paths, or URLs', () => {
    const text = [
      'const system = \'/usr/local/share\'',
      'const windowsSystem = \'C:\\\\Program Files\\\\App\'',
      'const relative = \'./home/lane-operator/repo\'',
      'const url = \'https://example.test/home/lane-operator/repo\''
    ].join('\n');
    expect(hostAbsolutePathFindingsInText(text, 'config.ts')).toEqual([]);
  });

  it('detects Windows user profiles through POSIX mount prefixes', () => {
    const mounted = '/mnt/c/Users/' + 'lane-operator/repo';
    const cygdrive = '/cygdrive/d/Users/' + 'lane-operator/repo';
    expect(hostAbsolutePathFindingsInText(`root='${mounted}'`, 'next.config.ts')).toHaveLength(1);
    expect(hostAbsolutePathFindingsInText(`root='${cygdrive}'`, 'next.config.ts')).toHaveLength(1);
  });

  it('detects WSL user-home paths in forward-slash and UNC forms', () => {
    const slash = String.fromCharCode(92);
    const forward = '//wsl.localhost/Ubuntu/' + 'home/lane-operator/repo';
    const dollar = slash.repeat(2) + 'wsl$' + slash + 'Ubuntu' + slash + 'home' + slash + 'lane-operator';
    const host = slash.repeat(2) + 'wsl.localhost' + slash + 'Ubuntu' + slash + 'home' + slash + 'lane-operator';
    for (const candidate of [forward, dollar, host]) {
      const findings = hostAbsolutePathFindingsInText(`root='${candidate}'`, 'next.config.ts');
      expect(findings).toHaveLength(1);
      expect(findings[0]?.kind).toBe('posix-user-home');
    }
  });

  it('detects extended-length Windows and UNC host paths', () => {
    const slash = String.fromCharCode(92);
    const extended = slash.repeat(2) + '?' + slash + 'C:' + slash + 'Users' + slash + 'lane-operator';
    const unc = slash.repeat(2) + 'fileserver' + slash + 'share' + slash + 'repo';
    expect(hostAbsolutePathFindingsInText(`root='${extended}'`, 'next.config.ts')[0]?.kind).toBe('windows-user-profile');
    expect(hostAbsolutePathFindingsInText(`root='${unc}'`, 'next.config.ts')[0]?.kind).toBe('unc-host-path');
  });

  it('normalizes relative invocation paths for the CLI entry gate', () => {
    const script = 'scripts/host-absolute-path-scan.ts';
    expect(hostAbsolutePathScanEntrypoint(script)).toBe(pathToFileURL(path.resolve(script)).href);
    expect(hostAbsolutePathScanEntrypoint(undefined)).toBeUndefined();
  });

  it('passes committed non-vacuity positive controls', () => {
    expect(runHostAbsolutePathPositiveControls()).toEqual({ passed: true, failures: [] });
  });

  it('applies file scoping when scanning committed files', () => {
    const offending = `root='${posixHomePath}'`;
    const findings = hostAbsolutePathFindingsInFiles(['next.config.ts', 'docs/hazard.md'], () => offending);
    expect(findings).toHaveLength(1);
    expect(findings[0]?.file).toBe('next.config.ts');
  });

  it('scopes scanning to config/code files and skips documentation and evidence files', () => {
    expect(isScannedConfigOrCodeFile('next.config.ts')).toBe(true);
    expect(isScannedConfigOrCodeFile('.github/workflows/ci.yml')).toBe(true);
    expect(isScannedConfigOrCodeFile('docs/host-absolute-path-hazard.md')).toBe(false);
    expect(isScannedConfigOrCodeFile('lane-evidence/pluto/example.md')).toBe(false);
  });
});
