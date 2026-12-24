-- Separate cards; no existing customer rows, bookings or orders are changed.
create table public.training_passes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('self_defence_boxing', 'mma', 'personal_training')),
  assigned_on date not null default ((now() at time zone 'Europe/Zurich')::date),
  initial_used smallint not null default 0 check (initial_used between 0 and 10),
  attendance_dates date[] not null default '{}'::date[],
  used_sessions smallint generated always as ((initial_used + cardinality(attendance_dates))::smallint) stored,
  revision integer not null default 0 check (revision >= 0),
  created_at timestamptz not null default now(),
  constraint training_pass_capacity check (
    initial_used + cardinality(attendance_dates) between 0 and 10
    and coalesce(array_ndims(attendance_dates), 1) = 1
    and array_position(attendance_dates, null) is null
  )
);
create index training_passes_user_created_idx on public.training_passes (user_id, created_at desc);
alter table public.training_passes enable row level security;
revoke all on table public.training_passes from public, anon, authenticated;
grant select on table public.training_passes to authenticated;
grant insert (user_id, kind, assigned_on, initial_used) on table public.training_passes to authenticated;
grant update (initial_used, attendance_dates, revision) on table public.training_passes to authenticated;

create policy "training passes: owner or trainer reads" on public.training_passes
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_trainer()));
create policy "training passes: trainer assigns to client" on public.training_passes
  for insert to authenticated
  with check (
    (select private.is_trainer()) and exists (
      select 1 from public.profiles p where p.id = training_passes.user_id and p.role = 'client'
    )
  );
create policy "training passes: trainer records attendance" on public.training_passes
  for update to authenticated
  using ((select private.is_trainer()))
  with check ((select private.is_trainer()));

-- The stored counter is generated, not editable. Enforce real, nonfuture dates
-- and version increments even if a caller bypasses the UI.
create function private.validate_training_pass()
returns trigger language plpgsql security invoker set search_path = ''
as $$
declare
  today date := (pg_catalog.now() at time zone 'Europe/Zurich')::date;
begin
  if not pg_catalog.isfinite(new.assigned_on) or new.assigned_on > today then
    raise exception 'Assignment date cannot be in the future' using errcode = '22023';
  end if;
  if exists (
    select 1 from pg_catalog.unnest(new.attendance_dates) as d(day)
    where not pg_catalog.isfinite(d.day) or d.day > today
  ) then
    raise exception 'Attendance date cannot be in the future' using errcode = '22023';
  end if;
  if tg_op = 'UPDATE' and new.revision <> old.revision + 1 then
    raise exception 'Training pass version must increase by one' using errcode = '40001';
  end if;
  return new;
end;
$$;
revoke all on function private.validate_training_pass() from public, anon, authenticated;
create trigger training_pass_validate before insert or update on public.training_passes
  for each row execute function private.validate_training_pass();
comment on table public.training_passes is 'Trainer-managed non-recurring ten-session cards; each owner can read their own card only.';
comment on column public.training_passes.initial_used is 'Previously used sessions entered without individual dates when the card is assigned.';
comment on column public.training_passes.attendance_dates is 'Chronological entry order, one date for each logged session; multiple sessions on a day are permitted.';
comment on column public.training_passes.revision is 'Optimistic concurrency token for attendance changes.';
