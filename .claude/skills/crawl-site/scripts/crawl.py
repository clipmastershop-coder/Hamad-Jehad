import asyncio, datetime, os, pathlib, re, sys
from crawl4ai import AsyncWebCrawler, BrowserConfig, CacheMode, CrawlerRunConfig

async def main(out, urls):
    out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    chrome = "/opt/pw-browsers/chromium"
    extra = {"browser_mode": "dedicated"}
    if os.path.exists(chrome):
        # Crawl4AI pins its own Playwright; point it at the browser that is already here.
        from playwright.async_api import BrowserType
        launch = BrowserType.launch
        async def patched(self, **k):
            k.pop("channel", None); k["executable_path"] = chrome
            return await launch(self, **k)
        BrowserType.launch = patched
    cfg = CrawlerRunConfig(check_robots_txt=True, cache_mode=CacheMode.BYPASS, page_timeout=30000, verbose=False,
                           excluded_tags=["script", "style", "noscript"])
    async with AsyncWebCrawler(config=BrowserConfig(headless=True, verbose=False, **extra)) as c:
        for i, u in enumerate(urls[:20]):
            if i: await asyncio.sleep(2)
            try: r = await c.arun(u, config=cfg)
            except Exception as e: print("FAIL", u, str(e)[:160]); continue
            text = str(r.markdown or "")
            if not r.success or (r.status_code or 200) >= 400: print("FAIL", u, r.status_code, (r.error_message or "")[:160]); continue
            f = out / (re.sub(r"\W+", "-", u.split("//")[-1]).strip("-")[:80] + ".md")
            f.write_text(f"Source: {u}\nRead: {datetime.date.today()}\n\n{text}"); print("OK", u, len(text), "chars ->", f)

if len(sys.argv) < 3: sys.exit("crawl.sh <out-folder> <url>...")
asyncio.run(main(sys.argv[1], sys.argv[2:]))
