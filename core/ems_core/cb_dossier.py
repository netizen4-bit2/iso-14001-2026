"""ISO 14001:2026 Stage-1 / Transition Certification Body (CB) Submission Dossier Generator.

Produces a structured, registrar-ready documentation package (native .docx Word documents via
python-docx, a 10-sheet .xlsx Master EMS Register via openpyxl, and a SHA-256 manifest JSON)
bundled into a single .zip archive ready for human review, signature, and submission to an
accredited Certification Body (TÜV SÜD, DNV, SGS, DQS, LRQA, BSI, Bureau Veritas, TSE, QSI, etc.).

NOTE: No copyrighted ISO standard text is reproduced. All templates use original wording with
explicit `[TO BE COMPLETED]` markers wherever real company evidence/signatures are required.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import zipfile
from datetime import date, datetime, timezone
from pathlib import Path

from .clauses_full import score_assessment
from .iso2026 import CLAUSES, transition_timeline

# 16 mandatory ISO 14001:2026 documented information items (2026 wording: available as documented info / evidence)
MANDATORY_DOCS: list[dict] = [
    # Available as documented information (9 "Documents")
    {"id": "DOC-01", "kind": "document", "clause": "4.3", "title": "EMS Scope Statement (incl. boundaries & life-cycle considerations)", "file": "01_EMS_Scope_and_Context_Climate_4.1_4.3.docx", "rev2026": True},
    {"id": "DOC-02", "kind": "document", "clause": "5.2", "title": "Environmental Policy (signed by Top Management)", "file": "02_Environmental_Policy_and_Roles_5.2_5.3.docx", "rev2026": False},
    {"id": "DOC-03", "kind": "document", "clause": "6.1.1 / 6.1.4", "title": "Risks & Opportunities Processes and Register (incl. climate change)", "file": "04_Master_EMS_Registers.xlsx [Risks_Opportunities_6.1.4]", "rev2026": True},
    {"id": "DOC-04", "kind": "document", "clause": "6.1.2", "title": "Significant Environmental Aspects, Criteria & Life-Cycle Register", "file": "04_Master_EMS_Registers.xlsx [Environmental_Aspects_6.1.2]", "rev2026": True},
    {"id": "DOC-05", "kind": "document", "clause": "6.1.3", "title": "Compliance Obligations Register (legal, permits, voluntary)", "file": "04_Master_EMS_Registers.xlsx [Compliance_Obligations_6.1.3]", "rev2026": False},
    {"id": "DOC-06", "kind": "document", "clause": "6.2", "title": "Environmental Objectives, KPIs & Action Plans", "file": "04_Master_EMS_Registers.xlsx [Objectives_KPIs_6.2]", "rev2026": False},
    {"id": "DOC-07", "kind": "document", "clause": "6.3", "title": "Planning of Changes / Management of Change (MoC) Procedure", "file": "05_Change_Management_Procedure_6.3.docx", "rev2026": True},
    {"id": "DOC-08", "kind": "document", "clause": "8.1", "title": "Operational Controls (incl. externally provided processes, products & services)", "file": "06_Operational_and_Emergency_Summary_8.1_8.2.docx", "rev2026": True},
    {"id": "DOC-09", "kind": "document", "clause": "8.2", "title": "Emergency Preparedness & Response Plan Summary", "file": "06_Operational_and_Emergency_Summary_8.1_8.2.docx", "rev2026": False},
    # Available as evidence of (7 "Records")
    {"id": "REC-01", "kind": "evidence", "clause": "7.2", "title": "Competence, Training & Qualification Evidence", "file": "04_Master_EMS_Registers.xlsx [Mandatory_Docs_Checklist]", "rev2026": False},
    {"id": "REC-02", "kind": "evidence", "clause": "7.4", "title": "Internal & External Communication Evidence", "file": "04_Master_EMS_Registers.xlsx [Mandatory_Docs_Checklist]", "rev2026": False},
    {"id": "REC-03", "kind": "evidence", "clause": "9.1.1", "title": "Monitoring, Measurement & Meter Calibration Results", "file": "04_Master_EMS_Registers.xlsx [Mandatory_Docs_Checklist]", "rev2026": False},
    {"id": "REC-04", "kind": "evidence", "clause": "9.1.2", "title": "Periodic Evaluation of Legal Compliance Records", "file": "04_Master_EMS_Registers.xlsx [Compliance_Obligations_6.1.3]", "rev2026": False},
    {"id": "REC-05", "kind": "evidence", "clause": "9.2", "title": "Documented Internal Audit Program (objectives/criteria) & Results", "file": "07_Internal_Audit_and_Management_Review_9.2_9.3.docx", "rev2026": True},
    {"id": "REC-06", "kind": "evidence", "clause": "9.3", "title": "Management Review Minutes & Transition Sign-Off", "file": "07_Internal_Audit_and_Management_Review_9.2_9.3.docx", "rev2026": False},
    {"id": "REC-07", "kind": "evidence", "clause": "10.2", "title": "Nonconformity, Root-Cause & Corrective Action (CAPA) Records", "file": "04_Master_EMS_Registers.xlsx [CAPA_Register_10.2]", "rev2026": False},
]

CB_PRESETS = [
    "TÜV SÜD", "DNV", "SGS", "DQS", "LRQA", "BSI", "Bureau Veritas",
    "TÜV Rheinland", "TÜV NORD", "TSE (Türkiye)", "QSI (Türkiye)", "Intertek", "Other / Custom",
]


def _val(d: dict, key: str, fallback: str = "[TO BE COMPLETED]") -> str:
    v = str(d.get(key) or "").strip()
    return v if v else fallback


def check_mandatory_readiness(payload: dict) -> dict:
    """Stage-1 / Transition GO / NO-GO gate checking all 16 mandatory ISO 14001:2026 items."""
    provided = {str(k).upper(): v for k, v in (payload.get("evidence_status") or {}).items()}
    items = []
    ready_cnt = 0
    missing_docs, missing_recs = [], []
    for doc in MANDATORY_DOCS:
        st = str(provided.get(doc["id"], "draft")).lower()
        if st not in ("ready", "attached", "signed"):
            st = "draft"
            (missing_docs if doc["kind"] == "document" else missing_recs).append(f"{doc['id']} ({doc['clause']})")
        else:
            ready_cnt += 1
        items.append({**doc, "status": st})

    pct = round(100 * ready_cnt / len(MANDATORY_DOCS), 1)
    required_meta = ["firma", "certification_body", "scope_statement", "authorized_signatory"]
    missing_meta = [k for k in required_meta if not str(payload.get(k) or (payload.get("info") or {}).get(k) or "").strip()]
    go = ready_cnt == len(MANDATORY_DOCS) and not missing_meta
    return {
        "standard": "ISO 14001:2026",
        "stage_gate": "GO — READY FOR CB SUBMISSION" if go else "NO-GO — COMPLETE MISSING ITEMS BEFORE SENDING",
        "ready_count": ready_cnt,
        "total_mandatory": len(MANDATORY_DOCS),
        "completion_pct": pct,
        "missing_documents": missing_docs,
        "missing_evidence_records": missing_recs,
        "missing_application_fields": missing_meta,
        "items": items,
        "note": "Generated templates are structured drafts; real permits, signed policy, calibration records, internal audit evidence, and management review minutes must be verified and signed before submitting to an accredited CB.",
    }


def _safe_slug(name: str) -> str:
    s = re.sub(r"[^A-Za-z0-9_-]+", "_", (name or "Organization").strip()).strip("_")
    return s[:48] or "Organization"


def _add_doc_header(doc, title: str, doc_id: str, company: str, rev: str, eff_date: str):
    from docx.shared import Pt, RGBColor
    p = doc.add_paragraph()
    r = p.add_run(f"{company}  |  {doc_id}  |  Rev {rev}  |  Effective: {eff_date}")
    r.font.size = Pt(9)
    r.font.color.rgb = RGBColor(0x17, 0x62, 0x46)
    h = doc.add_heading(title, level=1)
    for run in h.runs:
        run.font.color.rgb = RGBColor(0x0D, 0x3C, 0x2B)
    warn = doc.add_paragraph()
    rw = warn.add_run("DRAFT SUBMISSION TEMPLATE — Replace all [TO BE COMPLETED] markers and attach verified evidence before signing and transmitting to your Certification Body. No copyrighted ISO standard text is reproduced.")
    rw.italic = True
    rw.font.size = Pt(8.5)
    rw.font.color.rgb = RGBColor(0x9A, 0x65, 0x07)


def _add_kv_table(doc, rows: list[tuple[str, str]]):
    t = doc.add_table(rows=len(rows), cols=2)
    t.style = "Light Grid Accent 1"
    for i, (k, v) in enumerate(rows):
        t.rows[i].cells[0].text = k
        t.rows[i].cells[1].text = v
    return t


def _add_sig_block(doc, signatory: str, title: str, dt: str):
    doc.add_paragraph("")
    doc.add_heading("Authorization & Approval", level=2)
    _add_kv_table(doc, [
        ("Authorized Signatory", signatory),
        ("Title / Role", title),
        ("Date", dt),
        ("Signature", "____________________________________"),
    ])


def _write_docx_files(out_dir: Path, payload: dict, readiness: dict, gap_summary: dict, tl: dict) -> list[Path]:
    from docx import Document

    info = payload.get("info") or {}
    company = _val(payload, "firma", _val(info, "firma", "[ORGANIZATION NAME]"))
    cb = _val(payload, "certification_body", "[CERTIFICATION BODY — e.g., TÜV SÜD / DNV / SGS / DQS / TSE]")
    cb_email = _val(payload, "cb_email", "[cb-applications@registrar.example]")
    audit_type = _val(payload, "audit_type", "Transition Audit (ISO 14001:2015 → ISO 14001:2026)")
    cert_no = _val(payload, "existing_cert_no", "[N/A or Existing ISO 14001:2015 Certificate No.]")
    cert_exp = _val(payload, "existing_cert_expiry", "[YYYY-MM-DD or N/A]")
    sites = _val(payload, "sites", _val(info, "sektor", "[Site address(es) & NACE/sector]"))
    employees = _val(payload, "employees", _val(info, "calisan", "[Headcount]"))
    target_date = _val(payload, "target_audit_date", _val(info, "hedefTarih", "[YYYY-MM-DD]"))
    sig_name = _val(payload, "authorized_signatory", "[Name of Top Management Representative]")
    sig_title = _val(payload, "signatory_title", "General Manager / EMS Management Representative")
    scope_txt = _val(payload, "scope_statement", "[Describe products, services, processes, physical sites, and life-cycle boundaries covered by the EMS]")
    climate_rel = _val(payload, "climate_relevance", "Relevant — physical (extreme weather, energy/water stress) and transition (carbon pricing, CBAM/TSRS/CSRD customer requests) risks assessed.")
    policy_txt = _val(payload, "policy_statement", f"{company} commits to protecting the environment, preventing pollution, fulfilling all applicable legal and voluntary compliance obligations, evaluating climate and life-cycle impacts, and continually improving its Environmental Management System (ISO 14001:2026).")
    rev = _val(info, "revizyon", "v1.0")
    dt = _val(info, "analizTarihi", date.today().isoformat())
    lead_auditor = _val(payload, "internal_auditor", _val(info, "danisman", "[Impartial Internal Auditor Name]"))
    audit_date = _val(payload, "internal_audit_date", "[YYYY-MM-DD]")
    mr_date = _val(payload, "management_review_date", "[YYYY-MM-DD]")

    written: list[Path] = []

    # 00 Transmittal Cover Letter
    d0 = Document()
    _add_doc_header(d0, "ISO 14001:2026 Certification / Transition Audit Transmittal Letter", "CB-LTR-00", company, rev, dt)
    d0.add_paragraph(f"To: {cb} ({cb_email})")
    d0.add_paragraph(f"Subject: {audit_type} — Stage-1 Readiness Dossier Submission ({company})")
    d0.add_paragraph(
        f"Dear Audit Planning Team,\n\n"
        f"{company} hereby submits its Stage-1 / Transition readiness documentation dossier for {audit_type} "
        f"against ISO 14001:2026 (published {tl['publication']}; transition period ends April 2029 — "
        f"confirm exact deadline with {cb})."
    )
    _add_kv_table(d0, [
        ("Organization Legal Name", company),
        ("Sites / Locations & Sector", sites),
        ("Employees in Scope", employees),
        ("Existing ISO 14001:2015 Cert No.", cert_no),
        ("Existing Cert Expiry", cert_exp),
        ("Requested Audit Type", audit_type),
        ("Target Audit Date", target_date),
        ("Contact Person / Email", f"{_val(info, 'iletisim', '[Contact]')} / {_val(info, 'eposta', '[email]')}"),
        ("Self-Assessment Readiness (GAP)", f"{gap_summary.get('compliance_pct')}% ({gap_summary.get('status')}) — {gap_summary.get('answered')}/{gap_summary.get('total_items')} items"),
        ("Mandatory Docs Gate", f"{readiness['ready_count']}/{readiness['total_mandatory']} marked ready ({readiness['stage_gate']})"),
    ])
    d0.add_heading("Attached Dossier Contents", level=2)
    for fn in (
        "00_Transmittal_Cover_Letter.docx",
        "01_EMS_Scope_and_Context_Climate_4.1_4.3.docx",
        "02_Environmental_Policy_and_Roles_5.2_5.3.docx",
        "04_Master_EMS_Registers.xlsx (10 sheets: CB Intake, Mandatory Docs, 2015→2026 Matrix, Aspects 6.1.2, Risks 6.1.4, Compliance 6.1.3, Objectives 6.2, Changes 6.3, Audit Program 9.2, CAPA 10.2)",
        "05_Change_Management_Procedure_6.3.docx",
        "06_Operational_and_Emergency_Summary_8.1_8.2.docx",
        "07_Internal_Audit_and_Management_Review_9.2_9.3.docx",
        "08_Submission_Manifest.json (SHA-256 inventory & gap summary)",
    ):
        d0.add_paragraph(fn, style="List Bullet")
    _add_sig_block(d0, sig_name, sig_title, dt)
    p0 = out_dir / "00_Transmittal_Cover_Letter.docx"
    d0.save(p0); written.append(p0)

    # 01 Scope, Context & Climate (4.1–4.3)
    d1 = Document()
    _add_doc_header(d1, "EMS Scope, Context, Climate Change & Interested Parties (Clauses 4.1–4.3)", "EMS-CTX-01", company, rev, dt)
    d1.add_heading("1. EMS Scope Statement (Clause 4.3)", level=2)
    d1.add_paragraph(scope_txt)
    _add_kv_table(d1, [
        ("Sites / Physical Boundaries", sites),
        ("Life-Cycle Considerations", "Raw material sourcing → internal processing → transport/logistics → customer use → end-of-life treatment/disposal [EDIT TO MATCH OPERATIONS]."),
        ("Exclusions", "None / [Document defensible justification if any activity/site is excluded]."),
    ])
    d1.add_heading("2. Organizational Context & Climate Change Determination (Clause 4.1)", level=2)
    d1.add_paragraph(climate_rel)
    _add_kv_table(d1, [
        ("Climate Physical & Transition Risks", "[Detail extreme weather, heat/flood, water stress, energy volatility, CBAM/SKDM/TSRS/CSRD exposure.]"),
        ("Biodiversity & Ecosystem Health", "[Assess site proximity to protected zones, land use, discharges, invasive species risk.]"),
        ("Pollution & Natural Resource Availability", "[Air, water, soil emissions; energy, raw material, and water scarcity.]"),
        ("Internal Issues", "[Competence, equipment age, software, capital budget, culture.]"),
    ])
    d1.add_heading("3. Interested Parties Matrix Summary (Clause 4.2)", level=2)
    _add_kv_table(d1, [
        ("Regulators / Authorities", "Permits, environmental declarations (e.g., EÇBS / MoTAT 2.0 / national portals), legal limits."),
        ("Customers / Supply Chain", "ISO 14001:2026 certificate, carbon footprint / CBAM / CSRD / VSME data requests."),
        ("Employees & Contractors", "Safe working environment, waste sorting rules, spill response training."),
        ("Communities / Investors / Banks", "Zero pollution incidents, transparent sustainability performance, green finance covenants."),
    ])
    _add_sig_block(d1, sig_name, sig_title, dt)
    p1 = out_dir / "01_EMS_Scope_and_Context_Climate_4.1_4.3.docx"
    d1.save(p1); written.append(p1)

    # 02 Policy & Roles (5.2–5.3)
    d2 = Document()
    _add_doc_header(d2, "Environmental Policy & Governance Roles (Clauses 5.2–5.3)", "EMS-POL-02", company, rev, dt)
    d2.add_heading("1. Environmental Policy (Clause 5.2)", level=2)
    d2.add_paragraph(policy_txt)
    d2.add_heading("2. Communication & Availability", level=2)
    d2.add_paragraph("Posted internally (intranet, bulletin boards, onboarding) and available externally upon request or company website. Reviewed annually during Management Review.")
    d2.add_heading("3. Roles, Responsibilities & Authorities (Clause 5.3)", level=2)
    _add_kv_table(d2, [
        ("Top Management", "Strategic alignment, policy approval, budget/resources, Management Review decisions (9.3)."),
        ("EMS Representative / Environment Lead", "Maintain EMS, aspects/risks (6.1), changes (6.3), legal compliance (6.1.3/9.1.2), reporting to management."),
        ("Operations / Production", "Apply operational controls (8.1), waste sorting, chemical handling, emergency drills (8.2)."),
        ("Procurement / Supply Chain", "Screen externally provided processes, products & services (8.1) for environmental criteria."),
        ("Internal Auditor (Impartial)", "Execute internal audit program (9.2) without auditing own work."),
    ])
    _add_sig_block(d2, sig_name, sig_title, dt)
    p2 = out_dir / "02_Environmental_Policy_and_Roles_5.2_5.3.docx"
    d2.save(p2); written.append(p2)

    # 05 Change Management Procedure (Clause 6.3 - NEW 2026)
    d5 = Document()
    _add_doc_header(d5, "Planning of Changes / Management of Change Procedure (Clause 6.3 — NEW 2026)", "EMS-SOP-63", company, rev, dt)
    d5.add_heading("1. Purpose & Scope", level=2)
    d5.add_paragraph("Establishes a structured, documented process to plan, assess, approve, implement, and review changes affecting the Environmental Management System (EMS) so intended outcomes and compliance integrity are maintained.")
    d5.add_heading("2. Trigger Events", level=2)
    for item in (
        "New or modified production lines, machinery, buildings, or site relocations.",
        "Introduction of new chemicals, fuels, raw materials, packaging, or waste streams.",
        "Changes in external providers, contractors, logistics, or waste recovery partners (Clause 8.1).",
        "Regulatory updates (e.g., EÇBS/MoTAT 2.0, TSRS, CSRD, CBAM) or climate-risk events.",
        "Organizational restructuring affecting EMS roles/competence (Clause 5.3 / 7.2).",
    ):
        d5.add_paragraph(item, style="List Bullet")
    d5.add_heading("3. Mandatory Workflow Steps", level=2)
    _add_kv_table(d5, [
        ("Step 1 — Change Request", "Log change description, rationale, owner, target date in Master Register [Change_Management_Log_6.3]."),
        ("Step 2 — Pre-Change EMS Impact Assessment", "Evaluate environmental aspects (6.1.2), compliance obligations (6.1.3), risks/opportunities (6.1.4), resources, and emergency plans (8.2)."),
        ("Step 3 — Approval Before Execution", "Sign-off by EMS Lead and affected Department Manager before operational implementation."),
        ("Step 4 — Controlled Implementation", "Update SOPs, training (7.2), supplier terms (8.1), permits, and monitoring plans."),
        ("Step 5 — Post-Change Review", "Verify unintended consequences did not occur and close record with evidence."),
    ])
    _add_sig_block(d5, sig_name, sig_title, dt)
    p5 = out_dir / "05_Change_Management_Procedure_6.3.docx"
    d5.save(p5); written.append(p5)

    # 06 Operational Controls & Emergency Summary (8.1–8.2)
    d6 = Document()
    _add_doc_header(d6, "Operational Control & Emergency Preparedness Summary (Clauses 8.1–8.2)", "EMS-OPS-06", company, rev, dt)
    d6.add_heading("1. Operational Controls & External Providers (Clause 8.1)", level=2)
    d6.add_paragraph("Covers internal processes AND externally provided processes, products, and services (2026 expanded terminology):")
    _add_kv_table(d6, [
        ("Waste & Hazardous Materials", "EWL / national waste coding, labeled storage, licensed transporters/recovery routes (e.g., MoTAT/EÇBS), SDS/MGBF sheets."),
        ("Energy, Air & Water", "Preventive maintenance, boiler/compressor checks, emission/wastewater permit monitoring, calibrated metering."),
        ("Externally Provided Processes, Products & Services", "Supplier environmental screening, green procurement criteria, contractor induction, contract compliance clauses."),
        ("Product End-of-Life & Design", "Recyclability/hazard considerations and customer disposal/recovery communication where applicable."),
    ])
    d6.add_heading("2. Emergency Preparedness & Response (Clause 8.2)", level=2)
    _add_kv_table(d6, [
        ("Scenarios Covered", "Chemical/oil spill, fire & fire-water runoff, gas leak, hazardous waste incident, flood/extreme weather."),
        ("Preparedness Controls", "Spill kits, secondary containment, emergency contact tree, eyewash/safety showers, evacuation map."),
        ("Annual Drill Schedule & Last Drill", "[Insert last drill date, participants, observations, and post-drill CAPA ref.]"),
    ])
    _add_sig_block(d6, sig_name, sig_title, dt)
    p6 = out_dir / "06_Operational_and_Emergency_Summary_8.1_8.2.docx"
    d6.save(p6); written.append(p6)

    # 07 Internal Audit & Management Review Summary (9.2–9.3)
    d7 = Document()
    _add_doc_header(d7, "Internal Transition Audit & Management Review Summary (Clauses 9.2–9.3)", "EMS-AUD-07", company, rev, dt)
    d7.add_heading("1. Internal Transition Audit Report Summary (Clause 9.2)", level=2)
    _add_kv_table(d7, [
        ("Audit Objective (explicit per 2026)", "Verify conformity, effectiveness, and transition readiness of the EMS against ISO 14001:2026 and internal procedures."),
        ("Audit Scope", scope_txt),
        ("Audit Criteria", "ISO 14001:2026 requirements, EMS documentation, legal/compliance obligations (6.1.3)."),
        ("Audit Date & Impartial Auditor", f"{audit_date} — {lead_auditor}"),
        ("Findings Summary (NCs / Observations)", "[Attach full checklist, attendance sheet, and link every NC to CAPA_Register_10.2.]"),
    ])
    d7.add_heading("2. Management Review Minutes Summary (Clause 9.3)", level=2)
    _add_kv_table(d7, [
        ("Review Date & Attendees", f"{mr_date} — [Top Management names & roles]"),
        ("Status of Previous Actions", "[Attach prior review action tracker.]"),
        ("Changes in External/Internal Issues (incl. Climate & 6.3)", "[Summarize Clause 4.1–4.2 climate/biodiversity shifts, legal updates, and MoC changes.]"),
        ("Environmental Performance & Compliance", "[Summarize objectives (6.2), KPIs, Scope 1–3/energy/water/waste trends, compliance eval (9.1.2).]"),
        ("Audit Results & Adequacy of Resources", "[Summarize Clause 9.2 audit outcomes, CAPA status, and approved budget/staffing.]"),
        ("Transition Decision / Sign-Off", f"Ready to submit Stage-1 / Transition dossier to {cb}: [YES / CONDITIONAL — PENDING ACTIONS]"),
    ])
    _add_sig_block(d7, sig_name, sig_title, dt)
    p7 = out_dir / "07_Internal_Audit_and_Management_Review_9.2_9.3.docx"
    d7.save(p7); written.append(p7)

    return written


def _write_xlsx_workbook(out_path: Path, payload: dict, readiness: dict, gap_summary: dict, tl: dict) -> Path:
    from openpyxl import Workbook
    from openpyxl.styles import Font, PatternFill

    wb = Workbook()
    hf = PatternFill("solid", fgColor="14533C")
    hfont = Font(bold=True, color="FFFFFF")

    def sheet(name: str, headers: list[str], rows: list[list], first: bool = False):
        ws = wb.active if first else wb.create_sheet(title=name[:31])
        ws.title = name[:31]
        ws.append(headers)
        for cell in ws[1]:
            cell.fill = hf
            cell.font = hfont
        for r in rows:
            ws.append(r)
        for col in ws.columns:
            max_len = max((len(str(c.value or "")) for c in col), default=10)
            ws.column_dimensions[col[0].column_letter].width = min(56, max(12, max_len + 2))
        ws.freeze_panes = "A2"
        return ws

    info = payload.get("info") or {}
    company = _val(payload, "firma", _val(info, "firma", "[ORGANIZATION NAME]"))
    sheet("Cover_CB_Intake", ["Field", "Value"], [
        ["Standard", "ISO 14001:2026"],
        ["Organization", company],
        ["Certification Body", _val(payload, "certification_body")],
        ["CB Contact Email", _val(payload, "cb_email")],
        ["Audit Type", _val(payload, "audit_type", "Transition Audit (2015 → 2026)")],
        ["Existing Cert No.", _val(payload, "existing_cert_no", "N/A")],
        ["Existing Cert Expiry", _val(payload, "existing_cert_expiry", "N/A")],
        ["Sites / Sector", _val(payload, "sites", _val(info, "sektor"))],
        ["Employees", _val(payload, "employees", _val(info, "calisan"))],
        ["Target Audit Date", _val(payload, "target_audit_date", _val(info, "hedefTarih"))],
        ["Contact", f"{_val(info, 'iletisim')} / {_val(info, 'eposta')}"],
        ["GAP Readiness %", f"{gap_summary.get('compliance_pct')}% ({gap_summary.get('status')})"],
        ["Mandatory Docs Gate", f"{readiness['ready_count']}/{readiness['total_mandatory']} — {readiness['stage_gate']}"],
        ["Transition Dates Note", f"Published {tl['publication']}; QSI end {tl['transition_end']}; TÜV SÜD/IHK end 2029-04-14"],
    ], first=True)

    sheet("Mandatory_Docs_Checklist", ["ID", "Kind", "Clause", "2026 Focus", "Requirement", "Dossier File / Tab", "Status (ready/draft)"], [
        [i["id"], i["kind"], i["clause"], "YES" if i["rev2026"] else "", i["title"], i["file"], i["status"]]
        for i in readiness["items"]
    ])

    sheet("2015_to_2026_Matrix", ["Clause 2026", "Clause 2015", "Change", "Key Focus", "Verification", "Current Org Doc ID"], [
        [c["clause"], c["clause_2015"] or "NEW", c["change"], c["topic"], c["verification"], "[Map existing doc ID]"]
        for c in CLAUSES
    ])

    aspects = payload.get("aspects") or [
        {"process": "[e.g., Boiler / Heating]", "stage": "Operations", "aspect": "Natural gas combustion", "impact": "GHG / air emissions", "method": "L5x5", "score": 12, "sig": "YES", "control": "Annual maintenance & emission test"},
        {"process": "[e.g., Purchasing]", "stage": "Upstream", "aspect": "Raw material packaging", "impact": "Resource depletion / waste", "method": "L5x5", "score": 9, "sig": "NO", "control": "Supplier recyclability clause"},
    ]
    sheet("Environmental_Aspects_6.1.2", ["Process", "Life-Cycle Stage", "Aspect", "Impact", "Method", "Score", "Significant", "Operational Control"], [
        [a.get("process",""), a.get("stage",""), a.get("aspect",""), a.get("impact",""), a.get("method",""), a.get("score",""), a.get("sig",""), a.get("control","")]
        for a in aspects
    ])

    risks = payload.get("risks_opportunities") or [
        {"id": "RO-01", "type": "Risk", "source": "4.1 Climate", "desc": "Heat/flood/carbon price impact on operations", "action": "Energy efficiency & resilience plan", "owner": "[Owner]", "status": "Open"},
        {"id": "RO-02", "type": "Opportunity", "source": "4.2 Customer", "desc": "Low-carbon product demand in EU market", "action": "Track Scope 1–3 intensity & VSME/CBAM data", "owner": "[Owner]", "status": "Planned"},
    ]
    sheet("Risks_Opportunities_6.1.4", ["ID", "Type", "Source Clause", "Description", "Planned Action", "Owner", "Status"], [
        [r.get("id",""), r.get("type",""), r.get("source",""), r.get("desc",""), r.get("action",""), r.get("owner",""), r.get("status","")]
        for r in risks
    ])

    legal = payload.get("compliance_obligations") or [
        {"id": "LEG-01", "law": "[Waste Regulation / EWL / MoTAT 2.0]", "authority": "[Ministry / Agency]", "obligation": "Licensed waste coding & dispatch logs", "freq": "Continuous / Annual", "last_eval": "[YYYY-MM-DD]", "status": "[Compliant / Verify]"},
        {"id": "LEG-02", "law": "[Air / Wastewater Permit]", "authority": "[Authority]", "obligation": "Stack/discharge measurements within limits", "freq": "Annual / Biennial", "last_eval": "[YYYY-MM-DD]", "status": "[Compliant / Verify]"},
        {"id": "LEG-03", "law": "[Sustainability Reporting: TSRS / CSRD / CBAM]", "authority": "[If applicable]", "obligation": "GHG / environmental disclosures", "freq": "Annual / Quarterly", "last_eval": "[YYYY-MM-DD]", "status": "[Verify applicability]"},
    ]
    sheet("Compliance_Obligations_6.1.3", ["ID", "Regulation / Permit", "Authority", "Key Obligation", "Frequency", "Last Evaluation", "Compliance Status"], [
        [l.get("id",""), l.get("law",""), l.get("authority",""), l.get("obligation",""), l.get("freq",""), l.get("last_eval",""), l.get("status","")]
        for l in legal
    ])

    objs = payload.get("objectives") or [
        {"id": "OBJ-01", "objective": "[e.g., Reduce electricity intensity]", "baseline": "[2025 kWh/unit]", "target": "[-10% by 2027]", "owner": "[Owner]", "budget": "[Amount]", "due": "[YYYY-MM-DD]", "status": "Active"},
    ]
    sheet("Objectives_KPIs_6.2", ["ID", "Objective", "Baseline", "Target", "Owner", "Budget", "Due Date", "Status"], [
        [o.get("id",""), o.get("objective",""), o.get("baseline",""), o.get("target",""), o.get("owner",""), o.get("budget",""), o.get("due",""), o.get("status","")]
        for o in objs
    ])

    changes = payload.get("changes") or [
        {"id": "MOC-01", "date": date.today().isoformat(), "desc": "[Describe planned change]", "ems_impact": "[Assess 6.1.2 / 6.1.3 / 8.1 / 8.2]", "approver": "[Approver]", "post_review": "[Pending]"},
    ]
    sheet("Change_Management_Log_6.3", ["ID", "Date", "Change Description", "EMS Impact Assessment", "Approved By", "Post-Change Review"], [
        [c.get("id",""), c.get("date",""), c.get("desc",""), c.get("ems_impact",""), c.get("approver",""), c.get("post_review","")]
        for c in changes
    ])

    audits = payload.get("audit_program") or [
        {"id": "AUD-2026-01", "clause": "4–10 (Transition)", "objective": "Verify ISO 14001:2026 readiness", "scope": _val(payload, "sites", "[All sites]"), "criteria": "ISO 14001:2026 + legal register", "auditor": _val(payload, "internal_auditor", "[Impartial Auditor]"), "date": _val(payload, "internal_audit_date", "[YYYY-MM-DD]"), "status": "Planned"},
    ]
    sheet("Internal_Audit_Program_9.2", ["Audit ID", "Clauses", "Objective (2026)", "Scope", "Criteria", "Impartial Auditor", "Planned Date", "Status"], [
        [a.get("id",""), a.get("clause",""), a.get("objective",""), a.get("scope",""), a.get("criteria",""), a.get("auditor",""), a.get("date",""), a.get("status","")]
        for a in audits
    ])

    capas = payload.get("capas") or [
        {"id": "CAPA-01", "clause": "[Clause]", "finding": "[Nonconformity / gap]", "root_cause": "[5-Why]", "action": "[Corrective action]", "owner": "[Owner]", "due": "[YYYY-MM-DD]", "verified": "[Open]"},
    ]
    sheet("CAPA_Register_10.2", ["ID", "Clause", "Finding", "Root Cause", "Action", "Owner", "Due Date", "Effectiveness Verified"], [
        [c.get("id",""), c.get("clause",""), c.get("finding",""), c.get("root_cause",""), c.get("action",""), c.get("owner",""), c.get("due",""), c.get("verified","")]
        for c in capas
    ])

    wb.save(out_path)
    return out_path


def _sha256(path: Path) -> str:
    h = hashlib.sha256()
    h.update(path.read_bytes())
    return h.hexdigest()


def generate_dossier(payload: dict, output_dir: str | Path, make_zip: bool = True) -> dict:
    """Build complete ISO 14001:2026 CB Submission Dossier (.docx + .xlsx + manifest + .zip)."""
    out_root = Path(output_dir).resolve()
    info = payload.get("info") or {}
    company = str(payload.get("firma") or info.get("firma") or "Organization")
    slug = _safe_slug(company)
    dt_str = date.today().isoformat()
    pack_dir = out_root / f"ISO14001_2026_CB_Dossier_{slug}_{dt_str}"
    pack_dir.mkdir(parents=True, exist_ok=True)

    tl = transition_timeline()
    readiness = check_mandatory_readiness(payload)
    gap_summary = score_assessment(payload, lang=str(payload.get("lang") or "en"))

    files = _write_docx_files(pack_dir, payload, readiness, gap_summary, tl)
    xlsx_path = _write_xlsx_workbook(pack_dir / "04_Master_EMS_Registers.xlsx", payload, readiness, gap_summary, tl)
    files.append(xlsx_path)

    manifest = {
        "schema": "ems-nexus-cb-submission-manifest/1.0",
        "standard": "ISO 14001:2026",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "organization": company,
        "certification_body": payload.get("certification_body", ""),
        "audit_type": payload.get("audit_type", "Transition Audit (2015 → 2026)"),
        "stage_gate": readiness,
        "gap_summary": {
            "compliance_pct": gap_summary.get("compliance_pct"),
            "status": gap_summary.get("status"),
            "answered": gap_summary.get("answered"),
            "total_items": gap_summary.get("total_items"),
            "evidence_confidence_pct": gap_summary.get("evidence_confidence_pct"),
        },
        "files": [
            {"name": f.name, "bytes": f.stat().st_size, "sha256": _sha256(f)}
            for f in sorted(files, key=lambda x: x.name)
        ],
        "disclaimer": "Structured submission draft generated by ems-nexus. Replace all [TO BE COMPLETED] markers, attach real third-party/operational evidence, and obtain Top Management signature before submitting to your accredited Certification Body.",
    }
    manifest_path = pack_dir / "08_Submission_Manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    files.append(manifest_path)

    zip_path = None
    if make_zip:
        zip_path = out_root / f"ISO14001_2026_CB_Dossier_{slug}_{dt_str}.zip"
        with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
            for f in sorted(files, key=lambda x: x.name):
                zf.write(f, arcname=f"{pack_dir.name}/{f.name}")

    return {
        "ok": True,
        "dossier_dir": str(pack_dir),
        "zip_path": str(zip_path) if zip_path else None,
        "file_count": len(files),
        "files": [f.name for f in sorted(files, key=lambda x: x.name)],
        "stage_gate": readiness["stage_gate"],
        "completion_pct": readiness["completion_pct"],
        "missing_documents": readiness["missing_documents"],
        "missing_evidence_records": readiness["missing_evidence_records"],
        "missing_application_fields": readiness["missing_application_fields"],
    }


def cli_main() -> None:
    import argparse

    ap = argparse.ArgumentParser(description="Generate ISO 14001:2026 Stage-1 / Transition CB Submission Dossier (.docx + .xlsx + .zip)")
    ap.add_argument("input_json", help="Path to exported web-app JSON or CB intake JSON")
    ap.add_argument("-o", "--output", default="cb_dossier_out", help="Output directory (default: cb_dossier_out)")
    args = ap.parse_args()
    payload = json.loads(Path(args.input_json).read_text(encoding="utf-8"))
    print(json.dumps(generate_dossier(payload, args.output, make_zip=True), ensure_ascii=False, indent=2))
