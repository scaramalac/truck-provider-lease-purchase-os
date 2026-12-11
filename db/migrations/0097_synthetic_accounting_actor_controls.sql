-- Synthetic accounting simulations may use system-selected surrogate actors for separation-of-duties
-- testing, but those surrogate identities must never be represented as production human authorization.

alter table posting_batches
  add column if not exists synthetic_actor_assignment boolean not null default false,
  add column if not exists synthetic_actor_assignment_reason text;

alter table posting_batches
  drop constraint if exists posting_batches_synthetic_actor_assignment_requires_synthetic,
  add constraint posting_batches_synthetic_actor_assignment_requires_synthetic
    check (synthetic_actor_assignment = false or synthetic = true);

comment on column posting_batches.synthetic_actor_assignment is
  'True only for synthetic simulation batches whose preparer/approver/poster identities were system-selected as test surrogates; never valid for production batches.';
comment on column posting_batches.synthetic_actor_assignment_reason is
  'Required explanatory limitation when synthetic_actor_assignment is true.';
