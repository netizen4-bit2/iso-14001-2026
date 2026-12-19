# ems-nexus — ISO 14001:2026 GAP Analysis Web App & Local MCP Server

<p align="center">
  <strong>Free, Open-Source (Apache-2.0) Environmental Management System (EMS) Transition Workstation — Clauses 4–10 Browser Web App (36 Requirements, Dual Firm/Consultant Modes, Radar Charts, Action Plan, Excel .xlsx Export) + 15-Tool Local Python MCP Server for ALP Terminal, Antigravity, Claude Desktop &amp; Cursor + Stage-1 Certification Body Submission Dossier Generator (`.docx` + 10-sheet `.xlsx` + `.zip`).</strong>
</p>

<p align="center">
  <b>English 🇬🇧</b> • <a href="README.tr.md"><b>Türkçe 🇹🇷</b></a> • <a href="README.fr.md"><b>Français 🇫🇷</b></a> • <a href="README.de.md"><b>Deutsch 🇩🇪</b></a>
</p>

<p align="center">
  <a href="https://netizen4-bit2.github.io/iso-14001-2026/"><img src="https://img.shields.io/badge/Live_Web_App-Launch_Tool-16A34A?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Live Web App"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-blue.svg?style=for-the-badge" alt="Apache-2.0 License"></a>
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Support-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Open Collective"></a>
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Support-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon"></a>
  <a href="https://www.linkedin.com/in/nihatkasim"><img src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
</p>

<p align="center">
  <a href="#-live-multilingual-web-application">Live Web App</a> •
  <a href="#-why-ems-nexus">Why ems-nexus?</a> •
  <a href="#-github--market-competitor-comparison-crawl4ai-verified">Competitor Matrix</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-13-local-mcp-tools-ems-mcp">MCP Tools</a> •
  <a href="#-desktop-ai-integration-alp-terminal-antigravity-claude-desktop-cursor">Desktop Setup</a> •
  <a href="#-faq">FAQ</a> •
  <a href="#-sponsor--support-open-source-development">Support</a>
</p>

---

## 🌐 Live Multilingual Web Application

Launch directly in your browser — **no installation, no account, no Docker, zero server uploads (`localStorage` privacy)**:

