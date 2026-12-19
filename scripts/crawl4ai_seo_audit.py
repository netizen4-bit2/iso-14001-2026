"""Optional Crawl4AI SEO & AI-visibility (GEO) audit for ems-nexus Pages.

Install extra: pip install -e .[crawl]
Runs with CacheMode.BYPASS (SSD-friendly: no persistent crawl cache).
"""
from __future__ import annotations

import asyncio
import json
import re

DEFAULT_URLS = [
    "https://netizen4-bit2.github.io/iso-14001-2026/",
    "https://netizen4-bit2.github.io/iso-14001-2026/tr/",
    "https://netizen4-bit2.github.io/iso-14001-2026/fr/",
    "https://netizen4-bit2.github.io/iso-14001-2026/de/",
    "https://netizen4-bit2.github.io/iso-14001-2026/llms.txt",
]


async def audit(urls: list[str] | None = None) -> dict:
    from crawl4ai import AsyncWebCrawler, BrowserConfig, CacheMode, CrawlerRunConfig

    targets = urls or DEFAULT_URLS
    report: dict[str, dict] = {}
    bcfg = BrowserConfig(headless=True, verbose=False)
    rcfg = CrawlerRunConfig(cache_mode=CacheMode.BYPASS, page_timeout=25000)

    async with AsyncWebCrawler(config=bcfg) as crawler:
        for url in targets:
            res = await crawler.arun(url=url, config=rcfg)
            if not res.success:
                report[url] = {"ok": False, "error": str(res.error_message)[:200]}
                continue
            md = str(res.markdown or "")
            raw_html = str(res.html or "")
            meta = res.metadata or {}
            report[url] = {
                "ok": True,
                "title": meta.get("title", ""),
                "has_description": bool(meta.get("description")),
                "hreflang_count": len(re.findall(r'rel=["\']alternate["\']\s+hreflang=', raw_html, re.I)),
                "has_jsonld": "application/ld+json" in raw_html.lower(),
                "has_llms_link": "llms.txt" in raw_html.lower() or url.endswith("llms.txt"),
                "markdown_len": len(md),
                "h1_h2_count": len(re.findall(r"^#{1,2}\s+", md, re.M)),
                "has_funding_links": ("opencollective.com/alpai" in raw_html.lower() or "opencollective.com/alpai" in md.lower())
                and ("patreon.com/netizen4_bit" in raw_html.lower() or "patreon.com/netizen4_bit" in md.lower()),
            }
    return report


def main() -> None:
    print(json.dumps(asyncio.run(audit()), ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
