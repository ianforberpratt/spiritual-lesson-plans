#!/bin/sh
# Static privacy check for /break-the-spell. The page promises nothing tapped or typed is saved or sent.
# Code search, not proof: pair it with scripts/test-break-the-spell.js (real browser).
#   sh scripts/check-break-the-spell-privacy.sh
cd "$(dirname "$0")/.." || exit 2
FILES="break-the-spell.html assets/js/break-the-spell.js assets/css/break-the-spell.css"
fail=0
bad() { echo "FAIL: $1"; fail=1; }
PAT='localStorage|sessionStorage|indexedDB|openDatabase|caches\.|document\.cookie|cookieStore|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|navigator\.clipboard|<form|\.submit\(|FormData|gtag|dataLayer|analytics|cloudflareinsights|beacon|hotjar|fullstory|logrocket|mouseflow|posthog|mixpanel|sentry|bugsnag|datadog|onerror|unhandledrejection|serviceWorker|history\.(push|replace)State|location\.(hash|search)\s*='
for f in $FILES; do
  if grep -n -i -E "$PAT" "$f"; then bad "$f uses a forbidden API or vendor (matches above)"; fi
  if grep -n -E '(^|[^.A-Za-z_])(alert|confirm|prompt)\(' "$f"; then bad "$f uses a browser dialog"; fi
done
if grep -n -E '<script[^>]*src=' break-the-spell.html | grep -v -E 'src="/assets/js/break-the-spell\.js"'; then bad "break-the-spell.html loads a script other than break-the-spell.js"; fi
if grep -n -E 'src="https?://|href="https?://' break-the-spell.html | grep -v -E 'fonts\.(googleapis|gstatic)\.com|creativecommons\.org|spirituallessonplans\.org'; then bad "break-the-spell.html references an unexpected third-party host"; fi
if grep -n -o -E "https?://[^'\" )]+" assets/js/break-the-spell.js | grep -v -E 'https://www\.spirituallessonplans\.org/break-the-spell'; then bad "break-the-spell.js references an unexpected URL"; fi
[ "$fail" -eq 0 ] && echo "OK: break-the-spell privacy code check passed"
exit $fail
