/* ems-nexus static GitHub Pages interactive engine (100% browser-local, zero telemetry) */
(function () {
  "use strict";

  const PUB = new Date("2026-04-15T00:00:00Z");
  const CUTOFF = new Date("2027-10-31T00:00:00Z");
  const END = new Date("2029-04-30T00:00:00Z");
  const DAY = 86400000;
  const SCORE = { implemented: 1.0, partial: 0.5, missing: 0.0 };
  const STORAGE_KEY = "ems_nexus_iso14001_2026_state_v1";

  const DATA = window.EMS_DATA;
  if (!DATA) return;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {};
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  const state = loadState();
  DATA.clauses.forEach(c => {
    if (!state[c.clause] || !(state[c.clause] in SCORE)) state[c.clause] = "missing";
  });

  // --- Transition timeline ---
  function renderTimeline() {
    const now = new Date();
    const elapsedPct = Math.max(0, Math.min(100, (100 * (now - PUB)) / (END - PUB)));
    const daysCutoff = Math.ceil((CUTOFF - now) / DAY);
    const daysEnd = Math.ceil((END - now) / DAY);

    const tlBar = document.getElementById("tlBar");
    const tlPct = document.getElementById("tlPct");
    const tlCutoff = document.getElementById("tlCutoff");
    const tlEnd = document.getElementById("tlEnd");
    if (tlBar) tlBar.style.width = elapsedPct.toFixed(1) + "%";
    if (tlPct) tlPct.textContent = elapsedPct.toFixed(1) + "%";
    if (tlCutoff) tlCutoff.textContent = daysCutoff > 0 ? `${daysCutoff} ${DATA.ui.days}` : DATA.ui.passed;
    if (tlEnd) tlEnd.textContent = daysEnd > 0 ? `${daysEnd} ${DATA.ui.days}` : DATA.ui.passed;
  }

  // --- Weighted gap table ---
  function renderGap() {
    const tbody = document.getElementById("gapBody");
    if (!tbody) return;
    tbody.innerHTML = "";
    DATA.clauses.forEach(c => {
      const tr = document.createElement("tr");
      const badgeCls = c.change === "new" ? "tag new" : "tag";
      const verCls = c.verification === "verified" ? "tag verified" : "tag partial";
      tr.innerHTML =
        `<td><strong>${c.clause}</strong><br><span class="${badgeCls}">${DATA.changeLabels[c.change] || c.change}</span></td>` +
        `<td>${c.topic}<br><span class="${verCls}">${DATA.verLabels[c.verification] || c.verification}</span></td>` +
        `<td>${c.evidence}</td>` +
        `<td><strong>${c.weight}</strong></td>` +
        `<td><select data-clause="${c.clause}" aria-label="${c.clause}">` +
        `<option value="missing">${DATA.statusLabels.missing}</option>` +
        `<option value="partial">${DATA.statusLabels.partial}</option>` +
        `<option value="implemented">${DATA.statusLabels.implemented}</option>` +
        `</select></td>`;
      const sel = tr.querySelector("select");
      sel.value = state[c.clause];
      sel.addEventListener("change", () => {
        state[c.clause] = sel.value;
        saveState(state);
        updateScore();
      });
      tbody.appendChild(tr);
    });
    updateScore();
  }

  function computeGap() {
    let got = 0, tot = 0, impl = 0, part = 0, miss = 0;
    const items = DATA.clauses.map(c => {
      const st = state[c.clause] || "missing";
      got += SCORE[st] * c.weight;
      tot += c.weight;
      if (st === "implemented") impl++;
      else if (st === "partial") part++;
      else miss++;
      return { ...c, status: st };
    });
    return {
      standard: "ISO 14001:2026",
      generated_at: new Date().toISOString(),
      language: DATA.lang,
      readiness_pct: Number(((100 * got) / tot).toFixed(1)),
      implemented: impl,
      partial: part,
      missing: miss,
      items,
      disclaimer: DATA.ui.disclaimer
    };
  }

  function updateScore() {
    const g = computeGap();
    const scVal = document.getElementById("scoreVal");
    const scBar = document.getElementById("scoreBar");
    const cntImpl = document.getElementById("cntImpl");
    const cntPart = document.getElementById("cntPart");
    const cntMiss = document.getElementById("cntMiss");
    if (scVal) scVal.textContent = DATA.lang === "tr"
      ? `%${g.readiness_pct.toFixed(1)}`
      : `${g.readiness_pct.toFixed(1)}%`;
    if (scBar) scBar.style.width = g.readiness_pct + "%";
    if (cntImpl) cntImpl.textContent = `${g.implemented} / ${DATA.clauses.length}`;
    if (cntPart) cntPart.textContent = String(g.partial);
    if (cntMiss) cntMiss.textContent = String(g.missing);
  }

  function downloadFile(name, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const btnJson = document.getElementById("btnExportJson");
  if (btnJson) {
    btnJson.addEventListener("click", () => {
      downloadFile(`iso14001-2026-gap-${DATA.lang}.json`, JSON.stringify(computeGap(), null, 2), "application/json");
    });
  }

  const btnMd = document.getElementById("btnExportMd");
  if (btnMd) {
    btnMd.addEventListener("click", () => {
      const g = computeGap();
      const pctStr = DATA.lang === "tr" ? `%${g.readiness_pct}` : `${g.readiness_pct}%`;
      const lines = [
        `# ${DATA.ui.mdTitle}`,
        "",
        `- **Readiness:** ${pctStr}`,
        `- **Date:** ${g.generated_at.slice(0, 10)}`,
        `- **Implemented / Partial / Missing:** ${g.implemented} / ${g.partial} / ${g.missing}`,
        "",
        "| Clause | Change | Weight | Status | Topic | Evidence | Verification |",
        "|---|---|---|---|---|---|---|"
      ];
      g.items.forEach(i => {
        lines.push(`| ${i.clause} | ${i.change} | ${i.weight} | ${i.status} | ${i.topic} | ${i.evidence} | ${i.verification} |`);
      });
      lines.push("", `> ${g.disclaimer}`);
      downloadFile(`iso14001-2026-gap-${DATA.lang}.md`, lines.join("\n"), "text/markdown;charset=utf-8");
    });
  }

  const btnReset = document.getElementById("btnReset");
  if (btnReset) {
    btnReset.addEventListener("click", () => {
      DATA.clauses.forEach(c => { state[c.clause] = "missing"; });
      saveState(state);
      renderGap();
    });
  }

  // --- Risk calculator (mirrors core/ems_core/risk.py) ---
  const riskMethod = document.getElementById("riskMethod");
  const grp5 = document.getElementById("grp5x5");
  const grpK = document.getElementById("grpKinney");
  const riskOut = document.getElementById("riskOut");

  function calcRisk() {
    if (!riskMethod || !riskOut) return;
    if (riskMethod.value === "l5x5") {
      grp5.classList.remove("hidden");
      grpK.classList.add("hidden");
      const l = Number(document.getElementById("r5L").value);
      const s = Number(document.getElementById("r5S").value);
      const sc = l * s;
      const idx = sc <= 4 ? 0 : sc <= 9 ? 1 : sc <= 14 ? 2 : 3;
      const sig = sc >= 10 ? DATA.ui.sigYes : DATA.ui.sigNo;
      riskOut.textContent = `L5×5: ${sc} — ${DATA.risk5Labels[idx]} (${sig})`;
    } else {
      grp5.classList.add("hidden");
      grpK.classList.remove("hidden");
      const p = Number(document.getElementById("rKP").value);
      const e = Number(document.getElementById("rKE").value);
      const c = Number(document.getElementById("rKC").value);
      const sc = Number((p * e * c).toFixed(2));
      const idx = sc <= 20 ? 0 : sc <= 70 ? 1 : sc <= 200 ? 2 : sc <= 400 ? 3 : 4;
      const sig = sc > 70 ? DATA.ui.sigYes : DATA.ui.sigNo;
      riskOut.textContent = `Kinney: ${sc} — ${DATA.riskKLabels[idx]} (${sig})`;
    }
  }

  if (riskMethod) {
    ["riskMethod", "r5L", "r5S", "rKP", "rKE", "rKC"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", calcRisk);
    });
    calcRisk();
  }

  renderTimeline();
  renderGap();
})();
