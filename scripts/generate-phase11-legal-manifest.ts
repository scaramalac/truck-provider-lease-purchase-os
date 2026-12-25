import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

type InventoryDocument = {
  document_id: string;
  slug: string;
  title: string;
  category: string;
  source_path: string;
  version: string;
  status: string;
  effective_date: string;
  counsel_review_status: string;
  execution_scope: string;
  parties: string;
  acknowledging_parties: string;
  document_type: string;
  cross_references: string[];
};

type Assessment = {
  document_id: string;
  intended_legal_purpose?: string;
  applicable_law?: string;
  transaction_specific_fields?: number;
  incomplete_provisions?: string[];
  final_counsel_review_requirements?: string[];
  residual_risk?: string;
};

type ApplicabilityRule = {
  ruleType: string;
  description: string;
  contractorTypes: string[];
  programCodes: string[];
  equipmentOwnershipStructures: string[];
  optionalServiceSlugs: string[];
  triggerEvent: string | null;
};

type DocumentRule = {
  signingStage: string;
  deliveryStage: string;
  requiredStatus: 'mandatory' | 'conditional' | 'optional' | 'informational' | 'internal_only';
  applicabilityRule: ApplicabilityRule;
  signatureRequirement: 'required' | 'conditional' | 'not_applicable' | 'pending_counsel_review';
  electronicSignatureEligibility: 'provisional_eligible_pending_counsel' | 'restricted_pending_counsel' | 'not_applicable_internal_only' | 'not_applicable_reference_only';
  executionBlockingEffect: string;
};

const contractorTypes = ['independent_contractor'];
const allPrograms = ['A_OWNER', 'B_STANDARD', 'C_NEWER', 'D_INCLUSIVE'];
const equipmentFinanced = ['equipment_group_financed_tractor', 'third_party_financed_tractor'];
const allEquipment = ['contractor_owned_tractor', ...equipmentFinanced];

function rule(ruleType: string, description: string, overrides: Partial<ApplicabilityRule> = {}): ApplicabilityRule {
  return {
    ruleType,
    description,
    contractorTypes: contractorTypes,
    programCodes: allPrograms,
    equipmentOwnershipStructures: allEquipment,
    optionalServiceSlugs: [],
    triggerEvent: null,
    ...overrides
  };
}

const allIndependentContractors = rule(
  'all_independent_contractor_transactions',
  'Provisional operating hypothesis: applies to every independent-contractor lease-purchase transaction; exact legal applicability remains pending counsel review.'
);

