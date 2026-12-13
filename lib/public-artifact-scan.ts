export type PublicArtifactScanFinding = {
  source: string;
  kind: 'credential-shaped-material' | 'external-host-reference';
  detail: string;
};

const credentialArtifactPatterns: Array<{ label: string; pattern: RegExp }> = [
  { label: 'private-key-block', pattern: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |)?PRIVATE KEY-----/i },
  { label: 'jwt', pattern: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/ },
  { label: 'github-token', pattern: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b|\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { label: 'aws-access-key', pattern: /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/ },
  { label: 'slack-token', pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/ },
  { label: 'stripe-live-secret', pattern: /\bsk_live_[A-Za-z0-9]{12,}\b/ },
  { label: 'bearer-authorization', pattern: /\bauthorization\b\s*[:=]\s*["']?bearer\s+[A-Za-z0-9._~+/=-]{12,}/i },
  { label: 'credential-key-value', pattern: /\b(?:api[_-]?key|client[_-]?secret|access[_-]?token|auth[_-]?token|bearer[_-]?token|secret|password)\b\s*[:=]\s*["']?[A-Za-z0-9_+/=.=-]{12,}/i }
];

export function isLocalOrSyntheticArtifactHost(hostname: string) {
  const normalized = hostname.toLowerCase().replace(/\.$/, '');
  if (!normalized.includes('.')) return true;
  if (['localhost', '127.0.0.1', '::1', '0.0.0.0', 'host.docker.internal'].includes(normalized)) return true;
  if (normalized.endsWith('.localhost') || normalized.endsWith('.invalid')) return true;
  if (['example.com', 'example.org', 'example.net'].includes(normalized)) return true;
  if (normalized.endsWith('.example.com') || normalized.endsWith('.example.org') || normalized.endsWith('.example.net')) return true;
  if (normalized === 'github.com' || normalized.endsWith('.github.com')) return true;
  return false;
}

export function scanPublicArtifactText(source: string, text: string): PublicArtifactScanFinding[] {
  const findings: PublicArtifactScanFinding[] = [];
  for (const { label, pattern } of credentialArtifactPatterns) {
    if (pattern.test(text)) findings.push({ source, kind: 'credential-shaped-material', detail: label });
  }
  for (const match of text.matchAll(/\b(?:https?|postgres(?:ql)?|mysql|redis|mongodb):\/\/[^\s"'`<>]+/gi)) {
    const candidate = match[0].replace(/[),.;]+$/, '');
    try {
      const url = new URL(candidate);
      if (url.password) {
        findings.push({ source, kind: 'credential-shaped-material', detail: `url-basic-auth host=${url.hostname}` });
      }
      if (!isLocalOrSyntheticArtifactHost(url.hostname)) {
        findings.push({ source, kind: 'external-host-reference', detail: `${url.protocol.replace(':', '')}://${url.hostname}` });
      }
    } catch {
      // Non-URL trailing punctuation is ignored; credential-shaped token patterns above remain fail-closed.
    }
  }
  return findings;
}
