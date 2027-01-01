// Rep data API for the reps dashboard (Supabase Edge Function "repdata", verify_jwt = false).
// Everything a rep produces on his phone (prospects, done tasks, MSL counts, own customers, spin, photos...) is
// synced here so the manager sees it. POST JSON {op, ...}:
//   rep auth (body.rep + body.code, checked against the reps stored in app_state):
//     pull  {rep, code, since}  -> {items:[{k,v,ts}], photos:[...], more}
//     push  {rep, code, items:[{k,v,ts}], photos:[...], del:[sid]}
//   manager auth (header X-Write-Token, same token as the state function):
//     all   {}          -> {items:[{rep,k,v,ts}], photos:[meta, no image]}
//     photos {rep, mk}  -> {photos:[with image]}
// Tables: rep_data(rep_id,k,v,ts), rep_photos(...). RLS on, no policies: only this function reads/writes.
// Full source is deployed on Supabase as the function "repdata" (v1); see docs/SYNC.md.
