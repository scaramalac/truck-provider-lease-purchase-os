import { createHash } from 'node:crypto';
import type { ContractTransactionPayload } from './field-dictionary';
import { renderSectionsPdf } from '@/lib/pdf-renderer';
import { createSimpleDocx } from './docx-writer';

export type ContractSection = { heading: string; body: string };

export function sha256(value: string | Buffer) {
  return createHash('sha256').update(value).digest('hex');
}

export function money(cents: number) {
  return `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatBoolean(value: boolean) {
  return value ? 'elected' : 'not elected';
}

export function transactionControlSection(payload: ContractTransactionPayload): ContractSection {
  const ancillary = payload.ancillaryServiceElections.length
    ? payload.ancillaryServiceElections.map((service) => `${service.name} (${service.serviceKey}), ${money(service.contractorPriceCents)} ${service.billingFrequency}`).join('; ')
    : 'none elected';
  const fees = payload.applicableFees.length
    ? payload.applicableFees.map((fee) => `${fee.name}: ${money(fee.amountCents)} — ${fee.responsibleLegalEntity}${fee.description ? ` — ${fee.description}` : ''}`).join('; ')
    : 'No additional fees attested by management input';
  const deadlines = payload.contractualDeadlines.map((deadline) => `${deadline.key}: ${deadline.date} — ${deadline.description}`).join('; ');
  return {
    heading: 'Transaction-specific controlled terms',
    body: [
      'SYNTHETIC TRANSACTION PREPARATION ONLY — NOT FOR SIGNATURE — NOT EXECUTABLE — INDEPENDENT ATTORNEY APPROVAL REQUIRED.',
      `Transaction type: ${payload.transactionType}. Effective date: ${payload.effectiveDate}. Lease commencement: ${payload.commencementDate}. Scheduled end date: ${payload.endDate}.`,
      `Contractor: ${payload.contractorLegalName}; email ${payload.contractorEmail}; telephone ${payload.contractorPhone}; source status ${payload.contractorStatus}.`,
      `Carrier: ${payload.carrierLegalName}, ${payload.carrierAddress}; email ${payload.carrierEmail}; USDOT ${payload.carrierUsdot}; MC ${payload.carrierMc}.`,
      `Independent equipment lessor input: ${payload.lessorLegalName}, ${payload.lessorAddress}; email ${payload.lessorEmail}. Contractor-selected independence is affirmatively represented in the transaction input but remains subject to counsel verification; no Equipment Group LLC independence is assumed.`,
      `Tractor: ${payload.tractorYearMakeModel}, unit ${payload.tractorUnitNumber}, VIN ${payload.tractorVin}, odometer ${payload.tractorOdometerMiles.toLocaleString('en-US')} miles.`,
      `Trailer: ${payload.trailerYearMakeModel}, unit ${payload.trailerUnitNumber}, VIN ${payload.trailerVin}.`,
      `Purchase price: ${money(payload.purchasePriceCents)}. Down payment: ${money(payload.downPaymentCents)}. Weekly truck payment: ${money(payload.weeklyPaymentCents)}. Payment term: ${payload.paymentTermMonths} months (${payload.paymentTermWeeks} weekly payments). Startup deferral: ${payload.startupDeferralWeeks} week(s). Purchase option type: ${payload.purchaseOptionType}. Residual/purchase-option amount: ${money(payload.residualAmountCents)}.`,
      `Compensation program: ${payload.compensationProgramCode}; contractor share ${payload.contractorPercent}%; carrier share ${payload.carrierPercent}%. Weekly trailer rent: ${money(payload.weeklyTrailerRentCents)}; trailer rental election: ${formatBoolean(payload.trailerRentalElection)}. Exact business configuration snapshot: ${payload.businessConfigurationSnapshot.programLabel} (${payload.businessConfigurationSnapshot.programCode}), configuration version ${payload.businessConfigurationSnapshot.configVersion}, hash ${payload.businessConfigurationSnapshot.configHash}, ordinary trailer tires included: ${formatBoolean(payload.businessConfigurationSnapshot.ordinaryTrailerTiresIncluded)}, tractor tires included: ${formatBoolean(payload.businessConfigurationSnapshot.tractorTiresIncluded)}.`,
      `Insurance elections: tractor physical damage ${formatBoolean(payload.insuranceElections.tractorPhysicalDamage)}; trailer physical damage ${formatBoolean(payload.insuranceElections.trailerPhysicalDamage)}; occupational accident ${formatBoolean(payload.insuranceElections.occupationalAccident)}; non-trucking liability ${formatBoolean(payload.insuranceElections.nonTruckingLiability)}.`,
      `Escrow/reserve elections: maintenance reserve ${formatBoolean(payload.escrowReserveElections.maintenanceReserve)}; tire reserve ${formatBoolean(payload.escrowReserveElections.tireReserve)}; security escrow ${formatBoolean(payload.escrowReserveElections.securityEscrow)}. Fuel-card/toll advances: ${formatBoolean(payload.operationalElections.fuelCardTollAdvances)}.`,
      `Ancillary service elections: ${ancillary}.`,
      `Applicable fees: ${fees}.`,
      `Governing law input: ${payload.governingLaw}. Jurisdiction/forum input: ${payload.jurisdiction}. Equipment transaction characterization: COUNSEL_UNRESOLVED. Choice-of-law, forum, worker-classification, tax, financing, and enforceability decisions remain unresolved for counsel.`,
      `Contractual deadlines: ${deadlines}.`,
      'All blanks used for original signatures, initials, actual notices, actual delivery condition observations, or facts unavailable at preparation remain intentionally blank and must be completed only through a legally approved execution process.'
    ].join('\n')
  };
}

function replaceLine(line: string, payload: ContractTransactionPayload) {
  let result = line;
  result = result.replaceAll('[CONTRACTOR LEGAL NAME]', payload.contractorLegalName);
  result = result.replace(/BUSINESS INPUT REQUIRED — contractor-selected equipment lessor legal name, address, and email/g, `${payload.lessorLegalName}, ${payload.lessorAddress}, ${payload.lessorEmail}`);
  result = result.replace(/BUSINESS INPUT REQUIRED — legal name, address, and email/g, `${payload.lessorLegalName}, ${payload.lessorAddress}, ${payload.lessorEmail}`);
  result = result.replace(/BUSINESS INPUT REQUIRED — contractor-selected genuinely independent (?:equipment )?(?:lessor|trailer owner\/lessor)(?:;[^\n]*)?/g, payload.lessorLegalName);
  result = result.replace(/BUSINESS INPUT REQUIRED — contractor-selected independent lessor address; email: BUSINESS INPUT REQUIRED/g, `${payload.lessorAddress}; email: ${payload.lessorEmail}`);
  result = result.replace(/BUSINESS INPUT REQUIRED — contractor-selected independent lessor;[^\n]*/g, payload.lessorLegalName);
  if (/^Effective date:/i.test(result)) return `Effective date: ${payload.effectiveDate}`;
  if (/^Equipment or unit number, if applicable:/i.test(result)) return `Equipment or unit number, if applicable: tractor ${payload.tractorUnitNumber} / VIN ${payload.tractorVin}; trailer ${payload.trailerUnitNumber} / VIN ${payload.trailerVin}`;
  if (/^Contractor legal name:/i.test(result)) return `Contractor legal name: ${payload.contractorLegalName}`;
  if (/^Equipment lessor legal name:/i.test(result)) return `Equipment lessor legal name: ${payload.lessorLegalName}`;
  if (/^Equipment lessor address:/i.test(result)) return `Equipment lessor address: ${payload.lessorAddress}`;
  if (/^Equipment lessor email:/i.test(result)) return `Equipment lessor email: ${payload.lessorEmail}`;
  if (/^Lessor notice address:/i.test(result)) return `Lessor notice address: ${payload.lessorAddress}; email: ${payload.lessorEmail}`;
  return result;
}

export function populateTemplateSections(sourceSections: ContractSection[], payload: ContractTransactionPayload, documentSlug: string): ContractSection[] {
  const populated = sourceSections.map((section) => {
    let body = section.body.split(/\n/).map((line) => replaceLine(line, payload)).join('\n');
    body = body.replace(/\[year\/make\/model\], VIN \[____\], odometer \[____\]/g, `${payload.tractorYearMakeModel}, VIN ${payload.tractorVin}, odometer ${payload.tractorOdometerMiles.toLocaleString('en-US')}`);
    body = body.replaceAll('$[30,000–70,000]', money(payload.purchasePriceCents));
    body = body.replaceAll('[30,000–70,000]', money(payload.purchasePriceCents));
    body = body.replaceAll('[12 months / 18 months / 24 months / 30 months]', `${payload.paymentTermMonths} months`);
    body = body.replaceAll('[12 / 18 / 24 / 30]', String(payload.paymentTermMonths));
    body = body.replaceAll('[12/18/24/30]', String(payload.paymentTermMonths));
    body = body.replaceAll('$[500–750]', money(payload.weeklyPaymentCents));
    body = body.replaceAll('[500–750]', money(payload.weeklyPaymentCents));
    body = body.replaceAll('[350 standard / 400 newer]', money(payload.weeklyTrailerRentCents));
    body = body.replaceAll('[350 standard used flatbed / 400 newer-model trailer]', money(payload.weeklyTrailerRentCents));
    body = body.replaceAll('[77% under Option A/B/C / 70% under Option D / other approved written rate ____]', `${payload.contractorPercent}% under selected program ${payload.compensationProgramCode}`);
    body = body.replaceAll('[100]', '100');
    body = body.replaceAll('[750–850 modeled range]', money(payload.weeklyPaymentCents));
    body = body.replaceAll('[750–850]', money(payload.weeklyPaymentCents));
    body = body.replaceAll('[3 / 4 / 5]', String(Math.max(3, Math.round(payload.paymentTermMonths / 12))));
    body = body.replaceAll('[date/time]', `${payload.effectiveDate} / transaction preparation`);
    body = body.replaceAll('[date/time/circumstance]', `${payload.effectiveDate} / synthetic contract preparation`);
    body = body.replaceAll('[date]', payload.effectiveDate);
    body = body.replace(/Governing law: Illinois law\./g, `Governing law input: ${payload.governingLaw}. Mandatory federal leasing rules, safety law, worker-classification law, tax law, equipment-finance law, and non-waivable state protections control over conflicting language; final choice-of-law validity remains counsel-reviewed.`);
    if (payload.startupDeferralWeeks !== 2) {
      body = body.replaceAll('the first two weekly truck payments after lease commencement are deferred, not waived', payload.startupDeferralWeeks === 0 ? 'no startup weekly truck payments are deferred under this transaction input' : `the first ${payload.startupDeferralWeeks} weekly truck payment(s) after lease commencement are deferred, not waived`);
      body = body.replaceAll('the first two weekly payments deferred', `the first ${payload.startupDeferralWeeks} weekly payment(s) deferred`);
    }
    if (documentSlug === 'trailer-interchange-lease-addendum') {
      body = body.replaceAll('[flatbed / step-deck / other]', 'flatbed');
      body = body.replaceAll('[week-to-week / fixed term ending ____]', `fixed term ending ${payload.endDate}`);
      body = body.replaceAll('[direct payment / settlement pass-through]', 'authorized settlement pass-through');
    }
    return { heading: section.heading, body };
  });
  if (populated.length > 0) return [populated[0]!, transactionControlSection(payload), ...populated.slice(1)];
  return [transactionControlSection(payload)];
}

export function renderContractHtml(title: string, sections: ContractSection[], metadata: { documentIdentifier: string; version: string; contractInstanceId: string }) {
  const body = sections.map((section) => `<section><h2>${escapeHtml(section.heading)}</h2>${section.body.split(/\n+/).filter((line) => line.trim()).map((line) => `<p>${escapeHtml(line)}</p>`).join('')}</section>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{font-family:Arial,sans-serif;margin:32px;line-height:1.55;color:#17202a}.banner{background:#b42318;color:#fff;font-weight:700;padding:12px;border-radius:6px}.meta{color:#667085;font-size:13px}h1{font-size:28px}h2{margin-top:28px;border-bottom:1px solid #ddd;padding-bottom:6px;font-size:19px}p{font-size:14px}@media print{.banner{break-inside:avoid}}</style></head><body><div class="banner">SYNTHETIC TRANSACTION-SPECIFIC AGREEMENT — FINAL-FORM PENDING LEGAL AND BUSINESS APPROVAL — NOT FOR SIGNATURE — NON-EXECUTABLE</div><h1>${escapeHtml(title)}</h1><p class="meta">${escapeHtml(metadata.documentIdentifier)} · template version ${escapeHtml(metadata.version)} · contract ${escapeHtml(metadata.contractInstanceId)}</p>${body}</body></html>`;
}

export async function renderGeneratedArtifacts(title: string, sections: ContractSection[], metadata: { documentIdentifier: string; version: string; contractInstanceId: string }) {
  const html = renderContractHtml(title, sections, metadata);
  const [docx, pdf] = await Promise.all([createSimpleDocx(title, sections), renderSectionsPdf(title, sections)]);
  return {
    html,
    htmlSha256: sha256(html),
    docx,
    docxSha256: sha256(docx),
    pdf,
    pdfSha256: sha256(pdf)
  };
}
