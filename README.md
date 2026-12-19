# ems-nexus — ISO 14001:2026 Transition Toolkit & Local MCP Server

<p align="center">
  <strong>Free, open-source (Apache-2.0) Environmental Management System (EMS) toolkit for the ISO 14001:2015 → ISO 14001:2026 transition: browser-local gap analysis, L-Type 5×5 &amp; Kinney risk scoring, Scope 1–3 CO₂e estimation, Starlette web dashboard, and a local Python stdio MCP server.</strong>
</p>

<p align="center">
  <b>English 🇬🇧</b> • <a href="README.tr.md"><b>Türkçe 🇹🇷</b></a> • <a href="README.fr.md"><b>Français 🇫🇷</b></a> • <a href="README.de.md"><b>Deutsch 🇩🇪</b></a>
</p>

<p align="center">
  <a href="https://netizen4-bit2.github.io/iso-14001-2026/"><img src="https://img.shields.io/badge/Live_Web_App-Open_Demo-16A34A?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Live Web App"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-blue.svg?style=for-the-badge" alt="Apache-2.0 License"></a>
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Support-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Open Collective"></a>
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Support-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon"></a>
  <a href="https://www.linkedin.com/in/nihatkasim"><img src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
</p>

---

## 🌐 Live Multilingual Web Demo (Zero Server, 100% Browser-Local)

