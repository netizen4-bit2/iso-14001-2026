# ems-nexus — ISO 14001:2026 Gap-Analyse-Web-App & lokaler MCP-Server

<p align="center">
  <strong>Kostenloses Open-Source-Toolkit (Apache-2.0) für Umweltmanagementsysteme (UMS): browser-lokale DIN EN ISO 14001:2026 Web-App (Kapitel 4–10, 36 Anforderungen, Firmen-/Berater-Modus, Radardiagramm, Maßnahmenplan, Excel .xlsx) + lokaler Python-MCP-Server (13 Tools) für ALP Terminal, Antigravity, Claude Desktop &amp; Cursor.</strong>
</p>

<p align="center">
  <a href="README.md"><b>English 🇬🇧</b></a> • <a href="README.tr.md"><b>Türkçe 🇹🇷</b></a> • <a href="README.fr.md"><b>Français 🇫🇷</b></a> • <b>Deutsch 🇩🇪</b>
</p>

<p align="center">
  <a href="https://netizen4-bit2.github.io/iso-14001-2026/de/"><img src="https://img.shields.io/badge/Web_App-Öffnen-16A34A?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Web App"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Lizenz-Apache_2.0-blue.svg?style=for-the-badge" alt="Apache-2.0 Lizenz"></a>
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Unterstützen-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Open Collective"></a>
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Unterstützen-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon"></a>
  <a href="https://www.linkedin.com/in/nihatkasim"><img src="https://img.shields.io/badge/LinkedIn-Vernetzen-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
</p>

---

## 🌐 Mehrsprachige Web-App (100 % lokal im Browser)

* 🇩🇪 **[Deutsch — DIN EN ISO 14001:2026 Gap-Analyse (UMS)](https://netizen4-bit2.github.io/iso-14001-2026/de/)**
* 🇬🇧 **[English — ISO 14001:2026 GAP Analysis](https://netizen4-bit2.github.io/iso-14001-2026/)**
* 🇹🇷 **[Türkçe — TS EN ISO 14001:2026 GAP Analizi](https://netizen4-bit2.github.io/iso-14001-2026/tr/)**
* 🇫🇷 **[Français — Analyse d'écart ISO 14001:2026 (SME)](https://netizen4-bit2.github.io/iso-14001-2026/fr/)**
* 🤖 **KI- / LLM-Kontext:** [`llms.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms.txt) · [`llms-full.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms-full.txt) · [`sitemap.xml`](https://netizen4-bit2.github.io/iso-14001-2026/sitemap.xml)

Veröffentlicht am **15. April 2026** — Übergangsfrist 36 Monate (**14. April 2029** laut TÜV SÜD / IHK Lippe; **30. April 2029** laut QSI Türkiye mit Stichtag **31. Oktober 2027** für Erstzertifizierungen).

---

## 📊 GitHub- & Markt-Vergleich (Crawl4AI-geprüft)

16/18 öffentliche GitHub-Repos, SaaS-Plattformen, Beratungen und Zertifizierer wurden mit **Crawl4AI 0.9.5** analysiert ([`data/competitor_benchmark.json`](data/competitor_benchmark.json)): **ems-nexus** vereint als einziges **Apache-2.0**-Toolkit eine mehrsprachige Browser-Web-App (36 Anforderungen Kapitel 4–10, Radardiagramm, Excel `.xlsx`, 5×5 & Kinney, Scope 1–3) mit einem **lokalen 15-Tool-stdio-MCP-Server** (inkl. `check_mandatory_documented_info` und `generate_cb_submission_dossier` für echte `.docx` + 10-Blatt-`.xlsx` + `.zip` Zertifizierungspakete) für **ALP Terminal (`alpai`)**, **Antigravity**, **Claude Desktop** und **Cursor**.

---

## 💻 Installation & lokale MCP-Einrichtung

```bash
git clone https://github.com/netizen4-bit2/iso-14001-2026.git
cd iso-14001-2026
pip install -e .[dev]
pytest
```

```json
{
  "mcpServers": {
    "ems-nexus": {
      "command": "ems-mcp",
      "env": { "EMS_DB": ":memory:" }
    }
  }
}
```

* Agent-Skill enthalten: [`skills/iso14001-2026-ems/SKILL.md`](skills/iso14001-2026-ems/SKILL.md).
* Web-Dashboard: `ems-web` (`http://127.0.0.1:8000`) oder `docker compose up`.
* Optionaler Crawl4AI-SEO-Check: `pip install -e .[crawl]` → `python scripts/crawl4ai_seo_audit.py`.

---

## ⚠️ Hinweise & Grenzen

* Enthält keinen urheberrechtlich geschützten ISO-Normtext; Konformität stets anhand der offiziellen Norm prüfen.
* Emissionsfaktoren (`electricity_kwh`, `waste_landfill_kg`) sind Richtwerte — vor offiziellen CSRD-/VSME-/CBAM-/TSRS-Meldungen über `factor_override` ersetzen.

---

## ☕ Open-Source-Entwicklung unterstützen

<p align="center">
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Unterstützen-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Open Collective"></a>
  &nbsp;&nbsp;
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Unterstützen-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon"></a>
</p>

* 🌐 **Open Collective:** [opencollective.com/alpai](https://opencollective.com/alpai) · 💖 **Patreon:** [patreon.com/netizen4_bit](https://www.patreon.com/netizen4_bit) · 💼 **LinkedIn:** [linkedin.com/in/nihatkasim](https://www.linkedin.com/in/nihatkasim)

---

## 📄 Lizenz

**Apache-2.0** — siehe [LICENSE](LICENSE).
