-- FULL-PROGRAM HOIST — all hot-genus policies, specimen texture, single transaction
BEGIN;
DROP POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements;
CREATE POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements FOR ALL TO PUBLIC USING ((((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (contractor_id = (SELECT app_current_contractor_id()))));
DROP POLICY settlement_lines_tenant_contractor_isolation ON settlement_lines;
CREATE POLICY settlement_lines_tenant_contractor_isolation ON settlement_lines FOR ALL TO PUBLIC USING ((((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (EXISTS ( SELECT 1 FROM settlement_statements ss WHERE ((ss.id = settlement_lines.settlement_statement_id) AND (ss.organization_id = settlement_lines.organization_id) AND (ss.contractor_id = (SELECT app_current_contractor_id())))))));
DROP POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions;
CREATE POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions FOR ALL TO PUBLIC USING ((((SELECT app_actor_type()) = 'system'::text) OR ((organization_id = (SELECT app_current_organization_id())) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (contractor_id = (SELECT app_current_contractor_id()))))));
DROP POLICY tenant_internal_contractor_deny ON journal_lines;
CREATE POLICY tenant_internal_contractor_deny ON journal_lines FOR ALL TO PUBLIC USING ((((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND ((SELECT app_actor_type()) <> 'contractor'::text));
DROP POLICY performance_contractor_read ON performance_metric_results;
CREATE POLICY performance_contractor_read ON performance_metric_results FOR SELECT TO PUBLIC USING ((((SELECT app_actor_type()) = 'system'::text) OR (((SELECT app_actor_type()) = 'management'::text) AND (organization_id = (SELECT app_current_organization_id()))) OR (((SELECT app_actor_type()) = 'contractor'::text) AND (organization_id = (SELECT app_current_organization_id())) AND (contractor_id = (SELECT app_current_contractor_id())))));
DROP POLICY performance_management_delete ON performance_metric_results;
CREATE POLICY performance_management_delete ON performance_metric_results FOR DELETE TO PUBLIC USING ((((SELECT app_actor_type()) = 'system'::text) OR (((SELECT app_actor_type()) = 'management'::text) AND (organization_id = (SELECT app_current_organization_id())))));
DROP POLICY performance_management_update ON performance_metric_results;
CREATE POLICY performance_management_update ON performance_metric_results FOR UPDATE TO PUBLIC USING ((((SELECT app_actor_type()) = 'system'::text) OR (((SELECT app_actor_type()) = 'management'::text) AND (organization_id = (SELECT app_current_organization_id())))));
COMMIT;
