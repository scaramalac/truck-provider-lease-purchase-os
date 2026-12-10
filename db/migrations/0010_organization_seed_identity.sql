-- Give seeded organizations a deterministic uniqueness boundary for repeatable synthetic seeding.

create unique index organizations_unique_lower_legal_name
  on organizations(lower(legal_name));
