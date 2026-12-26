// Synthetic intelligence-plane fixtures — round-10 assignment 2.
//
// SYNTHETIC DATA EXCLUSIVELY. These fixtures are deterministic construction-time
// inputs to the seven canon intelligence read models for management-plane
// surfacing. They are not live connections, not provider data, not production
// evidence. Every timestamp derives from one fixed reference instant so the
// rendered surfaces are byte-reproducible.
//
// Scenario selection doctrine: the collective default scenario deliberately
// exercises DIVERSE terminal shapes across planes — attention, nominal,
// unknown-position, stale — so the rendered interface demonstrably renders
// explicit unknowns rather than only the favorable path. A fixture set that
// only exercises clean states would be existential cover for the
// unknown-rendering security property.

import type { EldFeedMachine } from '@/lib/integrations/eld/staleness';
import type { SafetyEvidenceFeed } from '@/lib/intelligence/safety/read-model';
import type { MaintenanceEvidenceFeed } from '@/lib/intelligence/maintenance/read-model';
import type { DispatchEvidenceFeed } from '@/lib/intelligence/dispatch/read-model';
import type { FuelEvidenceFeed } from '@/lib/intelligence/fuel/read-model';
import type { DocumentObservation } from '@/lib/intelligence/compliance/read-model';
import type { PlaneEnvelope } from '@/lib/intelligence/reconciliation/cross-plane';

/** Fixed reference instant — deterministic across renders. 2027-01-04T12:00:00Z */
export const SYNTHETIC_REFERENCE_NOW_MS = Date.parse('2027-01-04T12:00:00.000Z');

function iso(ms: number): string {
  return new Date(ms).toISOString();
}

function machine(state: 'fresh' | 'aging' | 'stale' | 'unknown', extractionMs: number | null): EldFeedMachine {
  return { state, extractionTimestamp: extractionMs === null ? null : iso(extractionMs) };
}

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// --- safety: adverse signal attested on fresh evidence -------------------------
// Two fresh feeds; one attests adverse events. Terminal shape: signal-adverse.
export function syntheticSafetyFeeds(): SafetyEvidenceFeed[] {
  return [
    { feedKey: 'eld-safety-events', machine: machine('fresh', SYNTHETIC_REFERENCE_NOW_MS - 10 * MINUTE), adverseEventCount: 2 },
    { feedKey: 'tms-incident-reports', machine: machine('fresh', SYNTHETIC_REFERENCE_NOW_MS - 12 * MINUTE), adverseEventCount: 0 },
  ];
}

// --- maintenance: fresh evidence, zero signals -----------------------------------
// Terminal shape: no-signal-attested — the one nominal surface in the collective.
export function syntheticMaintenanceFeeds(): MaintenanceEvidenceFeed[] {
  return [
    {
      feedKey: 'fleet-telematics-maintenance',
      machine: machine('fresh', SYNTHETIC_REFERENCE_NOW_MS - 8 * MINUTE),
      signals: { highMileageUnitCount: 0, activeFaultCodeCount: 0, fuelEfficiencyDegradationPercent: 0 },
    },
  ];
}

// --- dispatch: attention-required -------------------------------------------------
// One marginal load (deadhead above the 2000bp attention threshold) and one
// favorable load — weakest-link composition yields attention. Integer-exact.
export function syntheticDispatchFeeds(): DispatchEvidenceFeed[] {
  return [
    {
      feedKey: 'tms-dispatch',
      machine: machine('aging', SYNTHETIC_REFERENCE_NOW_MS - 90 * MINUTE),
      content: {
        loadOffers: [
          {
            loadIdentity: 'LOAD-2027-0004',
            laneKey: 'lane:denver-to-kansas-city',
            revenueCents: 180000,
            loadedMiles: 600,
            deadheadMiles: 220,
            allocatedCostCents: 150000,
          },
          {
            loadIdentity: 'LOAD-2027-0005',
            laneKey: 'lane:kansas-city-to-st-louis',
            revenueCents: 150000,
            loadedMiles: 500,
            deadheadMiles: 40,
            allocatedCostCents: 110000,
          },
        ],
      },
    },
  ];
}