* 🇬🇧 **[Launch English Web App (ISO 14001:2026 GAP Analysis)](https://netizen4-bit2.github.io/iso-14001-2026/)**
* 🇹🇷 **[Türkçe Web Uygulamasını Aç (TS EN ISO 14001:2026 GAP Analizi)](https://netizen4-bit2.github.io/iso-14001-2026/tr/)**
* 🇫🇷 **[Ouvrir l'application française (Analyse d'écart SME)](https://netizen4-bit2.github.io/iso-14001-2026/fr/)**
* 🇩🇪 **[Deutsche Web-App öffnen (DIN EN ISO 14001:2026 Gap-Analyse UMS)](https://netizen4-bit2.github.io/iso-14001-2026/de/)**
* 🤖 **AI / LLM Discovery:** [`llms.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms.txt) · [`llms-full.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms-full.txt) · [`sitemap.xml`](https://netizen4-bit2.github.io/iso-14001-2026/sitemap.xml)

---

## ⚡ Why ems-nexus?

**ISO 14001:2026** was officially published on **15 April 2026**, starting a 36-month transition from ISO 14001:2015:

* **Initial certification cutoff:** **31 October 2027** (cited in QSI Türkiye transition notice).
* **Transition deadline:** **April 2029** — public certification body summaries note **30 April 2029** (QSI Türkiye) or **14 April 2029** (TÜV SÜD / IHK Lippe, 36 months from 15 April 2026). Confirm your exact audit window with your accredited certification body.

Most organizations are forced to choose between brittle Excel spreadsheets or costly closed-source EHS/ESG suites. **ems-nexus** combines the full browser-local usability of **[iso56001-gap](https://github.com/netizen4-bit2/iso56001-gap)** with a **local-first Python FastMCP / MCPServer engine** designed for **ALP Terminal (`alpai`)**, **Antigravity**, **Claude Desktop**, and **Cursor** — bridging **Türkiye (EÇBS, MoTAT 2.0, SAY, TSRS, SKDM)** and **EU (CSRD/ESRS, VSME, CBAM/MACF)** sustainability frameworks under one **Apache-2.0** license.

---

## 📊 GitHub & Market Competitor Comparison (Crawl4AI Verified)

16 of 18 public GitHub repositories, SaaS platforms, consulting firms, and certification bodies were crawled live using **Crawl4AI 0.9.5** (`CacheMode.BYPASS`, public pages only; see [`data/competitor_benchmark.json`](data/competitor_benchmark.json)):

| Platform / Repository | Region | Type | Public Focus | Key Gap vs. ems-nexus |
| :--- | :--- | :--- | :--- | :--- |
| **[ems-nexus](https://github.com/netizen4-bit2/iso-14001-2026)** | **TR + EU** | **Open Source (Apache-2.0)** | **Clauses 4–10 GAP web app (4 langs), Radar, `.xlsx`, 5×5/Kinney, Scope 1–3, 13-tool local MCP** | **Free, zero-server browser app + local MCP** |
| [elevate-qcs/iso-14001-2026-requirements](https://github.com/elevate-qcs/iso-14001-2026-requirements) | Global | GitHub Data | Machine-readable ISO 14001:2026 CSV + JSON schema | Static data only; no UI, risk/GHG, or MCP server |
| [Rmilburn1980/ehs-dashboard](https://github.com/Rmilburn1980/ehs-dashboard) | Global | GitHub App | EHS readiness dashboard + ISO 14001:2026 self-assessment | No TR/FR/DE UI, no Excel action plan, no MCP |
| [FilipposChemEng/ISO-Navigator-platform](https://github.com/FilipposChemEng/ISO-Navigator-platform) | Global | GitHub App | AI certification compass (ISO 9001/14001/45001) | No zero-server browser app or local stdio MCP |
| [edpauce/iso-agents](https://github.com/edpauce/iso-agents) | Global | GitHub MCP | MCP server drafting Annex SL `.docx` documents | Drafting focus; no GAP web app or risk/GHG engine |
| [SafetyMP/Autonomous-EHS-Management](https://github.com/SafetyMP/Autonomous-EHS-Management) | Global | GitHub EHS | Self-hosted incident follow-up, CAPA, and shift audits | Heavy operational stack; not a quick browser GAP tool |
| [CevreApp](https://www.cevreapp.com/) | Türkiye | Commercial SaaS | Facility, document, visit, waste, UÇBS transfer, EKT/AFR/İTR | Closed cloud SaaS; no open-source GAP or MCP |
| [TDC Sécurité](https://www.tdc-securite.fr/) | France | Commercial HSE | EvRP, Document Unique, chemical risk, environmental analysis | Commercial suite; no open-source app or MCP |
| [BlueKanGo](https://www.bluekango.com/fr/) | France / EU | Commercial SaaS | Unified QHSE, ESG/RSE reporting, compliance & risk | Enterprise SaaS; no free local GAP tool or MCP |
| [Quentic](https://www.quentic.de/) | Germany / EU | Commercial SaaS | AI-assisted HSE & sustainability compliance suite | Enterprise SaaS; no free local GAP tool or MCP |
| [Manglai](https://www.manglai.io/) | EU | Commercial SaaS | Carbon footprint & AI-assisted sustainability modules | Closed cloud SaaS; no open-source EMS GAP + MCP |
| [Glocal Insight](https://glocalinsight.com/) | US / Global | Consulting + Excel | Senior ISO consulting + downloadable 2026 Excel workbooks | Static spreadsheets; no radar charts or MCP server |
| [LRQA](https://www.lrqa.com/en/iso-14001/) / [DQS](https://www.dqsglobal.com/de-de/zertifizieren/iso-14001-zertifizierung) | Global / DE | Certification Bodies | Accredited ISO 14001:2026 audits & training | Certification service; complementary to ems-nexus |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    subgraph Web ["Browser-Local Web App (docs/)"]
        UI["EN / TR / FR / DE HTML<br/>Firm & Consultant Modes"]
        Charts["Chart.js Radar & Dist<br/>Action Plan + .xlsx / PDF"]
        LS[("localStorage<br/>Multi-Company Records")]
        UI --> Charts
        UI <--> LS
    end

    subgraph Core ["Shared Python Core (core/ems_core)"]
        C1["clauses_full.py<br/>36 items (Clauses 4–10)"]
        C2["iso2026.py · risk.py<br/>ghg.py · evidence.py · scan.py"]
        DB[("SQLite :memory:<br/>(or EMS_DB path)")]
        C1 --> DB
        C2 --> DB
    end

    subgraph Clients ["Local AI Desktop Clients"]
        MCP["ems-mcp (stdio)<br/>mcp 1.x FastMCP & 2.x MCPServer"]
        Skill["SKILL.md<br/>iso14001-2026-ems"]
        ALP["ALP Terminal (alpai)"]
        AG["Antigravity / Claude / Cursor"]
        MCP --> ALP
        MCP --> AG
        Skill -.-> ALP
        Skill -.-> AG
    end

    LS -. "Export .json" .-> MCP
    Core --> MCP
    Core --> Dash["ems-web (Starlette + Jinja2)"]
```

* **Single Source of Truth:** [`data/clauses_4_10.json`](data/clauses_4_10.json) feeds both the Python core (`ems_core` / `ems-mcp`) and the 4 browser JS bundles (`docs/data/clauses-{en,tr,fr,de}.js`).
* **SSD-Friendly Default:** SQLite runs in `:memory:` by default; set `EMS_DB=data/ems.db` to persist records. Crawl4AI audit uses `CacheMode.BYPASS`.

---

## ✨ Key Features

### 1. Full Browser Web App (`docs/` — same UX standard as `iso56001-gap`)
* **Complete Clauses 4–10 Coverage:** 36 auditable requirements across all 7 clauses (27 subclauses), including **12 explicit 2026 revision checkpoints** (`4.1.2`, `4.1.3`, `4.2.2`, `4.3.1`, `6.1.2.1`, `6.1.4.1`, `6.3.1`, `6.3.2`, `8.1.2`, `8.1.3`, `9.2.1`, `9.2.2`).
* **Dual Mode UX:** **Firm Mode** (plain language, hints, `? Not Sure`) & **Consultant Mode** (auditor requirements, audit prompts, evidence logging, gaps, priorities, owners, target dates).
* **Executive Summary & Charts:** 5 KPIs (**Overall Compliance %, Average 0–4, Assessed X/36, Status, Evidence Confidence %**), **Chart.js Radar & Score Distribution charts**, **Top 3 Priority Actions**, and **Maturity Interpretation**.
* **Automated Action Plan:** Auto-pulls every item scored `0–2` or with a written gap, tracking status, `% done`, **effort (person-days)**, and **estimated cost**.
* **Multi-Company Records & Exports:** Manage multiple clients locally in `localStorage`; export **multi-sheet Excel (`.xlsx`)**, **Print/PDF**, **MCP-compatible `.json`**, and **Email summary**.
* **Built-In Calculators & Dark Mode:** Live 2015→2026 countdown, **L-Type 5×5 & Kinney risk calculator**, **quick Scope 1–3 CO₂e estimator**, Light/Dark toggle, and full **EN / TR / FR / DE** switcher.

### 2. Local Python MCP Server (`ems-mcp`) & Agent Skill
* Compatible with **both `mcp` 1.x (`FastMCP`) and `mcp` 2.x (`MCPServer`)** over `stdio`.
* Ships [`skills/iso14001-2026-ems/SKILL.md`](skills/iso14001-2026-ems/SKILL.md) for automatic workflow discovery in **ALP Terminal (`alpai`)** and **Antigravity**.

---

## 🧰 15 Local MCP Tools (`ems-mcp`)

| Tool | Purpose |
| :--- | :--- |
| `generate_cb_submission_dossier` | **Stage-1 / Transition CB Dossier Generator:** native `.docx` Word docs + 10-sheet `.xlsx` Master Registers + SHA-256 manifest + `.zip` ready to review, sign & send to TÜV SÜD / DNV / SGS / DQS / LRQA / TSE / QSI. |
| `check_mandatory_documented_info` | **Stage-1 GO / NO-GO Gate:** checks all 16 mandatory ISO 14001:2026 documented information items (9 documents + 7 evidence records). |
| `get_full_clause_checklist` | Fetch full Clauses 4–10 checklist (`clause="all"\|"4".."10"`, `lang="en"\|"tr"\|"fr"\|"de"`, `revision_only=True`). |
| `score_full_gap_assessment` | Score a `.json` export from the browser web app (overall %, clause maturity, Evidence Confidence, Top 3 gaps). |
| `check_iso_2026_gap` | Weighted readiness check against critical 2026 transition focus clauses. |
| `set_clause_status` | Update clause status (`implemented` / `partial` / `missing`) and audit notes. |
| `get_transition_timeline` | Days remaining to 31 Oct 2027 and 30 Apr 2029. |
| `assess_risk` | L-Type 5×5 or Kinney (W.T. Fine) environmental aspect risk score. |
| `calculate_waste_and_emissions` | Scope 1–2–3 CO₂e estimate (`factor_override` supported) + sample waste code lookup. |
| `add_waste_record` | Add EWL / TR waste register entry with hazardous flag & disposal route. |
| `add_capa` | Create CAPA / DÖF finding with clause, owner, and due date. |
| `generate_audit_evidence_pack` | Generate internal audit / management review pack (`markdown` \| `json`). |
| `scan_public_competitors` | `robots.txt`-compliant public feature scanner (in-memory cache; optional Google CSE). |
| `list_benchmark_targets` | Return TR, EU, and GitHub benchmark targets. |
| `get_competitor_benchmark` | Return the Crawl4AI-collected competitor matrix & EN/TR/FR/DE SEO keywords. |

---

## 💻 Desktop AI Integration (ALP Terminal, Antigravity, Claude Desktop, Cursor)

### Install Locally
```bash
git clone https://github.com/netizen4-bit2/iso-14001-2026.git
cd iso-14001-2026
pip install -e .[dev]
pytest      # run automated test suite
```

### Connect to Desktop Apps (`stdio`)
* **ALP Terminal ([`alpai`](https://github.com/netizen4-bit2/alpai)):** Paste `https://github.com/netizen4-bit2/iso-14001-2026` into **Settings → Active MCP Servers → 1-Click FastMCP Auto-Installer** (or configure `ems-mcp` directly).
* **Antigravity (`.agents/mcp_config.json`), Claude Desktop (`claude_desktop_config.json`), or Cursor (`.cursor/mcp.json`):**
```json
{
  "mcpServers": {
    "ems-nexus": {
      "command": "ems-mcp",
      "env": {
        "EMS_DB": ":memory:"
      }
    }
  }
}
```
* **Native Certification Body Dossier CLI:** `pip install -e .[dossier]` → `ems-dossier cb_intake.json -o out/` (produces native `.docx` + 10-sheet `.xlsx` + SHA-256 manifest `.zip`).
* **Optional local web dashboard:** `ems-web` → `http://127.0.0.1:8000` (or `docker compose up`).
* **Optional Crawl4AI SEO audit:** `pip install -e .[crawl]` → `python scripts/crawl4ai_seo_audit.py`.

---

## ❓ FAQ

**Does ems-nexus contain copyrighted ISO standard text?**  
No. All 36 items are original concise paraphrases for gap-readiness tracking. Always verify conformance against an officially purchased copy of ISO 14001:2026.

**Can Scope 1–3 CO₂e estimates be submitted for official CBAM, CSRD, or TSRS filings?**  
No. Built-in emission factors (especially `electricity_kwh` and `waste_landfill_kg`) are approximate placeholders. Replace them with verified national or supplier-specific factors via `factor_override` before formal filing.

**Why do some sources cite 14 April 2029 and others 30 April 2029?**  
Public certification body notices differ slightly: TÜV SÜD & IHK Lippe cite **14 April 2029** (exactly 36 months from 15 April 2026), while QSI Türkiye cites **30 April 2029** (plus **31 October 2027** for initial certifications). Confirm your exact audit deadline with your certification body.

---

## ⚠️ Honest Limitations

* Contains **no copyrighted ISO text**; `partially_verified` checkpoints (`4.3.1`, `6.1.4.1`, `9.2.1`, `9.2.2`) should be confirmed against the official standard.
* Emission factors and waste codes are illustrative sample sets — import full official lists for production compliance.

---

## 🔗 Ecosystem by netizen4-bit2

| Project | Description |
| :--- | :--- |
| **[ALP Terminal (`alpai`)](https://github.com/netizen4-bit2/alpai)** | Open-source local AI agent desktop app & FastMCP client (Ollama / BYOK). |
| **[ISO 56001:2024 GAP Tool](https://github.com/netizen4-bit2/iso56001-gap)** | Browser-local Innovation Management System gap analysis (94 requirements). |
| **[LeadDirect-MCP](https://github.com/netizen4-bit2/leaddirect-mcp)** | Local MCP server for B2B lead discovery & OSINT enrichment. |
| **[ScholarDirect-MCP](https://github.com/netizen4-bit2/scholardirect-mcp)** | Local MCP server for verified academic literature & APA-7 workflows. |
| **[JobsDirect-MCP](https://github.com/netizen4-bit2/jobsdirect-mcp)** | Local MCP server for ATS job discovery & truthful resume tailoring. |

---

## ☕ Sponsor & Support Open-Source Development

`ems-nexus` is free, open-source, and independently maintained with zero paywalls or telemetry.

<p align="center">
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Sponsor_on_Open_Collective-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Sponsor on Open Collective"></a>
  &nbsp;&nbsp;
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Support_on_Patreon-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Support on Patreon"></a>
</p>

* 🌐 **Open Collective (Card / Apple Pay / Corporate Invoice):** [opencollective.com/alpai](https://opencollective.com/alpai)
* 💖 **Patreon:** [patreon.com/netizen4_bit](https://www.patreon.com/netizen4_bit)
* 💼 **Consulting & Enterprise Inquiries:** [LinkedIn (Nihat Kasim)](https://www.linkedin.com/in/nihatkasim)

---

## 📄 License

Distributed under the **Apache-2.0 License**. See [LICENSE](LICENSE) for full details.
