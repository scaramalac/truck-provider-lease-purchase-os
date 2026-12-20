// scan-findings-oracle.mjs — certification oracle for harness-scan findings (CTO adjudication
// harness-scan-pin-era-findings-adjudication-2026-12-20, path B). machine-matches scan findings
// against the adjudicated expected-findings manifest fail-closed: ANY additional, missing, or
// mutated finding detail fails. NEVER narrative acceptance. operator store — outside checkout.
import fs from "node:fs";
const artifactPath = process.argv[2];
if (!artifactPath || !fs.existsSync(artifactPath)) { console.error("oracle: scan artifact missing"); process.exit(2); }
const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
const text = artifact.verbatimOutputBounded || "";
// parse finding lines: leading-whitespace UH-xxx <file>: <detail>
const findings = [];
for (const line of text.split("\n")) {
  const m = line.match(/^\s+(UH-\d+)\s+(\S+):\s+(.*\S)\s*$/);
  if (m) findings.push({ check: m[1], file: m[2], detail: m[3] });
}
const EXPECTED = [
  { check: "UH-002", file: "exec-chain-complete.mjs", detail: "legacy exec driver is neither canonical nor tombstoned" },
  { check: "UH-002", file: "exec-chain-decline.mjs", detail: "legacy exec driver is neither canonical nor tombstoned" },
  { check: "UH-002", file: "exec-chain-suspend-then-consent.mjs", detail: "legacy exec driver is neither canonical nor tombstoned" },
  { check: "UH-008", file: "harness2.mjs", detail: "scratch fallback path in runtime core" },
];
const norm = (f) => `${f.check}|${f.file}|${f.detail}`;
const got = findings.map(norm).sort();
const want = EXPECTED.map(norm).sort();
const missing = want.filter((w) => !got.includes(w));
const extra = got.filter((g) => !want.includes(g));
console.log("ORACLE_FINDINGS_COUNT=" + findings.length);
console.log("ORACLE_MISSING_COUNT=" + missing.length);
console.log("ORACLE_EXTRA_COUNT=" + extra.length);
if (missing.length) console.log("ORACLE_MISSING=" + JSON.stringify(missing));
if (extra.length) console.log("ORACLE_EXTRA=" + JSON.stringify(extra));
const pass = missing.length === 0 && extra.length === 0 && findings.length === EXPECTED.length;
console.log("ORACLE_RESULT=" + (pass ? "pass" : "FAIL"));
if (!pass) process.exit(2);
