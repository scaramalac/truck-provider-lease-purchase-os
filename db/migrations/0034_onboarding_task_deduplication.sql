create unique index if not exists contractor_onboarding_tasks_unique_task
  on contractor_onboarding_tasks(organization_id, contractor_id, contractor_application_id, task_type)
  where contractor_application_id is not null;