const documentRules: Record<string, DocumentRule> = {
  'TP-LP-001': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'mandatory', applicabilityRule: allIndependentContractors,
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'contract_execution_equipment_delivery_dispatch_and_activation'
  },
  'TP-LP-002': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('carrier_or_affiliate_equipment_use', 'Applies when the contractor uses equipment under the carrier/affiliate equipment lease structure; exact party structure is pending counsel review.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'equipment_delivery_dispatch_and_activation'
  },
  'TP-LP-003': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('accelerated_lease_purchase_selected', 'Applies when the approved accelerated lease-purchase ownership path is selected.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'financing_activation_equipment_delivery_and_activation'
  },
  'TP-LP-004': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'optional', applicabilityRule: rule('approved_walkaway_option_selected', 'Applies only when the approved walk-away option is selected and authorized for the transaction.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'walkaway_option_availability_and_activation'
  },
  'TP-LP-005': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('equipment_transaction_present', 'Applies when an equipment lease, purchase or financing schedule identifies transaction-specific equipment.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'financing_activation_equipment_delivery_and_activation'
  },
  'TP-LP-006': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'mandatory', applicabilityRule: allIndependentContractors,
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'contract_execution_settlement_compensation_and_activation'
  },
  'TP-LP-007': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'mandatory', applicabilityRule: allIndependentContractors,
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'settlement_deduction_authorization_and_activation'
  },
  'TP-LP-008': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'mandatory', applicabilityRule: rule('maintenance_reserve_required', 'Unconditionally part of the standard program at $0.12 per total mile; not elective under the current canonically approved program configuration.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'maintenance_reserve_deduction_authorization'
  },
  'TP-LP-009': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'mandatory', applicabilityRule: rule('tire_reserve_required', 'Always-on at $0.018 per total mile for covered equipment transactions; not elective and may not be waived, substituted, or merged.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'tire_reserve_deduction_authorization'
  },
  'TP-LP-010': {
    // C1-R8 canonical reference-only retention: no operative security escrow exists in the
    // program. Inclusion is regulatory framework documentation only — unconditionally
    // applicable to the covered population independent of any election or management input,
    // never signature-selected, never deduction-authorizing, never operative.
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'informational', applicabilityRule: rule('security_escrow_reference_not_used', 'NOT USED as an operative security escrow — retained as regulatory framework documentation only; inclusion is unconditional reference-only and independent of any election or management input.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'not_applicable', electronicSignatureEligibility: 'not_applicable_reference_only', executionBlockingEffect: 'none_not_used_reference_only_no_deduction_authorization'
  },
  'TP-LP-011': {
    signingStage: 'insurance_registration_preactivation', deliveryStage: 'pre_activation_records', requiredStatus: 'mandatory', applicabilityRule: rule('insurance_verification_required', 'Insurance elections, certificates and evidence are required before activation to the extent applicable to the transaction.'),
    signatureRequirement: 'pending_counsel_review', electronicSignatureEligibility: 'restricted_pending_counsel', executionBlockingEffect: 'dispatch_eligibility_and_activation'
  },
  'TP-LP-012': {
    signingStage: 'optional_service_elections', deliveryStage: 'post_execution_delivery', requiredStatus: 'optional', applicabilityRule: rule('fuel_toll_or_advance_service_elected', 'Applies only if fuel card, toll or cash-advance services are separately elected and approved.', { optionalServiceSlugs: ['fuel_administration'] }),
    signatureRequirement: 'conditional', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'optional_fuel_toll_or_advance_service_activation'
  },
  'TP-LP-013': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('trailer_program_or_interchange_selected', 'Applies when the contractor selects a rental/bundled trailer program or a trailer interchange arrangement.', { programCodes: ['B_STANDARD', 'C_NEWER', 'D_INCLUSIVE'] }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'trailer_assignment_and_activation'
  },
  'TP-LP-014': {
    signingStage: 'equipment_delivery_possession', deliveryStage: 'equipment_delivery_records', requiredStatus: 'mandatory', applicabilityRule: rule('equipment_delivery_event', 'Applies when equipment is delivered or possession transfers.', { triggerEvent: 'equipment_delivery' }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'equipment_possession_activation'
  },
  'TP-LP-015': {
    signingStage: 'equipment_delivery_possession', deliveryStage: 'equipment_delivery_records', requiredStatus: 'mandatory', applicabilityRule: rule('flatbed_equipment_inventory_event', 'Applies to flatbed equipment inventory verification at delivery/assignment.', { triggerEvent: 'equipment_delivery' }),
    signatureRequirement: 'pending_counsel_review', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'equipment_possession_activation'
  },
  'TP-LP-016': {
    signingStage: 'incidents_disputes_corrective', deliveryStage: 'claim_file_records', requiredStatus: 'conditional', applicabilityRule: rule('cargo_or_property_damage_claim_event', 'Applies only when a cargo or property damage charge-back claim is initiated under approved controls.', { triggerEvent: 'cargo_or_property_damage_claim' }),
    signatureRequirement: 'pending_counsel_review', electronicSignatureEligibility: 'restricted_pending_counsel', executionBlockingEffect: 'chargeback_processing'
  },
  'TP-LP-017': {
    signingStage: 'termination_early_exit_default', deliveryStage: 'termination_records', requiredStatus: 'conditional', applicabilityRule: rule('voluntary_or_walkaway_exit_event', 'Applies when the contractor gives or the company receives a voluntary/walk-away termination notice.', { triggerEvent: 'voluntary_or_walkaway_exit' }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'termination_closeout'
  },
  'TP-LP-018': {
    signingStage: 'termination_early_exit_default', deliveryStage: 'termination_records', requiredStatus: 'conditional', applicabilityRule: rule('equipment_return_event', 'Applies when leased/rented/financed equipment must be returned or inspected.', { triggerEvent: 'equipment_return' }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'equipment_return_closeout'
  },
  'TP-LP-019': {
    signingStage: 'final_closeout_archival', deliveryStage: 'final_accounting_delivery', requiredStatus: 'conditional', applicabilityRule: rule('final_settlement_event', 'Applies when a final settlement statement is required at completion, termination or closeout.', { triggerEvent: 'final_settlement' }),
    signatureRequirement: 'pending_counsel_review', electronicSignatureEligibility: 'restricted_pending_counsel', executionBlockingEffect: 'final_administrative_closeout_not_payment'
  },
  'TP-LP-020': {
    signingStage: 'payoff_ownership_transfer', deliveryStage: 'ownership_transfer_records', requiredStatus: 'conditional', applicabilityRule: rule('successful_payoff_or_title_transfer_event', 'Applies only after verified payoff and authorization for ownership/title transfer.', { equipmentOwnershipStructures: equipmentFinanced, triggerEvent: 'payoff_or_title_transfer' }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'restricted_pending_counsel', executionBlockingEffect: 'title_transfer'
  },
  'TP-LP-021': {
    signingStage: 'precontract_disclosures_review', deliveryStage: 'pre_execution_delivery', requiredStatus: 'mandatory', applicabilityRule: allIndependentContractors,
    signatureRequirement: 'conditional', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'progression_to_binding_execution'
  },
  'TP-LP-022': {
    signingStage: 'program_selection_preliminary_approval', deliveryStage: 'pre_execution_delivery', requiredStatus: 'mandatory', applicabilityRule: allIndependentContractors,
    signatureRequirement: 'conditional', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'progression_to_binding_execution'
  },
  'TP-LP-023': {
    signingStage: 'incidents_disputes_corrective', deliveryStage: 'dispute_records', requiredStatus: 'optional', applicabilityRule: rule('settlement_dispute_event', 'Available when a settlement dispute is initiated; not a condition of ordinary activation.', { triggerEvent: 'settlement_dispute' }),
    signatureRequirement: 'pending_counsel_review', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'none_informational_workflow_form'
  },
  'TP-LP-024': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('secured_equipment_financing_selected', 'Applies when equipment financing creates a security interest or UCC filing authorization requirement.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'restricted_pending_counsel', executionBlockingEffect: 'financing_activation'
  },
  'TP-LP-025': {
    signingStage: 'internal_governance', deliveryStage: 'internal_governance_records', requiredStatus: 'internal_only', applicabilityRule: rule('internal_launch_control', 'Internal management launch-control checklist only; not presented to contractors for signature.', { contractorTypes: [], triggerEvent: 'launch_review' }),
    signatureRequirement: 'not_applicable', electronicSignatureEligibility: 'not_applicable_internal_only', executionBlockingEffect: 'production_launch_authorization'
  },
  'TP-LP-026': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('illinois_operations_or_governing_law', 'Applies while Illinois operations, contractor classification or governing-law requirements make the Illinois structural addendum applicable.', { contractorTypes, triggerEvent: null }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'illinois_contract_execution_and_activation'
  },
  'TP-LP-027': {
    signingStage: 'application_initial_disclosures', deliveryStage: 'pre_execution_records', requiredStatus: 'mandatory', applicabilityRule: allIndependentContractors,
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'qualification_completion'
  },
  'TP-LP-028': {
    signingStage: 'precontract_disclosures_review', deliveryStage: 'pre_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('equipment_financing_election', 'Applies when the contractor elects an equipment financing path requiring related-party disclosure and carrier consent.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'financing_approval_and_activation'
  },
  'TP-LP-029': {
    signingStage: 'internal_governance', deliveryStage: 'internal_governance_records', requiredStatus: 'internal_only', applicabilityRule: rule('internal_downtime_policy', 'Internal management policy only; not a contractor signature document unless counsel directs otherwise.', { contractorTypes: [] }),
    signatureRequirement: 'not_applicable', electronicSignatureEligibility: 'not_applicable_internal_only', executionBlockingEffect: 'internal_policy_governance'
  },
  'TP-LP-030': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'mandatory', applicabilityRule: allIndependentContractors,
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'truth_in_leasing_completion_contract_execution_and_activation'
  },
  'TP-LP-031': {
    signingStage: 'program_selection_preliminary_approval', deliveryStage: 'pre_execution_delivery', requiredStatus: 'mandatory', applicabilityRule: allIndependentContractors,
    signatureRequirement: 'conditional', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'program_selection_completion'
  },
  'TP-LP-032': {
    signingStage: 'precontract_disclosures_review', deliveryStage: 'pre_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('equipment_purchase_or_financing_selected', 'Applies when equipment purchase or financing economics must be disclosed before execution.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'conditional', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'progression_to_equipment_financing_execution'
  },
  'TP-LP-033': {
    signingStage: 'optional_service_elections', deliveryStage: 'post_execution_delivery', requiredStatus: 'optional', applicabilityRule: rule('ifta_service_elected', 'Applies only when IFTA administration service is separately elected and legally approved.', { optionalServiceSlugs: ['ifta_administration'] }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'ifta_service_activation'
  },
  'TP-LP-034': {
    signingStage: 'optional_service_elections', deliveryStage: 'pre_execution_delivery', requiredStatus: 'optional', applicabilityRule: rule('supplemental_insurance_elected', 'Applies only when supplemental insurance participation is separately elected and legally approved.', { optionalServiceSlugs: ['tractor_physical_damage_insurance', 'trailer_physical_damage_insurance', 'occupational_accident_insurance', 'non_trucking_liability_insurance'] }),
    signatureRequirement: 'conditional', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'supplemental_insurance_activation'
  },
  'TP-LP-035': {
    signingStage: 'internal_governance', deliveryStage: 'internal_governance_records', requiredStatus: 'internal_only', applicabilityRule: rule('internal_indiana_relocation_governance', 'NOT USED — internal Indiana relocation governance checklist retained only as inactive controlled machinery because Illinois is permanent; not a contractor signature document.', { contractorTypes: [] }),
    signatureRequirement: 'not_applicable', electronicSignatureEligibility: 'not_applicable_internal_only', executionBlockingEffect: 'none_not_used'
  },
  'TP-LP-036': {
    signingStage: 'program_selection_preliminary_approval', deliveryStage: 'pre_execution_delivery', requiredStatus: 'mandatory', applicabilityRule: rule('optional_services_disclosure_required', 'Optional-service pricing/cancellation disclosure must be presented before any optional service election; it does not require selecting optional services.'),
    signatureRequirement: 'conditional', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'optional_service_selection_completion'
  },
  'TP-LP-037': {
    signingStage: 'optional_service_elections', deliveryStage: 'post_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('any_ancillary_service_elected', 'Applies when any covered ancillary tax, permit, maintenance or equipment-rental service is separately elected.', { optionalServiceSlugs: ['irp_registration_service', 'ifta_administration', 'eld_service', 'fuel_administration'] }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'elected_ancillary_service_activation'
  },
  'TP-LP-038': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('equipment_purchase_selected', 'Applies when the transaction includes an equipment purchase agreement.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'equipment_purchase_execution_and_activation'
  },
  'TP-LP-039': {
    signingStage: 'precontract_disclosures_review', deliveryStage: 'pre_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('equipment_financing_cost_disclosure_required', 'Applies when financing cost/payment schedule disclosure is required before equipment financing execution.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'conditional', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'progression_to_equipment_financing_execution'
  },
  'TP-LP-040': {
    signingStage: 'precontract_disclosures_review', deliveryStage: 'pre_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('contractor_equipment_financing_election_acknowledgment', 'Applies when the contractor elects equipment financing and must acknowledge related-party structure and election terms.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'progression_to_equipment_financing_execution'
  },
  'TP-LP-041': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('equipment_financing_default_procedure_required', 'Applies when financed equipment terms require default, cure, repossession and disposition procedures.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'restricted_pending_counsel', executionBlockingEffect: 'equipment_financing_execution_and_activation'
  },
  'TP-LP-042': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('equipment_transaction_present', 'Applies when an equipment transaction is present and startup payment deferral may take effect through the written deferral confirmation signed by an independent equipment lessor or financing provider that has not signed the controlling agreement.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'financing_activation_equipment_delivery_and_activation'
  },
  'TP-LP-043': {
    signingStage: 'binding_agreement_execution', deliveryStage: 'post_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('maintenance_reserve_required', 'Applies when the approved transaction includes a maintenance reserve obligation.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'maintenance_reserve_deduction_authorization'
  },
  'TP-LP-044': {
    signingStage: 'equipment_delivery_possession', deliveryStage: 'equipment_delivery_records', requiredStatus: 'conditional', applicabilityRule: rule('maintenance_reserve_required', 'Applies when program equipment in service under a maintenance reserve obligation undergoes the at-least-every-30-days preventive-maintenance compliance inspection.', { equipmentOwnershipStructures: equipmentFinanced, triggerEvent: 'periodic_pm_inspection' }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'maintenance_compliance_evidence'
  },
  'TP-LP-045': {
    signingStage: 'internal_governance', deliveryStage: 'internal_governance_records', requiredStatus: 'internal_only', applicabilityRule: rule('internal_launch_control', 'Internal vendor-arrangement documentation only; not presented to contractors for signature.', { contractorTypes: [], triggerEvent: 'launch_review' }),
    signatureRequirement: 'not_applicable', electronicSignatureEligibility: 'not_applicable_internal_only', executionBlockingEffect: 'production_launch_authorization'
  },
  'TP-LP-046': {
    signingStage: 'equipment_delivery_possession', deliveryStage: 'equipment_delivery_records', requiredStatus: 'conditional', applicabilityRule: rule('trailer_program_or_interchange_selected', 'Applies when trailer possession transfers to the contractor under a rental/bundled trailer program or trailer interchange arrangement.', { programCodes: ['B_STANDARD', 'C_NEWER', 'D_INCLUSIVE'], triggerEvent: 'equipment_delivery' }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'trailer_assignment_and_activation'
  },
  'TP-LP-047': {
    signingStage: 'internal_governance', deliveryStage: 'internal_governance_records', requiredStatus: 'internal_only', applicabilityRule: rule('internal_indiana_relocation_governance', 'NOT USED — internal Indiana relocation evidence artifacts retained only as inactive controlled machinery because Illinois is permanent; not a contractor signature document.', { contractorTypes: [] }),
    signatureRequirement: 'not_applicable', electronicSignatureEligibility: 'not_applicable_internal_only', executionBlockingEffect: 'none_not_used'
  },
  'TP-LP-048': {
    signingStage: 'precontract_disclosures_review', deliveryStage: 'pre_execution_delivery', requiredStatus: 'conditional', applicabilityRule: rule('related_party_disclosure_attachment_required', 'Applies when equipment financing terms require the completed related-party ownership/control/conflict matrix attached before execution.', { equipmentOwnershipStructures: equipmentFinanced }),
    signatureRequirement: 'required', electronicSignatureEligibility: 'provisional_eligible_pending_counsel', executionBlockingEffect: 'financing_approval_and_activation'
  },
  'TP-LP-049': {
    signingStage: 'internal_governance', deliveryStage: 'internal_governance_records', requiredStatus: 'internal_only', applicabilityRule: rule('internal_control_inventory', 'Internal-only control inventory feeding the counsel independence-review matrix; never contractor-facing.', { contractorTypes: [], triggerEvent: 'launch_review' }),
    signatureRequirement: 'not_applicable', electronicSignatureEligibility: 'not_applicable_internal_only', executionBlockingEffect: 'internal_policy_governance'
  }
};

const lifecycleStages = [
  'application_initial_disclosures',
  'qualification_screening',
  'program_selection_preliminary_approval',
  'equipment_selection_due_diligence',
  'precontract_disclosures_review',
  'binding_agreement_execution',
  'optional_service_elections',
  'insurance_registration_preactivation',
  'equipment_delivery_possession',
  'final_contractor_activation',
  'ongoing_contractual_management',
  'incidents_disputes_corrective',
  'payoff_ownership_transfer',
  'termination_early_exit_default',
  'final_closeout_archival',
  'post_execution_delivery',
  'internal_governance'
];

const missingWorkflowDocumentTypes = [
  {
    gapId: 'GAP-APPLICATION-001',
    documentType: 'contractor_application_and_business_entity_intake',
    lifecycleStage: 'application_initial_disclosures',
    status: 'missing_from_current_inventory',
    blockingEffect: 'contractor_activation_blocked_until_created_and_approved',
    reason: 'Phase 11 requires application, entity, contact, driver and CDL intake documentation; no dedicated inventory document currently covers the complete intake.'
  },
  {
    gapId: 'GAP-PRIVACY-001',
    documentType: 'privacy_and_information_collection_disclosure',
    lifecycleStage: 'application_initial_disclosures',
    status: 'missing_from_current_inventory',
    blockingEffect: 'personal_information_collection_and_screening_blocked_until_created_and_approved',
    reason: 'No dedicated privacy/information-collection disclosure is present in the current controlled inventory.'
  },
  {
    gapId: 'GAP-ECOMM-001',
    documentType: 'electronic_communication_consent',
    lifecycleStage: 'application_initial_disclosures',
    status: 'missing_from_current_inventory',
    blockingEffect: 'electronic_delivery_blocked_until_created_and_approved',
    reason: 'No stand-alone electronic communication consent exists in the current inventory.'
  },
  {
    gapId: 'GAP-ESIGN-001',
    documentType: 'electronic_signature_consent_and_esign_disclosure',
    lifecycleStage: 'application_initial_disclosures',
    status: 'missing_from_current_inventory',
    blockingEffect: 'electronic_execution_blocked_until_created_and_approved',
    reason: 'No dedicated E-SIGN/electronic-signature consent and withdrawal disclosure exists in the current inventory.'
  },
  {
    gapId: 'GAP-SCREENING-001',
    documentType: 'screening_authorizations_fcra_psp_dppa_clearinghouse',
    lifecycleStage: 'qualification_screening',
    status: 'missing_from_current_inventory',
    blockingEffect: 'screening_and_qualification_blocked_until_created_and_approved',
    reason: 'The inventory does not contain dedicated FCRA, PSP, DPPA and Clearinghouse authorization/consent forms.'
  }
];

function sha256(value: string | Buffer): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function titleSlugMap(inventory: InventoryDocument[]): Map<string, string> {
  return new Map(inventory.map((document) => [document.slug, document.document_id]));
}

function signatoriesFor(parties: string) {
  const lower = parties.toLowerCase();
  const signatories: Array<Record<string, string>> = [];
  const add = (role: string, label: string, capacity: string) => {
    if (!signatories.some((signatory) => signatory.role === role)) signatories.push({ role, label, capacity });
  };
  if (lower.includes('contractor')) add('contractor', 'Contractor or authorized contractor-business representative', 'pending counsel verification of individual/representative authority');
  if (lower.includes('truck provider')) add('carrier', 'Truck Provider LLC authorized signatory', 'authorized company representative capacity pending counsel verification');
  if (lower.includes('equipment group')) add('equipment_group', 'Equipment Group LLC authorized signatory when actually a party', 'authorized company representative capacity pending counsel verification');
  if (lower.includes('seller') || lower.includes('lessor') || lower.includes('financing provider') || lower.includes('secured party')) add('equipment_party', 'Transaction-specific equipment seller, lessor, secured party or financing provider', 'external party authority pending transaction verification');
  return signatories;
}

function supportingDocumentsFor(document: InventoryDocument): string[] {
  if (document.document_id === 'TP-LP-011') return ['insurance certificates', 'insurer/policy evidence', 'effective and expiration dates'];
  if (document.document_id === 'TP-LP-014' || document.document_id === 'TP-LP-015') return ['equipment unit record', 'VIN/serial verification', 'condition photographs where approved', 'delivery timestamp'];
  if (document.document_id === 'TP-LP-020') return ['verified payoff accounting', 'lien release evidence', 'state title/lien requirements'];
  if (document.document_id === 'TP-LP-016') return ['claim evidence', 'damage documentation', 'responsibility determination', 'deduction authorization evidence'];
  if (document.category === 'Compliance') return ['qualification evidence', 'entity verification', 'applicable jurisdiction determination'];
  if (document.category === 'Ownership path') return ['transaction-specific financing terms', 'equipment VIN/unit evidence', 'approved pricing and payment schedule'];
  return [];
}

function blockingExceptionsFor(document: InventoryDocument, assessment?: Assessment): string[] {
  const exceptions: string[] = [];
  const combined = `${document.status} ${document.counsel_review_status}`.toLowerCase();
  if (combined.includes('not for signature')) exceptions.push('document_not_approved_for_signature');
  if (combined.includes('counsel review required')) exceptions.push('licensed_counsel_review_required');
  if (document.effective_date.toLowerCase().includes('business input required')) exceptions.push('effective_date_business_input_required');
  if ((assessment?.transaction_specific_fields ?? 0) > 0) exceptions.push('transaction_specific_fields_must_be_completed_from_authoritative_records');
  if ((assessment?.incomplete_provisions ?? []).length > 0) exceptions.push('incomplete_provisions_require_resolution');
  return [...new Set(exceptions)];
}

function enrichmentFor(document: InventoryDocument) {
  const base = documentRules[document.document_id];
  if (!base) throw new Error(`missing Phase 11 rule mapping for ${document.document_id}`);
  return {
    lifecycleStage: base.signingStage,
    signingStage: base.signingStage,
    deliveryStage: base.deliveryStage,
    requiredStatus: base.requiredStatus,
    applicabilityRule: base.applicabilityRule,
    applicabilityConfidence: 'provisional_operational_hypothesis_pending_licensed_counsel_review',
    signatureRequirement: base.signatureRequirement,
    requiredSignatories: document.document_type.includes('internal') ? [] : signatoriesFor(document.parties),
    signatoryCapacity: 'authority and capacity must be verified for every signer; synthetic users may not represent genuine human authorization',
    requiredAcknowledgments: document.acknowledging_parties && document.acknowledging_parties !== 'none' ? [document.acknowledging_parties] : [],
    requiredInitials: 'pending document-specific counsel-approved field mapping',
    notarizationRequirement: document.document_id === 'TP-LP-020' ? 'state-title-specific wet/notarization requirements pending counsel and agency verification' : 'none currently approved; pending counsel verification',
    witnessRequirements: 'none currently approved; pending counsel verification',
    electronicSignatureEligibility: base.electronicSignatureEligibility,
    electronicSignatureRestrictions: base.electronicSignatureEligibility === 'provisional_eligible_pending_counsel' ? [] : ['do not execute electronically until counsel/agency/provider eligibility is approved'],
    requiredSupportingDocumentation: supportingDocumentsFor(document),
    applicableJurisdictions: ['TP-LP-035','TP-LP-047'].includes(document.document_id) ? ['Indiana — NOT USED; Illinois permanent'] : ['Illinois'],
    applicableLegalEntities: [...new Set(signatoriesFor(document.parties).map((signatory) => signatory.role))],
    earliestExecutionEvent: base.signingStage,
    legalDeadline: 'pending counsel-approved deadline matrix',
    expirationRequirement: document.document_id === 'TP-LP-011' ? 'insurance/policy expiration must be tracked' : 'not currently specified; pending legal retention/deadline matrix',
    renewalRequirement: document.document_id === 'TP-LP-011' ? 'renewal evidence required before expiration where coverage remains required' : 'not currently specified',
    retentionRequirement: 'pending approved legal record-retention schedule; preserve immutable synthetic evidence meanwhile',
    executionBlockingEffect: base.executionBlockingEffect,
    legalAuthority: 'pending legal requirements traceability and licensed counsel review',
    operationalStatus: 'blocked_for_execution'
  };
}

function main() {
  const root = process.cwd();
  const inventoryPath = path.join(root, 'legal-package/document-inventory.json');
  const assessmentPath = path.join(root, 'legal-package/legal-document-assessments.json');
  const inventory = JSON.parse(fs.readFileSync(inventoryPath, 'utf8')) as InventoryDocument[];
  const assessments = JSON.parse(fs.readFileSync(assessmentPath, 'utf8')) as Assessment[];
  const assessmentMap = new Map(assessments.map((assessment) => [assessment.document_id, assessment]));
  const slugMap = titleSlugMap(inventory);
  const inventoryHash = sha256(fs.readFileSync(inventoryPath));

  const documents = inventory.map((document) => {
    const assessment = assessmentMap.get(document.document_id);
    const dependencies = (document.cross_references ?? []).map((slug) => ({
      dependencyType: 'cross_reference',
      referencedSlug: slug,
      referencedDocumentId: slugMap.get(slug) ?? null,
      resolutionStatus: slugMap.has(slug) ? 'resolved_in_inventory' : 'unresolved_external_or_missing_reference',
      blocking: slugMap.has(slug)
    }));
    return {
      documentId: document.document_id,
      slug: document.slug,
      title: document.title,
      currentVersion: document.version,
      effectiveDate: document.effective_date,
      category: document.category,
      documentType: document.document_type,
      legalPurpose: assessment?.intended_legal_purpose ?? 'pending legal-purpose enrichment; inventory title/category preserved',
      executionScope: document.execution_scope,
      parties: document.parties,
      sourcePath: document.source_path,
      sourceHashBasis: 'source inventory package hash recorded at manifest level',
      approvalStatus: {
        inventoryStatus: document.status,
        counselReviewStatus: document.counsel_review_status,
        executionApproval: 'not_approved',
        managementApproval: 'pending',
        attorneyApproval: 'pending'
      },
      ...enrichmentFor(document),
      dependencies,
      blockingExceptions: blockingExceptionsFor(document, assessment),
      counselReviewRequirements: assessment?.final_counsel_review_requirements ?? ['licensed counsel must verify applicability, execution method, parties, timing and retention before production use'],
      residualRisk: assessment?.residual_risk ?? 'unassessed in legacy assessment file; treat as pending high-priority legal review'
    };
  });

  const coveredIds = new Set(documents.map((document) => document.documentId));
  const unassignedInventoryIds = inventory.filter((document) => !coveredIds.has(document.document_id)).map((document) => document.document_id);
  const manifest = {
    manifestVersion: '1.0.0-phase11-discovery-synthetic',
    deterministicGeneratedFrom: {
      inventoryPath: 'legal-package/document-inventory.json',
      inventorySha256: inventoryHash,
      assessmentPath: 'legal-package/legal-document-assessments.json'
    },
    generationMode: 'deterministic; no execution approval inferred',
    lifecycleStages,
    coverage: {
      inventoryDocumentCount: inventory.length,
      manifestDocumentCount: documents.length,
      unassignedInventoryDocumentIds: unassignedInventoryIds,
      completeInventoryCoverage: unassignedInventoryIds.length === 0 && documents.length === inventory.length,
      missingWorkflowDocumentTypeCount: missingWorkflowDocumentTypes.length
    },
    executionPosition: 'All execution remains blocked pending licensed counsel, business approvals, effective dates, transaction-specific facts and production authorization.',
    missingWorkflowDocumentTypes,
    documents
  };

  const outputPath = path.join(root, 'legal-package/phase11-legal-document-manifest.json');
  fs.writeFileSync(outputPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`phase11 legal manifest generated: ${documents.length}/${inventory.length} documents covered; ${missingWorkflowDocumentTypes.length} workflow gaps explicit`);
}

main();
