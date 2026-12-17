create index if not exists legal_workflow_events_org_created_id_idx
  on legal_workflow_events (organization_id, created_at desc, id desc);
