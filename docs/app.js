/* ems-nexus ISO 14001:2026 Full GAP Analysis Web App Engine (EN/TR/FR/DE)
   100% browser-local via localStorage. Zero backend, zero telemetry.
   Exports JSON directly interoperable with ems-mcp (`score_full_gap_assessment`). */
(function () {
  "use strict";

  const UI = window.EMS_UI;
  const CLAUSES = window.EMS_CLAUSES;
  if (!UI || !CLAUSES) return;

  const RECORDS_KEY = "ems-nexus-iso14001-2026-records-v1";
  const THEME_KEY = "ems-nexus-theme";
  const SCOLORS = ["#cf3d32", "#e67330", "#d9911a", "#78ae2c", "#1b8f60"];
  const PUB = new Date("2026-04-15T00:00:00Z");
  const CUTOFF = new Date("2027-10-31T00:00:00Z");
  const END = new Date("2029-04-30T00:00:00Z");
  const DAY = 86400000;

  const todayISO = () => new Date().toISOString().slice(0, 10);
  const uid = () => "rec_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const fmtPct = p => UI.lang === "tr" ? "%" + Math.round(p * 100) : Math.round(p * 100) + "%";
  const fmtNum = n => n.toLocaleString(UI.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const ITEMS = [];
  CLAUSES.forEach(c => c.sections.forEach(s => s.items.forEach(it => ITEMS.push(Object.assign({ clause: c.id, section: s.title }, it)))));
  const TOTAL = ITEMS.length;

  function blank(mode = "firm") {
    return {
      id: uid(),
      standard: "ISO 14001:2026",
      lang: UI.lang,
      updatedAt: new Date().toISOString(),
      info: { analizTarihi: todayISO(), revizyon: "v1.0", yontem: UI.defaultMethod },
      answers: {},
      actions: {},
      ui: { clause: CLAUSES[0].id, mode }
    };
  }
  function normalizeRec(s) {
    const b = blank((s && s.ui && s.ui.mode) || "firm");
    if (!s) return b;
    b.id = s.id || b.id;
    b.updatedAt = s.updatedAt || b.updatedAt;
    b.info = Object.assign(b.info, s.info);
    b.answers = s.answers || {};
    b.actions = s.actions || {};
    b.ui = Object.assign(b.ui, s.ui);
    if (!CLAUSES.some(c => c.id === b.ui.clause)) b.ui.clause = CLAUSES[0].id;
    return b;
  }
  function loadStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(RECORDS_KEY));
      if (raw && Array.isArray(raw.records) && raw.records.length) {
        const recs = raw.records.map(normalizeRec);
        const activeId = recs.some(r => r.id === raw.activeId) ? raw.activeId : recs[0].id;
        return { activeId, records: recs };
      }
    } catch (_) {}
    const first = blank("firm");
    return { activeId: first.id, records: [first] };
  }

  let store = loadStore();
  let state = store.records.find(r => r.id === store.activeId) || store.records[0];
  const isFirm = () => (state.ui.mode || "firm") === "firm";
  let saveTimer;
  const save = () => { state.updatedAt = new Date().toISOString(); clearTimeout(saveTimer); saveTimer = setTimeout(() => { try { localStorage.setItem(RECORDS_KEY, JSON.stringify(store)); } catch (_) {} }, 150); };
  const saveNow = () => { state.updatedAt = new Date().toISOString(); clearTimeout(saveTimer); try { localStorage.setItem(RECORDS_KEY, JSON.stringify(store)); } catch (_) {} };
  const ans = code => state.answers[code] || (state.answers[code] = {});
  const act = code => state.actions[code] || (state.actions[code] = { status: UI.actionStatus[0] });
  const hasScore = code => state.answers[code] && Number.isInteger(state.answers[code].s);

  function statusOf(pct, n) {
    if (!n) return { t: "—", c: "st-none" };
    if (pct >= 0.85) return { t: UI.status.ready, c: "st-hazir" };
    if (pct >= 0.60) return { t: UI.status.close, c: "st-yakin" };
    if (pct >= 0.30) return { t: UI.status.work, c: "st-calisma" };
    return { t: UI.status.critical, c: "st-kritik" };
  }
  function statsFor(items) {
    const scored = items.filter(i => hasScore(i.code));
    const sum = scored.reduce((a, i) => a + state.answers[i.code].s, 0);
    const n = scored.length;
    const avg = n ? sum / n : 0;
    const pct = n ? sum / (n * 4) : 0;
    return { total: items.length, n, avg, pct, status: statusOf(pct, n) };
  }
  const clauseItems = id => ITEMS.filter(i => i.clause === id);

  // ---- Timeline ----
  function renderTimeline() {
    const now = new Date();
    const pct = Math.max(0, Math.min(100, (100 * (now - PUB)) / (END - PUB)));
    const dc = Math.ceil((CUTOFF - now) / DAY);
    const de = Math.ceil((END - now) / DAY);
    const bar = $("#tlBar"); if (bar) bar.style.width = pct.toFixed(1) + "%";
    const tp = $("#tlPct"); if (tp) tp.textContent = UI.lang === "tr" ? `%${pct.toFixed(1)}` : `${pct.toFixed(1)}%`;
    const tc = $("#tlCutoff"); if (tc) tc.textContent = dc > 0 ? `${dc} ${UI.days}` : UI.passed;
    const te = $("#tlEnd"); if (te) te.textContent = de > 0 ? `${de} ${UI.days}` : UI.passed;
  }

  // ---- Mode & Scale ----
  function renderScale() {
    const firm = isFirm();
    $("#scaleCards").innerHTML = UI.scale.map(s =>
      `<div class="s" style="border-top-color:${SCOLORS[s.v]}"><b style="color:${SCOLORS[s.v]}">${s.v}</b><h4>${esc(firm ? s.firmShort.toUpperCase() : s.name)}</h4><p>${esc(firm ? s.firmText : s.text)}</p></div>`
    ).join("");
  }
  function renderModeUI() {
    const mode = state.ui.mode || "firm";
    const firm = mode === "firm";
    document.querySelectorAll(".mbtn[data-mode]").forEach(b => b.classList.toggle("on", b.dataset.mode === mode));
    const sub = $("#evalSubtitle"); if (sub) sub.textContent = firm ? UI.firmEvalSub : UI.consEvalSub;
    const fg = $("#firmGuidance"); if (fg) fg.hidden = !firm;
    const as = $("#analizSection"); if (as) as.hidden = firm;
    renderScale();
    updateFirmBadge();
  }
  function updateFirmBadge() {
    const name = (state.info.firma || "").trim() || UI.unnamed;
    const el = $("#activeFirmBadge");
    if (el) el.textContent = `${name} · ${isFirm() ? UI.firmMode : UI.consMode}`;
    const rc = $("#recCount"); if (rc) rc.textContent = store.records.length;
  }

  // ---- Forms ----
  function renderForms() {
    const build = fields => fields.map(([k, label, type = "text", ph = "", wide]) => {
      const cls = wide === "full" ? " full-row" : (wide ? " wide" : "");
      const val = state.info[k] || "";
      let ctrl;
      if (type === "select") ctrl = `<select id="f_${k}" data-k="${k}"><option value="">${esc(UI.choose)}</option>${ph.map(o => `<option${val === o ? " selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
      else if (type === "textarea") ctrl = `<textarea id="f_${k}" data-k="${k}" placeholder="${esc(ph)}">${esc(val)}</textarea>`;
      else ctrl = `<input id="f_${k}" data-k="${k}" type="${type}" placeholder="${esc(ph)}" value="${esc(val)}">`;
      return `<div class="field${cls}"><label for="f_${k}">${esc(label)}</label>${ctrl}</div>`;
    }).join("");
    $("#formFirma").innerHTML = build(UI.fieldsFirma);
    $("#formAnaliz").innerHTML = build(UI.fieldsAnaliz);
    document.querySelectorAll("#formFirma input,#formFirma select,#formAnaliz input,#formAnaliz textarea").forEach(inp => {
      inp.addEventListener("input", () => {
        state.info[inp.dataset.k] = inp.value;
        save();
        if (inp.dataset.k === "firma") updateFirmBadge();
      });
    });
    updateFirmBadge();
  }

  // ---- Tabs & Items ----
  function renderTabs() {
    $("#clauseTabs").innerHTML = CLAUSES.map(c => {
      const st = statsFor(clauseItems(c.id));
      return `<button class="tab${state.ui.clause === c.id ? " active" : ""}" data-c="${c.id}">${esc(UI.clauseShort)} ${c.id}<small>${st.n}/${st.total} · ${st.n ? fmtPct(st.pct) : "—"}</small><span class="tbar"><i style="width:${(st.n / st.total) * 100}%"></i></span></button>`;
    }).join("");
  }
  function itemHTML(it) {
    const a = state.answers[it.code] || {};
    const s = Number.isInteger(a.s) ? a.s : null;
    const unsure = !!a.u;
    const firm = isFirm();
    const open = $("#toggleDetails").checked || a._open;
    const needEv = s !== null && s >= 3 && !(a.ev && a.ev.trim());
    const revBadge = it.rev2026 ? `<span class="tag rev">2026</span>` : "";
    const tagChips = (it.tags || []).filter(t => t !== "2026").map(t => `<span class="tag chip">${esc(t)}</span>`).join("");
    const body = firm
      ? `<div><span class="code">${it.code}</span>${revBadge}${tagChips}<div class="req" style="margin-top:4px">${esc(it.firmQ || it.req)}</div></div><div class="q"><b>${esc(UI.hintLbl)}:</b> ${esc(it.hint)}</div>`
      : `<div><span class="code">${it.code}</span>${revBadge}${tagChips}<div class="req" style="margin-top:4px">${esc(it.req)}</div></div><div class="q"><b>${esc(UI.auditLbl)}:</b> ${esc(it.q)}</div>`;
    const tglLbl = firm ? (open ? UI.hideNote : UI.addNote) : (open ? UI.hideDetails : UI.showDetails);
    const details = firm
      ? `<div class="field full"><label>${esc(UI.noteLbl)}</label><textarea data-f="ev" placeholder="${esc(UI.notePh)}">${esc(a.ev || "")}</textarea></div>`
      : `<div class="field full"><label>${esc(UI.evLbl)}</label><textarea data-f="ev" placeholder="${esc(UI.evPh)}">${esc(a.ev || "")}</textarea></div>
         <div class="field full"><label>${esc(UI.gapLbl)}</label><textarea data-f="gap" placeholder="${esc(UI.gapPh)}">${esc(a.gap || "")}</textarea></div>
         <div class="field"><label>${esc(UI.priLbl)}</label><select data-f="pri"><option value="">${esc(UI.choose)}</option>${UI.priorities.map(p => `<option${a.pri === p ? " selected" : ""}>${esc(p)}</option>`).join("")}</select></div>
         <div class="field"><label>${esc(UI.ownLbl)}</label><input data-f="own" value="${esc(a.own || "")}"></div>
         <div class="field"><label>${esc(UI.actLbl)}</label><textarea data-f="act">${esc(a.act || "")}</textarea></div>
         <div class="field"><label>${esc(UI.dueLbl)}</label><input type="date" data-f="due" value="${esc(a.due || "")}"></div>`;
    return `<div class="item" data-code="${it.code}" style="${s !== null ? "border-left-color:" + (unsure ? "#64748b" : SCOLORS[s]) : ""}">
      ${body}
      <div class="scores">
        ${UI.scale.map(x => `<button class="sbtn${!unsure && s === x.v ? " on" : ""}" data-v="${x.v}" title="${esc(x.v + " - " + (firm ? x.firmText : x.text))}"><b>${x.v}</b><span>${esc(firm ? x.firmShort : x.short)}</span></button>`).join("")}
        ${firm ? `<button class="sbtn unsure${unsure ? " on" : ""}" data-u="1"><b>?</b><span>${esc(UI.unsure)}</span></button>` : ""}
      </div>
      <div class="item-actions">
        <button class="linkbtn toggle">${esc(tglLbl)}</button>
        <span>${needEv ? `<span class="ev-warn">${esc(UI.evWarn)}</span> ` : ""}${s !== null ? `<button class="linkbtn clear">${esc(UI.clearScore)}</button>` : ""}</span>
      </div>
      <div class="details${open ? " open" : ""}">${details}</div>
    </div>`;
  }
  function renderClause() {
    const c = CLAUSES.find(x => x.id === state.ui.clause) || CLAUSES[0];
    const onlyEmpty = $("#onlyEmpty").checked;
    const only2026 = $("#only2026").checked;
    const st = statsFor(clauseItems(c.id));
    let html = `<div class="clause-head"><h3>${esc(c.title)}</h3><div class="small muted">${esc(UI.assessedLbl)} ${st.n}/${st.total} · ${esc(UI.avgLbl)} ${st.n ? fmtNum(st.avg) : "—"} · ${st.n ? fmtPct(st.pct) : "—"} · <span class="status ${st.status.c}">${esc(st.status.t)}</span></div></div>`;
    let shown = 0;
    c.sections.forEach(s => {
      const items = s.items.filter(it => (!onlyEmpty || !hasScore(it.code)) && (!only2026 || it.rev2026));
      if (!items.length) return;
      shown += items.length;
      html += `<div class="sec-title">${esc(s.title)}</div>` + items.map(it => itemHTML(Object.assign({ clause: c.id }, it))).join("");
    });
    if (!shown) html += `<p class="empty">${esc(UI.noneMatch)}</p>`;
    $("#clausePanel").innerHTML = html;
    const idx = CLAUSES.indexOf(c);
    $("#prevClause").disabled = idx === 0;
    $("#nextClause").textContent = idx === CLAUSES.length - 1 ? UI.goSummary : UI.nextClause;
  }
  function refreshItem(el, code) {
    const it = ITEMS.find(i => i.code === code);
    const tmp = document.createElement("div");
    tmp.innerHTML = itemHTML(it);
    el.replaceWith(tmp.firstElementChild);
  }
  function bindPanel() {
    const panel = $("#clausePanel");
    panel.addEventListener("click", e => {
      const btn = e.target.closest("button"); if (!btn) return;
      const item = btn.closest(".item"); if (!item) return;
      const code = item.dataset.code;
      const a = ans(code);
      if (btn.classList.contains("unsure")) {
        if (a.u) { delete a.u; delete a.s; } else { a.u = true; a.s = 0; }
        refreshItem(item, code); refreshAll(false);
      } else if (btn.classList.contains("sbtn")) {
        const v = +btn.dataset.v;
        if (!a.u && a.s === v) delete a.s; else { a.s = v; delete a.u; }
        refreshItem(item, code); refreshAll(false);
      } else if (btn.classList.contains("toggle")) {
        a._open = !item.querySelector(".details").classList.contains("open");
        refreshItem(item, code); save();
      } else if (btn.classList.contains("clear")) {
        delete a.s; delete a.u; refreshItem(item, code); refreshAll(false);
      }
    });
    panel.addEventListener("input", e => {
      const f = e.target.dataset.f; if (!f) return;
      const item = e.target.closest(".item"); const code = item.dataset.code;
      ans(code)[f] = e.target.value; save();
      if (f === "ev") { const w = item.querySelector(".ev-warn"); if (w && ans(code).ev.trim()) w.remove(); renderSummary(); }
      if (f === "gap" || f === "pri" || f === "act") renderActionPlanDebounced();
      if (f === "pri") renderSummary();
    });
  }

  // ---- Progress & Summary ----
  function renderProgress() {
    const st = statsFor(ITEMS);
    $("#progText").textContent = `${st.n}/${TOTAL}`;
    $("#progBar").style.width = (st.n / TOTAL) * 100 + "%";
    const p = $("#progStatus");
    p.textContent = st.n ? `${fmtPct(st.pct)} · ${st.status.t}` : "—";
    p.className = "pill " + st.status.c;
  }
  const barColor = st => ({ "st-hazir": "#1b8f60", "st-yakin": "#78ae2c", "st-calisma": "#d9911a", "st-kritik": "#cf3d32" }[st.status.c] || "#bbb");
  let radar, dist;
  function renderSummary() {
    const all = statsFor(ITEMS);
    $("#kpiPct").textContent = all.n ? fmtPct(all.pct) : "—";
    $("#kpiAvg").textContent = all.n ? fmtNum(all.avg) : "—";
    $("#kpiDone").textContent = `${all.n} / ${TOTAL}`;
    $("#kpiStatus").innerHTML = `<span class="status ${all.status.c}">${esc(all.status.t)}</span>`;
    const high = ITEMS.filter(i => hasScore(i.code) && state.answers[i.code].s >= 3);
    const withEv = high.filter(i => (state.answers[i.code].ev || "").trim()).length;
    $("#kpiEvidence").textContent = high.length ? fmtPct(withEv / high.length) : "—";

    const rows = CLAUSES.map(c => ({ c, st: statsFor(clauseItems(c.id)) }));
    const sh = UI.sumHead;
    $("#summaryTable").innerHTML = `<thead><tr>${sh.map(x => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>` +
      rows.map(({ c, st }) => `<tr><td>${esc(c.title)}</td><td>${st.total}</td><td>${st.n}</td><td>${st.n ? fmtNum(st.avg) : "—"}</td><td>${st.n ? fmtPct(st.pct) : "—"}</td><td><div class="minibar"><i style="width:${st.pct * 100}%;background:${barColor(st)}"></i></div></td><td><span class="status ${st.status.c}">${esc(st.status.t)}</span></td></tr>`).join("") +
      `<tr class="total"><td>${esc(UI.totalRow)}</td><td>${TOTAL}</td><td>${all.n}</td><td>${all.n ? fmtNum(all.avg) : "—"}</td><td>${all.n ? fmtPct(all.pct) : "—"}</td><td><div class="minibar"><i style="width:${all.pct * 100}%;background:${barColor(all)}"></i></div></td><td><span class="status ${all.status.c}">${esc(all.status.t)}</span></td></tr></tbody>`;

    if (window.Chart) {
      const labels = CLAUSES.map(c => `${UI.clauseShort} ${c.id}`);
      const data = rows.map(r => Math.round(r.st.pct * 100));
      if (!radar) {
        radar = new Chart($("#radarChart"), {
          type: "radar",
          data: { labels, datasets: [
            { label: UI.chartCur, data, backgroundColor: "rgba(23,98,70,.2)", borderColor: "#176246", pointBackgroundColor: "#176246" },
            { label: UI.chartTarget, data: labels.map(() => 85), borderColor: "#10b981", borderDash: [5, 4], backgroundColor: "transparent", pointRadius: 0 }
          ] },
          options: { scales: { r: { min: 0, max: 100, ticks: { stepSize: 25, callback: v => v + "%" } } }, plugins: { legend: { position: "bottom" } } }
        });
      } else { radar.data.datasets[0].data = data; radar.update(); }
      const counts = [0, 1, 2, 3, 4].map(v => ITEMS.filter(i => hasScore(i.code) && state.answers[i.code].s === v).length);
      if (!dist) {
        dist = new Chart($("#distChart"), {
          type: "bar",
          data: { labels: UI.scale.map(s => `${s.v} - ${s.short}`), datasets: [{ label: UI.chartCount, data: counts, backgroundColor: SCOLORS }] },
          options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }
        });
      } else { dist.data.datasets[0].data = counts; dist.update(); }
    }

    const prRank = p => { const idx = UI.priorities.indexOf(p); return idx >= 0 ? idx : 3; };
    const cands = ITEMS.filter(i => hasScore(i.code) && state.answers[i.code].s <= 2)
      .sort((a, b) => prRank(state.answers[a.code].pri) - prRank(state.answers[b.code].pri) || (b.rev2026 ? 1 : 0) - (a.rev2026 ? 1 : 0) || state.answers[a.code].s - state.answers[b.code].s);
    const used = new Set(), top = [];
    for (const i of cands) { if (!used.has(i.clause)) { used.add(i.clause); top.push(i); } if (top.length === 3) break; }
    $("#top3").innerHTML = top.length
      ? top.map(i => { const a = state.answers[i.code]; return `<li><b>${i.code}</b>${i.rev2026 ? ' <span class="tag rev">2026</span>' : ""} ${esc(i.req)}<div class="why">${esc(UI.scale[a.s].short)}${a.pri ? " · " + esc(a.pri) : ""} — ${a.act ? esc(a.act) : esc(i.q)}</div></li>`; }).join("")
      : `<li class="muted" style="list-style:none;margin-left:-18px">${esc(UI.top3Empty)}</li>`;

    $("#interpretation").innerHTML = !all.n ? esc(UI.interpNone)
      : `<p><span class="status ${all.status.c}">${esc(all.status.t)}</span> <b>${fmtPct(all.pct)}</b> (${fmtNum(all.avg)} / 4.00)</p><p>${esc(UI.interp[all.status.c] || "")}</p><p class="small muted">${all.n < TOTAL ? `${TOTAL - all.n} ${esc(UI.unscoredLeft)}` : esc(UI.allScored)}</p>`;
  }

  // ---- Action Plan ----
  function apItems() {
    const prRank = p => { const idx = UI.priorities.indexOf(p); return idx >= 0 ? idx : 3; };
    return ITEMS.filter(i => { const a = state.answers[i.code]; return a && ((Number.isInteger(a.s) && a.s <= 2) || (a.gap && a.gap.trim())); })
      .sort((a, b) => prRank(state.answers[a.code].pri) - prRank(state.answers[b.code].pri) || (b.rev2026 ? 1 : 0) - (a.rev2026 ? 1 : 0) || (state.answers[a.code].s ?? 9) - (state.answers[b.code].s ?? 9));
  }
  function renderActionPlan() {
    const list = apItems();
    const head = UI.apHead;
    let html = `<thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>`;
    if (!list.length) html += `<tr><td colspan="${head.length}" class="empty">${esc(UI.apEmpty)}</td></tr>`;
    list.forEach((i, n) => {
      const a = state.answers[i.code], x = act(i.code);
      const pIdx = UI.priorities.indexOf(a.pri);
      const pri = pIdx >= 0 ? `<span class="tag ${["high", "mid", "low"][pIdx]}">${esc(a.pri)}</span>` : "—";
      html += `<tr data-code="${i.code}">
        <td>${n + 1}</td><td><b>${i.code}</b>${i.rev2026 ? ' <span class="tag rev">2026</span>' : ""}${a.u ? ` <span class="tag unsure">?</span>` : ""}<div class="small muted">${esc(isFirm() ? (i.firmQ || i.req) : i.req)}</div></td>
        <td>${Number.isInteger(a.s) ? a.s : "—"}</td><td>${pri}</td>
        <td><textarea data-a="gap">${esc(a.gap || "")}</textarea></td>
        <td><textarea data-a="act">${esc(a.act || "")}</textarea></td>
        <td><select data-x="type"><option value=""></option>${UI.actionTypes.map(t => `<option${x.type === t ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></td>
        <td><input data-a="own" value="${esc(a.own || "")}"></td>
        <td><input type="date" data-a="due" value="${esc(a.due || "")}"></td>
        <td><input class="num" type="number" min="0" max="100" data-x="pct" value="${esc(x.pct ?? "")}"></td>
        <td><select data-x="status">${UI.actionStatus.map(t => `<option${x.status === t ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></td>
        <td><input class="num" type="number" min="0" step="0.5" data-x="effort" value="${esc(x.effort ?? "")}"></td>
        <td><input class="num" type="number" min="0" data-x="cost" value="${esc(x.cost ?? "")}"></td>
      </tr>`;
    });
    $("#apTable").innerHTML = html + "</tbody>";
    renderApSummary();
  }
  let apTimer;
  function renderActionPlanDebounced() { clearTimeout(apTimer); apTimer = setTimeout(() => { if (!$("#apTable").contains(document.activeElement)) renderActionPlan(); }, 500); }
  function renderApSummary() {
    const list = apItems().map(i => act(i.code));
    const cancelled = UI.actionStatus[3], completed = UI.actionStatus[2];
    const active = list.filter(x => x.status !== cancelled);
    const done = list.filter(x => x.status === completed).length;
    const sum = k => list.reduce((s, x) => s + (parseFloat(x[k]) || 0), 0);
    $("#apTotal").textContent = active.length;
    $("#apDone").textContent = done;
    $("#apProg").textContent = active.length ? fmtPct(done / active.length) : fmtPct(0);
    $("#apEffort").textContent = sum("effort").toLocaleString(UI.locale);
    $("#apCost").textContent = sum("cost").toLocaleString(UI.locale);
  }
  function bindActionPlan() {
    const completed = UI.actionStatus[2];
    const h = e => {
      const tr = e.target.closest("tr[data-code]"); if (!tr) return;
      const code = tr.dataset.code, t = e.target;
      if (t.dataset.a) ans(code)[t.dataset.a] = t.value;
      if (t.dataset.x) {
        act(code)[t.dataset.x] = t.value;
        if (t.dataset.x === "status" && t.value === completed) { act(code).pct = 100; tr.querySelector('[data-x="pct"]').value = 100; }
      }
      save(); renderApSummary();
    };
    $("#apTable").addEventListener("input", h);
    $("#apTable").addEventListener("change", h);
  }

  function refreshAll(full = true) {
    save(); renderProgress(); renderTabs(); renderSummary(); renderActionPlanDebounced();
    if (full) { renderClause(); renderActionPlan(); }
    else {
      const c = CLAUSES.find(x => x.id === state.ui.clause) || CLAUSES[0];
      const st = statsFor(clauseItems(c.id));
      const hd = $(".clause-head .small");
      if (hd) hd.innerHTML = `${esc(UI.assessedLbl)} ${st.n}/${st.total} · ${esc(UI.avgLbl)} ${st.n ? fmtNum(st.avg) : "—"} · ${st.n ? fmtPct(st.pct) : "—"} · <span class="status ${st.status.c}">${esc(st.status.t)}</span>`;
    }
  }

  // ---- Export ----
  function addSheet(wb, name, rows, widths) {
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = widths.map(w => ({ wch: w }));
    XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
    return ws;
  }
  function exportXlsx() {
    if (!window.XLSX) { alert(UI.xlsxMissing); return; }
    const wb = XLSX.utils.book_new();
    const info = state.info;
    const cover = [["ISO 14001:2026 — ems-nexus GAP Analysis"], [UI.heroEyebrow], [], ...UI.fieldsFirma.map(([k, l]) => [l, info[k] || ""]), [], ...UI.fieldsAnaliz.map(([k, l]) => [l, info[k] || ""])];
    addSheet(wb, "Cover", cover, [34, 56]);
    const all = statsFor(ITEMS);
    const sumRows = [[UI.summaryTitle], [], UI.sumHead.filter(Boolean)]
      .concat(CLAUSES.map(c => { const s = statsFor(clauseItems(c.id)); return [c.title, s.total, s.n, Math.round(s.avg * 100) / 100, Math.round(s.pct * 1000) / 10, s.status.t]; }),
        [[UI.totalRow, TOTAL, all.n, Math.round(all.avg * 100) / 100, Math.round(all.pct * 1000) / 10, all.status.t]]);
    addSheet(wb, "Summary", sumRows, [38, 12, 12, 12, 12, 16]);
    CLAUSES.forEach(c => {
      const rows = [[c.title], [], ["Code", "2026 Rev", "Requirement", "Audit Prompt", "Evidence", "Score (0-4)", "Gap", "Priority", "Action", "Owner", "Due"]];
      c.sections.forEach(s => {
        rows.push([s.title]);
        s.items.forEach(it => {
          const a = state.answers[it.code] || {};
          rows.push([it.code, it.rev2026 ? "YES" : "", it.req, it.q, a.ev || "", a.u ? "0 - ?" : (Number.isInteger(a.s) ? a.s : ""), a.gap || "", a.pri || "", a.act || "", a.own || "", a.due || ""]);
        });
      });
      addSheet(wb, `Clause_${c.id}`, rows, [10, 9, 44, 44, 34, 12, 34, 10, 34, 16, 12]);
    });
    const apRows = [[UI.apTitle], [], UI.apHead]
      .concat(apItems().map((i, n) => {
        const a = state.answers[i.code], x = act(i.code);
        return [n + 1, i.code, Number.isInteger(a.s) ? a.s : "", a.pri || "", a.gap || "", a.act || "", x.type || "", a.own || "", a.due || "", x.pct ?? "", x.status || "", x.effort ?? "", x.cost ?? ""];
      }));
    addSheet(wb, "ActionPlan", apRows, [5, 10, 8, 10, 36, 36, 16, 15, 12, 10, 14, 12, 12]);
    const fname = `ISO14001_2026_GAP_${(info.firma || "Analysis").replace(/[^\w-]+/g, "_")}_${todayISO()}.xlsx`;
    XLSX.writeFile(wb, fname);
  }
  function exportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `ISO14001_2026_GAP_${(state.info.firma || "workspace").replace(/\s+/g, "_")}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function importJson(file) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const s = JSON.parse(r.result); if (!s.answers) throw 0;
        const rec = normalizeRec(s); rec.id = uid();
        store.records.unshift(rec); store.activeId = rec.id; state = rec;
        saveNow(); renderModeUI(); renderForms(); refreshAll(true); renderRecordsList();
      } catch (_) { alert(UI.badJson); }
    };
    r.readAsText(file);
  }
  function mailSummary() {
    const all = statsFor(ITEMS);
    const lines = [`ISO 14001:2026 GAP Analysis — ${state.info.firma || "-"}`, `${UI.summaryTitle}: ${all.n ? fmtPct(all.pct) : "-"} (${all.status.t}) [${all.n}/${TOTAL}]`, ""]
      .concat(CLAUSES.map(c => { const s = statsFor(clauseItems(c.id)); return `- ${c.title}: ${s.n ? fmtPct(s.pct) : "-"} (${s.status.t})`; }));
    location.href = `mailto:?subject=${encodeURIComponent("ISO 14001:2026 GAP — " + (state.info.firma || ""))}&body=${encodeURIComponent(lines.join("\n"))}`;
  }

  // ---- Records Modal ----
  function renderRecordsList() {
    const list = $("#recordsList"); if (!list) return;
    list.innerHTML = store.records.map(r => {
      const scored = ITEMS.filter(i => r.answers[i.code] && Number.isInteger(r.answers[i.code].s));
      const sum = scored.reduce((a, i) => a + r.answers[i.code].s, 0);
      const n = scored.length, pct = n ? sum / (n * 4) : 0, st = statusOf(pct, n);
      const name = (r.info && r.info.firma && r.info.firma.trim()) || UI.unnamed;
      const isAct = r.id === state.id;
      return `<div class="rec-row${isAct ? " active" : ""}" data-id="${r.id}">
        <div><b>${esc(name)}</b> ${isAct ? `<span class="tag low">${esc(UI.active)}</span>` : ""}
          <div class="rec-meta"><span>${(r.ui && r.ui.mode) === "consultant" ? UI.consMode : UI.firmMode}</span>·<span>${n}/${TOTAL}</span>·<span class="status ${st.c}">${n ? fmtPct(pct) : "—"}</span></div>
        </div>
        <div class="rec-btns">
          ${isAct ? "" : `<button class="btn primary rec-open">${esc(UI.openBtn)}</button>`}
          <button class="btn rec-dup">${esc(UI.dupBtn)}</button>
          ${store.records.length > 1 ? `<button class="btn danger rec-del">${esc(UI.delBtn)}</button>` : ""}
        </div>
      </div>`;
    }).join("");
    updateFirmBadge();
  }

  // ---- Risk & Quick GHG Calculator ----
  function initCalculators() {
    const rm = $("#riskMethod"), g5 = $("#grp5x5"), gK = $("#grpKinney"), ro = $("#riskOut");
    function calcRisk() {
      if (!rm || !ro) return;
      if (rm.value === "l5x5") {
        g5.classList.remove("hidden"); gK.classList.add("hidden");
        const sc = Number($("#r5L").value) * Number($("#r5S").value);
        const i = sc <= 4 ? 0 : sc <= 9 ? 1 : sc <= 14 ? 2 : 3;
        ro.textContent = `L5×5: ${sc} — ${UI.risk5[i]} (${sc >= 10 ? UI.sigYes : UI.sigNo})`;
      } else {
        g5.classList.add("hidden"); gK.classList.remove("hidden");
        const sc = Number((Number($("#rKP").value) * Number($("#rKE").value) * Number($("#rKC").value)).toFixed(2));
        const i = sc <= 20 ? 0 : sc <= 70 ? 1 : sc <= 200 ? 2 : sc <= 400 ? 3 : 4;
        ro.textContent = `Kinney: ${sc} — ${UI.riskK[i]} (${sc > 70 ? UI.sigYes : UI.sigNo})`;
      }
    }
    ["riskMethod", "r5L", "r5S", "rKP", "rKE", "rKC"].forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener("change", calcRisk); });
    calcRisk();

    const ghgOut = $("#ghgOut");
    function calcGhg() {
      if (!ghgOut) return;
      const ng = Math.max(0, Number($("#gGas").value) || 0) * 1.93;
      const dl = Math.max(0, Number($("#gDiesel").value) || 0) * 2.68;
      const el = Math.max(0, Number($("#gElec").value) || 0) * 0.45;
      const ws = Math.max(0, Number($("#gWaste").value) || 0) * 0.50;
      const totT = (ng + dl + el + ws) / 1000;
      ghgOut.textContent = `${UI.scopeLbl || "Scope"} 1: ${(ng + dl).toFixed(1)} kg · ${UI.scopeLbl || "Scope"} 2: ${el.toFixed(1)} kg · ${UI.scopeLbl || "Scope"} 3: ${ws.toFixed(1)} kg · ${UI.ghgTotalLbl || "Total"} ≈ ${totT.toFixed(3)} t CO₂e`;
    }
    ["gGas", "gDiesel", "gElec", "gWaste"].forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener("input", calcGhg); });
    calcGhg();
  }

  // ---- Theme ----
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem(THEME_KEY, t); } catch (_) {}
    const btn = $("#btnTheme"); if (btn) btn.textContent = t === "dark" ? "☀️" : "🌙";
    if (window.Chart) {
      const ink = t === "dark" ? "#b7d3c6" : "#50665c";
      const grid = t === "dark" ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.08)";
      if (radar) { radar.options.scales.r.grid.color = grid; radar.options.scales.r.angleLines.color = grid; radar.options.scales.r.pointLabels.color = ink; radar.options.scales.r.ticks.color = ink; radar.options.scales.r.ticks.backdropColor = "transparent"; radar.options.plugins.legend.labels.color = ink; radar.update(); }
      if (dist) { dist.options.scales.x.ticks.color = ink; dist.options.scales.y.ticks.color = ink; dist.options.scales.y.grid.color = grid; dist.update(); }
    }
  }

  function init() {
    $("#statReq").textContent = TOTAL;
    $("#kpiDone").textContent = `0 / ${TOTAL}`;
    renderTimeline(); renderModeUI(); renderForms(); bindPanel(); bindActionPlan(); initCalculators();
    document.querySelectorAll(".mbtn[data-mode]").forEach(b => b.addEventListener("click", () => { state.ui.mode = b.dataset.mode; save(); renderModeUI(); renderClause(); renderActionPlan(); }));
    $("#btnTheme").addEventListener("click", () => applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"));
    $("#btnRecords").addEventListener("click", () => { renderRecordsList(); $("#recordsModal").hidden = false; });
    $("#closeRecords").addEventListener("click", () => { $("#recordsModal").hidden = true; });
    $("#recordsModal").addEventListener("click", e => { if (e.target.id === "recordsModal") $("#recordsModal").hidden = true; });
    $("#newFirmRec").addEventListener("click", () => { const r = blank("firm"); store.records.unshift(r); store.activeId = r.id; state = r; saveNow(); renderModeUI(); renderForms(); refreshAll(true); $("#recordsModal").hidden = true; });
    $("#newConsRec").addEventListener("click", () => { const r = blank("consultant"); store.records.unshift(r); store.activeId = r.id; state = r; saveNow(); renderModeUI(); renderForms(); refreshAll(true); $("#recordsModal").hidden = true; });
    $("#recordsList").addEventListener("click", e => {
      const row = e.target.closest(".rec-row"); if (!row) return; const id = row.dataset.id;
      if (e.target.classList.contains("rec-open")) { state = store.records.find(r => r.id === id); store.activeId = id; saveNow(); renderModeUI(); renderForms(); refreshAll(true); $("#recordsModal").hidden = true; }
      else if (e.target.classList.contains("rec-dup")) { const src = store.records.find(r => r.id === id); const cp = normalizeRec(JSON.parse(JSON.stringify(src))); cp.id = uid(); cp.info.firma = (cp.info.firma || UI.unnamed) + " " + (UI.copySuffix || "(Copy)"); store.records.unshift(cp); store.activeId = cp.id; state = cp; saveNow(); renderModeUI(); renderForms(); refreshAll(true); renderRecordsList(); }
      else if (e.target.classList.contains("rec-del")) { if (store.records.length > 1 && confirm(UI.delConfirm)) { store.records = store.records.filter(r => r.id !== id); if (state.id === id) { state = store.records[0]; store.activeId = state.id; } saveNow(); renderModeUI(); renderForms(); refreshAll(true); renderRecordsList(); } }
    });
    $("#clauseTabs").addEventListener("click", e => { const t = e.target.closest(".tab"); if (!t) return; state.ui.clause = t.dataset.c; save(); renderTabs(); renderClause(); });
    ["toggleDetails", "onlyEmpty", "only2026"].forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener("change", renderClause); });
    const go = d => { const i = CLAUSES.findIndex(c => c.id === state.ui.clause) + d; if (i >= CLAUSES.length) { location.hash = "#summary"; return; } if (i < 0) return; state.ui.clause = CLAUSES[i].id; save(); renderTabs(); renderClause(); $("#assessment").scrollIntoView(); };
    $("#prevClause").addEventListener("click", () => go(-1));
    $("#nextClause").addEventListener("click", () => go(1));
    $("#btnXlsx").addEventListener("click", exportXlsx);
    $("#btnPrint").addEventListener("click", () => window.print());
    $("#btnJson").addEventListener("click", exportJson);
    $("#fileJson").addEventListener("change", e => e.target.files[0] && importJson(e.target.files[0]));
    $("#btnMail").addEventListener("click", mailSummary);
    $("#btnReset").addEventListener("click", () => { if (confirm(UI.resetConfirm)) { const id = state.id; const fresh = blank(state.ui.mode); fresh.id = id; store.records[store.records.findIndex(r => r.id === id)] = fresh; state = fresh; saveNow(); renderModeUI(); renderForms(); refreshAll(true); } });
    refreshAll(true);
    applyTheme((() => { try { return localStorage.getItem(THEME_KEY) || "light"; } catch (_) { return "light"; } })());
  }
  document.addEventListener("DOMContentLoaded", init);
})();
