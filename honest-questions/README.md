# Honest Questions CS

A standalone, unlisted series page. Self-contained: its own stylesheet, script, and data. Nothing is
imported from, or linked to, the lesson plans site.

## Publish an installment (one simple edit, no rebuild)

1. Write the post body as plain HTML in `posts/1.html` (or `2`, `3`). Paragraphs, `<h3>`, `<blockquote>`,
   and `<figure>` (for charts/SVG/images) all have styles. See `style.css`, "Room for charts".
2. Put its title in `series.json` (`"title"`).
3. Done. It appears on its own at the scheduled `publishAt` time (6 PM Central). Before that time it
   stays "Coming soon," even if the file is already deployed. The "N of 4 live" bar updates itself.

Put chart images in `posts/` or an `assets/` folder inside this folder, so the page stays portable.

## Check the schedule without waiting

- `index.html?asof=2026-11-24T19:00:00-06:00` shows the page as of that moment.
- `index.html?asof=all` shows everything whose file exists.

## Settings in `series.json`

- `feedbackEndpoint`: where the anonymous feedback box posts. Now `/api/feedback`, the lesson plans site's email function, so the destination address stays on the server and is never on this page. Blank = box hidden. On its own domain that path will not exist: point this at a function on the new project, or an absolute URL (which would need CORS).


## Nothing is counted

This page loads no analytics, no cookies and no third-party scripts, by design: the site promises it does not
track readers, and this page keeps that promise. Reach is measured by replies, shares and the feedback box.

## Unlisted

`noindex, nofollow` meta tag in `index.html`, `robots.txt` in this folder, an `X-Robots-Tag` header, and it
is not in any sitemap. To open it up later, remove those.

## Moving to its own domain (honestquestionscs.org)

Deploy this folder as the root of its own site (`vercel.json` here carries the noindex header).
Nothing needs rewriting; all paths are relative.

## Reader tools (added Nov 22)

- **Per-post pages with their own link card:** `p/preview.html`, `p/1.html`, `p/2.html`, `p/3.html` and
  matching `og-*.png` cards. Sharing a post uses `/p/<id>` so Facebook shows that post's own title and card,
  then sends readers to the series page. If you change a title in `series.json`, the matching `p/*.html` and
  `og-*.png` need regenerating (ask Claude). They carry the full address of the current host in their tags.
- **Add to calendar** (on Coming soon cards): builds an `.ics` file on the reader's device, 6 PM Central.
- **Share, reading-time, jump links, reading-progress line.** (The browser robot-voice "Listen" button was removed; a recorded reading shows its own player.)
- **Publishing a post** is still one file: add `posts/N.html` (it appears at its scheduled time).

## Audio reading of a post

Drop `posts/<id>.mp3` (for example `posts/1.mp3`) next to the post and a "Listen to this post, read aloud" player
appears under its title (it replaces the browser read-aloud button). No counting, nothing loads until someone
presses play. Clean a recording first so no name or tags travel with it:

```
ffmpeg -i recording.m4a -map_metadata -1 -fflags +bitexact -flags:a +bitexact -ac 1 -b:a 80k posts/1.mp3
```

## Table Questions card

`table-questions.html` is a one-page printable card (Honor, Welcome, Build, plus ground rules). It has its own
styles, no scripts beyond a print button, and prints on one US Letter page. Part 3 links to it. Links inside a
post can use `data-hq="path"` so they resolve from this folder wherever the page is hosted.

## Navigation (added for the follow-up)

- **In this series** (the map in the masthead) lists every post with its state: Start here, New, Read, Coming.
- A compact bar appears once the map scrolls away. It shows where you are ("Part 2 of 3"), how far through
  that post you are, and an **All posts** button that opens the same list (a bottom sheet on phones).
- Wide screens also get the list as a sidebar, with the current post highlighted.
- Every post ends with Previous / Next links, or "You're caught up" on the newest one.
- "Read" and "where you left off" are kept in the reader's own browser (localStorage) and never sent anywhere.

## Follow-ups

A follow-up is an installment with `"kind": "followup"` in `series.json`. It appears under **After the series**,
lights the keystone above the bridge, and stays completely hidden (no teaser) until its `publishAt` time,
unless `"teaser": true` is set. Body: `posts/<id>.html`. Share link: `p/<id>.html`. Link image: `og-<id>.png`.
