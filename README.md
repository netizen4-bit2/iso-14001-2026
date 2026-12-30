# ems-nexus — ISO 14001:2026 GAP Analysis Web App & Local MCP Server

**English** | [Türkçe](README.tr.md) | [Français](README.fr.md) | [Deutsch](README.de.md)

ems-nexus is an open-source (Apache-2.0) Environmental Management System (EMS) transition toolkit for ISO 14001:2026. It pairs a zero-server browser web application with a 15-tool local Python [Model Context Protocol](https://modelcontextprotocol.io/) (MCP) server (`ems-mcp`) for Antigravity, [ALP Terminal](https://github.com/netizen4-bit2/alpai), Claude Desktop, and Cursor.

Live web application (runs locally in your browser via `localStorage`, no account or server uploads):
- English: [netizen4-bit2.github.io/iso-14001-2026/](https://netizen4-bit2.github.io/iso-14001-2026/)
- Türkçe: [netizen4-bit2.github.io/iso-14001-2026/tr/](https://netizen4-bit2.github.io/iso-14001-2026/tr/)
- Français: [netizen4-bit2.github.io/iso-14001-2026/fr/](https://netizen4-bit2.github.io/iso-14001-2026/fr/)
- Deutsch: [netizen4-bit2.github.io/iso-14001-2026/de/](https://netizen4-bit2.github.io/iso-14001-2026/de/)

---

## Transition context

ISO 14001:2026 was published on **15 April 2026**, starting a 36-month transition period from ISO 14001:2015:
- **Initial certification cutoff:** 31 October 2027 (cited in QSI Türkiye transition notice).
- **Transition deadline:** April 2029 (public notices cite 30 April 2029 per QSI Türkiye or 14 April 2029 per TÜV SÜD / IHK Lippe; confirm exact audit windows with your accredited certification body).

ems-nexus gives organizations and EMS consultants a local, auditable workspace covering Clauses 4–10 alongside regional sustainability context for Türkiye (EÇBS, MoTAT 2.0, SAY, TSRS, SKDM) and the EU (CSRD/ESRS, VSME, CBAM/MACF).

---

## Features

- **Clauses 4–10 coverage:** 36 auditable requirements across 7 clauses (27 subclauses), including 12 explicit 2026 revision checkpoints (`4.1.2`, `4.1.3`, `4.2.2`, `4.3.1`, `6.1.2.1`, `6.1.4.1`, `6.3.1`, `6.3.2`, `8.1.2`, `8.1.3`, `9.2.1`, `9.2.2`).
- **Firm and Consultant modes:** Switch between plain-language self-assessment (Firm Mode) and auditor prompts, evidence logging, priorities, owners, and target dates (Consultant Mode).
- **Charts, action plan, and exports:** Radar and score distribution charts, automated action plan with effort and cost tracking, multi-company `localStorage` records, and export to multi-sheet Excel (`.xlsx`), Print/PDF, and MCP-compatible `.json`.
- **Stage-1 Certification Body dossier generator:** Builds native Word (`.docx`) documents, a 10-sheet `.xlsx` master register, SHA-256 manifest, and `.zip` submission pack.
- **Built-in risk and emissions calculators:** L-Type 5×5 and Kinney (W.T. Fine) risk scoring plus a Scope 1–3 CO₂e estimator (supports custom emission factors via `factor_override`).
- **Local Python MCP server (`ems-mcp`):** Supports both `mcp` 1.x (`FastMCP`) and 2.x (`MCPServer`) over `stdio`, with bundled `skills/iso14001-2026-ems/SKILL.md`.

---

## MCP tools (`ems-mcp`)

| Tool | Purpose |
| :--- | :--- |
| `generate_cb_submission_dossier` | Builds Stage-1 / transition certification body pack (`.docx`, 10-sheet `.xlsx`, SHA-256 manifest, `.zip`). |
| `check_mandatory_documented_info` | Checks all 16 mandatory ISO 14001:2026 documented information items (9 documents + 7 evidence records). |
| `get_full_clause_checklist` | Returns the Clauses 4–10 checklist (`en`, `tr`, `fr`, `de`; optional `revision_only=True`). |
| `score_full_gap_assessment` | Scores a `.json` export from the browser web app (overall %, clause maturity, Evidence Confidence, top gaps). |
| `check_iso_2026_gap` | Weighted readiness check against key 2026 transition clauses. |
| `set_clause_status` | Updates clause status (`implemented`, `partial`, `missing`) and audit notes. |
| `get_transition_timeline` | Calculates days remaining to 31 October 2027 and 30 April 2029. |
| `assess_risk` | Computes L-Type 5×5 or Kinney environmental aspect risk scores. |
| `calculate_waste_and_emissions` | Estimates Scope 1–3 CO₂e (supports `factor_override`) and sample waste codes. |
| `add_waste_record` | Adds an EWL / TR waste register entry with hazardous flag and disposal route. |
| `add_capa` | Creates a CAPA / DÖF finding with clause, owner, and due date. |
| `generate_audit_evidence_pack` | Generates an internal audit / management review pack (`markdown` or `json`). |
| `scan_public_competitors` | `robots.txt`-compliant public feature scanner. |
| `list_benchmark_targets` | Lists TR, EU, and GitHub benchmark targets. |
| `get_competitor_benchmark` | Returns the public competitor matrix and multilingual keywords. |

---

## Quick start

```bash
git clone https://github.com/netizen4-bit2/iso-14001-2026.git
cd iso-14001-2026
pip install -e .
```

### Configure in an MCP client

```json
{
  "mcpServers": {
    "ems-nexus": {
      "command": "ems-mcp"
    }
  }
}
```

SQLite defaults to `:memory:`; set `EMS_DB=data/ems.db` to persist records on disk. In [ALP Terminal](https://github.com/netizen4-bit2/alpai), paste `https://github.com/netizen4-bit2/iso-14001-2026` into **Settings > Active MCP Servers**.

---

## Disclaimer and privacy

All 36 checklist items are original paraphrases written for gap readiness and do not reproduce copyrighted ISO text—always verify conformance against an officially purchased copy of ISO 14001:2026. Built-in emission factors are illustrative placeholders; supply verified national or supplier-specific factors for official filings.

---

## License and support

Licensed under the [Apache License 2.0](LICENSE).

- Source: [github.com/netizen4-bit2/iso-14001-2026](https://github.com/netizen4-bit2/iso-14001-2026)
- Companion desktop client: [ALP Terminal](https://netizen4-bit2.github.io/alpai/)
- Support open development: [Open Collective](https://opencollective.com/alpai) · [Patreon](https://www.patreon.com/netizen4_bit)
- Contact: [LinkedIn](https://www.linkedin.com/in/nihatkasim)
