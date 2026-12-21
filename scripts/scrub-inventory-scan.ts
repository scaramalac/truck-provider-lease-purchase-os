import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';

/*
 * Scrub-inventory scanner — implements docs/scrub-inventory-scanner-spec.md.
 * Inventories confidential/sensitive content before scrubbing, RC approval,
 * repository transfer, or public mirroring. Detection inventory only; no
 * export/publication decision authority.
 */

export const SCANNER_VERSION = '1.0.0';
export const RULE_PACK_VERSION = '1.0.0';
export const NORMALIZATION_PIPELINE_VERSION = '1.0.0';

export type ScanMode = 'worktree' | 'commit-tree' | 'history' | 'artifact' | 'export';
export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type PathClass =
  | 'authoritative-source' | 'generated-source' | 'documentation' | 'legal-authority-data'
  | 'generated-legal-rendition' | 'redline-artifact' | 'evidence-artifact' | 'test-fixture'
  | 'build-output' | 'dependency-artifact' | 'binary' | 'unknown';

type Rule = {
  id: string;
  klass: string;
  severity: Severity;
  confidence: 'high' | 'medium' | 'low';
  pattern: RegExp;
  syntheticLikelihood?: boolean;
};

type Finding = {
  rule_id: string;
  klass: string;
  severity: Severity;
  confidence: string;
  path: string;
  line: number;
  column: number;
  byte_range: [number, number];
  lane: string;
  extraction_layer: string;
  source: { commit?: string; blob?: string };
  redacted_excerpt: string;
  match_sha256: string;
  watchlist_id?: string | undefined;
  synthetic_likelihood?: boolean | undefined;
  suppressed: boolean;
  path_class: PathClass;
  recommended_owner: string;
  recommended_remediation: string;
  export_effect: 'blocks-export' | 'requires-approval' | 'inventory-only';
};

export type CoverageGap = {
  kind: 'coverage_gap' | 'unresolved_normalization';
  path: string;
  detail: string;
  severity: Severity;
  // Spec clause 6: coverage records for binary/not-extracted classification
  // MUST carry path + size + hash + classification rationale. Optional because
  // file-unattached records (e.g. watchlist errors) have no buffer.
  size?: number;
  hash?: string;
  rationale?: string;
};

const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');

function redact(text: string): string {
  if (text.length <= 4) return '****';
  return `${text.slice(0, 2)}${'*'.repeat(Math.min(8, text.length - 4))}${text.slice(-2)}`;
}

// ---------------- Path classification ----------------

