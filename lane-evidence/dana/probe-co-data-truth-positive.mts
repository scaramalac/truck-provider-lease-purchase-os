import fs from 'node:fs';
import { execSync } from 'node:child_process';
import { controlTotals, integrationIdentityKey, parseCsv, payloadHash, sha256Text, validateDatatruckCsvRows } from '../../lib/integrations/csv';

function throwsMatching(fn: () => unknown, pattern: RegExp) {
  try {
    fn();
    return { threw: false, matched: false };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { threw: true, matched: pattern.test(message), message };
  }
}

const csvParser = {
  quotedCommaAndEscapedQuote: parseCsv('entity_type,external_record_id,legal_name\ncontractor,c-1,"Smith, ""Alex"""\n')[0]?.legal_name === 'Smith, "Alex"',
  unclosedQuoteRejected: throwsMatching(() => parseCsv('entity_type,external_record_id,legal_name\ncontractor,c-1,"Unclosed name\n'), /unclosed quoted field/),
  trailingQuoteCharactersRejected: throwsMatching(() => parseCsv('entity_type,external_record_id\ncontractor,"c-1"extra\n'), /characters follow a closing quote/),
  inconsistentWidthRejected: throwsMatching(() => parseCsv('entity_type,external_record_id\ncontractor,c-1,unexpected\n'), /expected 2/),
  duplicateHeaderRejected: throwsMatching(() => parseCsv('entity_type,entity_type,external_record_id\ncontractor,contractor,c-1\n'), /duplicate header/)
};
csvParser.pass = csvParser.quotedCommaAndEscapedQuote
  && csvParser.unclosedQuoteRejected.matched
  && csvParser.trailingQuoteCharactersRejected.matched
  && csvParser.inconsistentWidthRejected.matched
  && csvParser.duplicateHeaderRejected.matched;

const identityAndHashing = {
  defaultOriginalEqualsExplicitOriginal: integrationIdentityKey('freight_transaction', 'f-1') === integrationIdentityKey('freight_transaction', 'f-1', 'original'),
  revisionChangesIdentity: integrationIdentityKey('freight_transaction', 'f-1', 'rev-2') !== integrationIdentityKey('freight_transaction', 'f-1', 'original'),
  entityTypeChangesIdentity: integrationIdentityKey('contractor', 'f-1', 'original') !== integrationIdentityKey('freight_transaction', 'f-1', 'original'),
  payloadHashKeyOrderStable: payloadHash({ b: '2', a: '1' }) === payloadHash({ a: '1', b: '2' }),
  payloadHashContentSensitive: payloadHash({ a: '1' }) !== payloadHash({ a: '2' }),
  payloadHashShape: /^[0-9a-f]{64}$/.test(payloadHash({ entity_type: 'freight_transaction', external_record_id: 'synthetic-f' })),
  fileHashShape: /^[0-9a-f]{64}$/.test(sha256Text('synthetic csv probe'))
};
identityAndHashing.pass = Object.values(identityAndHashing).every((value) => value === true);

const controlTotalRows = [
  { entity_type: 'freight_transaction', external_record_id: 'f-1', gross_amount_cents: '100' },
  { entity_type: 'freight_transaction', external_record_id: 'f-2', gross_amount_cents: '-25' },
  { entity_type: 'contractor', external_record_id: 'c-1' }
];
const totals = controlTotals(controlTotalRows);
const controlTotalControls = {
  exactBigIntStyleSum: totals.gross_amount_cents === '75',
  rowCount: totals.row_count === 3,
  entityCounts: totals.entity_counts.freight_transaction === 2 && totals.entity_counts.contractor === 1,
  nonIntegerExcludedFromSum: controlTotals([{ entity_type: 'freight_transaction', external_record_id: 'f', gross_amount_cents: '10.50' }]).gross_amount_cents === '0'
};
controlTotalControls.pass = Object.values(controlTotalControls).every((value) => value === true);

const validationRows = validateDatatruckCsvRows([
  { entity_type: 'freight_transaction', external_record_id: 'f-1', transaction_date: '2026-12-11', gross_amount_cents: '100', contractor_external_record_id: 'c-1' },
  { entity_type: 'delivery_document', external_record_id: 'd-1', freight_external_record_id: 'missing-freight', document_type: 'proof_of_delivery' },
  { entity_type: 'settlement_line', external_record_id: 's-1', settlement_external_record_id: 'stmt-1', line_type: 'linehaul', amount_cents: '100' }
]);
const validationControls = {
  freightRequiresDeliveryEvidence: validationRows[0]?.errors.some((error) => error.includes('delivery_document: required')) === true,
  documentMustReferenceInFileFreight: validationRows[1]?.errors.some((error) => error.includes('must reference a freight_transaction')) === true,
  settlementLineFailsClosed: validationRows[2]?.errors.some((error) => error.includes('not implemented')) === true,
  malformedAmountRejected: validateDatatruckCsvRows([{ entity_type: 'freight_transaction', external_record_id: 'f-x', transaction_date: '2026-12-11', gross_amount_cents: '10.50', contractor_external_record_id: 'c-1' }])[0]?.errors.some((error) => error.includes('integer cents')) === true,
  malformedDateRejected: validateDatatruckCsvRows([{ entity_type: 'freight_transaction', external_record_id: 'f-y', transaction_date: '12/11/2026', gross_amount_cents: '100', contractor_external_record_id: 'c-1' }])[0]?.errors.some((error) => error.includes('transaction_date')) === true
};
validationControls.pass = Object.values(validationControls).every((value) => value === true);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure local CO01/CO04 source-envelope primitives; no database behavior certified',
  positiveControls: {
    csvParser,
    identityAndHashing,
    controlTotalControls,
    validationControls
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);

fs.writeFileSync('lane-evidence/dana/probe-output/co-data-truth-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-data-truth-positive.json', pass: result.pass }));
