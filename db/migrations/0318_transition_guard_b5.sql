-- 0318_transition_guard_b5.sql
--
-- Transition-guard rollout batch B5: organization/master-data/governance/integration
-- control plane. D0 is unchanged and binding forever: public.enforce_status_transition()
-- remains SECURITY INVOKER; this migration registers catalog edges and attaches the
-- existing invoker trigger only. No actor-discriminating guard machinery is converted to
-- SECURITY DEFINER, and rollback is a data-only mode flip to shadow rather than trigger
-- detachment.
--
-- Byte-verification basis (application and definer/migration bytes re-read for this
-- batch, not copied from a sibling rollout): financial_scenarios uses
-- lib/finance/scenario-store.ts plus lib/actions/financial-scenarios.ts;
-- business_relocation_tasks uses lib/actions/supplemental.ts; integration_connections
-- uses lib/actions/integrations.ts; integration_import_batches uses
-- lib/integrations/datatruck-import.ts; kpi_alert_events uses lib/kpi.ts and
-- lib/actions/governance.ts; launch_gate_approvals/launch_gates use
-- lib/actions/launch-gates.ts; users uses the SECURITY DEFINER invitation/claim
-- machinery in 0225/0238. Complete-graph governance writes in governance.ts and
-- decisions.ts are measurement texture, not lifecycle ratification.
--
-- Census-honest posture: high/medium byte-verified edges are enforce-mode only where the
-- production path is exact. Every census-uncertain table is attached in shadow mode, and
-- every uncertain, synthetic-arrangement, fixture-bootstrap, or complete-graph edge is
-- enforcement_mode='shadow'. Shadow rows are measurement hypotheses and never production
-- lifecycle ratifications. No B5 table is derived-exempt; the census marks no B5 table
-- with that exemption, so every B5 census table receives a guard attachment.

insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
) values
  ('business_relocation_tasks','status','not_started','not_applicable','management','enforce','Illinois-permanent doctrine makes every nonfinal relocation task converge only to not_applicable; updateRelocationTaskAction rejects every other target','0318'),
  ('business_relocation_tasks','status','blocked','not_applicable','management','enforce','Illinois-permanent doctrine makes every nonfinal relocation task converge only to not_applicable; updateRelocationTaskAction rejects every other target','0318'),
  ('business_relocation_tasks','status','in_progress','not_applicable','management','enforce','Illinois-permanent doctrine makes every nonfinal relocation task converge only to not_applicable; updateRelocationTaskAction rejects every other target','0318'),
  ('business_relocation_tasks','status','evidence_required','not_applicable','management','enforce','Illinois-permanent doctrine makes every nonfinal relocation task converge only to not_applicable; updateRelocationTaskAction rejects every other target','0318'),
  ('business_relocation_tasks','status','ready_for_review','not_applicable','management','enforce','Illinois-permanent doctrine makes every nonfinal relocation task converge only to not_applicable; updateRelocationTaskAction rejects every other target','0318'),
  ('business_relocation_tasks','status','approved_for_modeling','not_applicable','management','enforce','Illinois-permanent doctrine makes every nonfinal relocation task converge only to not_applicable; updateRelocationTaskAction rejects every other target','0318'),
  ('business_relocation_tasks','status','completed','not_applicable','management','enforce','Illinois-permanent doctrine makes every nonfinal relocation task converge only to not_applicable; updateRelocationTaskAction rejects every other target','0318'),
  ('business_relocation_tasks','status',null,'not_started','system','shadow','synthetic-arrangement measurement only: fixture and seed arrangements may birth relocation task states; not a ratified production birth lifecycle','0318'),
  ('business_relocation_tasks','status',null,'blocked','system','shadow','synthetic-arrangement measurement only: fixture and seed arrangements may birth relocation task states; not a ratified production birth lifecycle','0318'),
  ('business_relocation_tasks','status',null,'in_progress','system','shadow','synthetic-arrangement measurement only: fixture and seed arrangements may birth relocation task states; not a ratified production birth lifecycle','0318'),
  ('business_relocation_tasks','status',null,'evidence_required','system','shadow','synthetic-arrangement measurement only: fixture and seed arrangements may birth relocation task states; not a ratified production birth lifecycle','0318'),
  ('business_relocation_tasks','status',null,'ready_for_review','system','shadow','synthetic-arrangement measurement only: fixture and seed arrangements may birth relocation task states; not a ratified production birth lifecycle','0318'),
  ('business_relocation_tasks','status',null,'approved_for_modeling','system','shadow','synthetic-arrangement measurement only: fixture and seed arrangements may birth relocation task states; not a ratified production birth lifecycle','0318'),
  ('business_relocation_tasks','status',null,'completed','system','shadow','synthetic-arrangement measurement only: fixture and seed arrangements may birth relocation task states; not a ratified production birth lifecycle','0318'),
  ('business_relocation_tasks','status',null,'not_applicable','system','shadow','synthetic-arrangement measurement only: fixture and seed arrangements may birth relocation task states; not a ratified production birth lifecycle','0318'),
  ('financial_scenarios','status',null,'active','management','enforce','financial scenario birth is active through the governed scenario-save path; controlled arrangements use the same initial lifecycle state','0318'),
  ('financial_scenarios','status',null,'active','system','enforce','financial scenario birth is active through the governed scenario-save path; controlled arrangements use the same initial lifecycle state','0318'),
  ('financial_scenarios','status','active','approved','management','enforce','financial-scenario server actions byte-verify this exact versioned lifecycle; deleted and superseded are terminal modeling evidence states','0318'),
  ('financial_scenarios','status','active','superseded','management','enforce','financial-scenario server actions byte-verify this exact versioned lifecycle; deleted and superseded are terminal modeling evidence states','0318'),
  ('financial_scenarios','status','approved','superseded','management','enforce','financial-scenario server actions byte-verify this exact versioned lifecycle; deleted and superseded are terminal modeling evidence states','0318'),
  ('financial_scenarios','status','active','archived','management','enforce','financial-scenario server actions byte-verify this exact versioned lifecycle; deleted and superseded are terminal modeling evidence states','0318'),
  ('financial_scenarios','status','approved','archived','management','enforce','financial-scenario server actions byte-verify this exact versioned lifecycle; deleted and superseded are terminal modeling evidence states','0318'),
  ('financial_scenarios','status','active','deleted','management','enforce','financial-scenario server actions byte-verify this exact versioned lifecycle; deleted and superseded are terminal modeling evidence states','0318'),
  ('financial_scenarios','status','approved','deleted','management','enforce','financial-scenario server actions byte-verify this exact versioned lifecycle; deleted and superseded are terminal modeling evidence states','0318'),
  ('financial_scenarios','status','archived','deleted','management','enforce','financial-scenario server actions byte-verify this exact versioned lifecycle; deleted and superseded are terminal modeling evidence states','0318'),
  ('integration_connections','status',null,'disabled','system','enforce','controlled integration seed/bootstrap births disabled development connections before credentials are configured','0318'),
  ('integration_connections','status',null,'configured','system','shadow','synthetic-arrangement measurement only: non-disabled connection births are not byte-verified production births','0318'),
  ('integration_connections','status',null,'failed','system','shadow','synthetic-arrangement measurement only: non-disabled connection births are not byte-verified production births','0318'),
  ('integration_connections','status',null,'active','system','shadow','synthetic-arrangement measurement only: non-disabled connection births are not byte-verified production births','0318'),
  ('integration_connections','status','disabled','configured','management','enforce','credential configuration ceremony byte-verifies exact disabled/configured toggling based on credential-reference presence','0318'),
  ('integration_connections','status','configured','disabled','management','enforce','credential configuration ceremony byte-verifies exact disabled/configured toggling based on credential-reference presence','0318'),
  ('integration_import_batches','status',null,'validated','management','enforce','Datatruck CSV preview birth is validated when clean or needs_review when row validation errors exist','0318'),
  ('integration_import_batches','status',null,'needs_review','management','enforce','Datatruck CSV preview birth is validated when clean or needs_review when row validation errors exist','0318'),
  ('integration_import_batches','status',null,'received','system','shadow','synthetic-arrangement measurement only: fixture/bootstrap batch births cover legacy/domain states and are not production-edge ratifications','0318'),
  ('integration_import_batches','status',null,'validated','system','shadow','synthetic-arrangement measurement only: fixture/bootstrap batch births cover legacy/domain states and are not production-edge ratifications','0318'),
  ('integration_import_batches','status',null,'needs_review','system','shadow','synthetic-arrangement measurement only: fixture/bootstrap batch births cover legacy/domain states and are not production-edge ratifications','0318'),
  ('integration_import_batches','status',null,'approved','system','shadow','synthetic-arrangement measurement only: fixture/bootstrap batch births cover legacy/domain states and are not production-edge ratifications','0318'),
  ('integration_import_batches','status',null,'imported','system','shadow','synthetic-arrangement measurement only: fixture/bootstrap batch births cover legacy/domain states and are not production-edge ratifications','0318'),
  ('integration_import_batches','status',null,'rejected','system','shadow','synthetic-arrangement measurement only: fixture/bootstrap batch births cover legacy/domain states and are not production-edge ratifications','0318'),
  ('integration_import_batches','status',null,'failed','system','shadow','synthetic-arrangement measurement only: fixture/bootstrap batch births cover legacy/domain states and are not production-edge ratifications','0318'),
  ('integration_import_batches','status','validated','imported','management','enforce','Datatruck import processing byte-verifies validated/needs_review batches transition to imported only after row processing','0318'),
  ('integration_import_batches','status','needs_review','imported','management','enforce','Datatruck import processing byte-verifies validated/needs_review batches transition to imported only after row processing','0318'),
  ('integration_import_batches','status','imported','approved','management','enforce','Datatruck import approval byte-verifies the post-import approval transition; the absent SQL old-state predicate is not evidence that other sources are legitimate','0318'),
  ('kpi_alert_events','status',null,'open','management','enforce','KPI computation births alert events open; controlled system arrangements use the same initial state','0318'),
  ('kpi_alert_events','status',null,'open','system','enforce','KPI computation births alert events open; controlled system arrangements use the same initial state','0318'),
  ('kpi_alert_events','status','open','acknowledged','management','enforce','acknowledgeKpiAlertAction byte-verifies open-only acknowledgement with row-version concurrency control','0318'),
  ('kpi_alert_events','status','acknowledged','open','management','shadow','upsert texture can reopen a non-open alert on later threshold computation, but source-closure semantics are uncertain and require shadow measurement','0318'),
  ('kpi_alert_events','status','resolved','open','management','shadow','upsert texture can reopen a non-open alert on later threshold computation, but source-closure semantics are uncertain and require shadow measurement','0318'),
  ('kpi_alert_events','status','not_applicable','open','management','shadow','upsert texture can reopen a non-open alert on later threshold computation, but source-closure semantics are uncertain and require shadow measurement','0318'),
  ('kpi_alert_events','status','acknowledged','open','system','shadow','upsert texture can reopen a non-open alert on later threshold computation, but source-closure semantics are uncertain and require shadow measurement','0318'),
  ('kpi_alert_events','status','resolved','open','system','shadow','upsert texture can reopen a non-open alert on later threshold computation, but source-closure semantics are uncertain and require shadow measurement','0318'),
  ('kpi_alert_events','status','not_applicable','open','system','shadow','upsert texture can reopen a non-open alert on later threshold computation, but source-closure semantics are uncertain and require shadow measurement','0318'),
  ('kpi_alert_events','status',null,'acknowledged','system','shadow','synthetic-arrangement measurement only: non-open alert births are not byte-verified production births','0318'),
  ('kpi_alert_events','status',null,'resolved','system','shadow','synthetic-arrangement measurement only: non-open alert births are not byte-verified production births','0318'),
  ('kpi_alert_events','status',null,'not_applicable','system','shadow','synthetic-arrangement measurement only: non-open alert births are not byte-verified production births','0318'),
  ('launch_gate_approvals','status',null,'approved','management','enforce','launch-gate approval ceremony births approval evidence rows only as approved or approved_with_conditions; no update transition exists','0318'),
  ('launch_gate_approvals','status',null,'approved_with_conditions','management','enforce','launch-gate approval ceremony births approval evidence rows only as approved or approved_with_conditions; no update transition exists','0318'),
  ('launch_gate_approvals','status',null,'approved','system','shadow','synthetic-arrangement measurement only: fixture births mirror approval evidence states; rejected remains unlocated in production writes','0318'),
  ('launch_gate_approvals','status',null,'approved_with_conditions','system','shadow','synthetic-arrangement measurement only: fixture births mirror approval evidence states; rejected remains unlocated in production writes','0318'),
  ('launch_gate_approvals','status',null,'rejected','system','shadow','synthetic-arrangement measurement only: fixture births mirror approval evidence states; rejected remains unlocated in production writes','0318'),
  ('users','status',null,'invited','system','enforce','governed SECURITY DEFINER invitation ceremony births users invited','0318'),
  ('users','status','invited','active','system','enforce','governed SECURITY DEFINER invitation-claim ceremony activates exactly invited users','0318'),
  ('users','status',null,'active','system','shadow','synthetic-arrangement measurement only: fixture/bootstrap user births are not ratified production birth lifecycle edges','0318'),
  ('users','status',null,'suspended','system','shadow','synthetic-arrangement measurement only: fixture/bootstrap user births are not ratified production birth lifecycle edges','0318'),
  ('users','status',null,'disabled','system','shadow','synthetic-arrangement measurement only: fixture/bootstrap user births are not ratified production birth lifecycle edges','0318'),
  ('users','status','active','suspended','system','shadow','synthetic-arrangement measurement only: fixture/bootstrap account-state restoration is not a ratified production lifecycle edge','0318'),
  ('users','status','suspended','active','system','shadow','synthetic-arrangement measurement only: fixture/bootstrap account-state restoration is not a ratified production lifecycle edge','0318'),
  ('users','status','disabled','active','system','shadow','synthetic-arrangement measurement only: fixture/bootstrap account-state restoration is not a ratified production lifecycle edge','0318'),
  ('business_config_versions','status',null,'approved_for_modeling','system','shadow','uncertain catalog: seed/bootstrap arrangement births approved_for_modeling; no production write path located','0318'),
  ('business_config_versions','status','approved_for_modeling','superseded','system','shadow','uncertain catalog: seed/bootstrap supersession texture only; no production lifecycle write located','0318'),
  ('business_config_versions','status','active','superseded','system','shadow','uncertain catalog: seed/bootstrap supersession texture only; no production lifecycle write located','0318'),
  ('chart_of_accounts','status',null,'active','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('chart_of_accounts','status',null,'inactive','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('company_location_records','status',null,'draft','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('company_location_records','status',null,'pending_verification','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('company_location_records','status',null,'active_synthetic','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('company_location_records','status',null,'historical','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('company_location_records','status',null,'rejected','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('entity_jurisdiction_records','status',null,'draft','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('entity_jurisdiction_records','status',null,'pending_verification','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('entity_jurisdiction_records','status',null,'active_synthetic','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('entity_jurisdiction_records','status',null,'historical','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('entity_jurisdiction_records','status',null,'rejected','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('ledger_accounts','status',null,'active','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('ledger_accounts','status',null,'inactive','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('legal_entities','status',null,'active','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('legal_entities','status',null,'inactive','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('organizations','status',null,'active','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('organizations','status',null,'suspended','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('organizations','status',null,'archived','system','shadow','uncertain/no-write catalog: arrangement or schema-default birth measurement only; no production status lifecycle ratified','0318'),
  ('conflict_of_interest_register','status',null,'under_review','system','shadow','uncertain catalog: seed arrangement birth only; located governance update mutates evidence fields but not status','0318'),
  ('regulatory_change_register','status',null,'counsel_review','system','shadow','uncertain catalog: seed arrangement birth only; no production status write located','0318'),
  ('risk_register','status',null,'open','system','shadow','uncertain catalog: seed arrangement birth only; no production status write located','0318'),
  ('risk_register','status',null,'mitigating','system','shadow','uncertain catalog: seed arrangement birth only; no production status write located','0318'),
  ('corrective_actions','status',null,'open','management','shadow','uncertain complete-graph catalog: governed creation births open','0318'),
  ('corrective_actions','status',null,'open','system','shadow','uncertain complete-graph catalog: seed/fixture arrangement births open','0318'),
  ('corrective_actions','status','open','in_progress','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','open','ready_for_verification','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','open','verified_effective','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','open','closed','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','open','overdue','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','in_progress','open','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','in_progress','ready_for_verification','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','in_progress','verified_effective','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','in_progress','closed','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','in_progress','overdue','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','ready_for_verification','open','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','ready_for_verification','in_progress','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','ready_for_verification','verified_effective','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','ready_for_verification','closed','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','ready_for_verification','overdue','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','verified_effective','open','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','verified_effective','in_progress','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','verified_effective','ready_for_verification','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','verified_effective','closed','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','verified_effective','overdue','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','closed','open','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','closed','in_progress','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','closed','ready_for_verification','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','closed','verified_effective','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','closed','overdue','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','overdue','open','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','overdue','in_progress','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','overdue','ready_for_verification','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','overdue','verified_effective','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('corrective_actions','status','overdue','closed','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status',null,'open','management','shadow','uncertain workflow catalog: located birth texture or arrangement measurement only, not lifecycle ratification','0318'),
  ('workflow_instances','status',null,'open','system','shadow','uncertain workflow catalog: located birth texture or arrangement measurement only, not lifecycle ratification','0318'),
  ('workflow_instances','status',null,'in_progress','management','shadow','uncertain workflow catalog: located birth texture or arrangement measurement only, not lifecycle ratification','0318'),
  ('workflow_instances','status',null,'in_progress','system','shadow','uncertain workflow catalog: located birth texture or arrangement measurement only, not lifecycle ratification','0318'),
  ('workflow_instances','status',null,'completed','management','shadow','uncertain workflow catalog: located birth texture or arrangement measurement only, not lifecycle ratification','0318'),
  ('workflow_instances','status',null,'completed','system','shadow','uncertain workflow catalog: located birth texture or arrangement measurement only, not lifecycle ratification','0318'),
  ('workflow_instances','status','open','in_progress','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','open','blocked','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','open','completed','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','open','cancelled','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','in_progress','open','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','in_progress','blocked','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','in_progress','completed','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','in_progress','cancelled','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','blocked','open','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','blocked','in_progress','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','blocked','completed','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','blocked','cancelled','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','completed','open','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','completed','in_progress','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','completed','blocked','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','completed','cancelled','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','cancelled','open','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','cancelled','in_progress','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','cancelled','blocked','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('workflow_instances','status','cancelled','completed','management','shadow','uncertain complete-graph management UI/server write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('launch_gates','status',null,'blocked_not_started','system','shadow','uncertain launch-gate catalog: seed/bootstrap arrangement birth measurement only','0318'),
  ('launch_gates','status',null,'not_applicable_documented','system','shadow','uncertain launch-gate catalog: seed/bootstrap arrangement birth measurement only','0318'),
  ('launch_gates','status','blocked_not_started','evidence_submitted','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','blocked_not_started','approved','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','blocked_not_started','approved_with_conditions','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','in_progress','evidence_submitted','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','in_progress','approved','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','in_progress','approved_with_conditions','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','evidence_submitted','approved','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','evidence_submitted','approved_with_conditions','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','approved','evidence_submitted','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','approved','approved_with_conditions','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','approved_with_conditions','evidence_submitted','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','approved_with_conditions','approved','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','rejected','evidence_submitted','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','rejected','approved','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','rejected','approved_with_conditions','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','expired_requires_reapproval','evidence_submitted','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','expired_requires_reapproval','approved','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','expired_requires_reapproval','approved_with_conditions','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','not_applicable_documented','evidence_submitted','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','not_applicable_documented','approved','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('launch_gates','status','not_applicable_documented','approved_with_conditions','management','shadow','uncertain launch-gate approval write texture including possible resurrection; shadow measurement pending product adjudication','0318'),
  ('management_decisions','status',null,'open','management','shadow','uncertain decision catalog: package/seed birth texture measurement only, not lifecycle ratification','0318'),
  ('management_decisions','status',null,'open','system','shadow','uncertain decision catalog: package/seed birth texture measurement only, not lifecycle ratification','0318'),
  ('management_decisions','status',null,'management_selected','management','shadow','uncertain decision catalog: package/seed birth texture measurement only, not lifecycle ratification','0318'),
  ('management_decisions','status',null,'management_selected','system','shadow','uncertain decision catalog: package/seed birth texture measurement only, not lifecycle ratification','0318'),
  ('management_decisions','status','open','management_selected','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','open','pending_counsel','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','open','pending_accounting','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','open','resolved','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','open','deferred','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','open','not_applicable','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','management_selected','pending_counsel','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','management_selected','pending_accounting','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','management_selected','resolved','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','management_selected','deferred','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','management_selected','not_applicable','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','pending_counsel','management_selected','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','pending_counsel','pending_accounting','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','pending_counsel','resolved','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','pending_counsel','deferred','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','pending_counsel','not_applicable','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','pending_accounting','management_selected','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','pending_accounting','pending_counsel','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','pending_accounting','resolved','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','pending_accounting','deferred','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','pending_accounting','not_applicable','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','resolved','management_selected','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','resolved','pending_counsel','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','resolved','pending_accounting','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','resolved','deferred','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','resolved','not_applicable','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','deferred','management_selected','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','deferred','pending_counsel','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','deferred','pending_accounting','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','deferred','resolved','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','deferred','not_applicable','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','not_applicable','management_selected','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','not_applicable','pending_counsel','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','not_applicable','pending_accounting','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','not_applicable','resolved','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('management_decisions','status','not_applicable','deferred','management','shadow','uncertain complete-graph management decision write texture; shadow measurement only, never lifecycle ratification','0318'),
  ('business_relocation_tasks','status','not_started','not_applicable','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('business_relocation_tasks','status','blocked','not_applicable','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('business_relocation_tasks','status','in_progress','not_applicable','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('business_relocation_tasks','status','evidence_required','not_applicable','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('business_relocation_tasks','status','ready_for_review','not_applicable','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('business_relocation_tasks','status','approved_for_modeling','not_applicable','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('business_relocation_tasks','status','completed','not_applicable','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('financial_scenarios','status','active','approved','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('financial_scenarios','status','active','superseded','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('financial_scenarios','status','approved','superseded','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('financial_scenarios','status','active','archived','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('financial_scenarios','status','approved','archived','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('financial_scenarios','status','active','deleted','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('financial_scenarios','status','approved','deleted','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('financial_scenarios','status','archived','deleted','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('integration_connections','status','disabled','configured','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('integration_connections','status','configured','disabled','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('integration_import_batches','status','validated','imported','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('integration_import_batches','status','needs_review','imported','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('integration_import_batches','status','imported','approved','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318'),
  ('kpi_alert_events','status','open','acknowledged','system','shadow','synthetic-arrangement measurement only: controlled arrangement may walk the byte-verified forward lifecycle; not a production system-edge ratification','0318')
on conflict do nothing;

select public.create_status_transition_guard(
  'business_relocation_tasks',
  'status',
  'enforce',
  'Illinois-permanent doctrine makes relocation tasks degenerate: every nonfinal state may converge only to not_applicable, which is terminal',
  '0318'
);

select public.create_status_transition_guard(
  'financial_scenarios',
  'status',
  'enforce',
  'versioned financial modeling lifecycle is byte-verified: active approval/supersession/archive/delete edges with terminal modeling evidence states',
  '0318'
);

select public.create_status_transition_guard(
  'integration_connections',
  'status',
  'enforce',
  'development integration credential configuration lifecycle is byte-verified only for disabled/configured toggling; active/failed semantics remain unlocated',
  '0318'
);

select public.create_status_transition_guard(
  'integration_import_batches',
  'status',
  'enforce',
  'Datatruck batch lifecycle is byte-verified for validated/needs_review birth, import processing, and post-import approval',
  '0318'
);

select public.create_status_transition_guard(
  'kpi_alert_events',
  'status',
  'enforce',
  'KPI alert birth/open acknowledgement is byte-verified; reopening semantics remain shadow-measured',
  '0318'
);

select public.create_status_transition_guard(
  'launch_gate_approvals',
  'status',
  'enforce',
  'launch-gate approvals are birth-only approval evidence rows; no status update path exists',
  '0318'
);

select public.create_status_transition_guard(
  'users',
  'status',
  'enforce',
  'governed invitation birth and invitation-claim activation are byte-verified SECURITY DEFINER lifecycle edges; suspension/disability remain unlocated',
  '0318'
);

select public.create_status_transition_guard(
  'business_config_versions',
  'status',
  'shadow',
  'census uncertainty: attach in shadow mode for measurement without ratifying incomplete, complete-graph, arrangement-only, or no-write lifecycle texture',
  '0318'
);

select public.create_status_transition_guard(
  'chart_of_accounts',
  'status',
  'shadow',
  'census uncertainty: attach in shadow mode for measurement without ratifying incomplete, complete-graph, arrangement-only, or no-write lifecycle texture',
  '0318'
);

select public.create_status_transition_guard(
  'company_location_records',
  'status',
  'shadow',
  'census uncertainty: attach in shadow mode for measurement without ratifying incomplete, complete-graph, arrangement-only, or no-write lifecycle texture',
  '0318'
);

select public.create_status_transition_guard(
  'conflict_of_interest_register',
  'status',
  'shadow',
  'census uncertainty: attach in shadow mode for measurement without ratifying incomplete, complete-graph, arrangement-only, or no-write lifecycle texture',
  '0318'
);

select public.create_status_transition_guard(
  'corrective_actions',
  'status',
  'shadow',
  'census uncertainty: attach in shadow mode for measurement without ratifying incomplete, complete-graph, arrangement-only, or no-write lifecycle texture',
  '0318'
);

select public.create_status_transition_guard(
  'entity_jurisdiction_records',
  'status',
  'shadow',
  'census uncertainty: attach in shadow mode for measurement without ratifying incomplete, complete-graph, arrangement-only, or no-write lifecycle texture',
  '0318'
);

select public.create_status_transition_guard(
  'launch_gates',
  'status',
  'shadow',
  'census uncertainty: attach in shadow mode for measurement without ratifying incomplete, complete-graph, arrangement-only, or no-write lifecycle texture',
  '0318'
);

select public.create_status_transition_guard(
  'ledger_accounts',
  'status',
  'shadow',
  'census uncertainty: attach in shadow mode for measurement without ratifying incomplete, complete-graph, arrangement-only, or no-write lifecycle texture',
  '0318'
);

select public.create_status_transition_guard(
  'legal_entities',
  'status',
  'shadow',
  'census uncertainty: attach in shadow mode for measurement without ratifying incomplete, complete-graph, arrangement-only, or no-write lifecycle texture',
  '0318'
);

select public.create_status_transition_guard(
  'management_decisions',
  'status',
  'shadow',
  'census uncertainty: attach in shadow mode for measurement without ratifying incomplete, complete-graph, arrangement-only, or no-write lifecycle texture',
  '0318'
);

select public.create_status_transition_guard(
  'organizations',
  'status',
  'shadow',
  'census uncertainty: attach in shadow mode for measurement without ratifying incomplete, complete-graph, arrangement-only, or no-write lifecycle texture',
  '0318'
);

select public.create_status_transition_guard(
  'regulatory_change_register',
  'status',
  'shadow',
  'census uncertainty: attach in shadow mode for measurement without ratifying incomplete, complete-graph, arrangement-only, or no-write lifecycle texture',
  '0318'
);

select public.create_status_transition_guard(
  'risk_register',
  'status',
  'shadow',
  'census uncertainty: attach in shadow mode for measurement without ratifying incomplete, complete-graph, arrangement-only, or no-write lifecycle texture',
  '0318'
);

select public.create_status_transition_guard(
  'workflow_instances',
  'status',
  'shadow',
  'census uncertainty: attach in shadow mode for measurement without ratifying incomplete, complete-graph, arrangement-only, or no-write lifecycle texture',
  '0318'
);

-- Realign atomically with the enlarged registry so lane-readable/read-only posture remains
-- catalog truth rather than narration.
do $$
declare
  role_row record;
begin
  for role_row in
    select role_name
      from public.runtime_actor_role_policy
     where enabled
       and lane in ('request_runtime','controlled_system')
     order by role_name
  loop
    perform public.align_runtime_privileges(role_row.role_name);
  end loop;
end;
$$;

-- Migration-internal catalog validation. This validates exact attachment/mode/catalog
-- shape only; execution atoms prove positive and negative transition behavior.
do $$
declare
  expected_table text;
  expected_mode text;
begin
  if (select p.prosecdef
        from pg_proc p
        join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public'
         and p.proname = 'enforce_status_transition'
         and oidvectortypes(p.proargtypes) = '') is not false then
    raise exception 'D0 violation: transition guard must remain SECURITY INVOKER';
  end if;

  for expected_table, expected_mode in
    select * from (values
      ('business_relocation_tasks','enforce'),
      ('financial_scenarios','enforce'),
      ('integration_connections','enforce'),
      ('integration_import_batches','enforce'),
      ('kpi_alert_events','enforce'),
      ('launch_gate_approvals','enforce'),
      ('users','enforce'),
      ('business_config_versions','shadow'),
      ('chart_of_accounts','shadow'),
      ('company_location_records','shadow'),
      ('conflict_of_interest_register','shadow'),
      ('corrective_actions','shadow'),
      ('entity_jurisdiction_records','shadow'),
      ('launch_gates','shadow'),
      ('ledger_accounts','shadow'),
      ('legal_entities','shadow'),
      ('management_decisions','shadow'),
      ('organizations','shadow'),
      ('regulatory_change_register','shadow'),
      ('risk_register','shadow'),
      ('workflow_instances','shadow')
    ) expected(table_name,enforcement_mode)
  loop
    if not exists (
      select 1
        from public.status_transition_guard_tables g
       where g.table_name = expected_table
         and g.column_name = 'status'
         and g.enforcement_mode = expected_mode
         and g.attachment_validation_state = 'validated'
    ) then
      raise exception 'batch B5 guard attachment missing or not validated for %', expected_table;
    end if;

    if not exists (
      select 1
        from pg_trigger tr
        join pg_class c on c.oid = tr.tgrelid
        join pg_namespace tn on tn.oid = c.relnamespace
        join pg_proc p on p.oid = tr.tgfoid
        join pg_namespace pn on pn.oid = p.pronamespace
       where tn.nspname = 'public'
         and c.relname = expected_table
         and pn.nspname = 'public'
         and p.proname = 'enforce_status_transition'
         and p.prosecdef = false
         and not tr.tgisinternal
         and position('UPDATE OF status' in pg_get_triggerdef(tr.oid)) > 0
    ) then
      raise exception 'batch B5 column-scoped invoker trigger missing for %', expected_table;
    end if;
  end loop;

  -- Census-uncertain tables must not carry even one enforce edge in this batch.
  if exists (
    select 1
      from public.status_transition_registry
     where migration_version = '0318'
       and enforcement_mode = 'enforce'
       and table_name in (
         'business_config_versions','chart_of_accounts','company_location_records',
         'conflict_of_interest_register','corrective_actions','entity_jurisdiction_records',
         'launch_gates','ledger_accounts','legal_entities','management_decisions',
         'organizations','regulatory_change_register','risk_register','workflow_instances'
       )
  ) then
    raise exception 'census-uncertain B5 table carries an enforce edge; uncertain lifecycle texture must remain shadow';
  end if;

  -- Terminal-state catalog shapes for the byte-ratified enforce surfaces.
  if exists (select 1 from public.status_transition_registry where table_name='business_relocation_tasks' and column_name='status' and from_status='not_applicable') then
    raise exception 'business_relocation_tasks not_applicable is terminal';
  end if;
  if exists (select 1 from public.status_transition_registry where table_name='financial_scenarios' and column_name='status' and from_status in ('superseded','deleted')) then
    raise exception 'financial_scenarios superseded/deleted are terminal';
  end if;
  if exists (select 1 from public.status_transition_registry where table_name='integration_import_batches' and column_name='status' and from_status='approved') then
    raise exception 'integration_import_batches approved is terminal in the byte-verified import lifecycle';
  end if;
  if exists (
    select 1 from public.status_transition_registry
     where table_name='launch_gate_approvals'
       and column_name='status'
       and from_status is not null
  ) then
    raise exception 'launch_gate_approvals are birth-only evidence; no update edge may exist';
  end if;

  -- No contractor, anonymous, or any-lane convenience edge is ratified anywhere in B5.
  if exists (
    select 1 from public.status_transition_registry
     where migration_version='0318'
       and enforcement_mode='enforce'
       and actor_class in ('contractor','anonymous','any')
  ) then
    raise exception 'batch B5 has no contractor, anonymous, or any-lane enforce convenience edges';
  end if;
end;
$$;
