/* ems-nexus ISO 14001:2026 Certification Body (CB) Stage-1 / Transition Dossier Builder
   Fully localized UI + generated .doc templates, 10-sheet .xlsx Master Registers & mailto draft
   via window.EMS_CB_I18N and window.EMS_CB_EXP (EN / TR / FR / DE). 100% browser-local. */
(function () {
  "use strict";

  const CB_KEY = "ems-nexus-cb-dossier-v1";
  const T = window.EMS_CB_I18N;
  const X = window.EMS_CB_EXP;
  if (!T || !X) return;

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
    const company = getField("f_firma") || getField("cbCompany", X.ph.org);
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
      audit_type: getField("cbAuditType", X.ph.auditType),
      existing_cert_no: getField("cbCertNo", X.ph.certNo),
      existing_cert_expiry: getField("cbCertExp", X.ph.dateNa),
      sites: getField("cbSites", sector || X.ph.sites),
      employees: employees || X.ph.emp,
      target_audit_date: targetAudit,
      authorized_signatory: getField("cbSignatory", X.ph.sig),
      signatory_title: getField("cbSigTitle", X.ph.sigTitle),
      internal_auditor: getField("cbAuditor", getField("f_danisman", X.ph.auditor)),
      internal_audit_date: getField("cbAuditDate", "[YYYY-MM-DD]"),
      management_review_date: getField("cbMrDate", "[YYYY-MM-DD]"),
      scope_statement: getField("cbScope", X.ph.scope),
      climate_relevance: getField("cbClimate", X.ph.climate),
      policy_statement: getField("cbPolicy", X.ph.policy.replace("{company}", company)),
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
    const w = X.word;
    return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head><meta charset="utf-8"><title>${esc(title)}</title>
<style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#1b2b24;line-height:1.45}
h1{color:#0d3c2b;border-bottom:2px solid #176246;padding-bottom:4px}h2{color:#176246;margin-top:16pt}
.meta{font-size:9pt;color:#176246;margin-bottom:8pt}.warn{font-size:9pt;color:#8a5a0a;background:#fff6e6;padding:6pt;border:1px solid #e9c98d}
table{border-collapse:collapse;width:100%;margin:10pt 0}th,td{border:1px solid #b9cbc3;padding:6pt;text-align:left;vertical-align:top}th{background:#14533c;color:#fff}</style></head>
<body>
<div class="meta">${esc(p.firma)} | ${esc(docId)} | Rev ${esc(p.info.revizyon)} | ${esc(w.eff)}: ${esc(p.info.analizTarihi)}</div>
<h1>${esc(title)}</h1>
<p class="warn"><b>${esc(w.draftTag)}</b> — ${esc(w.draftMsg)}</p>
${bodyHtml}
<h2>${esc(w.authH2)}</h2>
<table><tr><th style="width:32%">${esc(w.field)}</th><th>${esc(w.value)}</th></tr>
<tr><td>${esc(w.signatory)}</td><td>${esc(p.authorized_signatory)}</td></tr>
<tr><td>${esc(w.sigTitle)}</td><td>${esc(p.signatory_title)}</td></tr>
<tr><td>${esc(w.date)}</td><td>${esc(p.info.analizTarihi)}</td></tr>
<tr><td>${esc(w.signature)}</td><td>____________________________________</td></tr></table>
</body></html>`;
  }

  function buildXlsxBytes(p, gateText) {
    const wb = XLSX.utils.book_new();
    const s = X.sheets;
    const add = (name, aoa, widths) => {
      const ws = XLSX.utils.aoa_to_sheet(aoa);
      ws["!cols"] = widths.map(w => ({ wch: w }));
      XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
    };
    add(s.cover.name, [
      [X.word.field, X.word.value],
      [s.cover.r[0], "ISO 14001:2026"],
      [s.cover.r[1], p.firma],
      [s.cover.r[2], p.certification_body],
      [s.cover.r[3], p.cb_email],
      [s.cover.r[4], p.audit_type],
      [s.cover.r[5], p.existing_cert_no],
      [s.cover.r[6], p.existing_cert_expiry],
      [s.cover.r[7], p.sites],
      [s.cover.r[8], p.employees],
      [s.cover.r[9], p.target_audit_date],
      [s.cover.r[10], gateText],
      [s.cover.r[11], s.cover.tlNote],
    ], [28, 56]);
    add(s.mand.name, [s.mand.h].concat(
      MANDATORY.map(([id, kind, cl, title, rev]) => [
        id, kind === "document" ? T.docKind : T.evKind, cl,
        rev ? X.yes : "", title,
        data.evidence_status[id] === "ready" ? X.stReady : X.stDraft
      ])
    ), [10, 11, 14, 10, 50, 12]);
    add(s.matrix.name, [s.matrix.h].concat(s.matrix.rows), [12, 12, 15, 48, 16]);
    add(s.aspects.name, [s.aspects.h].concat(s.aspects.rows), [22, 16, 28, 24, 10, 8, 12, 28]);
    add(s.risks.name, [s.risks.h].concat(s.risks.rows), [8, 13, 16, 36, 32, 14, 12]);
    add(s.legal.name, [s.legal.h].concat(s.legal.rows), [8, 30, 18, 32, 14, 14, 14]);
    add(s.obj.name, [s.obj.h].concat(s.obj.rows), [8, 32, 18, 16, 14, 12, 12, 12]);
    add(s.moc.name, [s.moc.h].concat(s.moc.rows.map(r => r.map(v => v === "{TODAY}" ? today() : v))), [10, 12, 32, 34, 16, 16]);
    add(s.aud.name, [s.aud.h].concat([
      ["AUD-2026-01", "4-10", s.aud.obj, p.sites, s.aud.crit, p.internal_auditor, p.internal_audit_date, s.aud.st]
    ]), [14, 10, 30, 24, 28, 20, 12, 12]);
    add(s.capa.name, [s.capa.h].concat(s.capa.rows), [10, 10, 28, 22, 28, 14, 12, 12]);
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
    const d = X.docs;

    const docs = [
      ["00_Transmittal_Cover_Letter.doc", wordHtml(d.d0.t, "CB-LTR-00", p,
        `<p><b>${esc(d.d0.to)}:</b> ${esc(p.certification_body)} (${esc(p.cb_email)})</p>
         <p><b>${esc(d.d0.subj)}:</b> ${esc(p.audit_type)} — ${esc(d.d0.subjSuffix)} (${esc(p.firma)})</p>
         <table><tr><th>${esc(X.word.field)}</th><th>${esc(X.word.value)}</th></tr>
         <tr><td>${esc(d.d0.r[0])}</td><td>${esc(p.firma)}</td></tr><tr><td>${esc(d.d0.r[1])}</td><td>${esc(p.sites)}</td></tr>
         <tr><td>${esc(d.d0.r[2])}</td><td>${esc(p.employees)}</td></tr><tr><td>${esc(d.d0.r[3])}</td><td>${esc(p.existing_cert_no)} / ${esc(p.existing_cert_expiry)}</td></tr>
         <tr><td>${esc(d.d0.r[4])}</td><td>${esc(p.target_audit_date)}</td></tr><tr><td>${esc(d.d0.r[5])}</td><td>${esc(gateText)}</td></tr></table>`)],
      ["01_EMS_Scope_and_Context_Climate_4.1_4.3.doc", wordHtml(d.d1.t, "EMS-CTX-01", p,
        `<h2>${esc(d.d1.h[0])}</h2><p>${esc(p.scope_statement)}</p>
         <h2>${esc(d.d1.h[1])}</h2><p>${esc(p.climate_relevance)}</p>
         <h2>${esc(d.d1.h[2])}</h2><table><tr><th>${esc(d.d1.th[0])}</th><th>${esc(d.d1.th[1])}</th></tr>
         ${d.d1.rows.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join("")}</table>`)],
      ["02_Environmental_Policy_and_Roles_5.2_5.3.doc", wordHtml(d.d2.t, "EMS-POL-02", p,
        `<h2>${esc(d.d2.h[0])}</h2><p>${esc(p.policy_statement)}</p>
         <h2>${esc(d.d2.h[1])}</h2><table><tr><th>${esc(d.d2.th[0])}</th><th>${esc(d.d2.th[1])}</th></tr>
         ${d.d2.rows.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join("")}</table>`)],
      ["05_Change_Management_Procedure_6.3.doc", wordHtml(d.d5.t, "EMS-SOP-63", p, `<p>${esc(d.d5.body)}</p>`)],
      ["06_Operational_and_Emergency_Summary_8.1_8.2.doc", wordHtml(d.d6.t, "EMS-OPS-06", p,
        `<h2>${esc(d.d6.h[0])}</h2><p>${esc(d.d6.b[0])}</p>
         <h2>${esc(d.d6.h[1])}</h2><p>${esc(d.d6.b[1])}</p>`)],
      ["07_Internal_Audit_and_Management_Review_9.2_9.3.doc", wordHtml(d.d7.t, "EMS-AUD-07", p,
        `<h2>${esc(d.d7.h[0])}</h2><p>${esc(d.d7.aud.replace("{scope}", p.scope_statement).replace("{auditor}", p.internal_auditor).replace("{date}", p.internal_audit_date))}</p>
         <h2>${esc(d.d7.h[1])}</h2><p>${esc(d.d7.mr.replace("{date}", p.management_review_date).replace("{cb}", p.certification_body))}</p>`)],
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
      lang: p.lang,
      generated_at: new Date().toISOString(),
      organization: p.firma,
      certification_body: p.certification_body,
      stage_gate: gateText,
      files: manifestFiles,
      native_docx_tip: X.manifestTip,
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
    const m = X.mail;
    const subject = m.subject.replace("{type}", p.audit_type).replace("{company}", p.firma);
    const body = m.body
      .replace("{cb}", p.certification_body)
      .replace("{company}", p.firma)
      .replace("{type}", p.audit_type)
      .replace("{sites}", p.sites)
      .replace("{emp}", p.employees)
      .replace("{certNo}", p.existing_cert_no)
      .replace("{certExp}", p.existing_cert_expiry)
      .replace("{date}", p.target_audit_date)
      .replace("{gate}", gate)
      .replace("{sig}", p.authorized_signatory)
      .replace("{title}", p.signatory_title);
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
