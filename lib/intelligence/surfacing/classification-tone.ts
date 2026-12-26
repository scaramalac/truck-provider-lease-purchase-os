// Intelligence-surfacing classification-tone mapping — round-10 assignment 2.
//
// THE SECURITY-CRITICAL PRESENTATION BOUNDARY. This module is the ONLY place
// where read-model classification kinds are mapped to display tones and
// labels. The invariant: unknown, unattributable, stale, attention-required,
// adverse, and vacuous positions NEVER receive favorable tones or clean
// labels. Green is reserved for exactly the narrow attested-clean terminal
// shapes. An unknown rendered in green is the laundering lie in presentation
// form — mutation-tested against.

export type SurfaceTone = 'green' | 'amber' | 'red' | 'violet';

export type ClassificationToneSpec = {
  tone: SurfaceTone;
  label: string;
  /** true ONLY for narrow attested-clean terminal shapes */
  favorable: boolean;
};

/**
 * Maps a read-model terminal kind to its presentation spec. Terminal kinds
 * across the seven read models unify into four epistemic families:
 *
 *   attested-clean    — narrow gate: fresh evidence + zero adverse + content present
 *   attention-signal  — adverse/attention/opportunity signals attested on evidence
 *   unattributable    — unknown positions, stale evidence, vacuity, extraction gaps
 *   computed-neutral  — computed reports that carry explicit counts (reconciliation,
 *                       compliance) where favorability derives from content, not kind
 *
 * The unfavorable-by-default contract: ANY unrecognized kind falls to the
 * loudest explicit unknown presentation — forward-safe against read-model
 * extension, never silently favorable.
 */
export function classificationTone(kind: string): ClassificationToneSpec {
  switch (kind) {
    // attested-clean terminal shapes — the ONLY green-reachable kinds
    case 'signal-clean':
      return { tone: 'green', label: 'ATTESTED CLEAN — zero adverse events on fresh evidence', favorable: true };
    case 'no-signal-attested':
      return { tone: 'green', label: 'NO SIGNAL ATTESTED — zero maintenance signals on fresh evidence', favorable: true };
    case 'dispatch-nominal':
      return { tone: 'green', label: 'DISPATCH NOMINAL — no marginal or unfavorable loads attested', favorable: true };
    case 'no-opportunity-attested':
      return { tone: 'green', label: 'NO OPTIMIZATION OPPORTUNITY ATTESTED', favorable: true };

    // attention-signal terminal shapes — signals attested on evidence
    case 'signal-adverse':
      return { tone: 'amber', label: 'ADVERSE SIGNAL — adverse safety events attested', favorable: false };
    case 'maintenance-attention-required':
      return { tone: 'amber', label: 'MAINTENANCE ATTENTION REQUIRED', favorable: false };
    case 'dispatch-attention-required':
      return { tone: 'amber', label: 'DISPATCH ATTENTION REQUIRED — marginal or unfavorable loads attested', favorable: false };
    case 'optimization-opportunity-attested':
      return { tone: 'amber', label: 'FUEL OPTIMIZATION OPPORTUNITY ATTESTED', favorable: false };

    // unattributable terminal shapes — NEVER favorable, loudest presentation
    case 'unknown':
      return { tone: 'red', label: 'UNKNOWN — evidence position unattributable; NOT a clean verdict', favorable: false };
    case 'unattestable-stale':
      return { tone: 'red', label: 'UNATTESTABLE — stale evidence; aged data cannot attest current state', favorable: false };
    case 'vacuous_no_evidence':
      return { tone: 'red', label: 'NO EVIDENCE — vacuous position is never a zero-signal verdict', favorable: false };
    case 'no_evidence':
      return { tone: 'red', label: 'NO EVIDENCE — absent evidence is not evidence of absence', favorable: false };

    // computed-neutral terminal shapes — favorability derives from content
    case 'computed':
      return { tone: 'violet', label: 'COMPUTED — read content counts; classification is in the detail', favorable: false };

    // forward-safe default: unrecognized kinds render as the loudest unknown
    default:
      return { tone: 'red', label: `UNRECOGNIZED CLASSIFICATION KIND (${kind}) — rendered unknown by construction`, favorable: false };
  }
}

/**
 * Presentation of per-item load-offer classifications. unattributable-cost is
 * NEVER favorable-colored — cost blindness is an evidence gap, not a profit.
 */
export function loadOfferTone(classification: 'favorable' | 'marginal' | 'unfavorable' | 'unattributable-cost'): ClassificationToneSpec {
  switch (classification) {
    case 'favorable':
      return { tone: 'green', label: 'favorable', favorable: true };
    case 'marginal':
      return { tone: 'amber', label: 'marginal', favorable: false };
    case 'unfavorable':
      return { tone: 'red', label: 'unfavorable', favorable: false };
    case 'unattributable-cost':
      return { tone: 'red', label: 'unattributable cost — never assumed favorable', favorable: false };
  }
}

/** Document lapse classes: unattested expiry is loud, never current. */
export function documentLapseTone(lapseClass: 'lapsed' | 'lapse_imminent' | 'current' | 'expiry_unattested'): ClassificationToneSpec {
  switch (lapseClass) {
    case 'current':
      return { tone: 'green', label: 'current', favorable: true };
    case 'lapse_imminent':
      return { tone: 'amber', label: 'lapse imminent', favorable: false };
    case 'lapsed':
      return { tone: 'red', label: 'lapsed', favorable: false };
    case 'expiry_unattested':
      return { tone: 'red', label: 'expiry unattested — undocumented expiry is not a valid document', favorable: false };
  }
}

/** Corroboration findings: missing correspondence is loud signal, never accusation. */
export function correspondenceTone(classification: 'corroborated' | 'missing_correspondence'): ClassificationToneSpec {
  switch (classification) {
    case 'corroborated':
      return { tone: 'green', label: 'corroborated', favorable: true };
    case 'missing_correspondence':
      return { tone: 'amber', label: 'missing correspondence — signal for review, never accusation', favorable: false };
  }
}
