-- the household confirms on a call that they understood the placement
-- and can get there. Written only by the record_ack Edge Function (service role).
-- acknowledged_at stays null unless both answers were yes; ack_note holds what they said.
alter table placements
  add column if not exists acknowledged_at timestamptz,
  add column if not exists ack_note text;
