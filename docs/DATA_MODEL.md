# Data model (for the developer taking this over)

The whole app state is **one JSON object `S`** loaded from `data.js` (`window.__SEED`) and saved back as a whole
with `PUT /api/state`. There is no database and no per-user authorization on the server (see README > Security).

## Shared state (`data/state.json`, visible to every user)

| Key | Meaning |
|---|---|
| `pin` | Manager login code (**plain text** — client-side check only) |
| `salesPin` | Optional "sales only" login code (empty = disabled) |
| `pay` | Global pay system: `base` (fixed salary), `rate` (% until target), `slabs[{from,rate}]`, `slabMode` (`pct` of target / `amt`), `slabApply` (`part` = only the part above the limit / `all`) |
| `cur`, `def`, `cm` | Quarter shown, default quarter for reps, default month index for reps |
| `quarters{name:{months[{n,t}],msl[],posm[],stands[],fuel[]}}` | Quarter templates (copied into each rep's plan) |
| `qid{newName: stableKey}` | Stable key kept when a quarter is renamed (local counters/photos use it) |
| `reps[]` | `{id,name,code,sup,pay?,plan{quarter:{months,msl,posm,stands,sp,spPen,adT,adPen,spBon,adBon,mslPen,fuel[]}},sales[{id,q,m,d,a}],cust[{id,name,phone,area,addr,note}],pros[]}` — `code` is the rep login code (plain text), `sup` = sales supervisor ("مدير مندوبين"), `m` = month index inside the quarter, `d` = `YYYY-MM-DD`, `a` = amount (IQD) |
| `areas[{g,a[]}]` | Fixed list of governorates/areas (Baghdad fully listed) — reps can only pick from it |
| `tasks[{id,title,note,kind,due,to,done,ts}]` | Manager tasks; `kind` = task / remind / warn; `to` = `"all"` or rep id |
| `anns[{id,text,img,to,ts}]` | Announcements (image is a base64 data URL) |
| `gift{thr,per,items[{n,img}]}` | Gift wheel: unlock threshold, period `q`/`m`, prizes |
| `mgrPhone`, `grpLink` | Manager WhatsApp number (international format, no `+`), WhatsApp group link |
| `ts` | Last save time (ms). The newest `ts` wins; the server checks it for conflicts |
| `mo4`, `cl1` | One-time migration flags (quarters now have 4 months; empty items removed) |

## Per-device data (NOT in `state.json`, stays on the rep's phone)

* `localStorage` `rd|<repId>|<key>`: MSL carton counters `msl:<quarterKey>:<month>:<itemId>`, stand/POSM counters,
  gift spin `spin:<quarterKey>:<Q|month>`, `pros` (prospects), `mycust` (customers added by the rep), `area:<date>`,
  `visit:<date>:<customerId>`, `tdone:<taskId>`, `annseen`.
* `localStorage` `kh_me` (remembered rep login), `kh_theme` (day/night).
* `IndexedDB` `reps_photos`: stand / ad-request photos.
* `sessionStorage`: `role`, `ui`, `tab`, `draft`, `cflt`, `files_off`.

Consequence: the manager cannot see a rep's MSL counts, photos, prospects, visits or task completions
except through the WhatsApp messages the app prepares. Moving these to the server is the main integration
task (e.g. Odoo) — see README > "Not implemented".

## Pay formula (js/app.js, `calc()` / `payOf()` / `penalties()`)

```
commission = min(sales, target) * rate%                       (until target)
           + sum over slabs of (sales inside the slab)* slab%  (slabApply = "part")
total = base + commission + fuel(manager) + MSL incentive + stand/ad bonuses
        - missing stand photos * spPen - missing ad requests * adPen - missing MSL cartons * mslPen
```
Slab limits are % of that month's target (`slabMode = "pct"`), so they follow each month's target automatically.
