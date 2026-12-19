---
name: iso14001-2026-ems
description: Guides ISO 14001:2015 to ISO 14001:2026 Environmental Management System (EMS) gap analysis, Clauses 4–10 readiness scoring, L-Type 5×5 / Kinney environmental risk assessment, Scope 1–3 CO2e & waste estimation, and audit evidence pack generation via the local ems-mcp server.
---

# ISO 14001:2026 EMS Transition & Audit Skill

Use this skill whenever the user asks about **ISO 14001:2026**, **TS EN ISO 14001:2026**, **DIN EN ISO 14001:2026**, **NF EN ISO 14001:2026**, **EMS/ÇYS/SME/UMS gap analysis**, environmental aspect risk scoring, Scope 1–3 emissions estimates, CAPA/DÖF tracking, or TR/EU sustainability awareness (EÇBS, MoTAT 2.0, TSRS, SKDM/CBAM, CSRD, VSME).

## Workflow
1. **Check Transition Deadlines:** Call `get_transition_timeline` first. Always note the minor public certification-body date variation (QSI Türkiye: **30 April 2029** + **31 Oct 2027** initial cert cutoff; TÜV SÜD / IHK Lippe: **14 April 2029**).
2. **Assess Gaps (Quick or Full Clauses 4–10):**
   - For rapid 2026 transition triage, call `check_iso_2026_gap`.
   - For full Clauses 4–10 assessments, call `get_full_clause_checklist(clause="all", revision_only=False)` or score a web-app JSON export via `score_full_gap_assessment(assessment_json)`.
3. **Environmental Risk Scoring:** Call `assess_risk` with `method="L5x5"` (1–5 × 1–5) or `method="kinney"` (P × E × C).
4. **Waste & Emissions Estimates:** Call `calculate_waste_and_emissions`. **Mandatory caveat:** remind users that built-in emission factors (`electricity_kwh`, `waste_landfill_kg`) are approximate placeholders — never present them as official CBAM/SKDM, CSRD, or TSRS filings unless replaced via `factor_override`.
5. **CAPA & Evidence Pack:** Log findings with `add_capa` and export structured reports with `generate_audit_evidence_pack(format="markdown"|"json")`.

## Copyright & Accuracy Rules
- Never quote or fabricate verbatim copyrighted ISO 14001:2026 standard text; use original summaries only.
- Clearly flag `partially_verified` clauses (`4.3`, `6.1.4`, `9.2`) so users confirm them against their officially purchased copy of ISO 14001:2026.
