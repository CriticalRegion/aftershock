-- t12: a reunion video is a briefings row tied to a reunion instead of a placement.
alter table briefings alter column placement_id drop not null;
alter table briefings add column if not exists reunion_id uuid references reunions(id) on delete cascade;
