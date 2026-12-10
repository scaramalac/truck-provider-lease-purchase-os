-- Explicit organization selection for authenticated sessions.

alter table auth_sessions
  add column if not exists selected_organization_id uuid references organizations(id);

create index if not exists auth_sessions_user_selected_org on auth_sessions(user_id,selected_organization_id);
