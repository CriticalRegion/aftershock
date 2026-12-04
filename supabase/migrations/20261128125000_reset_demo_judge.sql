-- A pet mentioned on the live call sets households.pets (record_needs), so a demo reset has to
-- put the judge household back to its seed values. Same body as before plus the last-but-one line.
create or replace function reset_demo() returns void language sql as $$
  delete from briefings where true; delete from placements where true;
  delete from needs where true; delete from statuses where true;
  update rooms set status = 'free', held_by = null, hold_expires_at = null where true;
  update households set displaced = false where true;
  update households set pets = 0, has_transport = false where id = 'h003';
  update buildings set damaged = false where true;
$$;
