# GA4 for the weekly growth dashboard

What the site sends, what you must set up by hand in GA4, and how to check each event. No user-facing copy or design was changed.

## Events

| Event | Fires when | Params |
|---|---|---|
| `sign_up` | A new account is created (email form at submit; OAuth / magic link / auto-confirm when the first session starts, if the account is under 2 minutes old). Once per account. | `method`, `utm_*`, `ref` |
| `plan_created` | A trip is generated (next to `itinerary_generated`; not for regenerations or cache restores) | `logged_in` (true/false), `trip_id`, `ref`, `utm_*` |
| `booking_click` | Any outbound booking/affiliate click. Fires **alongside** the older `affiliate_clicked`, `partner_link_click` and `planner_hotel_clicked`, which are unchanged | `category` (hotel, activity, restaurant, transport, other), `destination_domain`, `surface`, `ref`, `utm_*` |
| `guide_open` | A `/guia/*` page loads with a valid `?ref=<code>`, once per load | `ref`, `guide`, `utm_*` |

`ref` on `plan_created` is the guide ref of the session, or the partner stamped by a co-branded guide (`lagom_ref`, without `host:`).

## Attribution

- `utm_source`, `utm_medium`, `utm_campaign` and `ref` are read from the landing URL and kept in sessionStorage for the session (`lib/analytics/session-attribution.ts`). A new URL with UTMs replaces them.
- `?ref=<code>` counts **only on `/guia/*`**. With no UTM it becomes `utm_source=<code>`, `utm_medium=partner_guide`. On those page_views the site also sends `campaign_source` / `campaign_medium`, so Acquisition reports show the code as source and `partner_guide` as medium.
- Tagged links: `buildShareLink()` in `lib/analytics/share-links.ts` (channels: hotel, operator, instagram, substack, email, whatsapp).

```ts
buildShareLink({ channel: 'instagram', campaign: 'mundial-cdmx' })
// https://www.lagomplan.com/?utm_source=instagram&utm_medium=social&utm_campaign=mundial-cdmx
buildShareLink({ channel: 'hotel', path: '/guia/cdmx/condesa', ref: 'hotel-x' })
// https://www.lagomplan.com/guia/cdmx/condesa?ref=hotel-x
```

| Channel | utm_source | utm_medium |
|---|---|---|
| instagram | instagram | social |
| substack | substack | newsletter |
| email | email | email |
| whatsapp | whatsapp | messaging |
| hotel / operator | the `ref` code | partner_guide (derived on /guia pages) |

## Clean data

- **Internal traffic:** open any page with `?internal=1` once per browser/device. Every later GA hit from it carries `traffic_type=internal`. `?internal=0` clears it. Flag is in localStorage (`lagomplan-internal`).
- **Bots:** crawlers and link-preview fetchers that run JS (WhatsApp, Slack, Facebook, Telegram, Discord, Skype, LinkedIn, Twitter, Pinterest, Googlebot and any UA containing bot/crawl/spider/preview) never send GA hits. Headless test browsers are not excluded on purpose.
- Consent Mode is unchanged: events from visitors who have not accepted analytics are still subject to the existing `analytics_storage` default.

## What you must do by hand in GA4

1. **Key events** (Admin → Data display → Events): mark `sign_up`, `plan_created` and `booking_click` as key events. They only appear in the list after the event has been received once, so trigger each one first (see below).
2. **Internal-traffic filter** (Admin → Data collection and modification → Data filters → Create filter → Internal traffic):
   - Filter name: `Internal traffic (traffic_type)`; the built-in rule uses the parameter `traffic_type` with the value `internal`. If your property still has the older "define internal traffic" rule list, leave it; this filter reads the event parameter.
   - Parameter value: `internal`.
   - Start it as **Testing**, check in Explore / DebugView that internal hits are tagged `Internal Traffic`, then switch it to **Active**.
3. **Custom dimensions** (Admin → Data display → Custom definitions → Create custom dimension, scope **Event**), so the params can be used in reports: `category`, `destination_domain`, `logged_in`, `ref`, `utm_source`, `utm_medium`, `utm_campaign`, `surface`, `guide`. (GA only starts collecting a custom dimension after it is created.)
4. Optional: in the Data stream's *Configure tag settings → Define internal traffic* nothing is needed; the site does it with the parameter.

## Testing in DebugView

Open GA4 → Admin → DebugView. Enable debug for your browser (Chrome: GA Debugger extension, or `window.lagomplanAnalytics.debug.enable()` / `?analytics_debug=1` in the console logs every event on the page). Accept analytics in the cookie banner first. Add `?internal=0` if your browser was flagged.

- **sign_up:** create a new account (email) or sign in with a brand-new Google account. DebugView shows `sign_up` with `method`. Signing in again with the same account must NOT send it again.
- **plan_created:** generate a trip in the planner. Shows `plan_created` with `logged_in` true/false next to `itinerary_generated`. To see `ref`, first open `/guia/cdmx/condesa?ref=test-demo`, then go to the planner in the same tab.
- **booking_click:** click Book on a hotel or tour. Shows `booking_click` with `category` and `destination_domain`, next to `affiliate_clicked` / `partner_link_click`.
- **guide_open:** open `/guia/cdmx/condesa?ref=test-demo`. Shows `guide_open` with `ref=test-demo` and a `page_view` with source `test-demo`, medium `partner_guide`.
- **Internal flag:** visit `/?internal=1`, then do any event: its parameters include `traffic_type: internal`. `/?internal=0` removes it.
- **Bots:** nothing to do in DebugView; a WhatsApp/Slack preview of a link must not appear in Realtime.

Use ref codes starting with `test-` so the guide opens stay out of the main `/admin/aperturas` list.
