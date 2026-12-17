#!/usr/bin/env node
// freeze-journal.mjs — freeze execution journal utility. The binding sequence is
// operator-driven stepwise (quiet-window doctrine), so execution facts cannot be
// collected in one process — they are journaled as each step completes, and
// produce-freeze-members.mjs consumes the journal at packaging time.
//
// Commands:
//   init  --file <journal> --pin <40hex> --db <name>     start a fresh journal; refuses to overwrite
//   mark  --file <journal> --key <key> [--value <v>]     record key with current UTC timestamp as <key>At unless value given
//   fact  --file <journal> --key <key> --value <v>       record a non-timestamp fact (string/number/bool JSON)
//   show  --file <journal>                               print the journal
//
// Required journal keys for member production (validated there, listed here for operators):
//   startedAt migrationStartedAt migrationFinishedAt seedFinishedAt
//   migrationCommandFamily seedCommandFamily dbName priorLifecycle freshDisposable
//   checkoutCleanAtStart appEnv disposal{quarantinedForReview,destroyedAt} scans{}
//
// Fail-closed: unknown command, missing file, overwrite attempt, malformed pin
// all exit nonzero. Synthetic development evidence tooling only — authorizes nothing.

import fs from 'node:fs';

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith('--')) { args[argv[i].slice(2)] = argv[i + 1]; i += 1; }
    else args._.push(argv[i]);
  }
  return args;
}

function die(msg) {
  console.error(`freeze-journal fails closed: ${msg}`);
  process.exit(2);
}

const args = parseArgs(process.argv.slice(2));
const command = args._[0];
if (!command || !['init', 'mark', 'fact', 'show'].includes(command)) die('usage: freeze-journal.mjs <init|mark|fact|show> --file <path> [options]');
if (!args.file) die('--file required');

if (command === 'init') {
  if (!args.pin || !/^[0-9a-f]{40}$/.test(args.pin)) die('init requires --pin <full lowercase 40-hex>');
  if (!args.db) die('init requires --db <name>');
  if (fs.existsSync(args.file)) die(`journal '${args.file}' already exists — freeze journals are single-run artifacts; a new run gets a new journal, never an overwrite`);
  const journal = {
    schema: 'freeze-execution-journal/1',
    pin: args.pin,
    dbName: args.db,
    createdAt: new Date().toISOString(),
    syntheticDevelopmentEvidenceOnly: true
  };
  fs.writeFileSync(args.file, JSON.stringify(journal, null, 1));
  console.log(`journal initialized for pin ${args.pin.slice(0, 8)} db ${args.db}`);
  process.exit(0);
}

if (!fs.existsSync(args.file)) die(`journal '${args.file}' does not exist`);
const journal = JSON.parse(fs.readFileSync(args.file, 'utf8'));

if (command === 'show') {
  console.log(JSON.stringify(journal, null, 1));
  process.exit(0);
}

if (!args.key) die(`--key required for ${command}`);
if (!/^[a-zA-Z][a-zA-Z0-9_.]*$/.test(args.key)) die(`key '${args.key}' malformed — dotted lowercase keys only`);

if (command === 'mark') {
  const key = args.key.endsWith('At') ? args.key : `${args.key}At`;
  journal[key] = args.value || new Date().toISOString();
} else {
  // fact
  if (args.value === undefined) die('fact requires --value');
  let parsed = args.value;
  if (parsed === 'true') parsed = true;
  else if (parsed === 'false') parsed = false;
  else if (/^-?\d+(\.\d+)?$/.test(parsed)) parsed = Number(parsed);
  else if (parsed.startsWith('{') || parsed.startsWith('[')) {
    try { parsed = JSON.parse(parsed); } catch { die('fact value looks like JSON but does not parse'); }
  }
  // dotted key path assignment
  const segments = args.key.split('.');
  let target = journal;
  for (let i = 0; i < segments.length - 1; i += 1) {
    if (!target[segments[i]] || typeof target[segments[i]] !== 'object') target[segments[i]] = {};
    target = target[segments[i]];
  }
  target[segments[segments.length - 1]] = parsed;
  fs.writeFileSync(args.file, JSON.stringify(journal, null, 1));
  console.log(`fact recorded: ${args.key}`);
  process.exit(0);
}

fs.writeFileSync(args.file, JSON.stringify(journal, null, 1));
console.log(`marked: ${args.key.endsWith('At') ? args.key : args.key + 'At'} = ${journal[args.key.endsWith('At') ? args.key : args.key + 'At']}`);
