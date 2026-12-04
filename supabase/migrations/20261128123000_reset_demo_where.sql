-- Supabase rejects DELETE/UPDATE without a WHERE clause (pg-safeupdate), so the reset
-- needs explicit "where true".
create or replace function reset_demo() returns void language sql as $$
  delete from briefings where true; delete from placements where true;
  delete from needs where true; delete from statuses where true;
  update rooms set status = 'free', held_by = null, hold_expires_at = null where true;
  update households set displaced = false where true;
  update buildings set damaged = false where true;
$$;
