"""Halka açık sayfalardan özellik matrisi çıkarma (robots.txt'e saygılı, bellek içi önbellekli).

Arama: GOOGLE_CSE_KEY + GOOGLE_CSE_CX tanımlıysa Google Custom Search JSON API kullanılır.
Aksi halde yalnızca çağıranın verdiği `urls` taranır (veya `KNOWN_TARGETS` sabit listesi).
Sayfa içeriği saklanmaz; yalnızca anahtar kelime eşleşmeleri döner.
"""
from __future__ import annotations

import os
import re
import time
from typing import Callable
from urllib import robotparser
from urllib.parse import urlparse

import httpx

UA = "ems-nexus-bot/0.1 (+open-source research; respects robots.txt)"

# Özellik -> eşleşme desenleri (TR + EN + FR + DE)
FEATURES = {
    "iso14001": r"iso\s*14001|umweltmanagement|système de management environnemental|\bsme\b|\bums\b",
    "climate_lifecycle": r"iklim değişik|climate change|changement climatique|klimawandel|yaşam döngüsü|life[- ]cycle|cycle de vie|lebensweg",
    "risk_matrix": r"risk matri|5\s*[x×]\s*5|kinney|risikomatrix|matrice des risques",
    "waste_tracking": r"atık|waste|déchet|abfall",
    "ecbs_motat": r"e[çc]bs|motat|sıfır atık",
    "ghg_scope": r"scope\s*[123]|kapsam\s*[123]|ghg|sera gaz|ges\b|treibhausgas",
    "cbam_skdm": r"cbam|skdm|macf|sınırda karbon|ajustement carbone",
    "csrd_esrs": r"csrd|esrs",
    "vsme": r"vsme",
    "tsrs": r"tsrs|tfrs|s1\b|s2\b",
    "xbrl": r"xbrl",
    "capa": r"capa|d[öo]f|düzeltici|action corrective|korrekturmaßnahme",
    "api_mcp": r"\bapi\b|\bmcp\b|webhook",
    "open_source": r"open[- ]source|açık kaynak|github",
}

KNOWN_TARGETS = {
    "TR": {
        "CevreApp": "https://www.cevreapp.com/",
        "Orange Leaves Academy": "https://orangeleaves.com.tr/",
    },
    "EU": {
        "Quentic": "https://www.quentic.de/",
        "BlueKanGo": "https://www.bluekango.com/fr/",
        "TDC Sécurité": "https://www.tdc-securite.fr/",
        "Manglai": "https://www.manglai.io/",
        "LRQA": "https://www.lrqa.com/en/iso-14001/",
        "DQS Global": "https://www.dqsglobal.com/de-de/zertifizieren/iso-14001-zertifizierung",
    },
    "GITHUB": {
        "elevate-qcs": "https://github.com/elevate-qcs/iso-14001-2026-requirements",
        "ehs-dashboard": "https://github.com/Rmilburn1980/ehs-dashboard",
        "iso-navigator": "https://github.com/FilipposChemEng/ISO-Navigator-platform",
        "iso-agents": "https://github.com/edpauce/iso-agents",
        "SafetyMP": "https://github.com/SafetyMP/Autonomous-EHS-Management",
    },
}
# NOT: URL'ler başlangıç tahminidir; erişilemezse sonuçta 'error' ile işaretlenir.

Fetcher = Callable[[str], tuple[int, str]]
_cache: dict[str, tuple[float, dict]] = {}
_robots: dict[str, robotparser.RobotFileParser | None] = {}


def _http_fetch(url: str) -> tuple[int, str]:
    r = httpx.get(url, headers={"User-Agent": UA}, timeout=15, follow_redirects=True)
    return r.status_code, r.text


def allowed_by_robots(url: str, fetch: Fetcher = _http_fetch) -> bool:
    p = urlparse(url)
    base = f"{p.scheme}://{p.netloc}"
    if base not in _robots:
        rp = robotparser.RobotFileParser()
        try:
            code, body = fetch(base + "/robots.txt")
            if code == 200:
                rp.parse(body.splitlines())
            elif code in (401, 403):
                rp.disallow_all = True
            else:
                rp.allow_all = True
        except Exception:
            rp.allow_all = True  # robots.txt alınamadı: standart gereği izinli sayılır
        _robots[base] = rp
    return _robots[base].can_fetch(UA, url)


def analyze_page(html: str) -> dict:
    title = re.search(r"<title[^>]*>(.*?)</title>", html, re.I | re.S)
    text = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", html, flags=re.I | re.S)
    text = re.sub(r"<[^>]+>", " ", text).lower()
    found = {k: bool(re.search(p, text, re.I)) for k, p in FEATURES.items()}
    return {"title": (title.group(1).strip()[:120] if title else ""), "features": found}


def scan_url(url: str, fetch: Fetcher = _http_fetch, ttl: int = 3600) -> dict:
    now = time.time()
    if url in _cache and now - _cache[url][0] < ttl:
        return _cache[url][1]
    try:
        if not allowed_by_robots(url, fetch):
            res = {"url": url, "skipped": "robots.txt izin vermiyor"}
        else:
            code, body = fetch(url)
            res = {"url": url, "status": code, **(analyze_page(body) if code == 200 else {})}
    except Exception as e:  # ağ hatası vb.
        res = {"url": url, "error": f"{type(e).__name__}: {e}"}
    _cache[url] = (now, res)
    return res


def google_search(query: str, n: int = 5) -> list[str]:
    key, cx = os.environ.get("GOOGLE_CSE_KEY"), os.environ.get("GOOGLE_CSE_CX")
    if not (key and cx):
        return []
    r = httpx.get("https://www.googleapis.com/customsearch/v1",
                  params={"key": key, "cx": cx, "q": query, "num": min(n, 10)}, timeout=15)
    r.raise_for_status()
    return [it["link"] for it in r.json().get("items", [])]


def scan_public_competitors(query: str = "", region: str = "both",
                            urls: list[str] | None = None, fetch: Fetcher = _http_fetch) -> dict:
    targets = list(urls or [])
    if not targets:
        regs = ["TR", "EU"] if region.lower() == "both" else [region.upper()]
        targets = [u for r in regs for u in KNOWN_TARGETS.get(r, {}).values()]
        if query:
            targets += google_search(query)
    results = [scan_url(u, fetch) for u in targets]
    matrix = {r["url"]: r["features"] for r in results if "features" in r}
    return {"query": query, "region": region, "results": results, "feature_matrix": matrix,
            "note": "Yalnızca halka açık sayfalar; robots.txt'e uyuldu; içerik saklanmadı."}
