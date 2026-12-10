import PDFDocument from 'pdfkit';
import { pdfBoldFont, pdfRegularFont } from '@/lib/pdf-fonts';
import { requireManagementContext } from '@/lib/auth/guard';
import { calculateAllPrograms, fleetMix, mergedInputs, type FinancialInputs, type FleetCounts } from '@/lib/finance/engine';

export async function POST(request: Request) {
  await requireManagementContext('finance.profitability.read');
  const body = await request.json() as { inputs?: Partial<FinancialInputs>; fleetCounts?: FleetCounts; scenarioName?: string };
  const inputs = mergedInputs(body.inputs);
  const programs = calculateAllPrograms(inputs);
  const fleet = fleetMix(body.fleetCounts ?? { contractor_owned: 0, standard_rental: 5, newer_rental: 5, all_inclusive: 5 }, inputs);
  const pdf = await new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: 'letter', font: pdfRegularFont, margins: { top: 54, bottom: 54, left: 54, right: 54 } });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('error', reject);
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.font(pdfBoldFont).fontSize(16).text('Truck Provider Lease-Purchase OS — Synthetic Profitability Scenario', { align: 'center' });
    doc.moveDown();
    doc.font(pdfRegularFont).fontSize(10).text(`Scenario: ${body.scenarioName ?? 'Unsaved scenario'}`);
    doc.text('Synthetic modeling output only. This is not accounting advice, legal approval, actual operating performance, or an executable contract term.');
    doc.moveDown();
    doc.font(pdfBoldFont).text('Fleet summary');
    doc.font(pdfRegularFont).text(`Trucks: ${fleet.totalTrucks}`);
    doc.text(`Annual freight revenue: $${fleet.annualFreightRevenue.toLocaleString()}`);
    doc.text(`Combined economic contribution: $${fleet.annualCombinedEconomicContributionBeforeEntityAllocation.toLocaleString()}`);
    doc.text(`Carrier-only modeled profit: $${fleet.annualCarrierOnlyModeledProfitIndependentEquipmentScenario.toLocaleString()}`);
    doc.text(`Independent equipment-lessor net: $${fleet.annualEquipmentLessorNetIndependentScenario.toLocaleString()}`);
    doc.text(`Working capital requirement: $${fleet.workingCapitalRequirement.toLocaleString()}`);
    doc.moveDown();
    for (const program of Object.values(programs)) {
      doc.font(pdfBoldFont).text(program.label);
      doc.font(pdfRegularFont).text(`Annual profit before separately modeled costs: $${program.profitBeforeSeparatelyModeledCostsAnnual.toLocaleString()}; monthly: $${program.profitBeforeSeparatelyModeledCostsMonthly.toLocaleString()}; freight margin: ${program.freightMarginPercentBeforeSeparate}%`);
      doc.text(`Carrier-only: $${program.carrierOnlyModeledProfitIndependentEquipmentScenarioAnnual.toLocaleString()}; equipment lessor net: $${program.equipmentLessorNetIndependentScenarioAnnual.toLocaleString()}; contractor modeled net weekly before other deductions/tax: $${program.contractorModeledNetWeeklyBeforeOtherDeductionsAndTax.toLocaleString()}`);
      doc.moveDown(0.5);
    }
    doc.end();
  });
  return new Response(new Uint8Array(pdf), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': 'attachment; filename="synthetic-profitability-scenario.pdf"',
      'x-content-type-options': 'nosniff'
    }
  });
}
