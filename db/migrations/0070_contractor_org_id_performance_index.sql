-- Composite contractor lookup index supporting tenant-aware joins by organization and contractor id.
create index if not exists contractors_org_id_idx
  on contractors(organization_id, id);
