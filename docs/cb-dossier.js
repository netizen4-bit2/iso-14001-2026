/* ems-nexus ISO 14001:2026 Certification Body (CB) Stage-1 / Transition Dossier Builder
   Localized via window.EMS_CB_I18N (EN / TR / FR / DE). 100% browser-local. */
(function () {
  "use strict";

  const CB_KEY = "ems-nexus-cb-dossier-v1";
  const T = window.EMS_CB_I18N || {
    docKind: "document",
    evKind: "evidence",
    goLabel: "GO",
    nogoLabel: "NO-GO",
    readyWord: "ready",
    readyUpper: "READY",
    fillHint: "(+ fill required fields)",
    libError: "Required export libraries (JSZip / SheetJS) failed to load. Check internet connection.",
    mandatory: [
      ["DOC-01", "document", "4.3", "EMS Scope Statement (boundaries & life-cycle)", true],
      ["DOC-02", "document", "5.2", "Environmental Policy (signed by Top Management)", false],
      ["DOC-03", "document", "6.1.1 / 6.1.4", "Risks & Opportunities Register (incl. climate)", true],
      ["DOC-04", "document", "6.1.2", "Significant Aspects & Life-Cycle Register", true],
      ["DOC-05", "document", "6.1.3", "Compliance Obligations / Legal Register", false],
      ["DOC-06", "document", "6.2", "Environmental Objectives, KPIs & Plans", false],
      ["DOC-07", "document", "6.3", "Planning of Changes / MoC Procedure", true],
      ["DOC-08", "document", "8.1", "Operational Controls (incl. external providers)", true],
      ["DOC-09", "document", "8.2", "Emergency Preparedness & Response Plan", false],
      ["REC-01", "evidence", "7.2", "Competence & Training Evidence", false],
      ["REC-02", "evidence", "7.4", "Internal & External Communication Evidence", false],
      ["REC-03", "evidence", "9.1.1", "Monitoring, Measurement & Calibration Records", false],
      ["REC-04", "evidence", "9.1.2", "Legal Compliance Evaluation Records", false],
      ["REC-05", "evidence", "9.2", "Internal Audit Program (objectives/criteria) & Results", true],
      ["REC-06", "evidence", "9.3", "Management Review Minutes & Sign-Off", false],
      ["REC-07", "evidence", "10.2", "Nonconformity, Root-Cause & CAPA Records", false],
    ],
  };

  const MANDATORY = T.mandatory;
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const today = () => new Date().toISOString().slice(0, 10);

  function load() { try { return JSON.parse(localStorage.getItem(CB_KEY)) || {}; } catch (_) { return {}; } }
  function save(d) { try { localStorage.setItem(CB_KEY, JSON.stringify(d)); } catch (_) {} }

  let data = load();
  if (!data.evidence_status) data.evidence_status = {};

  function getField(id, fallback = "") {
    const el = $(id);
    return el ? (el.value || "").trim() || fallback : fallback;
  }

  function readPayload() {
    const company = getField("f_firma") || getField("cbCompany", "[ORGANIZATION NAME]");
    const sector = getField("f_sektor");
    const employees = getField("f_calisan");
    const contact = getField("f_iletisim");
    const email = getField("f_eposta");
    const targetAudit = getField("cbTargetDate") || getField("f_hedefTarih") || "[YYYY-MM-DD]";
    const rev = getField("f_revizyon", "v1.0");
    return {
      standard: "ISO 14001:2026",
      lang: (window.EMS_UI && window.EMS_UI.lang) || "en",
      firma: company,
      certification_body: getField("cbName", "TÜV SÜD"),
      cb_email: getField("cbEmail", "applications@certification-body.example"),
      audit_type: getField("cbAuditType", "Transition Audit (ISO 14001:2015 → ISO 14001:2026)"),
      existing_cert_no: getField("cbCertNo", "[N/A or ISO 14001:2015 Cert No.]"),
      existing_cert_expiry: getField("cbCertExp", "[YYYY-MM-DD or N/A]"),
      sites: getField("cbSites", sector || "[Site address(es) & NACE/sector]"),
      employees: employees || "[Headcount]",
      target_audit_date: targetAudit,
      authorized_signatory: getField("cbSignatory", "[Top Management Name]"),
      signatory_title: getField("cbSigTitle", "General Manager / EMS Representative"),
      internal_auditor: getField("cbAuditor", getField("f_danisman", "[Impartial Internal Auditor]")),
      internal_audit_date: getField("cbAuditDate", "[YYYY-MM-DD]"),
      management_review_date: getField("cbMrDate", "[YYYY-MM-DD]"),
      scope_statement: getField("cbScope", "[Define sites, processes, products/services, exclusions & life-cycle boundaries]"),
      climate_relevance: getField("cbClimate", "Relevant — physical and transition climate risks assessed; biodiversity and resource constraints reviewed."),
      policy_statement: getField("cbPolicy", `${company} commits to environmental protection, pollution prevention, legal and voluntary compliance, climate and life-cycle evaluation, and continual improvement of its ISO 14001:2026 EMS.`),
      evidence_status: data.evidence_status,
      info: { firma: company, sektor: sector, calisan: employees, iletisim: contact, eposta: email, hedefTarih: targetAudit, revizyon: rev, analizTarihi: today() },
      answers: (() => {
        try {
          const st = JSON.parse(localStorage.getItem("ems-nexus-iso14001-2026-records-v1"));
          const rec = st && st.records && (st.records.find(r => r.id === st.activeId) || st.records[0]);
          return (rec && rec.answers) || {};
        } catch (_) { return {}; }
      })(),
    };
  }

  function renderGate() {
    const body = $("cbGateBody");
    const badge = $("cbGateBadge");
    if (!body || !badge) return;
    let ready = 0;
    body.innerHTML = MANDATORY.map(([id, kind, clause, title, rev]) => {
      const checked = data.evidence_status[id] === "ready";
      if (checked) ready++;
      const kindTxt = kind === "document" ? T.docKind : T.evKind;
      return `<tr>
        <td><input type="checkbox" data-cbdoc="${id}" ${checked ? "checked" : ""}></td>
        <td><b>${id}</b></td>
        <td><span class="tag chip">${esc(kindTxt)}</span></td>
        <td>${esc(clause)}${rev ? ' <span class="tag rev">2026</span>' : ""}</td>
        <td>${esc(title)}</td>
      </tr>`;
    }).join("");
    const companyOk = !!(getField("f_firma") || getField("cbCompany"));
    const scopeOk = !!getField("cbScope");
    const sigOk = !!getField("cbSignatory");
    const go = ready === MANDATORY.length && companyOk && scopeOk && sigOk;
    badge.className = "status " + (go ? "st-hazir" : ready >= 10 ? "st-calisma" : "st-kritik");
    badge.textContent = go
      ? `${T.goLabel} — ${ready}/${MANDATORY.length} ${T.readyUpper}`
      : `${T.nogoLabel} — ${ready}/${MANDATORY.length} ${T.readyWord}${(!companyOk || !scopeOk || !sigOk) ? " " + T.fillHint : ""}`;
  }

  function wordHtml(title, docId, p, bodyHtml) {
    return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head><meta charset="utf-8"><title>${esc(title)}</title>
<style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#1b2b24;line-height:1.45}
h1{color:#0d3c2b;border-bottom:2px solid #176246;padding-bottom:4px}h2{color:#176246;margin-top:16pt}
.meta{font-size:9pt;color:#176246;margin-bottom:8pt}.warn{font-size:9pt;color:#8a5a0a;background:#fff6e6;padding:6pt;border:1px solid #e9c98d}
table{border-collapse:collapse;width:100%;margin:10pt 0}th,td{border:1px solid #b9cbc3;padding:6pt;text-align:left;vertical-align:top}th{background:#14533c;color:#fff}</style></head>
<body>
<div class="meta">${esc(p.firma)} | ${esc(docId)} | Rev ${esc(p.info.revizyon)} | Effective: ${esc(p.info.analizTarihi)}</div>
<h1>${esc(title)}</h1>
<p class="warn"><b>DRAFT SUBMISSION TEMPLATE</b> — Replace all [TO BE COMPLETED] markers, attach verified evidence, and obtain Top Management signature before submitting to your accredited Certification Body. No copyrighted ISO standard text is reproduced.</p>
${bodyHtml}
<h2>Authorization &amp; Approval</h2>
<table><tr><th style="width:32%">Field</th><th>Value</th></tr>
<tr><td>Authorized Signatory</td><td>${esc(p.authorized_signatory)}</td></tr>
<tr><td>Title / Role</td><td>${esc(p.signatory_title)}</td></tr>
<tr><td>Date</td><td>${esc(p.info.analizTarihi)}</td></tr>
<tr><td>Signature</td><td>____________________________________</td></tr></table>
</body></html>`;
  }

  function buildXlsxBytes(p, gateText) {
    const wb = XLSX.utils.book_new();
    const add = (name, aoa, widths) => {
      const ws = XLSX.utils.aoa_to_sheet(aoa);
      ws["!cols"] = widths.map(w => ({ wch: w }));
      XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
    };
    add("Cover_CB_Intake", [
      ["Field", "Value"],
      ["Standard", "ISO 14001:2026"],
      ["Organization", p.firma],
      ["Certification Body", p.certification_body],
      ["CB Contact Email", p.cb_email],
      ["Audit Type", p.audit_type],
      ["Existing Cert No.", p.existing_cert_no],
      ["Existing Cert Expiry", p.existing_cert_expiry],
      ["Sites / Sector", p.sites],
      ["Employees", p.employees],
      ["Target Audit Date", p.target_audit_date],
      ["Mandatory Gate", gateText],
      ["Transition Note", "Published 2026-04-15; QSI end 2029-04-30; TÜV SÜD/IHK end 2029-04-14"],
    ], [28, 56]);
    add("Mandatory_Docs_Checklist", [["ID", "Kind", "Clause", "2026 Focus", "Requirement", "Status"]].concat(
      MANDATORY.map(([id, kind, cl, title, rev]) => [id, kind, cl, rev ? "YES" : "", title, data.evidence_status[id] === "ready" ? "ready" : "draft"])
    ), [10, 10, 14, 10, 50, 12]);
    add("2015_to_2026_Matrix", [
      ["2026 Clause", "2015 Clause", "Change", "Key Focus", "Org Doc ID"],
      ["4.1", "4.1", "Extended", "Climate change relevance, biodiversity, pollution, resources", "[Doc ID]"],
      ["4.2", "4.2", "Extended", "Stakeholder climate/environmental expectations", "[Doc ID]"],
      ["4.3", "4.3", "Extended", "EMS scope boundaries & life-cycle considerations", "[Doc ID]"],
      ["6.1.2", "6.1.2", "Strengthened", "Value-chain / life-cycle environmental aspects", "[Doc ID]"],
      ["6.1.4", "6.1.4", "Restructured", "Standalone risks & opportunities register", "[Doc ID]"],
      ["6.3", "NEW", "New clause", "Structured planning of changes (MoC)", "[Doc ID]"],
      ["8.1", "8.1", "Extended", "Externally provided processes, products & services", "[Doc ID]"],
      ["9.2", "9.2", "Clarified", "Explicit audit objectives, scope, criteria & program", "[Doc ID]"],
    ], [12, 12, 14, 48, 16]);
    add("Environmental_Aspects_6.1.2", [
      ["Process", "Life-Cycle Stage", "Aspect", "Impact", "Method", "Score", "Significant", "Control"],
      ["[Boiler / Heating]", "Operations", "Natural gas combustion", "GHG / air emissions", "L5x5", 12, "YES", "Maintenance & emission test"],
      ["[Purchasing]", "Upstream", "Packaging materials", "Waste / resource use", "L5x5", 9, "NO", "Recyclability clause"],
    ], [20, 16, 28, 24, 10, 8, 12, 28]);
    add("Risks_Opportunities_6.1.4", [
      ["ID", "Type", "Source", "Description", "Action", "Owner", "Status"],
      ["RO-01", "Risk", "4.1 Climate", "Heat/flood/carbon cost impact", "Resilience & energy plan", "[Owner]", "Open"],
      ["RO-02", "Opportunity", "4.2 Customer", "Low-carbon EU product demand", "Scope 1-3 & VSME/CBAM readiness", "[Owner]", "Planned"],
    ], [8, 12, 16, 36, 32, 14, 12]);
    add("Compliance_Obligations_6.1.3", [
      ["ID", "Regulation / Permit", "Authority", "Obligation", "Frequency", "Last Eval", "Status"],
      ["LEG-01", "[Waste Reg / EWL / MoTAT 2.0]", "[Ministry]", "Licensed waste coding & dispatch", "Continuous", "[YYYY-MM-DD]", "Verify"],
      ["LEG-02", "[Air / Wastewater Permit]", "[Authority]", "Measurements within limits", "Annual", "[YYYY-MM-DD]", "Verify"],
      ["LEG-03", "[TSRS / CSRD / CBAM]", "[If applicable]", "Sustainability disclosures", "Annual", "[YYYY-MM-DD]", "Verify"],
    ], [8, 30, 18, 32, 14, 14, 12]);
    add("Objectives_KPIs_6.2", [
      ["ID", "Objective", "Baseline", "Target", "Owner", "Budget", "Due", "Status"],
      ["OBJ-01", "[Reduce electricity intensity]", "[2025 kWh/unit]", "[-10% by 2027]", "[Owner]", "[Amount]", "[YYYY-MM-DD]", "Active"],
    ], [8, 32, 18, 16, 14, 12, 12, 12]);
    add("Change_Management_Log_6.3", [
      ["ID", "Date", "Change Description", "EMS Impact Assessment", "Approved By", "Post-Change Review"],
      ["MOC-01", today(), "[Describe planned change]", "[Assess 6.1.2 / 6.1.3 / 8.1 / 8.2]", "[Approver]", "Pending"],
    ], [10, 12, 32, 34, 16, 16]);
    add("Internal_Audit_Program_9.2", [
      ["Audit ID", "Clauses", "Objective (2026)", "Scope", "Criteria", "Auditor", "Date", "Status"],
      ["AUD-2026-01", "4-10", "Verify ISO 14001:2026 readiness", p.sites, "ISO 14001:2026 + legal register", p.internal_auditor, p.internal_audit_date, "Planned"],
    ], [14, 10, 30, 24, 28, 20, 12, 12]);
    add("CAPA_Register_10.2", [
      ["ID", "Clause", "Finding", "Root Cause", "Action", "Owner", "Due", "Verified"],
      ["CAPA-01", "[Clause]", "[Finding]", "[5-Why]", "[Action]", "[Owner]", "[YYYY-MM-DD]", "Open"],
    ], [10, 10, 28, 22, 28, 14, 12, 12]);
    return XLSX.write(wb, { bookType: "xlsx", type: "uint8array" });
  }

  async function sha256Hex(uint8) {
    if (!crypto || !crypto.subtle) return "unavailable";
    const buf = await crypto.subtle.digest("SHA-256", uint8);
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  }

  async function downloadZip() {
    if (!window.JSZip || !window.XLSX) { alert(T.libError); return; }
    const p = readPayload();
    const readyCount = MANDATORY.filter(([id]) => data.evidence_status[id] === "ready").length;
    const gateText = $("cbGateBadge") ? $("cbGateBadge").textContent : `${readyCount}/${MANDATORY.length}`;
    const slug = (p.firma || "Organization").replace(/[^A-Za-z0-9_-]+/g, "_").slice(0, 42) || "Organization";
    const folder = `ISO14001_2026_CB_Dossier_${slug}_${today()}`;
    const zip = new JSZip();
    const root = zip.folder(folder);
    const enc = new TextEncoder();

    const docs = [
      ["00_Transmittal_Cover_Letter.doc", wordHtml("ISO 14001:2026 Audit Transmittal Letter", "CB-LTR-00", p,
        `<p><b>To:</b> ${esc(p.certification_body)} (${esc(p.cb_email)})</p>
         <p><b>Subject:</b> ${esc(p.audit_type)} — Stage-1 Readiness Dossier (${esc(p.firma)})</p>
         <table><tr><th>Field</th><th>Value</th></tr>
         <tr><td>Organization</td><td>${esc(p.firma)}</td></tr><tr><td>Sites / Sector</td><td>${esc(p.sites)}</td></tr>
         <tr><td>Employees</td><td>${esc(p.employees)}</td></tr><tr><td>Existing Cert No. / Expiry</td><td>${esc(p.existing_cert_no)} / ${esc(p.existing_cert_expiry)}</td></tr>
         <tr><td>Target Audit Date</td><td>${esc(p.target_audit_date)}</td></tr><tr><td>Mandatory Docs Gate</td><td>${esc(gateText)}</td></tr></table>`)],
      ["01_EMS_Scope_and_Context_Climate_4.1_4.3.doc", wordHtml("EMS Scope, Context, Climate & Interested Parties (4.1–4.3)", "EMS-CTX-01", p,
        `<h2>1. EMS Scope (Clause 4.3)</h2><p>${esc(p.scope_statement)}</p>
         <h2>2. Context &amp; Climate Change Determination (Clause 4.1)</h2><p>${esc(p.climate_relevance)}</p>
         <h2>3. Interested Parties (Clause 4.2)</h2><table><tr><th>Party</th><th>Expectations &amp; Compliance Link</th></tr>
         <tr><td>Regulators</td><td>Environmental permits, EÇBS / MoTAT 2.0 / national portals</td></tr>
         <tr><td>Customers</td><td>ISO 14001:2026 certificate, CBAM/CSRD/TSRS/VSME data</td></tr>
         <tr><td>Employees &amp; Communities</td><td>Safe workplace, waste sorting, zero incidents</td></tr></table>`)],
      ["02_Environmental_Policy_and_Roles_5.2_5.3.doc", wordHtml("Environmental Policy & Roles (5.2–5.3)", "EMS-POL-02", p,
        `<h2>1. Environmental Policy (Clause 5.2)</h2><p>${esc(p.policy_statement)}</p>
         <h2>2. Roles &amp; Authorities (Clause 5.3)</h2><table><tr><th>Role</th><th>Responsibility</th></tr>
         <tr><td>Top Management</td><td>Policy approval, resources, Management Review (9.3)</td></tr>
         <tr><td>EMS Representative</td><td>Aspects/risks (6.1), changes (6.3), legal register (6.1.3), reporting</td></tr>
         <tr><td>Procurement</td><td>External provider screening (8.1)</td></tr>
         <tr><td>Internal Auditor</td><td>Impartial internal audits (9.2)</td></tr></table>`)],
      ["05_Change_Management_Procedure_6.3.doc", wordHtml("Planning of Changes Procedure (Clause 6.3 — NEW 2026)", "EMS-SOP-63", p,
        `<p>Structured MoC workflow: (1) Log request in Change_Management_Log_6.3 → (2) Pre-change EMS impact check (6.1.2, 6.1.3, 6.1.4, 8.2) → (3) Approval before execution → (4) Controlled rollout (SOPs, training, suppliers) → (5) Post-change review.</p>`)],
      ["06_Operational_and_Emergency_Summary_8.1_8.2.doc", wordHtml("Operational Control & Emergency Summary (8.1–8.2)", "EMS-OPS-06", p,
        `<h2>1. Operational Control (Clause 8.1)</h2><p>Controls cover waste coding/licensing, air/water/energy monitoring, AND externally provided processes, products, and services (2026 scope).</p>
         <h2>2. Emergency Preparedness (Clause 8.2)</h2><p>Spill, fire-water, gas leak, and extreme weather response plans with annual drills. Last drill date: [TO BE COMPLETED].</p>`)],
      ["07_Internal_Audit_and_Management_Review_9.2_9.3.doc", wordHtml("Internal Transition Audit & Management Review (9.2–9.3)", "EMS-AUD-07", p,
        `<h2>1. Internal Audit (Clause 9.2)</h2><p>Objective: Verify ISO 14001:2026 conformity &amp; readiness · Scope: ${esc(p.scope_statement)} · Criteria: ISO 14001:2026 + legal register · Auditor: ${esc(p.internal_auditor)} · Date: ${esc(p.internal_audit_date)}</p>
         <h2>2. Management Review (Clause 9.3)</h2><p>Review Date: ${esc(p.management_review_date)} · Decision to submit to ${esc(p.certification_body)}: [YES / CONDITIONAL]</p>`)],
    ];

    const manifestFiles = [];
    for (const [name, content] of docs) {
      const bytes = enc.encode(content);
      root.file(name, bytes);
      manifestFiles.push({ name, bytes: bytes.length, sha256: await sha256Hex(bytes) });
    }
    const xlsxBytes = buildXlsxBytes(p, gateText);
    root.file("04_Master_EMS_Registers.xlsx", xlsxBytes);
    manifestFiles.push({ name: "04_Master_EMS_Registers.xlsx", bytes: xlsxBytes.length, sha256: await sha256Hex(xlsxBytes) });

    const intakeBytes = enc.encode(JSON.stringify(p, null, 2));
    root.file("cb_intake.json", intakeBytes);
    manifestFiles.push({ name: "cb_intake.json", bytes: intakeBytes.length, sha256: await sha256Hex(intakeBytes) });

    root.file("08_Submission_Manifest.json", JSON.stringify({
      schema: "ems-nexus-cb-submission-manifest/1.0",
      standard: "ISO 14001:2026",
      generated_at: new Date().toISOString(),
      organization: p.firma,
      certification_body: p.certification_body,
      stage_gate: gateText,
      files: manifestFiles,
      native_docx_tip: "Run `ems-dossier cb_intake.json` or MCP tool `generate_cb_submission_dossier` to convert into native Microsoft Word .docx files.",
    }, null, 2));

    const blob = await zip.generateAsync({ type: "blob" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${folder}.zip`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function downloadIntakeJson() {
    const p = readPayload();
    const blob = new Blob([JSON.stringify(p, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `cb_intake_${(p.firma || "org").replace(/[^A-Za-z0-9_-]+/g, "_")}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function openCbEmail() {
    const p = readPayload();
    const gate = $("cbGateBadge") ? $("cbGateBadge").textContent : "";
    const subject = `${p.audit_type} — Stage-1 Readiness Dossier Submission (${p.firma})`;
    const body = [
      `Dear ${p.certification_body} Audit Planning Team,`,
      ``,
      `${p.firma} requests scheduling for: ${p.audit_type}.`,
      `Sites / Sector: ${p.sites}`,
      `Employees in Scope: ${p.employees}`,
      `Existing ISO 14001:2015 Cert No. / Expiry: ${p.existing_cert_no} / ${p.existing_cert_expiry}`,
      `Preferred Target Audit Date: ${p.target_audit_date}`,
      `Mandatory Docs Gate: ${gate}`,
      ``,
      `Please find the signed ISO 14001:2026 Stage-1 Readiness Dossier (.zip) attached before sending.`,
      ``,
      `Regards,`,
      `${p.authorized_signatory} — ${p.signatory_title}`,
    ].join("\n");
    location.href = `mailto:${encodeURIComponent(p.cb_email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function init() {
    const fields = ["cbName", "cbEmail", "cbAuditType", "cbCertNo", "cbCertExp", "cbSites", "cbTargetDate", "cbSignatory", "cbSigTitle", "cbAuditor", "cbAuditDate", "cbMrDate", "cbScope", "cbClimate", "cbPolicy", "cbCompany"];
    fields.forEach(id => {
      const el = $(id);
      if (!el) return;
      if (data[id]) el.value = data[id];
      el.addEventListener("input", () => { data[id] = el.value; save(data); renderGate(); });
      el.addEventListener("change", () => { data[id] = el.value; save(data); renderGate(); });
    });
    const gate = $("cbGateBody");
    if (gate) {
      gate.addEventListener("change", e => {
        const id = e.target.dataset.cbdoc;
        if (!id) return;
        data.evidence_status[id] = e.target.checked ? "ready" : "draft";
        save(data);
        renderGate();
      });
    }
    const btnZip = $("btnCbZip"); if (btnZip) btnZip.addEventListener("click", downloadZip);
    const btnJson = $("btnCbIntake"); if (btnJson) btnJson.addEventListener("click", downloadIntakeJson);
    const btnMail = $("btnCbMail"); if (btnMail) btnMail.addEventListener("click", openCbEmail);
    renderGate();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