export function classifyPath(p: string): PathClass {
  const lower = p.toLowerCase();
  if (/^node_modules\//.test(p) || lower.endsWith('package-lock.json')) return 'dependency-artifact';
  if (/^(lane-evidence|docs\/evidence)\//.test(p)) return 'evidence-artifact';
  if (/^legal-package\/redlines\//.test(p)) return 'redline-artifact';
  if (/^legal-package\/(documents|redlines)\//.test(p) && /\.(html|docx|pdf)$/.test(lower)) return 'generated-legal-rendition';
  if (/^legal-package\//.test(p)) return 'legal-authority-data';
  if (/^(tests|fixtures)\//.test(p) || /\.(test|spec)\.[tj]sx?$/.test(lower)) return 'test-fixture';
  if (/^(docs|\.github)\//.test(p) || /\.(md|txt|rst)$/.test(lower)) return 'documentation';
  if (/^(\.next|dist|build|coverage|test-results|playwright-report)\//.test(p)) return 'build-output';
  if (/\.(png|jpe?g|gif|ico|woff2?|ttf|eot|pdf|exe|dll|so)$/.test(lower)) return 'binary';
  if (/\.(ts|tsx|js|jsx|mjs|cjs|sql|sh|py|json|ya?ml|toml|ini|cfg|conf|env|css|html|xml|csv)$/.test(lower)) return 'authoritative-source';
  if (/^db\//.test(p)) return 'authoritative-source';
  return 'unknown';
}

// ---------------- Rule pack (no sensitive literals) ----------------

export const RULES: Rule[] = [
  { id: 'secrets.private-key-block', klass: 'secrets', severity: 'critical', confidence: 'high', pattern: /-----BEGIN\x20(?:RSA\x20|EC\x20|OPENSSH\x20|PGP\x20|ENCRYPTED\x20)?PRIVATE\x20KEY(?:\x20BLOCK)?-----/g },
  { id: 'secrets.aws-access-key', klass: 'secrets', severity: 'critical', confidence: 'high', pattern: /\b(?:AKIA|ASIA|ABIA|ACCA)[0-9A-Z]{16}\b/g },
  { id: 'secrets.github-token', klass: 'secrets', severity: 'critical', confidence: 'high', pattern: /\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}\b/g },
  { id: 'secrets.slack-token', klass: 'secrets', severity: 'critical', confidence: 'high', pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g },
  { id: 'secrets.stripe-live', klass: 'secrets', severity: 'critical', confidence: 'high', pattern: /\b[sr]k_live_[A-Za-z0-9]{16,}\b/g },
  { id: 'secrets.bearer-token', klass: 'secrets', severity: 'high', confidence: 'medium', pattern: /\bBearer\s+[A-Za-z0-9._~+/=-]{32,}\b/g },
  { id: 'secrets.url-userinfo', klass: 'secrets', severity: 'critical', confidence: 'high', pattern: /\b[a-z][a-z0-9+.-]*:\/\/[^/\s:@]{1,64}:[^/\s@]{1,128}@(?!(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[?::1\]?)(?:[:/\s]|$))/g },
  { id: 'secrets.db-connection-string', klass: 'secrets', severity: 'critical', confidence: 'high', pattern: /\b(?:postgres(?:ql)?|mysql|mariadb|mongodb(?:\+srv)?|redis):\/\/[^/\s:@]+:[^/\s@]+@(?!(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[?::1\]?)(?:[:/\s]|$))/g },
  { id: 'secrets.credential-assignment', klass: 'secrets', severity: 'high', confidence: 'medium', pattern: /(?:password|passwd|secret|api[-_]?key|private[-_]?key|access[-_]?token|auth[-_]?token|session[-_]?secret|signing[-_]?secret|webhook[-_]?secret|master[-_]?secret|client[-_]?secret|mfa[-_]?seed|totp[-_]?seed|otp[-_]?seed)\s*[:=]\s*['"`]?[A-Za-z0-9+/_.~!@#$%^&*=-]{16,}['"`]?/g },
  // secrets.sensitive-filename is enforced as a filename check in scanFile, not a text rule.
  { id: 'pii.ssn', klass: 'pii', severity: 'medium', confidence: 'medium', pattern: /\b\d{3}-\d{2}-\d{4}\b/g, syntheticLikelihood: true },
  { id: 'pii.ein', klass: 'pii', severity: 'medium', confidence: 'low', pattern: /\b\d{2}-\d{7}\b/g, syntheticLikelihood: true },
  { id: 'pii.credit-card', klass: 'pii', severity: 'high', confidence: 'medium', pattern: /\b(?:\d[ -]?){13,19}\b/g, syntheticLikelihood: true },
  { id: 'pii.email', klass: 'pii', severity: 'medium', confidence: 'medium', pattern: /\b[A-Za-z0-9._%+-]+@(?!example\.(?:com|org|net|invalid)\b)[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, syntheticLikelihood: true },
  { id: 'pii.phone', klass: 'pii', severity: 'medium', confidence: 'low', pattern: /\b(?:\+1[ .-]?)?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/g, syntheticLikelihood: true },
  { id: 'pii.usdot', klass: 'pii', severity: 'medium', confidence: 'medium', pattern: /\bUSDOT\s*#?\s*\d{6,9}\b/g, syntheticLikelihood: true },
  { id: 'pii.vin', klass: 'pii', severity: 'medium', confidence: 'low', pattern: /\b[A-HJ-NPR-Z0-9]{17}\b/g, syntheticLikelihood: true },
  { id: 'infra.public-ipv4', klass: 'infrastructure', severity: 'medium', confidence: 'medium', pattern: /\b(?!0\.|10\.|127\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|192\.168\.|192\.0\.2\.|198\.51\.100\.|203\.0\.113\.|255\.)\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g },
  { id: 'infra.domain', klass: 'infrastructure', severity: 'medium', confidence: 'low', pattern: /\b(?!example\.|localhost\b|.*\.invalid\b|.*\.test\b)[a-z0-9-]{2,}\.(?:com|net|org|io|dev|app|ai|co|us|gov)\b/g },
  { id: 'infra.aws-account', klass: 'infrastructure', severity: 'medium', confidence: 'low', pattern: /\barn:aws:[a-z0-9-]+:[a-z0-9-]*:\d{12}:[A-Za-z0-9/_+=,.@-]+\b/g },
  { id: 'infra.bucket-uri', klass: 'infrastructure', severity: 'medium', confidence: 'medium', pattern: /\b(?:s3|gs|azr?blob):\/\/[a-z0-9._/-]+/g },
  { id: 'legal.privilege-marker', klass: 'legal-confidential', severity: 'high', confidence: 'medium', pattern: /\b(?:attorney[- ]client|work[- ]product|privileged and confidential|counsel review pending|legal risk|conflict[- ]of[- ]interest matrix|negotiation strateg|litigation strateg|settlement strateg)/g },
  { id: 'legal.financial-economics', klass: 'legal-confidential', severity: 'high', confidence: 'medium', pattern: /\b(?:internal margin|target markup|markup of \d+%|target return|pricing strateg|capital assumption|profitability output|management workbook|redline rationale|control deficienc|launch gate|waiver|exception approval)/g },
  { id: 'legal.security-gap', klass: 'legal-confidential', severity: 'high', confidence: 'medium', pattern: /\b(?:unmitigated (?:vulnerability|security)|known (?:vulnerability|exploit)|exploit note|incident response plan|attack surface|CVE-\d{4}-\d{4,})/g },
  { id: 'internal.process-metadata', klass: 'internal-metadata', severity: 'medium', confidence: 'medium', pattern: /\b(?:lane-evidence|devin session|agent lane|push-assist|failover (?:warning|to)|heartbeat|adjudication|binding adjudication|wave-\d+)/g },
];

const SENSITIVE_FILENAME = /(?:^|\/)(?:\.env(?:\.(?:local|production|staging|development|operations|test))?(?!\.)|id_rsa|id_ed25519|id_dsa|id_ecdsa|\.kube\/?config|kubeconfig|[^/]*\.(?:p12|pfx|keystore|jks|kdb|key|pem)|credentials(?:\.json)?|wallet\.(?:dat|json)|\.aws\/credentials|\.netrc|\.pgpass|service-account[^/]*\.json)$/i;

// ---------------- Normalization lanes ----------------

export type LaneText = { lane: string; text: string; map: number[] };

function mapIdentity(len: number): number[] {
  return Array.from({ length: len }, (_, i) => i);
}

const UNICODE_QUOTE_DASH: Record<string, string> = {
  '‘': "'", '’': "'", '“': '"', '”': '"', '«': '"', '»': '"', '‹': "'", '›': "'",
  '‐': '-', '‑': '-', '‒': '-', '–': '-', '—': '-', '―': '-',
  ' ': ' ', ' ': ' ', ' ': ' ', ' ': ' ', ' ': ' ', '　': ' ',
};

export function laneUnicodeNfkc(raw: string): LaneText {
  // Per-char NFKC keeps a precise raw-index map even when folding changes length.
  const rawChars = Array.from(raw);
  let rawOff = 0;
  const rawOffsets = rawChars.map((c) => { const o = rawOff; rawOff += c.length; return o; });
  const rebuilt: string[] = [];
  const rebuiltMap: number[] = [];
  rawChars.forEach((c, i) => {
    const folded = c.normalize('NFKC');
    for (const f of Array.from(folded)) {
      if (/\p{Cf}/u.test(f)) continue; // zero-width/format chars removed
      const mapped = UNICODE_QUOTE_DASH[f] ?? f;
      for (const m of Array.from(mapped)) { rebuilt.push(m); rebuiltMap.push(rawOffsets[i]!); }
    }
  });
  return { lane: 'unicode.nfkc', text: rebuilt.join(''), map: rebuiltMap };
}

export function laneCasefold(raw: string): LaneText {
  const base = laneUnicodeNfkc(raw);
  const chars = Array.from(base.text);
  const out: string[] = [];
  const map: number[] = [];
  chars.forEach((c, i) => {
    const folded = c.toLowerCase();
    for (const f of Array.from(folded)) { out.push(f); map.push(base.map[i]!); }
  });
  return { lane: 'unicode.casefold', text: out.join(''), map };
}

const COMMENT_GRAMMARS: Record<string, { block?: [string, string]; line?: string[] }> = {
  ts: { block: ['/*', '*/'], line: ['//'] },
  tsx: { block: ['/*', '*/'], line: ['//'] },
  js: { block: ['/*', '*/'], line: ['//'] },
  jsx: { block: ['/*', '*/'], line: ['//'] },
  sql: { block: ['/*', '*/'], line: ['--'] },
  sh: { line: ['#'] },
  yaml: { line: ['#'] },
  yml: { line: ['#'] },
  py: { line: ['#'] },
  html: { block: ['<!--', '-->'] },
  htm: { block: ['<!--', '-->'] },
  xml: { block: ['<!--', '-->'] },
};

export function laneWsComments(raw: string, ext: string): LaneText | null {
  const grammar = COMMENT_GRAMMARS[ext];
  if (!grammar) return null; // unsupported grammar → lane skipped, recorded as coverage note by caller
  const out: string[] = [];
  const map: number[] = [];
  let i = 0;
  const n = raw.length;
  const inString = { single: false, double: false, backtick: false };
  while (i < n) {
    const two = raw.slice(i, i + 2);
    const four = raw.slice(i, i + 4);
    if (!inString.single && !inString.double && !inString.backtick) {
      if (grammar.block && (two === grammar.block[0] || four === grammar.block[0])) {
        const open = four === grammar.block[0] ? four : two;
        // nested block comments: track depth (SQL nested comments; conservative for JS)
        let depth = 1;
        let j = i + open.length;
        while (j < n && depth > 0) {
          if (raw.startsWith(grammar.block[0], j)) { depth++; j += grammar.block[0].length; continue; }
          if (raw.startsWith(grammar.block[1], j)) { depth--; j += grammar.block[1].length; continue; }
          j++;
        }
        if (depth > 0) { // unterminated comment → fail closed: keep rest as raw
          out.push(raw.slice(i)); for (let k = i; k < n; k++) map.push(k);
          return { lane: 'ws-comments', text: out.join(''), map };
        }
        out.push(' '); map.push(i); // whitespace boundary preserved
        i = j;
        continue;
      }
      if (grammar.line && grammar.line.some((m) => raw.startsWith(m, i))) {
        const nl = raw.indexOf('\n', i);
        out.push(' '); map.push(i);
        if (nl === -1) return { lane: 'ws-comments', text: out.join(''), map };
        i = nl;
        continue;
      }
    }
    const c = raw[i]!;
    if (c === "'" && !inString.double && !inString.backtick) inString.single = !inString.single;
    if (c === '"' && !inString.single && !inString.backtick) inString.double = !inString.double;
    if (c === '`' && !inString.single && !inString.double) inString.backtick = !inString.backtick;
    if (/\s/.test(c)) {
      if (out.length && out[out.length - 1] !== ' ') { out.push(' '); map.push(i); }
      i++;
      continue;
    }
    out.push(c); map.push(i);
    i++;
  }
  return { lane: 'ws-comments', text: out.join(''), map };
}

const HTML_ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function laneEscapeDecode(raw: string): LaneText {
  const out: string[] = [];
  const map: number[] = [];
  let i = 0;
  while (i < raw.length) {
    const c = raw[i]!;
    let decoded: string | null = null;
    let len = 0;
    if (c === '\\') {
      const rest = raw.slice(i);
      const m = /^\\x([0-9A-Fa-f]{2})/.exec(rest)
        ?? /^\\u\{([0-9A-Fa-f]{1,6})\}/.exec(rest)
        ?? /^\\u([0-9A-Fa-f]{4})/.exec(rest)
        ?? /^\\([nrt0\\'"$])/.exec(rest);
      if (m) {
        const body = m[1]!;
        if (/^[0-9A-Fa-f]{2}$/.test(body) && /^\\x/.test(m[0])) decoded = String.fromCharCode(parseInt(body, 16));
        else if (/^[0-9A-Fa-f]{1,6}$/.test(body) && /^\\u\{/.test(m[0])) decoded = String.fromCodePoint(parseInt(body, 16));
        else if (/^[0-9A-Fa-f]{4}$/.test(body) && /^\\u/.test(m[0])) decoded = String.fromCharCode(parseInt(body, 16));
        else decoded = ({ n: '\n', r: '\r', t: '\t', '0': '\0' } as Record<string, string>)[body] ?? body;
        len = m[0].length;
      }
    } else if (c === '%') {
      const m = /^%([0-9A-Fa-f]{2})/.exec(raw.slice(i));
      if (m) { decoded = String.fromCharCode(parseInt(m[1]!, 16)); len = m[0].length; }
    } else if (c === '&') {
      const m = /^&#x([0-9A-Fa-f]{1,6});/.exec(raw.slice(i))
        ?? /^&#(\d{1,7});/.exec(raw.slice(i))
        ?? /^&([a-z]{2,8});/i.exec(raw.slice(i));
      if (m) {
        const body = m[1]!;
        if (/^&#x/i.test(m[0])) { decoded = String.fromCodePoint(parseInt(body, 16)); len = m[0].length; }
        else if (/^&#\d/.test(m[0])) { decoded = String.fromCodePoint(parseInt(body)); len = m[0].length; }
        else if (HTML_ENTITIES[body.toLowerCase()]) { decoded = HTML_ENTITIES[body.toLowerCase()]!; len = m[0].length; }
      }
    }
    if (decoded !== null && len > 0) {
      for (const ch of Array.from(decoded)) { out.push(ch); map.push(i); }
      i += len;
      continue;
    }
    out.push(c); map.push(i);
    i++;
  }
  return { lane: 'escape.depth1', text: out.join(''), map };
}

const BASE64_TOKEN = /\b(?:[A-Za-z0-9+/]{4}){4,}(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?\b|\b[A-Za-z0-9_-]{20,}={0,2}\b/g;
const BASE64URL_RE = /^[A-Za-z0-9_-]+={0,2}$/;

export function laneEncodedBase64(raw: string): LaneText {
  const out: string[] = [];
  const map: number[] = [];
  let m: RegExpExecArray | null;
  const re = new RegExp(BASE64_TOKEN.source, 'g');
  while ((m = re.exec(raw))) {
    const token = m[0];
    const start = m.index;
    let buf: Buffer | null = null;
    try {
      buf = BASE64URL_RE.test(token) && !/^[A-Za-z0-9+/=]+$/.test(token)
        ? Buffer.from(token, 'base64url')
        : /^[A-Za-z0-9+/]+={0,2}$/.test(token) ? Buffer.from(token, 'base64') : null;
    } catch { buf = null; }
    if (!buf || buf.length < 4) continue;
    const decoded = buf.toString('utf8');
    if (/[\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(decoded)) continue; // likely not text
    out.push('\n');
    map.push(start);
    for (const ch of decoded) { out.push(ch); map.push(start); }
    out.push('\n');
    map.push(start);
  }
  return { lane: 'encoded.base64', text: out.join(''), map };
}

const CONCAT_RE = /(['"`])((?:\\.|(?!\1)[^\\])*)\1(\s*\+\s*(['"`])((?:\\.|(?!\4)[^\\])*)\4)+/g;

export function laneConcatStatic(raw: string): { laneText: LaneText; unresolved: number[] } {
  const out: string[] = [];
  const map: number[] = [];
  const unresolved: number[] = [];
  let m: RegExpExecArray | null;
  const re = new RegExp(CONCAT_RE.source, 'g');
  while ((m = re.exec(raw))) {
    const chain = m[0];
    if (chain.includes('${')) { unresolved.push(m.index); continue; }
    const parts = [...chain.matchAll(/(['"`])((?:\\.|(?!\1)[^\\])*)\1/g)];
    if (parts.some((p) => p[1] === '`')) {
      if (chain.includes('${')) { unresolved.push(m.index); continue; }
    }
    const joined = parts.map((p) => p[2]).join('');
    out.push('\n'); map.push(m.index);
    for (const ch of joined) { out.push(ch); map.push(m.index); }
    out.push('\n'); map.push(m.index);
  }
  // Unresolved dynamic templates: backtick literals containing ${...}
  const tpl = /`(?:\\.|[^`\\])*\$\{[^}]*\}(?:\\.|[^`\\])*`/g;
  while ((m = tpl.exec(raw))) unresolved.push(m.index);
  return { laneText: { lane: 'concat-static', text: out.join(''), map }, unresolved };
}

export function laneCharset(buffer: Buffer, p: string): { text: string; charset: string } | CoverageGap {
  if (buffer.length >= 2 && buffer[0] === 0xff && buffer[1] === 0xfe) return { text: buffer.subarray(2).toString('utf16le'), charset: 'utf-16le' };
  if (buffer.length >= 2 && buffer[0] === 0xfe && buffer[1] === 0xff) {
    const swapped = Buffer.alloc(buffer.length - 2);
    for (let i = 2; i + 1 < buffer.length; i += 2) { swapped[i - 2] = buffer[i + 1]!; swapped[i - 1] = buffer[i]!; }
    return { text: swapped.toString('utf16le'), charset: 'utf-16be' };
  }
  if (buffer.length >= 3 && buffer[0] === 0xef && buffer[1] === 0xbb && buffer[2] === 0xbf) return { text: buffer.subarray(3).toString('utf8'), charset: 'utf-8-bom' };
  return { text: buffer.toString('utf8'), charset: 'utf-8' };
}

// ---------------- Extraction ----------------

const ZIP_MAGIC = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
const DOCX_MEMBERS = [/^word\/document\.xml$/, /^word\/(?:header|footer)\d*\.xml$/, /^word\/(?:comments|footnotes|endnotes)\.xml$/, /^docProps\/custom\.xml$/];
const ZIP_MEMBER_TEXT = /\.(xml|txt|md|json|csv|html|rels)$/i;
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const NUL_DENSITY_THRESHOLD = 0.01;
const NUL_COUNT_FLOOR = 8;
const NUL_SAMPLE_WINDOW = 16 * 1024;
const NUL_FULL_SCAN_BYTES = 64 * 1024;

function sampledNulStats(buf: Buffer): { count: number; sampled: number } {
  if (buf.length <= NUL_FULL_SCAN_BYTES) {
    let count = 0;
    for (const b of buf) if (b === 0) count++;
    return { count, sampled: buf.length };
  }
  let count = 0;
  let sampled = 0;
  const windows = [
    buf.subarray(0, NUL_SAMPLE_WINDOW),
    buf.subarray(Math.max(0, Math.floor(buf.length / 2 - NUL_SAMPLE_WINDOW / 2)), Math.floor(buf.length / 2 + NUL_SAMPLE_WINDOW / 2)),
    buf.subarray(buf.length - NUL_SAMPLE_WINDOW),
  ];
  for (const w of windows) {
    sampled += w.length;
    for (const b of w) if (b === 0) count++;
  }
  return { count, sampled };
}
const MAX_EXPANDED_BYTES = 24 * 1024 * 1024;

function readZipMembers(buf: Buffer): { name: string; data: Buffer }[] | null {
  if (buf.length < 22 || !buf.subarray(0, 4).equals(ZIP_MAGIC)) return null;
  // locate end-of-central-directory
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 65535); i--) {
    if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 0x05 && buf[i + 3] === 0x06) { eocd = i; break; }
  }
  if (eocd === -1) return null;
  const count = buf.readUInt16LE(eocd + 10);
  let off = buf.readUInt32LE(eocd + 16);
  const members: { name: string; data: Buffer }[] = [];
  for (let e = 0; e < count && off + 46 <= buf.length; e++) {
    if (buf.readUInt32LE(off) !== 0x02014b50) break;
    const method = buf.readUInt16LE(off + 10);
    const compSize = buf.readUInt32LE(off + 20);
    const nameLen = buf.readUInt16LE(off + 28);
    const extraLen = buf.readUInt16LE(off + 30);
    const commentLen = buf.readUInt16LE(off + 32);
    const localOff = buf.readUInt32LE(off + 42);
    const name = buf.subarray(off + 46, off + 46 + nameLen).toString('utf8');
    off += 46 + nameLen + extraLen + commentLen;
    if (localOff + 30 > buf.length) continue;
    const lNameLen = buf.readUInt16LE(localOff + 26);
    const lExtraLen = buf.readUInt16LE(localOff + 28);
    const dataStart = localOff + 30 + lNameLen + lExtraLen;
    const comp = buf.subarray(dataStart, dataStart + compSize);
    try {
      const data = method === 0 ? comp : method === 8 ? zlib.inflateRawSync(comp, { maxOutputLength: MAX_EXPANDED_BYTES }) : null;
      if (data) members.push({ name, data });
    } catch { /* skip */ }
  }
  return members;
}

export type ExtractedFile = {
  path: string;
  buffer: Buffer;
  text?: string;
  charset?: string;
  layer: string;
  classification: PathClass;
};

function coverageRecord(path: string, buf: Buffer, rationale: string, detail: string, severity: Severity): CoverageGap {
  return { kind: 'coverage_gap', path, detail, severity, size: buf.length, hash: sha256(buf), rationale };
}

export function extractBuffer(p: string, buf: Buffer, classification: PathClass, gaps: CoverageGap[]): ExtractedFile[] {
  const lower = p.toLowerCase();
  if (buf.length > MAX_FILE_BYTES) {
    gaps.push(coverageRecord(p, buf, 'file-exceeds-size-cap', `file exceeds ${MAX_FILE_BYTES}-byte cap`, 'medium'));
    return [{ path: p, buffer: buf, layer: 'metadata', classification }];
  }
  if (lower.endsWith('.docx') || lower.endsWith('.zip') || lower.endsWith('.jar') || lower.endsWith('.xlsx') || lower.endsWith('.pptx')) {
    const members = readZipMembers(buf);
    if (!members) {
      gaps.push(coverageRecord(p, buf, 'archive-enumeration-failed', 'zip member enumeration failed', 'medium'));
      return [{ path: p, buffer: buf, layer: 'metadata', classification }];
    }
    const results: ExtractedFile[] = [];
    for (const member of members) {
      const isDocxTarget = DOCX_MEMBERS.some((re) => re.test(member.name));
      const isTextMember = ZIP_MEMBER_TEXT.test(member.name);
      if (!isDocxTarget && !isTextMember) continue;
      const charsetResult = laneCharset(member.data, `${p}!${member.name}`);
      if ('kind' in charsetResult) { gaps.push({ ...charsetResult, path: `${p}!${member.name}`, size: member.data.length, hash: sha256(member.data), rationale: 'archive-member-decode-failed' }); continue; }
      results.push({ path: `${p}!${member.name}`, buffer: member.data, text: charsetResult.text, charset: charsetResult.charset, layer: `zip:${member.name}`, classification });
    }
    if (!results.length) gaps.push(coverageRecord(p, buf, 'archive-no-extractable-members', 'no extractable text members in archive', 'medium'));
    return results;
  }
  if (lower.endsWith('.pdf')) {
    gaps.push(coverageRecord(p, buf, 'pdf-extraction-unavailable', 'PDF text extraction not available; scanned metadata/hash only', 'medium'));
    return [{ path: p, buffer: buf, layer: 'metadata', classification }];
  }
  if (/\.(png|jpe?g|gif|ico|woff2?|ttf|eot|exe|dll|so)$/.test(lower)) {
    gaps.push(coverageRecord(p, buf, 'known-binary-extension', 'known-binary extension; scanned metadata/hash only', 'low'));
    return [{ path: p, buffer: buf, layer: 'metadata', classification }];
  }
  // NUL-density binary heuristic (Viktor S-1): presence of any NUL used to classify
  // the file as binary with NO coverage record — a single planted byte silently hid
  // arbitrary secrets. Tradeoff chosen: size-weighted sampled NUL density (head /
  // middle / tail windows) requiring BOTH >1% density AND >8 NUL bytes in the
  // sample, so a handful of planted bytes in a small text file cannot trip it;
  // below the threshold the buffer is decoded as UTF-8 with U+FFFD replacement
  // and scanned as text, recording a low-severity gap. Cost: near-text binaries
  // may yield garbage-lane findings (fail-visible, not fail-silent); truly dense
  // binaries (incl. UTF-16 without BOM) still take the metadata layer with an
  // explicit medium gap.
  const nul = sampledNulStats(buf);
  const nulDense = nul.count > NUL_COUNT_FLOOR && nul.count / nul.sampled > NUL_DENSITY_THRESHOLD;
  const charset = laneCharset(buf, p);
  if ('kind' in charset) {
    gaps.push({ ...charset, path: p, size: buf.length, hash: sha256(buf), rationale: 'charset-decode-failed' });
    return [{ path: p, buffer: buf, layer: 'metadata', classification }];
  }
  // UTF-16 (BOM'd) buffers legitimately interleave NUL bytes — text path only.
  if (charset.charset !== 'utf-8' && charset.charset !== 'utf-8-bom') {
    return [{ path: p, buffer: buf, text: charset.text, charset: charset.charset, layer: 'text', classification }];
  }
  if (nulDense) {
    gaps.push(coverageRecord(p, buf, 'nul-dense-binary', `NUL density ${(100 * nul.count / nul.sampled).toFixed(2)}% over ${nul.sampled} sampled bytes; classified binary, scanned metadata/hash only`, 'medium'));
    return [{ path: p, buffer: buf, layer: 'metadata', classification }];
  }
  if (nul.count > 0) {
    gaps.push(coverageRecord(p, buf, 'sparse-nul-decoded', `${nul.count} NUL byte(s) in sampled window decoded as U+FFFD during text scan`, 'low'));
  }
  return [{ path: p, buffer: buf, text: charset.text, charset: charset.charset, layer: 'text', classification }];
}

// ---------------- Matching ----------------

function lineCol(text: string, offset: number): { line: number; column: number } {
  let line = 1;
  let last = 0;
  for (let i = 0; i < offset && i < text.length; i++) if (text[i] === '\n') { line++; last = i + 1; }
  return { line, column: offset - last + 1 };
}

function scanLaneText(
  file: ExtractedFile, lane: LaneText, rules: Rule[],
  watchlist: WatchlistEntry[], suppressions: Suppression[],
  findings: Finding[], source: { commit?: string; blob?: string }
) {
  const rawText = file.text ?? '';
  for (const rule of rules) {
    const re = new RegExp(rule.pattern.source, rule.pattern.flags.includes('g') ? rule.pattern.flags : rule.pattern.flags + 'g');
    let m: RegExpExecArray | null;
    while ((m = re.exec(lane.text))) {
      const matched = m[0];
      if (rule.id === 'pii.credit-card' && !luhn(matched.replace(/[ -]/g, ''))) continue;
      const rawStart = lane.map[m.index] ?? m.index;
      const rawEnd = lane.map[m.index + matched.length - 1] !== undefined ? lane.map[m.index + matched.length - 1]! + 1 : rawStart + matched.length;
      const pos = lineCol(rawText, rawStart);
      const rawExcerpt = rawText.slice(rawStart, Math.min(rawStart + 200, rawEnd));
      const suppressed = suppressions.some((s) => s.rule_id === rule.id && s.path === file.path && s.content_sha256 === sha256(file.buffer));
      findings.push({
        rule_id: rule.id, klass: rule.klass, severity: rule.severity, confidence: rule.confidence,
        path: file.path, line: pos.line, column: pos.column,
        byte_range: [rawStart, rawEnd],
        lane: lane.lane, extraction_layer: file.layer, source,
        redacted_excerpt: redact(rawExcerpt || matched),
        match_sha256: sha256(rawExcerpt || matched),
        synthetic_likelihood: rule.syntheticLikelihood,
        suppressed,
        path_class: file.classification,
        recommended_owner: klassOwner(rule.klass),
        recommended_remediation: klassRemediation(rule.klass),
        export_effect: klassExportEffect(rule.klass, rule.severity),
      });
      if (m.index === re.lastIndex) re.lastIndex++;
    }
  }
  for (const entry of watchlist) {
    if (!entry.value) continue;
    const needle = entry.type === 'regex' ? entry.value : entry.value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const flags = entry.formatting_variants ? 'gi' : 'g';
    let re: RegExp;
    try { re = new RegExp(needle, flags); } catch { continue; }
    if (entry.formatting_variants === false && lane.lane !== 'raw' && lane.lane !== 'unicode.casefold') continue;
    let m: RegExpExecArray | null;
    while ((m = re.exec(lane.text))) {
      const rawStart = lane.map[m.index] ?? m.index;
      const rawEnd = (lane.map[m.index + m[0].length - 1] ?? rawStart) + 1;
      const pos = lineCol(rawText, rawStart);
      const rawExcerpt = rawText.slice(rawStart, Math.min(rawStart + 200, rawEnd));
      const suppressed = suppressions.some((s) => s.rule_id === `watchlist:${entry.id}` && s.path === file.path && s.content_sha256 === sha256(file.buffer));
      findings.push({
        rule_id: `watchlist:${entry.id}`, klass: 'watchlist', severity: entry.severity ?? 'high', confidence: 'high',
        path: file.path, line: pos.line, column: pos.column, byte_range: [rawStart, rawEnd],
        lane: lane.lane, extraction_layer: file.layer, source,
        redacted_excerpt: redact(rawExcerpt || m[0]), match_sha256: sha256(rawExcerpt || m[0]),
        watchlist_id: entry.id, suppressed, path_class: file.classification,
        recommended_owner: entry.owner ?? 'unassigned', recommended_remediation: 'Remove or gate watchlisted value before export.',
        export_effect: 'blocks-export',
      });
      if (m.index === re.lastIndex) re.lastIndex++;
    }
  }
}

function luhn(digits: string): boolean {
  if (!/^\d{13,19}$/.test(digits)) return false;
  let sum = 0;
  let dbl = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (dbl) { d *= 2; if (d > 9) d -= 9; }
    sum += d; dbl = !dbl;
  }
  return sum % 10 === 0;
}

function klassOwner(klass: string): string {
  return { secrets: 'security-control-owner', pii: 'data-privacy-owner', infrastructure: 'platform-owner', 'legal-confidential': 'legal-ops-owner', 'internal-metadata': 'release-owner', watchlist: 'watchlist-owner' }[klass] ?? 'release-owner';
}
function klassRemediation(klass: string): string {
  return {
    secrets: 'Rotate if live; remove literal and source from secret store.', pii: 'Replace with registered synthetic fixture or approved value.',
    infrastructure: 'Replace with example-domain/RFC value unless an approved production instruction.', 'legal-confidential': 'Restrict distribution; requires approval reference for export.',
    'internal-metadata': 'Remove internal process metadata from export surface.', watchlist: 'Remove or approve watchlisted value per publication policy.',
  }[klass] ?? 'Review and classify before export.';
}
function klassExportEffect(klass: string, severity: Severity): Finding['export_effect'] {
  if (severity === 'critical' || severity === 'high') return 'blocks-export';
  if (klass === 'legal-confidential' || klass === 'watchlist') return 'requires-approval';
  return severity === 'medium' ? 'requires-approval' : 'inventory-only';
}

// ---------------- Watchlist + suppressions ----------------

export type WatchlistEntry = {
  id: string; type: 'exact' | 'regex' | 'fuzzy'; value?: string; value_sha256?: string;
  owner?: string; source?: string; added_at?: string; expires_at?: string;
  publication_policy?: string; formatting_variants?: boolean; severity?: Severity;
};

export type Suppression = {
  id: string; rule_id: string; path: string; content_sha256: string;
  line_or_range?: string; justification: string; owner: string; approved_by: string;
  approval_reference: string; created_at: string; expires_at?: string;
  export_effect: 'inventory-only' | 'allow-private' | 'allow-public'; review_after?: string;
};

export function loadWatchlist(p: string | undefined): { entries: WatchlistEntry[]; version_hash?: string; error?: string } {
  if (!p) return { entries: [], error: 'WATCHLIST_REQUIRED: no watchlist configured' };
  if (!fs.existsSync(p)) return { entries: [], error: `WATCHLIST_REQUIRED: ${p} not found` };
  try {
    const raw = fs.readFileSync(p, 'utf8');
    const parsed = JSON.parse(raw) as { version?: string; entries?: WatchlistEntry[] };
    return { entries: parsed.entries ?? [], version_hash: sha256(raw) };
  } catch (e) {
    return { entries: [], error: `WATCHLIST_REQUIRED: unreadable watchlist: ${(e as Error).message}` };
  }
}

export function loadSuppressions(p: string, now: Date): { entries: Suppression[]; errors: string[] } {
  if (!fs.existsSync(p)) return { entries: [], errors: [] };
  const errors: string[] = [];
  let parsed: { entries?: Suppression[] };
  try { parsed = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return { entries: [], errors: [`suppression registry unreadable: ${(e as Error).message}`] }; }
  const entries = parsed.entries ?? [];
  for (const s of entries) {
    for (const field of ['id', 'rule_id', 'path', 'content_sha256', 'justification', 'owner', 'approved_by', 'approval_reference', 'created_at', 'export_effect'] as const) {
      if (!s[field]) errors.push(`suppression ${s.id ?? '?'} missing ${field}`);
    }
    if (s.expires_at && new Date(s.expires_at) < now) errors.push(`suppression ${s.id} expired ${s.expires_at}`);
    if (!['inventory-only', 'allow-private', 'allow-public'].includes(s.export_effect)) errors.push(`suppression ${s.id} invalid export_effect`);
    if (/positive-control|canary/.test(s.path)) errors.push(`suppression ${s.id} targets positive controls — never allowed`);
  }
  return { entries, errors };
}

// ---------------- Positive controls ----------------

type Control = { id: string; path: string; buffer: Buffer; expect: { rule?: string; lane?: string; min?: number; coverage?: boolean } | 'clean' | 'unresolved' };

function canary(base: string) { return `QCTRL-${base}-7f3a9`; }

const CONTROL_WATCHLIST: WatchlistEntry[] = [
  { id: 'ctrl-watch-1', type: 'exact', value: 'QCTRL-WATCHED-VALUE-7f3a9', owner: 'control', severity: 'high', formatting_variants: true },
];

function makeControls(): Control[] {
  const list: Control[] = [
    { id: 'pc.aws', path: 'ctrl/aws.txt', buffer: Buffer.from(`key = AKIA${'0'.repeat(12)}CTRL`, 'utf8'), expect: { rule: 'secrets.aws-access-key' } },
    { id: 'pc.privkey', path: 'ctrl/key.txt', buffer: Buffer.from('-----BEGIN\x20RSA\x20PRIVATE\x20KEY-----\nMIIBOgIBAAJBAK\n-----END\x20RSA\x20PRIVATE\x20KEY-----', 'utf8'), expect: { rule: 'secrets.private-key-block' } },
    { id: 'pc.dburl', path: 'ctrl/db.txt', buffer: Buffer.from('DATABASE_URL=postgresql://svc:S3cr3tPassw0rd@db.internal.example.net:5432/proddb', 'utf8'), expect: { rule: 'secrets.db-connection-string' } },
    { id: 'pc.ssn', path: 'ctrl/ssn.txt', buffer: Buffer.from(`fixture ${canary('ssn')} 078-05-1120`, 'utf8'), expect: { rule: 'pii.ssn' } },
    { id: 'pc.privilege', path: 'ctrl/legal.md', buffer: Buffer.from('This is privileged and confidential counsel review pending.', 'utf8'), expect: { rule: 'legal.privilege-marker', lane: 'unicode.casefold' } },
    { id: 'pc.margin', path: 'ctrl/fin.md', buffer: Buffer.from('internal margin target of 25% and capital assumption notes', 'utf8'), expect: { rule: 'legal.financial-economics' } },
    // Unicode-fold controls
    { id: 'pc.fullwidth', path: 'ctrl/fw.txt', buffer: Buffer.from('ＡＫＩＡ' + '０'.repeat(12) + 'ＣＴＲＬ'.replace('Ｃ', 'Ｃ'), 'utf8'), expect: { rule: 'secrets.aws-access-key', lane: 'unicode.nfkc' } },
    { id: 'pc.zerowidth', path: 'ctrl/zw.txt', buffer: Buffer.from('AKIA\u200B' + '0'.repeat(12) + 'CTRL', 'utf8'), expect: { rule: 'secrets.aws-access-key', lane: 'unicode.nfkc' } },
    { id: 'pc.curlyquote', path: 'ctrl/cq.txt', buffer: Buffer.from('token = \u201cQCTRL-WATCHED-VALUE-7f3a9\u201d', 'utf8'), expect: { rule: 'watchlist:ctrl-watch-1', lane: 'unicode.nfkc' } },
    // case-fold controls
    { id: 'pc.casefold', path: 'ctrl/cf.txt', buffer: Buffer.from('qCtRl-WaTcHeD-vAlUe-7f3a9', 'utf8'), expect: { rule: 'watchlist:ctrl-watch-1', lane: 'unicode.casefold' } },
    // whitespace/comment controls
    { id: 'pc.multiline', path: 'ctrl/ml.txt', buffer: Buffer.from('Bearer   eyJ' + 'A'.repeat(40) + '\n', 'utf8'), expect: { rule: 'secrets.bearer-token' } },
    { id: 'pc.comment-split', path: 'ctrl/csplit.ts', buffer: Buffer.from('const t = "AKIA" /* c */ + "000000000000CTRL"', 'utf8'), expect: { rule: 'secrets.aws-access-key', lane: 'ws-comments+concat-static' } },
    { id: 'pc.sql-comment', path: 'ctrl/s.sql', buffer: Buffer.from('AKIA-- x\n' + '0'.repeat(12) + 'CTRL', 'utf8'), expect: { rule: 'secrets.aws-access-key', lane: 'ws-comments.nospace' } },
    { id: 'pc.nested-sql-comment', path: 'ctrl/sn.sql', buffer: Buffer.from('AKIA/* outer /* inner */ tail */' + '0'.repeat(12) + 'CTRL', 'utf8'), expect: { rule: 'secrets.aws-access-key', lane: 'ws-comments.nospace' } },
    // escape controls
    { id: 'pc.escape-hex', path: 'ctrl/eh.txt', buffer: Buffer.from('\\x41KIA' + '0'.repeat(12) + 'CTRL', 'utf8'), expect: { rule: 'secrets.aws-access-key', lane: 'escape.depth1' } },
    { id: 'pc.escape-percent', path: 'ctrl/ep.txt', buffer: Buffer.from('%41KIA' + '0'.repeat(12) + 'CTRL', 'utf8'), expect: { rule: 'secrets.aws-access-key', lane: 'escape.depth1' } },
    { id: 'pc.entity', path: 'ctrl/ent.html', buffer: Buffer.from('&#65;KIA' + '0'.repeat(12) + 'CTRL', 'utf8'), expect: { rule: 'secrets.aws-access-key', lane: 'escape.depth1' } },
    { id: 'pc.double-encode', path: 'ctrl/de.txt', buffer: Buffer.from('%2541KIA' + '0'.repeat(12) + 'CTRL', 'utf8'), expect: 'clean' }, // only depth-1 decode; deeper is coverage not false positive
    // base64 controls
    { id: 'pc.b64', path: 'ctrl/b64.txt', buffer: Buffer.from(`embedded: ${Buffer.from(`AWS secret AKIA${'0'.repeat(12)}CTRL inside`).toString('base64')}`, 'utf8'), expect: { rule: 'secrets.aws-access-key', lane: 'encoded.base64' } },
    { id: 'pc.b64url', path: 'ctrl/b64u.txt', buffer: Buffer.from(Buffer.from(`secret AKIA${'0'.repeat(12)}CTRL`).toString('base64url'), 'utf8'), expect: { rule: 'secrets.aws-access-key', lane: 'encoded.base64' } },
    { id: 'pc.hex-blob', path: 'ctrl/hex.txt', buffer: Buffer.from(Buffer.from(`marker ${canary('hex')} end`).toString('hex'), 'utf8'), expect: 'clean' },
    // concat control
    { id: 'pc.concat', path: 'ctrl/concat.ts', buffer: Buffer.from('const s = \'QCTRL-WAT\' + \'CHED-VALUE-7f3a9\'', 'utf8'), expect: { rule: 'watchlist:ctrl-watch-1', lane: 'concat-static' } },
    { id: 'pc.dynamic', path: 'ctrl/dyn.ts', buffer: Buffer.from('const s = `prefix-${compute()}`', 'utf8'), expect: 'unresolved' },
    // charset control
    { id: 'pc.utf16', path: 'ctrl/u16.txt', buffer: Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(`AKIA${'0'.repeat(12)}CTRL`, 'utf16le')]), expect: { rule: 'secrets.aws-access-key' } },
    // negative controls
    { id: 'nc.localhost', path: 'ctrl/neg1.txt', buffer: Buffer.from('postgresql://u:p@localhost:5432/db and 127.0.0.1', 'utf8'), expect: 'clean' },
    { id: 'nc.example-domain', path: 'ctrl/neg2.txt', buffer: Buffer.from('mail me at a@example.com or host example.net', 'utf8'), expect: 'clean' },
    { id: 'nc.example-ip', path: 'ctrl/neg3.txt', buffer: Buffer.from('docs reference 192.0.2.10 and 203.0.113.5', 'utf8'), expect: 'clean' },
    { id: 'nc.placeholder', path: 'ctrl/neg4.txt', buffer: Buffer.from('<OWNER_NAME> and <REAL_BUSINESS_MAILBOX>', 'utf8'), expect: 'clean' },
    { id: 'nc.comment-join', path: 'ctrl/neg5.ts', buffer: Buffer.from('const a = "value1"; /* AKIA */ const b = "000000000000CTRL"', 'utf8'), expect: 'clean' },
    // composite control: unicode + casefold + whitespace
    { id: 'pc.composite', path: 'ctrl/comp.txt', buffer: Buffer.from('ＰＲＩＶＩＬＥＧＥＤ\u00A0ＡＮＤ\u00A0ＣＯＮＦＩＤＥＮＴＩＡＬ', 'utf8'), expect: { rule: 'legal.privilege-marker', lane: 'unicode.casefold' } },
    // internal metadata
    { id: 'pc.internal', path: 'ctrl/im.md', buffer: Buffer.from('lane-evidence push-assist wave-3 adjudication', 'utf8'), expect: { rule: 'internal.process-metadata' } },
    // watchlist control
    { id: 'pc.watchlist', path: 'ctrl/wl.txt', buffer: Buffer.from('the value QCTRL-WATCHED-VALUE-7f3a9 appears here', 'utf8'), expect: { rule: 'watchlist:ctrl-watch-1' } },
    // Spec clause 6 / Viktor S-1: sensitive string plus one planted NUL byte —
    // the file must still be text-scanned AND produce a coverage record.
    { id: 'pc.nul-binary-coverage', path: 'ctrl/nul.txt', buffer: Buffer.concat([Buffer.from(`key = AKIA${'0'.repeat(12)}CTRL`, 'utf8'), Buffer.from([0])]), expect: { rule: 'secrets.aws-access-key', coverage: true } },
  ];
  // DOCX control: minimal zip with word/document.xml
  const docx = buildStoreZip({ 'word/document.xml': `<?xml version="1.0"?><w:document><w:body><w:p><w:t>canary AKIA${'0'.repeat(12)}CTRL inside docx</w:t></w:p></w:body></w:document>` });
  if (docx) list.push({ id: 'pc.docx', path: 'ctrl/canary.docx', buffer: docx, expect: { rule: 'secrets.aws-access-key' } });
  return list;
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function buildStoreZip(files: Record<string, string>): Buffer | null {
  try {
    const parts: Buffer[] = [];
    const central: Buffer[] = [];
    let offset = 0;
    for (const [name, content] of Object.entries(files)) {
      const data = Buffer.from(content, 'utf8');
      const nameBuf = Buffer.from(name, 'utf8');
      const crc = crc32(data);
      const local = Buffer.alloc(30);
      local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0, 6);
      local.writeUInt16LE(0, 8); local.writeUInt16LE(0, 10); local.writeUInt16LE(0, 12);
      local.writeUInt32LE(crc, 14); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22);
      local.writeUInt16LE(nameBuf.length, 26); local.writeUInt16LE(0, 28);
      const cd = Buffer.alloc(46);
      cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(20, 4); cd.writeUInt16LE(20, 6);
      cd.writeUInt16LE(0, 8); cd.writeUInt16LE(0, 10); cd.writeUInt16LE(0, 12); cd.writeUInt16LE(0, 14);
      cd.writeUInt32LE(crc, 16); cd.writeUInt32LE(data.length, 20); cd.writeUInt32LE(data.length, 24);
      cd.writeUInt16LE(nameBuf.length, 28); cd.writeUInt32LE(offset, 42);
      parts.push(local, nameBuf, data);
      central.push(cd, nameBuf);
      offset += 30 + nameBuf.length + data.length;
    }
    const cdBuf = Buffer.concat(central);
    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50, 0);
    const count = Object.keys(files).length;
    eocd.writeUInt16LE(count, 8); eocd.writeUInt16LE(count, 10);
    eocd.writeUInt32LE(cdBuf.length, 12); eocd.writeUInt32LE(offset, 16);
    return Buffer.concat([...parts, cdBuf, eocd]);
  } catch { return null; }
}

// ---------------- Engine ----------------

export type ScanResult = {
  scanner_version: string; rule_pack_version: string; normalization_pipeline_version: string;
  watchlist_version_hash?: string | undefined; mode: ScanMode; started_at: string; finished_at: string;
  file_count: number; byte_count: number;
  // Spec clause 6 reconciliation: every enumerated file must appear in at least
  // one of the two counts; a file absent from both is a scanner defect.
  reconciliation: { files_enumerated: number; files_text_scanned: number; files_coverage_recorded: number; files_unaccounted: string[] };
  lanes_evaluated: string[]; findings: Finding[]; coverage_gaps: CoverageGap[];
  controls: { total: number; passed: number; failed: string[] };
  suppression_errors: string[]; export_verdict?: 'PASS' | 'FAIL' | 'SCANNER_UNRELIABLE';
};

export function scanFile(file: ExtractedFile, opts: {
  watchlist: WatchlistEntry[]; suppressions: Suppression[]; gaps: CoverageGap[];
  source?: { commit?: string; blob?: string };
}): { findings: Finding[]; lanes: string[] } {
  const findings: Finding[] = [];
  const laneIds: string[] = [];
  const source = opts.source ?? {};
  // Filename rules apply to every layer (metadata/binary files are still named).
  if (file.layer === 'text' || file.layer === 'metadata') {
    const base = file.path.split('!')[0]!;
    if (SENSITIVE_FILENAME.test(base)) {
      findings.push({
        rule_id: 'secrets.sensitive-filename', klass: 'secrets', severity: 'high', confidence: 'medium',
        path: file.path, line: 0, column: 0, byte_range: [0, 0], lane: 'raw', extraction_layer: 'filename',
        source, redacted_excerpt: redact(base), match_sha256: sha256(base), suppressed: false,
        path_class: file.classification, recommended_owner: 'security-control-owner',
        recommended_remediation: 'Remove sensitive-named file or register an approved exception.', export_effect: 'blocks-export',
      });
    }
  }
  if (file.text === undefined) return { findings, lanes: laneIds };
  const raw: LaneText = { lane: 'raw', text: file.text, map: mapIdentity(file.text.length) };
  const ext = path.posix.extname(file.path.split('!')[0]!).replace('.', '').toLowerCase();
  const laneTexts: LaneText[] = [raw, laneUnicodeNfkc(file.text), laneCasefold(file.text), laneEscapeDecode(file.text), laneEncodedBase64(file.text)];
  const ws = laneWsComments(file.text, ext);
  if (ws) {
    laneTexts.push(ws);
    // whitespace-free variant: joins tokens split by whitespace/comments
    const noSpace: string[] = [];
    const noSpaceMap: number[] = [];
    for (let k = 0; k < ws.text.length; k++) {
      if (ws.text[k] === ' ') continue;
      noSpace.push(ws.text[k]!); noSpaceMap.push(ws.map[k]!);
    }
    laneTexts.push({ lane: 'ws-comments.nospace', text: noSpace.join(''), map: noSpaceMap });
  } else if (file.layer === 'text') opts.gaps.push({ kind: 'coverage_gap', path: file.path, detail: `no comment grammar for .${ext}; ws-comments lane skipped`, severity: 'low', size: file.buffer.length, hash: sha256(file.buffer), rationale: 'comment-grammar-unsupported' });
  const concat = laneConcatStatic(file.text);
  if (file.layer === 'text' && /^(ts|tsx|js|jsx|mjs|cjs)$/.test(ext)) {
    laneTexts.push(concat.laneText);
    // composite: concat evaluated on comment-stripped lane, mapped back through ws.map
    if (ws) {
      const nested = laneConcatStatic(ws.text);
      const mapped: number[] = nested.laneText.map.map((idx) => ws.map[idx] ?? idx);
      laneTexts.push({ lane: 'ws-comments+concat-static', text: nested.laneText.text, map: mapped });
      nested.unresolved.forEach((u) => concat.unresolved.push(ws.map[u] ?? u));
    }
    for (const idx of concat.unresolved) {
      const pos = lineCol(file.text, idx);
      opts.gaps.push({ kind: 'unresolved_normalization', path: file.path, detail: `dynamic template/concat at ${pos.line}:${pos.column} not statically resolvable`, severity: 'medium', size: file.buffer.length, hash: sha256(file.buffer), rationale: 'dynamic-concat-unresolvable' });
    }
  }
  const seen = new Set<string>();
  for (const lane of laneTexts) {
    laneIds.push(lane.lane);
    if (lane.text === raw.text && lane.lane !== 'raw') continue; // identical → skip duplicate matching
    if (seen.has(lane.lane)) continue;
    seen.add(lane.lane);
    scanLaneText(file, lane, RULES, opts.watchlist, opts.suppressions, findings, source);
  }
  return { findings, lanes: laneIds };
}

function runControls(): { total: number; passed: number; failed: string[]; lanes: string[] } {
  const controls = makeControls();
  const lanesUsed = new Set<string>();
  const failed: string[] = [];
  for (const control of controls) {
    const gaps: CoverageGap[] = [];
    const files = extractBuffer(control.path, control.buffer, 'test-fixture', gaps);
    const findings: Finding[] = [];
    for (const f of files) {
      const res = scanFile(f, { watchlist: CONTROL_WATCHLIST, suppressions: [], gaps });
      findings.push(...res.findings);
      res.lanes.forEach((l) => lanesUsed.add(l));
    }
    if (control.expect === 'clean') {
      const bad = findings.filter((f) => ['critical', 'high'].includes(f.severity));
      if (bad.length) failed.push(`${control.id}: expected clean, got ${bad.map((b) => b.rule_id).join(',')}`);
      continue;
    }
    if (control.expect === 'unresolved') {
      if (!gaps.some((g) => g.kind === 'unresolved_normalization')) failed.push(`${control.id}: expected unresolved_normalization`);
      continue;
    }
    const want = control.expect;
    const ok = findings.some((f) =>
      (want.rule ? f.rule_id === want.rule : true) && (want.lane ? f.lane === want.lane : true))
      && (!want.coverage || gaps.some((g) => g.path === control.path || g.path.startsWith(`${control.path}!`)));
    if (!ok) failed.push(`${control.id}: expected ${JSON.stringify(want)} not found`);
  }
  return { total: controls.length, passed: controls.length - failed.length, failed, lanes: [...lanesUsed] };
}

// ---------------- Enumeration ----------------

function git(args: string[]): string {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });
}

export function enumerateWorktree(root: string): { path: string; buffer: Buffer }[] {
  const files = git(['-C', root, 'ls-files', '-z']).split('\0').filter(Boolean);
  return files.map((p) => ({ path: p, buffer: fs.readFileSync(path.join(root, p)) }));
}

export function enumerateCommitTree(root: string, commit: string): { path: string; buffer: Buffer; blob: string }[] {
  const listing = git(['-C', root, 'ls-tree', '-r', '-z', '--long-only', commit]).split('\0').filter(Boolean);
  const out: { path: string; buffer: Buffer; blob: string }[] = [];
  for (const line of listing) {
    const m = /^\d+ blob ([0-9a-f]{40})\s+\d+\t(.+)$/.exec(line);
    if (!m) continue;
    const blob = m[1]!; const p = m[2]!;
    const buf = execFileSync('git', ['-C', root, 'cat-file', 'blob', blob], { maxBuffer: 512 * 1024 * 1024 });
    out.push({ path: p, buffer: buf, blob });
  }
  return out;
}

export function enumerateHistory(root: string, ref: string): { path: string; buffer: Buffer; blob: string }[] {
  const objects = git(['-C', root, 'rev-list', '--objects', ref]).split('\n').filter(Boolean);
  const out: { path: string; buffer: Buffer; blob: string }[] = [];
  for (const line of objects) {
    const sp = line.indexOf(' ');
    const oid = sp === -1 ? line : line.slice(0, sp);
    const name = sp === -1 ? oid : line.slice(sp + 1);
    if (!name || name === oid) continue;
    let type = '';
    try { type = git(['-C', root, 'cat-file', '-t', oid]).trim(); } catch { continue; }
    if (type !== 'blob') continue;
    const buf = execFileSync('git', ['-C', root, 'cat-file', 'blob', oid], { maxBuffer: 512 * 1024 * 1024 });
    out.push({ path: name, buffer: buf, blob: oid });
  }
  return out;
}

// ---------------- Report ----------------

function summarize(findings: Finding[]) {
  const by = (key: (f: Finding) => string) => findings.reduce<Record<string, number>>((acc, f) => { const k = key(f); acc[k] = (acc[k] ?? 0) + 1; return acc; }, {});
  return { by_severity: by((f) => f.severity), by_class: by((f) => f.klass), by_file: by((f) => f.path), by_owner: by((f) => f.recommended_owner), suppressed: findings.filter((f) => f.suppressed).length };
}

function toMarkdown(result: ScanResult): string {
  const s = summarize(result.findings);
  const lines = [
    `# Scrub-inventory scan — ${result.mode}`,
    '',
    `Scanner ${result.scanner_version} · rules ${result.rule_pack_version} · pipeline ${result.normalization_pipeline_version}`,
    `Files: ${result.file_count} · bytes: ${result.byte_count} · findings: ${result.findings.length} · coverage gaps: ${result.coverage_gaps.length}`,
    `Reconciliation: ${result.reconciliation.files_enumerated} enumerated = ${result.reconciliation.files_text_scanned} text-scanned ∪ ${result.reconciliation.files_coverage_recorded} coverage-recorded${result.reconciliation.files_unaccounted.length ? ` · UNACCOUNTED: ${result.reconciliation.files_unaccounted.join(', ')}` : ' · exact'}`,
    `Controls: ${result.controls.passed}/${result.controls.total} passed`,
    result.export_verdict ? `**export_verdict: ${result.export_verdict}**` : '',
    '',
    '## Severity', ...Object.entries(s.by_severity).map(([k, v]) => `- ${k}: ${v}`),
    '', '## Class', ...Object.entries(s.by_class).map(([k, v]) => `- ${k}: ${v}`),
    '', '## Findings',
    ...result.findings.slice(0, 500).map((f) => `- \`${f.severity}\` ${f.rule_id} ${f.path}:${f.line}:${f.column} [${f.lane}] ${f.redacted_excerpt}${f.suppressed ? ' (suppressed)' : ''}`),
    result.findings.length > 500 ? `- … ${result.findings.length - 500} more in JSON` : '',
    '', '## Coverage gaps',
    ...result.coverage_gaps.map((g) => `- \`${g.severity}\` ${g.kind} ${g.path}: ${g.detail}`),
  ];
  return lines.filter((l) => l !== '').join('\n') + '\n';
}

// ---------------- CLI ----------------

export function run(opts: {
  mode: ScanMode; root: string; commit?: string; ref?: string; paths?: string[];
  watchlistPath?: string; suppressionPath?: string; outDir?: string; now?: Date;
}): ScanResult {
  const now = opts.now ?? new Date();
  const result: ScanResult = {
    scanner_version: SCANNER_VERSION, rule_pack_version: RULE_PACK_VERSION,
    normalization_pipeline_version: NORMALIZATION_PIPELINE_VERSION,
    mode: opts.mode, started_at: now.toISOString(), finished_at: '',
    file_count: 0, byte_count: 0,
    reconciliation: { files_enumerated: 0, files_text_scanned: 0, files_coverage_recorded: 0, files_unaccounted: [] },
    lanes_evaluated: [],
    findings: [], coverage_gaps: [], controls: { total: 0, passed: 0, failed: [] },
    suppression_errors: [],
  };
  const wl = loadWatchlist(opts.watchlistPath);
  if (wl.error) {
    if (opts.mode === 'export') {
      result.coverage_gaps.push({ kind: 'coverage_gap', path: '<watchlist>', detail: wl.error, severity: 'critical' });
    } else {
      result.coverage_gaps.push({ kind: 'coverage_gap', path: '<watchlist>', detail: wl.error, severity: 'medium' });
    }
  }
  result.watchlist_version_hash = wl.version_hash;
  const sup = loadSuppressions(opts.suppressionPath ?? path.join(opts.root, 'scrub-suppressions.json'), now);
  result.suppression_errors = sup.errors;

  let inputs: { path: string; buffer: Buffer; blob?: string }[] = [];
  if (opts.mode === 'worktree') inputs = enumerateWorktree(opts.root);
  else if (opts.mode === 'commit-tree' && opts.commit) inputs = enumerateCommitTree(opts.root, opts.commit);
  else if (opts.mode === 'history' && opts.ref) inputs = enumerateHistory(opts.root, opts.ref);
  else if ((opts.mode === 'artifact' || opts.mode === 'export') && opts.paths) {
    inputs = opts.paths.map((p) => ({ path: p, buffer: fs.readFileSync(path.join(opts.root, p)) }));
  }

  const lanesUsed = new Set<string>();
  const textScanned = new Set<string>();
  const coverageRecorded = new Set<string>();
  for (const input of inputs) {
    result.file_count++;
    result.byte_count += input.buffer.length;
    const classification = classifyPath(input.path);
    const gapBase = result.coverage_gaps.length;
    const files = extractBuffer(input.path, input.buffer, classification, result.coverage_gaps);
    for (const f of files) {
      if (f.text !== undefined) textScanned.add(input.path);
      const res = scanFile(f, { watchlist: wl.entries, suppressions: sup.entries, gaps: result.coverage_gaps, source: { ...(opts.commit ?? opts.ref ? { commit: (opts.commit ?? opts.ref)! } : {}), ...(input.blob ? { blob: input.blob } : {}) } });
      res.lanes.forEach((l) => lanesUsed.add(l));
      for (const finding of res.findings) {
        if (opts.mode === 'export' && finding.export_effect === 'inventory-only') continue;
        result.findings.push(finding);
      }
    }
    if (result.coverage_gaps.slice(gapBase).some((g) => g.path === input.path || g.path.startsWith(`${input.path}!`))) coverageRecorded.add(input.path);
  }
  const unaccounted = inputs.filter((i) => !textScanned.has(i.path) && !coverageRecorded.has(i.path)).map((i) => i.path);
  result.reconciliation = {
    files_enumerated: inputs.length,
    files_text_scanned: textScanned.size,
    files_coverage_recorded: coverageRecorded.size,
    files_unaccounted: unaccounted,
  };
  if (unaccounted.length) {
    result.coverage_gaps.push({ kind: 'coverage_gap', path: unaccounted.join(', '), detail: 'RECONCILIATION DEFECT: enumerated file(s) absent from both text-scanned and coverage-recorded counts', severity: 'critical', rationale: 'scanner-defect-unaccounted-file' });
  }
  result.lanes_evaluated = [...lanesUsed].sort();

  const controls = runControls();
  result.controls = { total: controls.total, passed: controls.passed, failed: controls.failed };
  if (controls.failed.length || unaccounted.length) result.export_verdict = 'SCANNER_UNRELIABLE';
  else if (opts.mode === 'export') {
    const blocking = result.findings.filter((f) => !f.suppressed && f.export_effect === 'blocks-export' && ['critical', 'high'].includes(f.severity));
    const watchErr = result.coverage_gaps.some((g) => g.detail.startsWith('WATCHLIST_REQUIRED'));
    const supErr = result.suppression_errors.length > 0;
    const gapBlock = result.coverage_gaps.some((g) => ['critical', 'high', 'medium'].includes(g.severity));
    result.export_verdict = blocking.length || watchErr || supErr || gapBlock ? 'FAIL' : 'PASS';
  }
  result.finished_at = new Date().toISOString();

  if (opts.outDir) {
    fs.mkdirSync(opts.outDir, { recursive: true });
    const report = { ...result, summary: summarize(result.findings) };
    fs.writeFileSync(path.join(opts.outDir, 'scrub-inventory-report.json'), JSON.stringify(report, null, 2) + '\n');
    fs.writeFileSync(path.join(opts.outDir, 'scrub-inventory-report.md'), toMarkdown(result));
  }
  return result;
}

if (process.argv[1] && /scrub-inventory-scan\.(ts|js)$/.test(process.argv[1])) {
  const args = process.argv.slice(2);
  const get = (name: string) => { const i = args.indexOf(`--${name}`); return i === -1 ? undefined : args[i + 1]; };
  const mode = (get('mode') ?? 'worktree') as ScanMode;
  const out = run({
    mode,
    root: get('root') ?? process.cwd(),
    ...(get('commit') ? { commit: get('commit')! } : {}),
    ...(get('ref') ? { ref: get('ref')! } : {}),
    ...(get('paths') ? { paths: fs.readFileSync(get('paths')!, 'utf8').split('\n').map((l) => l.trim()).filter(Boolean) } : {}),
    ...(get('watchlist') ? { watchlistPath: get('watchlist')! } : {}),
    ...(get('suppressions') ? { suppressionPath: get('suppressions')! } : {}),
    ...(get('out') ? { outDir: get('out')! } : {}),
  });
  const blocking = out.findings.filter((f) => !f.suppressed && ['critical', 'high'].includes(f.severity));
  console.log(`scrub-inventory: mode=${out.mode} files=${out.file_count} findings=${out.findings.length} blocking=${blocking.length} gaps=${out.coverage_gaps.length} controls=${out.controls.passed}/${out.controls.total}${out.export_verdict ? ` verdict=${out.export_verdict}` : ''}`);
  if (out.controls.failed.length) console.log(`control failures: ${out.controls.failed.join(' | ')}`);
  if (out.export_verdict === 'SCANNER_UNRELIABLE' || out.export_verdict === 'FAIL' || blocking.length) process.exit(1);
}
