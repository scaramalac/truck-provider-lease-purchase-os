import PDFDocument from 'pdfkit';
import { pdfBoldFont, pdfRegularFont } from '@/lib/pdf-fonts';
import { requireManagementContext } from '@/lib/auth/guard';
import { calculateAllPrograms, fleetMix, mergedInputs, type FinancialInputs, type FleetCounts } from '@/lib/finance/engine';
import { validateFinancialScenarioPayload } from '@/lib/finance/scenario-validation';
import { withDbContext } from '@/lib/db';
import { exportPurpose, recordExportEvidence } from '@/lib/export-evidence';
import { enforceControlledExportGuard, fingerprintExportContent } from '@/lib/export-governance';

export async function POST(request: Request) {
  await requireManagementContext('finance.profitability.read');
  const context = await requireManagementContext('reports.export_scoped');
  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > 262144) return new Response('Payload too large', { status: 413 });
  const bodyBytes = Buffer.from(await request.arrayBuffer());
  if (bodyBytes.byteLength > 262144) return new Response('Payload too large', { status: 413 });
  let body: { inputs?: Partial<FinancialInputs>; fleetCounts?: FleetCounts; scenarioName?: string; purpose?: string };
  try {
    body = JSON.parse(bodyBytes.toString('utf8')) as typeof body;
  } catch {
    return new Response('Invalid JSON payload', { status: 400 });
  }
  const scenarioName = String(body.scenarioName ?? 'Unsaved scenario').replace(/[\x00-\x1f\x7f]/g, ' ').slice(0, 120);
  try {
    validateFinancialScenarioPayload({
      name: scenarioName,
      scenarioType: 'custom',
      inputs: body.inputs ?? {},
      fleetCounts: body.fleetCounts ?? { contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 }
    });
  } catch {
    return new Response('Invalid scenario input', { status: 400 });
  }
  const inputs = mergedInputs(body.inputs);
  const programs = calculateAllPrograms(inputs);
  const fleet = fleetMix(body.fleetCounts ?? { contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 }, inputs);
  // The guard runs before byte generation so a rejected export is never generated.
  const guard = await enforceControlledExportGuard({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', grain: 'record', rowCount: 1, artifact: 'finance_profitability_scenario', format: 'pdf'});
  if (!guard.allowed) return new Response(guard.detail ?? 'export rejected by controlled-export governance', { status: guard.status ?? 403 });
  const pdf = await new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: 'letter', font: pdfRegularFont, margins: { top: 54, bottom: 54, left: 54, right: 54 } });
    const chunks: Buffer[] = [];
    let outputBytes = 0;
    doc.on('data', (chunk: Buffer) => {
      outputBytes += chunk.length;
      if (outputBytes > 2 * 1024 * 1024) {
        reject(new Error('Profitability PDF exceeded the output safety limit'));
        return;
      }
      chunks.push(chunk);
    });
    doc.on('error', reject);
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.font(pdfBoldFont).fontSize(16).text('Truck Provider Lease-Purchase OS — Synthetic Profitability Scenario', { align: 'center' });
    doc.moveDown();
    doc.font(pdfRegularFont).fontSize(10).text(`Scenario: ${scenarioName}`);
    doc.text('Synthetic modeling output only. This is not accounting advice, legal approval, actual operating performance, or an executable contract term.');
    doc.moveDown();
    doc.font(pdfBoldFont).text('Fleet summary');
    doc.font(pdfRegularFont).text(`Trucks: ${fleet.totalTrucks}`);
    doc.text(`Annual freight revenue: $${fleet.annualFreightRevenue.toLocaleString()}`);
    doc.text(`Recurring carrier/equipment contribution after expenses excluding EG: $${fleet.annualRecurringCarrierEquipmentContributionAfterIncrementalExpenses.toLocaleString()}`);
    doc.text(`First-year combined contribution including EG one-time sale economics: $${fleet.firstYearCombinedEconomicContributionIncludingEquipmentGroupOneTimeSale.toLocaleString()} — mixed-period management economics, not recurring run-rate or approved consolidated GAAP profit.`);
    doc.text(`Carrier-only modeled profit: $${fleet.annualCarrierOnlyModeledProfitIndependentEquipmentScenario.toLocaleString()}`);
    doc.text(`Independent equipment-lessor net: $${fleet.annualEquipmentLessorNetIndependentScenario.toLocaleString()}`);
    doc.text(`Working capital requirement: $${fleet.workingCapitalRequirement.toLocaleString()}`);
    doc.text(`IFTA commercial administration net: $${fleet.supplementalIftaCommercialNetAnnual.toLocaleString()}; supplemental insurance net: $${fleet.supplementalPhysicalDamageInsuranceNetAnnual.toLocaleString()}`);
    doc.text(`Indiana relocation: NOT USED — Illinois permanent; modeled fleet savings $${fleet.indianaModeledFleetSavingsAnnual.toLocaleString()}; break-even ${fleet.indianaRelocationComparison.relocationBreakEvenMonths ?? "not applicable"}`);
    doc.text('Government taxes/fees are pass-through items excluded from carrier profit. Insurance and IFTA charges remain inactive pending insurer, licensing, counsel, and state review.');
    if (fleet.equipmentGroupPortfolio.enabled && 'acquisition' in fleet.equipmentGroupPortfolio) {
      const eg = fleet.equipmentGroupPortfolio;
      const num = (value: unknown) => Number(value ?? 0);
      doc.moveDown();
      doc.font(pdfBoldFont).text('Equipment Group acquisition and in-house financing — unapproved synthetic model');
      doc.font(pdfRegularFont).text(`Acquisition: ${eg.acquisition.trucksPurchased} purchased / ${eg.acquisition.trucksSold} sold or placed; selling value $${eg.acquisition.totalSellingValue.toLocaleString()}; landed capital $${eg.acquisition.capitalDeployedForPurchases.toLocaleString()}; gross sale contribution $${eg.acquisition.grossEquipmentSaleContributionBeforeExpenses.toLocaleString()} before financing income, credit losses, overhead and expenses.`);
      doc.text(`Fixed markup: documented acquisition-cost basis $${eg.acquisition.documentedAcquisitionCostBasis.toLocaleString()} per truck plus fixed 25 percent program markup $${eg.acquisition.fixedProgramMarkupAmount.toLocaleString()} per truck; derived cash price $${eg.acquisition.contractorSellingPrice.toLocaleString()} per truck. The markup percentage is not editable.`);
      doc.text(`Financing: financed balance per truck $${eg.financing.financedBalance.toLocaleString()}; total financing charges per truck $${eg.financing.totalFinancingCharges.toLocaleString()}; effective annual rate-equivalent ${eg.financing.effectiveAnnualRateEquivalentPercent}%. No interest rate, financing charge, remedy or characterization is approved.`);
      doc.text(`60-month portfolio: principal recovered $${num(eg.principalRecovered).toLocaleString()} (capital recovery, never profit); financing income collected $${num(eg.financingIncomeCollected).toLocaleString()}; expected credit losses $${num(eg.expectedCreditLosses).toLocaleString()}; recovery costs $${num(eg.repossessionRecoveryCosts).toLocaleString()}; cost of capital $${num(eg.costOfCapital).toLocaleString()}; net operating profit $${num(eg.netOperatingProfit).toLocaleString()}; available capital $${num(eg.availableCapitalForAdditionalPurchases).toLocaleString()}.`);
      doc.text(`Capital recovery period: ${eg.capitalRecoveryPeriodMonths ?? 'not reached within projection'} months; ROIC ${eg.returnOnInvestedCapitalPercent}%; NPV $${num(eg.netPresentValue).toLocaleString()}; IRR ${eg.internalRateOfReturnPercent}%; reinvested fleet growth ${eg.fleetGrowthFundedThroughReinvestedCollectionsUnits} units. Contractor escrow and refundable maintenance reserves are never acquisition capital.`);
    }
    doc.moveDown();
    for (const program of Object.values(programs)) {
      doc.font(pdfBoldFont).text(program.label);
      doc.font(pdfRegularFont).text(`Annual profit before separately modeled costs: $${program.profitBeforeSeparatelyModeledCostsAnnual.toLocaleString()}; after incremental expenses: $${program.profitAfterSeparatelyModeledCostsAnnual.toLocaleString()}; monthly after expenses: $${program.profitAfterSeparatelyModeledCostsMonthly.toLocaleString()}; freight margin: ${program.freightMarginPercentBeforeSeparate}%`);
      doc.text(`Carrier operating profit after incremental expenses: $${program.carrierOperatingProfitAfterIncrementalExpensesAnnual.toLocaleString()}; pre-expense carrier contribution: $${program.carrierContributionBeforeIncrementalExpensesAnnual.toLocaleString()}; ancillary catalog net: $${program.ancillaryCatalog.totalNetAnnual.toLocaleString()}`);
      doc.text(`Equipment lessor net: $${program.equipmentLessorNetIndependentScenarioAnnual.toLocaleString()}; contractor modeled net weekly before other deductions/tax: $${program.contractorModeledNetWeeklyBeforeOtherDeductionsAndTax.toLocaleString()}`);
      doc.moveDown(0.5);
    }
    doc.end();
  });
  const requestId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    return recordExportEvidence(db, { organizationId: context.organizationId, actorUserId: context.session.userId, artifact: 'finance_profitability_scenario', format: 'pdf', purpose: exportPurpose(body.purpose), grain: 'record', rowCount: 1, byteLength: pdf.byteLength, artifactHash: fingerprintExportContent(pdf) });
  });
  return new Response(new Uint8Array(pdf), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': 'attachment; filename="synthetic-profitability-scenario.pdf"',
      'cache-control': 'private,no-store',
      'x-content-type-options': 'nosniff',
      'x-request-id': requestId
    }
  });
}
