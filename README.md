# Unfolding Good (formerly Spiritual Lesson Plans)

*Raising and mentoring young people from what's already true: each one is whole, loved, and unfolding.* Served at [unfoldinggood.org](https://www.unfoldinggood.org); every
spirituallessonplans.org URL 301-redirects to the same path there (host redirects at the top of
`vercel.json`; keep that domain registered and attached to the Vercel project). A free, open resource
of interactive spiritual lesson plans for anyone mentoring young people, rooted in Christian Science
and open to every faith background. No accounts, no donations, no organization behind it.

## Stack

Plain HTML/CSS/JS, no build step, no framework. Deployed to [Vercel](https://vercel.com) as a static
site with clean URLs (see `vercel.json`).

## Structure

```
index.html            Home
parents/screens.html    /parents/screens (Screens & anxiety toolkit: Spot the Hooks game, When the pull hits pause practice, 7-day Algorithm Reset, age-based conversation scripts, family tech plan builder with print, more-help section; JS assets/js/screens.js, CSS sc-* in assets/css/parents.css; stores nothing)
parents/at-odds.html    /parents/at-odds (Feeling at odds at home: Fixer or friend? listening game, Before you respond pause, 7-day good-finding week, scripts for sibling and parent moments, family peace plan; shares assets/js/screens.js)
parents/open-door.html  /parents/open-door (Exploring spiritual ideas with kids who are unsure: Look again cards, bridges from the visible, questions by age, a week of noticing, family wonder agreements; shares assets/js/screens.js)
assets/js/rooms.js     Shared by all four parent pages: threshold lights (.th, "one evening in one house": a line drawing, a time and place, one line from the parent, mentor or social worker), one-moment-three-ways viewer, and the play pieces (build the stickiest app, sit in every chair, let them interview you). Words live in the HTML; works without JS; stores nothing. These pages speak in first person, unnamed: never add a personal story unless the author supplied it
right-now.html          /right-now (crisis page linked from every page by the "Help right now" button, .now-btn in assets/css/right-now.css: say this, do this, reach a real person. No analytics, storage, web fonts or other third-party requests; works without JS. Recheck every number at its source at least twice a year; the date is in the page comment. New pages need the stylesheet link and the button)
parents.html            /parents (Unfolding Good parenting hub: five starting points, filterable "What's going on at home?" cards linking to lessons, parent-circle guide; own CSS/JS (assets/css/parents.css, assets/js/parents.js, pp-*); stores nothing)
lessons.html           /lessons
for-mentors.html        /for-mentors
what-we-believe.html    /what-we-believe
about.html              /about
not-broken.html         /not-broken (standalone interactive, linked from /for-you; the third practice in the Put It to Work switcher)
put-it-to-work.html     /put-it-to-work (standalone interactive, linked from /for-you)
put-it-to-work/alongside.html  /put-it-to-work/alongside (standalone interactive: mental-health practice, evergreen, indexed; mounts in a shadow root; stores nothing; same privacy rules as /put-it-to-work)
dimmer.html            /dimmer (three-minute interactive on the numb middle; ends with a "Your Dimmer Settings" card; own CSS/JS (assets/css/dimmer.css, assets/js/dimmer.js); stores nothing, noindex, not in nav or sitemap, linked from /for-you; OG image assets/img/og-dimmer.png; checks: scripts/check-dimmer-privacy.sh and scripts/test-dimmer.js. To make it findable: swap the robots meta in dimmer.html, add it to sitemap.xml and llms.txt)
alongside.html          /alongside (standalone phone lab for the Alongside Sunday school lesson; self-contained, stores nothing, noindex, not linked from nav)
put-it-to-work/three-degrees.html /put-it-to-work/three-degrees (301 from the old /three-degrees in vercel.json; standalone page on the three degrees: video (assets/video/no-retrograde-step.mp4, web copy of the final cut, plus its poster), the zigzag and no-retrograde passages, four cases, a "your own it-felt-fixed" box that stores nothing; no analytics or site-wide scripts, same privacy rule as /put-it-to-work; linked from /for-you)
break-the-spell.html   /break-the-spell (standalone phone game, linked from /for-you, indexed: Ray, a gender-neutral little sun, and the Loop; four spells x five moves, each move a step of a Christian Science treatment, with Bible background and a words glossary; Your Spell (player-written), planks/bridge, Spotlight round, medals, finale and Spellbreaker card; solo or group mode (roles rotate, nothing syncs); own CSS/JS (assets/css/break-the-spell.css, assets/js/break-the-spell.js); stores nothing; printable primer in assets/materials/break-the-spell/; checks: scripts/check-break-the-spell-privacy.sh and scripts/test-break-the-spell.js)
couples-worksheet.html /couples-worksheet (quick tick-box check-in for couples (20 ticks): who carries more of Doing/Thinking/Feeling, how much they share (affection, intimacy, talks...), live chart, short and longer shareable PNGs, love-framed read-first pop-ups, Save as PDF, Email to myself, separate feedback box; self-contained, stores nothing, noindex, not linked from nav, not in the sitemap; test: scripts/test-couples-checkin-privacy.js)
couples-worksheet-deeper.html /couples-worksheet-deeper (the long ten-part worksheet; same privacy rules; test: scripts/test-couples-worksheet-privacy.js)
workshop.html          /workshop (advert + interest form for the sharing workshop, from the workshop concept one-pager; in development, so unlisted: noindex meta + X-Robots-Tag in vercel.json, not in nav/sitemap/llms.txt. Own CSS (assets/css/workshop.css, ws-*) and JS (assets/js/workshop.js). The form posts to api/workshop-interest.js, which emails each response via Resend (same RESEND_API_KEY / NOTIFY_TO / NOTIFY_FROM as api/feedback.js) and stores nothing. To launch it: drop the noindex meta and header, add it to the sitemap and nav)
assets/js/lesson-finder.js  Homepage "Tell us what's going on" finder (Feature 2 of claude/feature-spec-topic-browse-quick-suggest.md). Reads assets/data/lessons-manifest.json; never surfaces sensitive-topics as a result; fallbacks only reach one age group older, and only to unflagged bands
this-week.html         /this-week ("an idea for Sunday School teachers this week"): GENERATED by scripts/build-this-week.pl from the newest content/this-week/YYYY-MM-DD.json, which names that week's Bible Lesson subject and the lesson that pairs with it. The same script adds a banner (deliberately nothing on the homepage or /lessons, which are for everyone) on each page of the featured lesson, each with a Share button (assets/js/share.js: native share sheet on phones, otherwise copy/email/text/WhatsApp/Facebook links; nothing third-party loads). build-lessons.pl runs it at the end of every build. Weekly routine: add one JSON file (see content/this-week/README.md), run perl scripts/build-lessons.pl, push. Cite Bible Lesson references and short quotes only; the lesson's full text is copyrighted
404.html
assets/css/style.css   Shared styles (palette + components)
assets/js/main.js      Nav toggle + scroll-reveal
assets/js/put-it-to-work.js   Engine for /put-it-to-work (loads a case file; stores nothing)
assets/css/put-it-to-work.css Page styles for /put-it-to-work (loaded after style.css; all classes are piw-*)
content/put-it-to-work/       Case files (JSON). Add a case = add a file, no rebuild
assets/img/            Original SVG illustrations
```

Internal links are root-absolute and extensionless (`/lessons`, not `/lessons.html`) — `vercel.json`
sets `cleanUrls: true`, so linking with the extension would 404.

## Building lessons

    perl scripts/build-lessons.pl && perl scripts/build-text-handouts.pl <slug>

Run it in a clone with full git history (`git fetch --unshallow` if needed): page dates, the
sitemap's lastmod and "Updated" lines all come from `git log`, and a shallow clone makes every
older lesson look newly published.

## Local preview

No Node/Python required. From the project root:

```
perl scripts/serve.pl . 8099
```

Then open `http://127.0.0.1:8099/`. (`scripts/serve.pl` is a tiny zero-dependency
static server that mirrors Vercel's clean URLs; it only ever reads files.)

## Hero video

The homepage hero is built to show a background video (`assets/hero-video.mp4`, lazy-loaded,
same pattern as thetiesfoundation.org's hero), but no video file has been supplied yet — the
original SVG illustration (`assets/img/hero-sunrise.svg`) is used as the `poster` and displays
as a static fallback until a real clip is added. Drop a licensed/owned MP4 at that path and it
starts playing automatically; no other changes needed.

## Put It to Work (privacy-critical)

`/put-it-to-work` promises visitors that nothing they type is saved or sent. It loads no site-wide
script (no `main.js`, no feedback widget, no language switcher) and no analytics beacon, on purpose. It does
use the site's look (nav, footer, `style.css`, fonts); only the behavior scripts are left out, and the page
carries its own tiny menu toggle. Keep it that way, and
run both checks after any change to `put-it-to-work.html`, `assets/js/put-it-to-work.js`, or a case file:

```
sh scripts/check-put-it-to-work-privacy.sh                       # code search
perl scripts/serve.pl . 8099 &                                    # then, with Playwright installed:
NODE_PATH=$(npm root -g) node scripts/test-put-it-to-work-privacy.js   # real browser: network, storage, cookies
```

A new case is a JSON file in `content/put-it-to-work/` (see `leo-and-mia.json` for the shape); the page
loads `?case=<id>`, defaulting to `leo-and-mia`. A case's optional `why` block is the opening screen
(why the exercise exists, and its learning goals); a case without one starts at the intro. The page makes one plain GET for that file at load.

## Analytics

The site uses **Cloudflare Web Analytics**, not Google Analytics — on purpose.

Cloudflare's beacon is cookieless: no cookies, no fingerprinting, no IP storage, no cross-site
tracking, and therefore no consent banner needed. That keeps the promises the site makes on
every page true — the cookie notice says *"This site does not track you"* and `about.html` says
*"No data collected about you or the young people you mentor."* The audience skews young, which
also makes a cookie-setting tracker (GA4 and similar) a COPPA problem.

The beacon is one `<script>` per page: added by `scripts/build-lessons.pl` → `footer_html()` for
every generated lesson/topic page, and hand-placed before `</body>` on the six static pages
(`index`, `lessons`, `for-mentors`, `what-we-believe`, `about`, `404`). It is deliberately **not**
on the print-only handout pages under `assets/materials/`.

If Google Analytics (or any cookie-setting analytics) is ever genuinely needed, it has to ship
together with: a real Accept/Decline consent banner, the tag firing only after consent, and the
`about.html` "no data collected" line reworded first.

## License

Lesson content is [CC BY-SA 4.0](LICENSE.md) — free to use and adapt, including commercially, as
long as you credit and share alike.