* 🇬🇧 **[English — Launch ISO 14001:2026 Gap Analysis](https://netizen4-bit2.github.io/iso-14001-2026/)**
* 🇹🇷 **[Türkçe — TS EN ISO 14001:2026 Boşluk Analizi](https://netizen4-bit2.github.io/iso-14001-2026/tr/)**
* 🇫🇷 **[Français — Analyse d'écart ISO 14001:2026 (SME)](https://netizen4-bit2.github.io/iso-14001-2026/fr/)**
* 🇩🇪 **[Deutsch — DIN EN ISO 14001:2026 Gap-Analyse (UMS)](https://netizen4-bit2.github.io/iso-14001-2026/de/)**
* 🤖 **AI / LLM Context:** [`llms.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms.txt) · [`llms-full.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms-full.txt) · [`sitemap.xml`](https://netizen4-bit2.github.io/iso-14001-2026/sitemap.xml)

All interactive gap analysis responses remain strictly in your browser's `localStorage` with zero backend uploads and zero telemetry.

---

## 🎯 Why ems-nexus?

**ISO 14001:2026** was published on **15 April 2026**, initiating a 36-month transition period from ISO 14001:2015:

* **Initial certification cutoff:** **31 October 2027** (cited in QSI Türkiye transition notice).
* **End of transition period:** **April 2029** — public certification body summaries cite **30 April 2029** (QSI Türkiye) or **14 April 2029** (TÜV SÜD / IHK Lippe, 36 months after 15 April 2026). Always verify your exact deadline with your accredited certification body.

`ems-nexus` provides a lightweight, local-first, dual-region (**Türkiye & European Union**) alternative to expensive closed SaaS suites: one shared Python core powering both a **web reporting panel** and a **local stdio MCP server** for AI agents (Antigravity, Claude Desktop, Cursor, ALP Terminal).

---

## 📊 Key ISO 14001:2015 → 2026 Focus Areas (Original Summaries)

| Clause | Change | Weight | Focus Area | Verification |
| :--- | :--- | :---: | :--- | :--- |
| **4.1** | extended | 3 | Climate change relevance evaluation alongside biodiversity, pollution levels, and resource availability. | `verified` (secondary) |
| **4.2** | extended | 2 | Climate- and environment-related needs and expectations of interested parties. | `verified` (secondary) |
| **4.3** | extended | 2 | Realistic EMS scope boundaries applying a life-cycle perspective without unjustified exclusions. | `partially_verified` |
| **6.1.2** | strengthened | 3 | Strengthened life-cycle perspective when identifying environmental aspects (sourcing → end-of-life). | `verified` (secondary) |
| **6.3** | **new** | 3 | Structured planning and management of changes affecting the EMS. | `verified` (secondary) |
| **8.1** | extended | 2 | Operational control broadened to externally provided processes, products, and services. | `verified` (secondary) |
| **9.2** | clarified | 1 | Clear internal audit objectives, scope, criteria, and documented audit program expectations. | `partially_verified` |

*No copyrighted ISO standard text is included. Always verify compliance against an officially purchased copy of ISO 14001:2026.*

---

## 🏗️ Architecture

```text
core/ems_core/    iso2026 (gap + timeline) · risk (5×5, Kinney) · ghg (Scope 1–3, waste codes) · scan · evidence · db
mcp-server/       Local stdio MCP server (compatible with mcp 1.x FastMCP & mcp 2.x MCPServer)
web-app/          Starlette + Jinja2 reporting dashboard (JSON / Markdown / Print-PDF)
docs/             Multilingual GitHub Pages site (EN / TR / FR / DE) + llms.txt + sitemap.xml + robots.txt
scripts/          Optional Crawl4AI SEO & AI-visibility audit utility (no disk cache)
.agents/          Antigravity workspace MCP configuration
.github/          FUNDING.yml (Open Collective & Patreon)
```

* **SSD-friendly default:** SQLite runs in `:memory:` by default; set `EMS_DB=data/ems.db` for persistence.

---

## 🧰 10 Local MCP Tools (`ems-mcp`)

| Tool | Purpose |
| :--- | :--- |
| `check_iso_2026_gap` | Weighted readiness score & prioritized gaps across critical ISO 14001:2026 focus clauses. |
| `set_clause_status` | Save `implemented` / `partial` / `missing` status and audit notes. |
| `get_transition_timeline` | Days remaining to 31 Oct 2027 and 30 Apr 2029. |
| `assess_risk` | L-Type 5×5 or Kinney (W.T. Fine) environmental aspect risk score. |
| `calculate_waste_and_emissions` | Scope 1–2–3 CO₂e estimate (custom factor overrides supported) + sample waste lookup. |
| `add_waste_record` | Add EWL / TR waste code entry with hazardous flag and route hint. |
| `add_capa` | Log CAPA (DÖF) findings with clause, owner, and due date. |
| `generate_audit_evidence_pack` | Internal audit & management review pack in Markdown or JSON. |
| `scan_public_competitors` | `robots.txt`-compliant public feature-matrix scanner (in-memory cache; optional Google CSE). |
| `list_benchmark_targets` | Seed TR & EU benchmark software target list. |

---

## 💻 Quick Installation

```bash
git clone https://github.com/netizen4-bit2/iso-14001-2026.git
cd iso-14001-2026
pip install -e .[dev]
pytest      # run test suite
ems-web     # http://127.0.0.1:8000
ems-mcp     # stdio MCP server
```

Docker: `docker compose up`. Optional live search env vars: `GOOGLE_CSE_KEY`, `GOOGLE_CSE_CX`.  
Optional Crawl4AI SEO audit: `pip install -e .[crawl]` and `python scripts/crawl4ai_seo_audit.py`.

---

## ❓ FAQ

**Does ems-nexus contain copyrighted ISO standard text?**  
No. All clause descriptions are original concise summaries. Verify requirements with an officially purchased standard.

**Can I submit Scope 1–3 CO₂e outputs directly for CBAM, CSRD, or TSRS filings?**  
No. Built-in emission factors (especially `electricity_kwh` and `waste_landfill_kg`) are approximate placeholders. Use `factor_override` with validated national or supplier-specific factors before formal reporting.

**Which regional compliance ecosystems are considered?**  
Türkiye (TS EN ISO 14001:2026, EÇBS, MoTAT 2.0, Zero Waste/SAY, TSRS, SKDM) and EU (EN/DIN/NF EN ISO 14001:2026, CSRD/ESRS, VSME, CBAM/MACF).

---

## ⚠️ Honest Limitations

* Contains **no copyrighted ISO text**; `partially_verified` clauses must be checked against the official text.
* Built-in emission factors and waste code list are illustrative samples — import official tables for production use.
* `KNOWN_TARGETS` URLs in `scan.py` are starting placeholders and not guaranteed live endpoints.

---

## 🔗 Ecosystem

* **[ALP Terminal](https://github.com/netizen4-bit2/alpai)** — Open-source local AI agent desktop app & FastMCP client (Ollama / BYOK).
* **[ISO 56001:2024 GAP Tool](https://github.com/netizen4-bit2/iso56001-gap)** — Browser-local Innovation Management System gap analysis (94 requirements).
* **[LeadDirect-MCP](https://github.com/netizen4-bit2/leaddirect-mcp)** · **[ScholarDirect-MCP](https://github.com/netizen4-bit2/scholardirect-mcp)** · **[JobsDirect-MCP](https://github.com/netizen4-bit2/jobsdirect-mcp)**

---

## ☕ Sponsor & Support Open-Source Development

`ems-nexus` is free, open-source, and independently maintained without paywalls or tracking.

<p align="center">
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Sponsor_on_Open_Collective-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Sponsor on Open Collective"></a>
  &nbsp;&nbsp;
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Support_on_Patreon-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Support on Patreon"></a>
</p>

* 🌐 **Open Collective (Card / Apple Pay / Invoice):** [opencollective.com/alpai](https://opencollective.com/alpai)
* 💖 **Patreon:** [patreon.com/netizen4_bit](https://www.patreon.com/netizen4_bit)
* 💼 **Consulting & Inquiries:** [LinkedIn (Nihat Kasim)](https://www.linkedin.com/in/nihatkasim)

---

## 📄 License

Distributed under the **Apache-2.0 License**. See [LICENSE](LICENSE) for full details.