// --- fuel: UNKNOWN position ---------------------------------------------------------
// Extraction evidence unattributable — machine state unknown. Terminal shape:
// unknown. THIS IS THE SECURITY-PROPERTY FIXTURE: the rendered surface must
// render this position as an explicit loud unknown, never as a favorable or
// clean state — even though the payload happens to carry zero-signal content.
export function syntheticFuelFeeds(): FuelEvidenceFeed[] {
  return [
    {
      feedKey: 'fuel-card-transactions',
      machine: machine('unknown', null),
      signals: { purchases: [], priceObservations: [] },
    },
  ];
}

// --- compliance: composed over safety + document lapse positions --------------------
// Two documents: one current, one lapse-imminent within the warning window.
export function syntheticComplianceDocuments(): DocumentObservation[] {
  return [
    { documentIdentity: 'DOC-INS-COI-2027', documentKind: 'certificate_of_insurance', expiryMs: SYNTHETIC_REFERENCE_NOW_MS + 20 * DAY },
    { documentIdentity: 'DOC-IFTA-LICENSE-2027', documentKind: 'ifta_license', expiryMs: SYNTHETIC_REFERENCE_NOW_MS + 5 * DAY },
    { documentIdentity: 'DOC-DRUG-CONSORTIUM-2026', documentKind: 'drug_consortium_enrollment', expiryMs: null },
  ];
}

export const SYNTHETIC_COMPLIANCE_WARNING_WINDOW_MS = 14 * DAY;

// --- reconciliation: mixed corroboration -----------------------------------------------
// Two purchases within movement windows, one purchase outside any window, one
// envelope missing correlation keys (loud extraction failure).
export function syntheticReconciliationEnvelopes(): PlaneEnvelope[] {
  const base = SYNTHETIC_REFERENCE_NOW_MS - 2 * HOUR;
  const envelope = (
    entityType: string,
    recordIdentity: string,
    sourceSystem: string,
    payload: Record<string, unknown>,
  ): PlaneEnvelope => ({
    entityType,
    provenance: {
      sourceSystem,
      extractionTimestamp: iso(SYNTHETIC_REFERENCE_NOW_MS - 30 * MINUTE),
      ingestionTimestamp: iso(SYNTHETIC_REFERENCE_NOW_MS - 29 * MINUTE),
      recordIdentity,
    },
    payload,
  });
  return [
    envelope('fuel_purchase', 'FP-0001', 'fuel-card-adapter', { unitId: 'UNIT-101', occurredAt: base - 20 * MINUTE }),
    envelope('fuel_purchase', 'FP-0002', 'fuel-card-adapter', { unitId: 'UNIT-102', occurredAt: base - 15 * MINUTE }),
    envelope('fuel_purchase', 'FP-0003', 'fuel-card-adapter', { unitId: 'UNIT-103', occurredAt: base - 10 * MINUTE }),
    envelope('fuel_purchase', 'FP-0004', 'fuel-card-adapter', { occurredAt: base - 5 * MINUTE }),
    envelope('eld_movement', 'EM-0001', 'eld-adapter', { unitId: 'UNIT-101', windowStart: base - 60 * MINUTE, windowEnd: base }),
    envelope('eld_movement', 'EM-0002', 'eld-adapter', { unitId: 'UNIT-102', windowStart: base - 60 * MINUTE, windowEnd: base }),
  ];
}

export const SYNTHETIC_RECONCILIATION_KEYS = { unitKey: 'unitId', timestampKey: 'occurredAt' } as const;
export const SYNTHETIC_RECONCILIATION_WINDOW_KEYS = { unitKey: 'unitId', startKey: 'windowStart', endKey: 'windowEnd' } as const;
export const SYNTHETIC_RECONCILIATION_TOLERANCE_MS = 15 * MINUTE;
