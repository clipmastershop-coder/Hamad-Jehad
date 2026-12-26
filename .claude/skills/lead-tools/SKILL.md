---
name: lead-tools
description: Pick and run the right tool to find local businesses and their public contact details - Overpass (OpenStreetMap), Google Places, Hunter.io, Firecrawl, Crawl4AI, Crawlee, Playwright. Use for "دورلي على شركات", "طلعلي صالونات بمدينة", "إيميلات شركات", "قائمة عملاء محتملين", "اسحب بيانات موقع". For a large Google Maps list use google-maps-scraper.
---

# Lead tools

| Need | Tool | Key |
|---|---|---|
| Businesses in an area, free | Overpass API, `overpass-api.de` | none |
| Official Google business data | Places API (New), `places.googleapis.com` | header `X-Goog-Api-Key`, billed |
| Website to clean text, free | Crawl4AI | none |
| Website to clean text, hosted | Firecrawl, `api.firecrawl.dev` | Bearer, uses credits |
| Company emails and verification | Hunter.io, `api.hunter.io` | header `X-API-KEY`, uses credits |
| Many pages of static HTML | Crawlee `CheerioCrawler` | none |
| Clicks, forms, JavaScript pages | Playwright | none |

Start with the free tools. Say what a paid call will cost and get a yes before the first one.

## Where things are
- Python (Crawl4AI, Firecrawl SDK): `/opt/lead-tools/venv/bin/python`
- Crawlee: `/opt/lead-tools/node_modules`. It is ESM only, so run the `.mjs` script from inside `/opt/lead-tools`.
- The environment's setup script installs both. If `/opt/lead-tools` is missing:

```bash
mkdir -p /opt/lead-tools && cd /opt/lead-tools
python3 -m venv venv && ./venv/bin/pip install -q crawl4ai firecrawl-py playwright==1.63.0
npm init -y >/dev/null && npm install --silent crawlee
```

The Python Playwright version must match the pre-installed browser (`node -p "require('playwright/package.json').version"`).
Crawl4AI can report "blocked" on a very short page although `result.markdown` holds the text: check the text too.

## Keys
Never ask for a key in chat and never write one to a file. Request it with the `request_credential` tool; the proxy adds it to requests for that host.

## Overpass example
Salons within 1.5 km of a point:

```bash
curl -sS https://overpass-api.de/api/interpreter --data-urlencode \
  'data=[out:json][timeout:25];nwr["shop"="hairdresser"](around:1500,52.52,13.405);out center tags;'
```

Tags to read: `name`, `phone` or `contact:phone`, `email` or `contact:email`, `website`, `addr:*`.

## Rules
- Save result files outside the repository or in the scratchpad: the repository is public, so leads are never committed.
- Collect business contact details only, not private people. Keep the source and date of each row.
- Respect robots.txt and keep the request rate low.
- Finding leads is not permission to message them. Sending needs the owner's yes, and cold email rules differ by country (Germany is strict).
