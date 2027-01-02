-- 0317_transition_guard_batch_b4.sql
--
-- Transition-guard rollout batch B4: contractor/equipment/purchase rights lifecycle.
-- The governing census is lane-evidence/cto/transition-guard-rollout-census-2027-01-02.md.
-- D0 remains binding exactly as in 0313: actor-discriminating transition enforcement is
-- SECURITY INVOKER forever. This migration attaches no SECURITY DEFINER transition guard,
-- weakens no pilot machinery, and uses the migration-only create_status_transition_guard
-- helper without redesign.
--
-- Batch-local byte verification repeated the census scan against lib/actions and the
-- definer/migration estate before registration. The enforced production lifecycle edges
-- below are limited to byte-located ceremonies. Edges whose only evidence is arrangement
-- texture, an OLD-state-free write, a complete-graph management UI, or an unimplemented
-- lifecycle are enforcement_mode='shadow'. Shadow is measurement, never ratification.
--
-- Enforcing tables in this batch: contractors, contractor_applications, equipment_units,
-- equipment_assignments, and title_transfer_events. Their located production writes are
-- compact enough that closed-world enforcement does not require guessing. All other B4
-- guarded tables attach in shadow mode because the census marks their lifecycle uncertain
-- or only partially byte-verified. contractor_maintenance_service_disclosures is
-- derived-exempt: its status is copied from maintenance_service_orders by the disclosure
-- synchronization trigger, so it receives no independent guard or registry edge. The
-- source table owns the lifecycle; guarding the projection would double-count derivations.
--
-- Synthetic-arrangement posture: the existing fixture/simulation estate births rows in
-- states production never births directly. Every enum birth is therefore registered for
-- actor_class='system' in shadow mode with arrangement-only rationale. These rows preserve
-- measurability and coexistence for fixture arrangement without ratifying production
-- lifecycle authority. Narrow direct-update arrangement edges are shadowed only where the
-- pre-existing estate byte-verifiably performs them. No anonymous or any-lane edge exists.

insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
) values
  ('contractors','status',null,'prospect','management','enforce','contractor creation, application submission, and Datatruck-mediated master-data import all birth contractors as prospects in the management request lane','0317'),
  ('contractors','status','prospect','onboarding','management','enforce','application approval or onboarding decision moves a prospect contractor into onboarding','0317'),
  ('contractors','status','onboarding','active','management','enforce','synthetic operational activation completes onboarding into active status','0317'),
  ('contractors','status','prospect','terminated','management','enforce','voluntary termination is documented from prospect status','0317'),
  ('contractors','status','onboarding','terminated','management','enforce','voluntary termination is documented from onboarding status','0317'),
  ('contractors','status','active','terminated','management','enforce','voluntary termination is documented from active status','0317'),
  ('contractors','status','suspended','terminated','management','enforce','voluntary termination is documented from suspended status','0317'),
  ('contractors','status','active','suspended','management','enforce','default review suspends only an active contractor','0317'),
  ('contractors','status','suspended','active','management','enforce','default cured reactivates only a suspended contractor','0317'),
  ('contractors','status','active','completed','management','enforce','successful completion is documented only from active status','0317'),
  ('contractors','status','completed','post_title_retention','management','enforce','post-title retention follows completed status after transferred title evidence','0317'),
  ('contractor_applications','status',null,'submitted','management','enforce','contractor application birth is submitted through the governed application ceremony','0317'),
  ('contractor_applications','status','submitted','qualified','management','enforce','the application review ceremony byte-pins this exact decision edge from reviewable application states','0317'),
  ('contractor_applications','status','submitted','rejected','management','enforce','the application review ceremony byte-pins this exact decision edge from reviewable application states','0317'),
  ('contractor_applications','status','submitted','approved','management','enforce','the application review ceremony byte-pins this exact decision edge from reviewable application states','0317'),
  ('contractor_applications','status','submitted','onboarding','management','enforce','the application review ceremony byte-pins this exact decision edge from reviewable application states','0317'),
  ('contractor_applications','status','under_review','qualified','management','enforce','the application review ceremony byte-pins this exact decision edge from reviewable application states','0317'),
  ('contractor_applications','status','under_review','rejected','management','enforce','the application review ceremony byte-pins this exact decision edge from reviewable application states','0317'),
  ('contractor_applications','status','under_review','approved','management','enforce','the application review ceremony byte-pins this exact decision edge from reviewable application states','0317'),
  ('contractor_applications','status','under_review','onboarding','management','enforce','the application review ceremony byte-pins this exact decision edge from reviewable application states','0317'),
  ('contractor_applications','status','qualified','approved','management','enforce','the application review ceremony byte-pins qualified applications advancing to approval or onboarding','0317'),
  ('contractor_applications','status','qualified','onboarding','management','enforce','the application review ceremony byte-pins qualified applications advancing to approval or onboarding','0317'),
  ('contractor_applications','status','approved','onboarding','management','enforce','the application review ceremony byte-pins approved applications advancing to onboarding','0317'),
  ('contractor_onboarding_tasks','status',null,'open','management','enforce','application approval births onboarding checklist tasks open','0317'),
  ('contractor_onboarding_tasks','status','open','completed','management','enforce','the documented onboarding completion ceremony completes an open task','0317'),
  ('contractor_compliance_records','status',null,'submitted','management','enforce','compliance record creation births a submitted record','0317'),
  ('contractor_compliance_records','status','submitted','verified','management','enforce','the documented compliance verification ceremony verifies a submitted record','0317'),
  ('contractor_disputes','status',null,'open','contractor','enforce','contractor portal dispute initiation births an open dispute in the contractor lane','0317'),
  ('equipment_units','status',null,'available','management','enforce','equipment creation and validated import birth available units','0317'),
  ('equipment_units','status','available','assigned','management','enforce','equipment assignment atomically flips only an available unit to assigned','0317'),
  ('equipment_units','status','assigned','available','management','enforce','ending an assignment returns the assigned unit to available','0317'),
  ('equipment_assignments','status',null,'active','management','enforce','manual assignment and validated import birth active equipment assignments','0317'),
  ('equipment_assignments','status','pending','ended','management','enforce','the assignment-end ceremony byte-pins pending assignments ending','0317'),
  ('equipment_assignments','status','active','ended','management','enforce','the assignment-end and contractor-termination ceremonies byte-pin active assignments ending','0317'),
  ('equipment_acquisition_records','status',null,'inventory','management','enforce','the production acquisition ceremony births inventory acquisition records','0317'),
  ('equipment_repossession_recovery_events','status',null,'open','management','enforce','recovery event recording births open counsel-review-required events','0317'),
  ('purchase_schedules','status',null,'draft','management','enforce','purchase schedule creation births draft schedules','0317'),
  ('equipment_financing_delinquency_events','status',null,'open','management','enforce','delinquency event recording deterministically births this status from the documented event-type mapping','0317'),
  ('equipment_financing_delinquency_events','status',null,'cured','management','enforce','delinquency event recording deterministically births this status from the documented event-type mapping','0317'),
  ('equipment_financing_delinquency_events','status',null,'defaulted','management','enforce','delinquency event recording deterministically births this status from the documented event-type mapping','0317'),
  ('title_transfer_events','status',null,'open','management','enforce','title-transfer event recording admits this event status only as event birth evidence; no update path exists','0317'),
  ('title_transfer_events','status',null,'completed','management','enforce','title-transfer event recording admits this event status only as event birth evidence; no update path exists','0317'),
  ('title_transfer_events','status',null,'blocked','management','enforce','title-transfer event recording admits this event status only as event birth evidence; no update path exists','0317'),
  ('title_transfer_events','status',null,'rejected','management','enforce','title-transfer event recording admits this event status only as event birth evidence; no update path exists','0317'),
  ('contractor_onboarding_tasks','status','in_progress','completed','management','shadow','current completion write has no OLD-state predicate and the UI offers completion for non-completed tasks; this non-open source is measured texture, not a ratified lifecycle edge','0317'),
  ('contractor_onboarding_tasks','status','waiting_document','completed','management','shadow','current completion write has no OLD-state predicate and the UI offers completion for non-completed tasks; this non-open source is measured texture, not a ratified lifecycle edge','0317'),
  ('contractor_onboarding_tasks','status','blocked','completed','management','shadow','current completion write has no OLD-state predicate and the UI offers completion for non-completed tasks; this non-open source is measured texture, not a ratified lifecycle edge','0317'),
  ('contractor_onboarding_tasks','status','not_applicable','completed','management','shadow','current completion write has no OLD-state predicate and the UI offers completion for non-completed tasks; this non-open source is measured texture, not a ratified lifecycle edge','0317'),
  ('contractor_compliance_records','status','pending','verified','management','shadow','current verification write has no OLD-state predicate and the UI offers verification for non-verified records; this non-submitted source is measured texture, not a ratified lifecycle edge','0317'),
  ('contractor_compliance_records','status','expired','verified','management','shadow','current verification write has no OLD-state predicate and the UI offers verification for non-verified records; this non-submitted source is measured texture, not a ratified lifecycle edge','0317'),
  ('contractor_compliance_records','status','rejected','verified','management','shadow','current verification write has no OLD-state predicate and the UI offers verification for non-verified records; this non-submitted source is measured texture, not a ratified lifecycle edge','0317'),
  ('contractor_compliance_records','status','not_applicable','verified','management','shadow','current verification write has no OLD-state predicate and the UI offers verification for non-verified records; this non-submitted source is measured texture, not a ratified lifecycle edge','0317'),
  ('contractor_disputes','status','open','under_review','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','open','resolution_proposed','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','open','resolved','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','open','closed','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','open','withdrawn','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','under_review','open','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','under_review','resolution_proposed','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','under_review','resolved','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','under_review','closed','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','under_review','withdrawn','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','resolution_proposed','open','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','resolution_proposed','under_review','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','resolution_proposed','resolved','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','resolution_proposed','closed','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','resolution_proposed','withdrawn','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','resolved','open','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','resolved','under_review','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','resolved','resolution_proposed','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','resolved','closed','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','resolved','withdrawn','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','closed','open','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','closed','under_review','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','closed','resolution_proposed','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','closed','resolved','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','closed','withdrawn','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','withdrawn','open','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','withdrawn','under_review','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','withdrawn','resolution_proposed','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','withdrawn','resolved','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('contractor_disputes','status','withdrawn','closed','management','shadow','management dispute update accepts every enum target with no OLD-state predicate; complete-graph byte texture is measured pending product adjudication, never ratified','0317'),
  ('maintenance_service_orders','status',null,'estimate','management','shadow','maintenance order upsert births caller-selected status with no lifecycle validation; birth texture is measured pending adjudication','0317'),
  ('maintenance_service_orders','status',null,'authorized','management','shadow','maintenance order upsert births caller-selected status with no lifecycle validation; birth texture is measured pending adjudication','0317'),
  ('maintenance_service_orders','status',null,'in_progress','management','shadow','maintenance order upsert births caller-selected status with no lifecycle validation; birth texture is measured pending adjudication','0317'),
  ('maintenance_service_orders','status',null,'completed','management','shadow','maintenance order upsert births caller-selected status with no lifecycle validation; birth texture is measured pending adjudication','0317'),
  ('maintenance_service_orders','status',null,'invoiced','management','shadow','maintenance order upsert births caller-selected status with no lifecycle validation; birth texture is measured pending adjudication','0317'),
  ('maintenance_service_orders','status',null,'settled','management','shadow','maintenance order upsert births caller-selected status with no lifecycle validation; birth texture is measured pending adjudication','0317'),
  ('maintenance_service_orders','status',null,'cancelled','management','shadow','maintenance order upsert births caller-selected status with no lifecycle validation; birth texture is measured pending adjudication','0317'),
  ('maintenance_service_orders','status',null,'disputed','management','shadow','maintenance order upsert births caller-selected status with no lifecycle validation; birth texture is measured pending adjudication','0317'),
  ('maintenance_service_orders','status','estimate','authorized','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','estimate','in_progress','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','estimate','completed','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','estimate','invoiced','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','estimate','settled','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','estimate','cancelled','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','estimate','disputed','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','authorized','estimate','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','authorized','in_progress','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','authorized','completed','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','authorized','invoiced','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','authorized','settled','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','authorized','cancelled','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','authorized','disputed','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','in_progress','estimate','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','in_progress','authorized','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','in_progress','completed','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','in_progress','invoiced','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','in_progress','settled','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','in_progress','cancelled','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','in_progress','disputed','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','completed','estimate','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','completed','authorized','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','completed','in_progress','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','completed','invoiced','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','completed','settled','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','completed','cancelled','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','completed','disputed','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','invoiced','estimate','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','invoiced','authorized','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','invoiced','in_progress','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','invoiced','completed','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','invoiced','settled','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','invoiced','cancelled','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','invoiced','disputed','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','settled','estimate','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','settled','authorized','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','settled','in_progress','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','settled','completed','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','settled','invoiced','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','settled','cancelled','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','settled','disputed','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','cancelled','estimate','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','cancelled','authorized','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','cancelled','in_progress','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','cancelled','completed','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','cancelled','invoiced','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','cancelled','settled','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','cancelled','disputed','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','disputed','estimate','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','disputed','authorized','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','disputed','in_progress','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','disputed','completed','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','disputed','invoiced','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','disputed','settled','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('maintenance_service_orders','status','disputed','cancelled','management','shadow','maintenance order upsert rewrites caller-selected status with no OLD-state predicate; complete-graph byte texture is measured pending adjudication, never ratified','0317'),
  ('contractors','status','prospect','active','system','shadow','synthetic-arrangement measurement only: pre-existing lifecycle fixtures directly arrange this contractor state transition; not a ratified production edge','0317'),
  ('contractors','status','active','completed','system','shadow','synthetic-arrangement measurement only: pre-existing lifecycle fixtures directly arrange this contractor state transition; not a ratified production edge','0317'),
  ('contractors','status','active','post_title_retention','system','shadow','synthetic-arrangement measurement only: pre-existing lifecycle fixtures directly arrange this contractor state transition; not a ratified production edge','0317'),
  ('contractors','status','active','terminated','system','shadow','synthetic-arrangement measurement only: pre-existing lifecycle fixtures directly arrange this contractor state transition; not a ratified production edge','0317'),
  ('equipment_units','status','available','assigned','system','shadow','synthetic-arrangement measurement only: fixture and simulation arrangements directly flip equipment assignment state; not independent production authority','0317'),
  ('equipment_units','status','assigned','available','system','shadow','synthetic-arrangement measurement only: fixture and simulation arrangements directly flip equipment assignment state; not independent production authority','0317'),
  ('equipment_assignments','status','pending','ended','system','shadow','synthetic-arrangement measurement only: fixture and simulation arrangements directly end assignments; not independent production authority','0317'),
  ('equipment_assignments','status','active','ended','system','shadow','synthetic-arrangement measurement only: fixture and simulation arrangements directly end assignments; not independent production authority','0317'),
  ('purchase_schedules','status','active','completed','system','shadow','synthetic-arrangement measurement only: lifecycle simulation directly arranges purchase outcomes while purchase_schedules remains shadow-mode pending adjudication','0317'),
  ('purchase_schedules','status','active','terminated','system','shadow','synthetic-arrangement measurement only: lifecycle simulation directly arranges purchase outcomes while purchase_schedules remains shadow-mode pending adjudication','0317')
on conflict do nothing;

-- System/migration arrangement births. The universal enum coverage is deliberately
-- explicit and shadow-only: it is compatibility/measurement texture for the pre-existing
-- synthetic estate, not production birth authority and not an enforce-mode edge.
insert into public.status_transition_registry(
  table_name, column_name, from_status, to_status, actor_class, enforcement_mode, rationale, migration_version
)
select spec.table_name,
       'status',
       null,
       birth.status_value,
       'system',
       'shadow',
       'synthetic-arrangement measurement only: pre-existing fixtures may birth this state directly; this is not a ratified production lifecycle edge and remains open for design adjudication',
       '0317'
  from (
    values
  ('contractors',array['prospect','onboarding','active','suspended','terminated','completed','post_title_retention']::text[]),
  ('contractor_applications',array['submitted','under_review','qualified','rejected','approved','onboarding','withdrawn']::text[]),
  ('contractor_onboarding_tasks',array['open','in_progress','waiting_document','completed','blocked','not_applicable']::text[]),
  ('contractor_compliance_records',array['pending','submitted','verified','expired','rejected','not_applicable']::text[]),
  ('contractor_disputes',array['open','under_review','resolution_proposed','resolved','closed','withdrawn']::text[]),
  ('equipment_units',array['available','assigned','maintenance','inactive','disposed']::text[]),
  ('equipment_assignments',array['pending','active','ended','cancelled']::text[]),
  ('equipment_acquisition_records',array['inventory','inspection','reconditioning','ready_for_placement','placed','sold','repossessed','disposed','cancelled']::text[]),
  ('equipment_financing_delinquency_events',array['open','cured','defaulted','closed','void']::text[]),
  ('equipment_repossession_recovery_events',array['open','completed','blocked_legal_review','cancelled']::text[]),
  ('purchase_schedules',array['draft','active','completed','terminated','void']::text[]),
  ('title_transfer_events',array['open','completed','blocked','rejected']::text[]),
  ('maintenance_projected_obligations',array['projected','cancelled','completed']::text[]),
  ('maintenance_service_orders',array['estimate','authorized','in_progress','completed','invoiced','settled','cancelled','disputed']::text[])
  ) as spec(table_name,status_values)
  cross join lateral unnest(spec.status_values) as birth(status_value)
on conflict do nothing;

select public.create_status_transition_guard(
  'contractors',
  'status',
  'enforce',
  'contractor rights lifecycle is byte-ratified for prospect/onboarding/active/suspended/terminated/completed/post-title retention; terminal regression can destroy or resurrect contractor rights',
  '0317'
);
select public.create_status_transition_guard(
  'contractor_applications',
  'status',
  'enforce',
  'application review edges are exactly byte-pinned in the production ceremony; terminal application regression can rewrite qualification evidence',
  '0317'
);
select public.create_status_transition_guard(
  'contractor_onboarding_tasks',
  'status',
  'shadow',
  'completion write texture is broader than the documented open-to-completed lifecycle, so uncertain non-open sources remain measured rather than ratified',
  '0317'
);
select public.create_status_transition_guard(
  'contractor_compliance_records',
  'status',
  'shadow',
  'verification write texture is broader than the documented submitted-to-verified lifecycle, so uncertain non-submitted sources remain measured rather than ratified',
  '0317'
);
select public.create_status_transition_guard(
  'contractor_disputes',
  'status',
  'shadow',
  'management update exposes a complete graph with no OLD-state predicate; census uncertainty requires measurement and product adjudication before enforcement',
  '0317'
);
select public.create_status_transition_guard(
  'equipment_units',
  'status',
  'enforce',
  'available/assigned possession flips are exact byte-pinned production edges; unlocated maintenance/inactive/disposed lifecycle fails closed',
  '0317'
);
select public.create_status_transition_guard(
  'equipment_assignments',
  'status',
  'enforce',
  'active/pending-to-ended assignment ending is exact byte-pinned production texture; ended assignments are terminal',
  '0317'
);
select public.create_status_transition_guard(
  'equipment_acquisition_records',
  'status',
  'shadow',
  'only inventory birth is byte-located while the inspection/reconditioning/placement lifecycle is unimplemented or unlocated',
  '0317'
);
select public.create_status_transition_guard(
  'equipment_financing_delinquency_events',
  'status',
  'shadow',
  'event rows are birth-only in located texture but append-only/event-evidence semantics require adjudication before enforcement',
  '0317'
);
select public.create_status_transition_guard(
  'equipment_repossession_recovery_events',
  'status',
  'shadow',
  'event rows are birth-only in located texture but recovery lifecycle and legal-review semantics require adjudication before enforcement',
  '0317'
);
select public.create_status_transition_guard(
  'purchase_schedules',
  'status',
  'shadow',
  'no production exact-status UPDATE is byte-located and the lifecycle is uncertain; arrangement breadth must be measured before enforcement',
  '0317'
);
select public.create_status_transition_guard(
  'title_transfer_events',
  'status',
  'enforce',
  'title transfer events are byte-verified birth-only evidence; any status update or terminal-event rewrite is lifecycle inversion',
  '0317'
);
select public.create_status_transition_guard(
  'maintenance_projected_obligations',
  'status',
  'shadow',
  'no production status write is located; projection semantics require shadow measurement rather than invented edges',
  '0317'
);
select public.create_status_transition_guard(
  'maintenance_service_orders',
  'status',
  'shadow',
  'upsert accepts caller-selected birth and update statuses as a complete graph; census uncertainty requires adjudication before enforcement',
  '0317'
);

-- Migration-internal catalog validation: exact guard/table modes, trigger attachment,
-- derived-projection absence, D0 invoker posture, terminal-edge shape, and actor-class
-- exclusions are catalog facts rather than narration.
do $$
declare
  v_expected_tables integer := 14;
begin
  if (select p.prosecdef
        from pg_proc p
        join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public'
         and p.proname = 'enforce_status_transition'
         and oidvectortypes(p.proargtypes) = '') is not false then
    raise exception 'D0 violation: transition guard must remain SECURITY INVOKER';
  end if;

  if (select count(*) from public.status_transition_guard_tables where migration_version='0317') <> v_expected_tables then
    raise exception 'B4 must attach exactly % guarded tables; derived projections are excluded', v_expected_tables;
  end if;

  if exists (
    select 1 from public.status_transition_guard_tables
     where table_name='contractor_maintenance_service_disclosures'
  ) or exists (
    select 1 from public.status_transition_registry
     where table_name='contractor_maintenance_service_disclosures'
  ) then
    raise exception 'contractor_maintenance_service_disclosures is derived-exempt and must not receive independent transition machinery';
  end if;

  if (select count(*)::integer
        from public.status_transition_guard_tables
       where migration_version='0317' and enforcement_mode='enforce'
         and table_name in ('contractors','contractor_applications','equipment_units','equipment_assignments','title_transfer_events')) <> 5
     or exists (
       select 1 from public.status_transition_guard_tables
        where migration_version='0317' and enforcement_mode='enforce'
          and table_name not in ('contractors','contractor_applications','equipment_units','equipment_assignments','title_transfer_events')
     ) then
    raise exception 'B4 enforce-mode surface must be exactly the five byte-ratified tables';
  end if;

  if (select count(*)::integer
        from public.status_transition_guard_tables
       where migration_version='0317' and enforcement_mode='shadow'
         and table_name in ('contractor_onboarding_tasks','contractor_compliance_records','contractor_disputes','equipment_acquisition_records','equipment_financing_delinquency_events','equipment_repossession_recovery_events','purchase_schedules','maintenance_projected_obligations','maintenance_service_orders')) <> 9 then
    raise exception 'B4 shadow-mode surface is incomplete; uncertain catalogs must remain shadowed';
  end if;

  if (select count(*)::integer
        from public.status_transition_guard_tables g
        join pg_class c on c.relname = g.table_name
        join pg_namespace tn on tn.oid = c.relnamespace and tn.nspname='public'
        join pg_trigger t on t.tgrelid = c.oid and not t.tgisinternal
        join pg_proc p on p.oid = t.tgfoid
        join pg_namespace pn on pn.oid = p.pronamespace
       where g.migration_version='0317'
         and pn.nspname='public'
         and p.proname='enforce_status_transition'
         and p.prosecdef=false
         and g.attachment_validation_state='validated'
         and position('UPDATE OF status' in pg_get_triggerdef(t.oid)) > 0) <> v_expected_tables then
    raise exception 'one or more B4 transition guards is missing, non-invoker, unvalidated, or not column-scoped';
  end if;

  if exists (
    select 1 from public.status_transition_registry
     where migration_version='0317'
       and actor_class in ('anonymous','any')
  ) then
    raise exception 'B4 has no anonymous or any-lane convenience transition authority';
  end if;

  if exists (
    select 1 from public.status_transition_registry
     where table_name='contractors' and column_name='status'
       and from_status in ('terminated','post_title_retention')
  ) then
    raise exception 'terminated and post-title-retention contractor states are terminal in the B4 catalog';
  end if;

  if exists (
    select 1 from public.status_transition_registry
     where table_name='contractor_applications' and column_name='status'
       and from_status in ('onboarding','rejected','withdrawn')
  ) then
    raise exception 'onboarding, rejected, and withdrawn contractor applications are terminal in the B4 catalog';
  end if;

  if exists (
    select 1 from public.status_transition_registry
     where table_name='equipment_assignments' and column_name='status'
       and from_status in ('ended','cancelled')
  ) then
    raise exception 'ended and cancelled equipment assignments are terminal in the B4 catalog';
  end if;

  if exists (
    select 1 from public.status_transition_registry
     where table_name='title_transfer_events' and column_name='status'
       and from_status is not null
  ) then
    raise exception 'title transfer events are birth-only evidence; no update transition edge may exist';
  end if;
end;
$$;
