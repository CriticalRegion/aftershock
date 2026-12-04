-- Public bucket for briefing audio and video. Links are unguessable uuids; no resident names in file names.
insert into storage.buckets (id, name, public) values ('briefings', 'briefings', true) on conflict (id) do nothing;
