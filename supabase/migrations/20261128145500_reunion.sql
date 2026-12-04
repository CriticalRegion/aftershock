-- Reunion: a message a resident leaves for family (roll call) and a relative's search (call-in).
create table family_messages (
  id uuid primary key default gen_random_uuid(),
  resident_id text not null references residents(id),
  contact_name text not null default '',
  relationship text not null default '',
  message text not null default '',
  language text not null default 'en',
  at timestamptz not null default now()
);

create table reunions (
  id uuid primary key default gen_random_uuid(),
  resident_id text not null references residents(id),
  relative_name text not null default '',
  relative_language text not null default 'en',
  candidates jsonb not null default '[]'::jsonb,
  status text not null default 'pending' check (status in ('pending','confirmed','declined')),
  at timestamptz not null default now()
);

alter publication supabase_realtime add table family_messages, reunions;

grant select on family_messages, reunions to anon, authenticated;
grant all on family_messages, reunions to service_role;
alter table family_messages enable row level security;
alter table reunions enable row level security;
create policy read_all on family_messages for select using (true);
create policy read_all on reunions for select using (true);

-- Reset also clears reunion rows (same as the other demo tables).
create or replace function reset_demo() returns void language sql as $$
  delete from reunions where true; delete from family_messages where true;
  delete from briefings where true; delete from placements where true;
  delete from needs where true; delete from statuses where true;
  update rooms set status = 'free', held_by = null, hold_expires_at = null where true;
  update households set displaced = false where true;
  update households set pets = 0, has_transport = false where id = 'h003';
  update buildings set damaged = false where true;
$$;
