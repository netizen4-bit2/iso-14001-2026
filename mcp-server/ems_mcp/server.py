"""ems-nexus yerel MCP sunucusu (stdio). Çekirdek: ems_core."""
from __future__ import annotations

import json
from datetime import date

try:  # mcp >= 2: FastMCP, MCPServer adını aldı
    from mcp.server.mcpserver import MCPServer as FastMCP
except ImportError:  # mcp 1.x
    from mcp.server.fastmcp import FastMCP

from ems_core import cb_dossier, clauses_full, db, evidence, ghg, iso2026, risk, scan

mcp = FastMCP("ems-nexus")
_con = None


def con():
    global _con
    if _con is None:
        _con = db.connect()  # EMS_DB yoksa bellekte
    return _con


def _j(o) -> str:
    return json.dumps(o, ensure_ascii=False, indent=2, default=str)


@mcp.tool()
def check_iso_2026_gap(clauses: dict[str, str] | list[str] | None = None) -> str:
    """ISO 14001:2026 geçiş boşluk analizi. `clauses`: {"6.3": "partial"} (implemented|partial|missing)
    veya uygulanan madde listesi. Verilmezse veritabanındaki durum kullanılır."""
    src = clauses if clauses else db.clause_statuses(con())
    return _j(iso2026.gap_analysis(src))


@mcp.tool()
def set_clause_status(clause: str, status: str, note: str = "") -> str:
    """Bir maddenin uygulama durumunu kaydeder (implemented|partial|missing)."""
    if status not in iso2026.STATUS_SCORE:
        return _j({"error": f"status şunlardan biri olmalı: {list(iso2026.STATUS_SCORE)}"})
    if clause not in {c["clause"] for c in iso2026.CLAUSES}:
        return _j({"error": f"Bilinmeyen madde: {clause}"})
    con().execute("UPDATE clause_status SET status=?, note=?, updated_at=CURRENT_TIMESTAMP WHERE clause=?",
                  (status, note, clause))
    con().commit()
    return _j({"ok": True, "clause": clause, "status": status})


@mcp.tool()
def get_transition_timeline() -> str:
    """2015→2026 geçiş takvimi ve kalan gün sayıları."""
    return _j(iso2026.transition_timeline())


@mcp.tool()
def assess_risk(aspect: str, method: str, p1: float, p2: float, p3: float = 0,
                process: str = "", lifecycle_stage: str = "", save: bool = True) -> str:
    """Çevre boyutu risk puanı. method='L5x5': p1=olasılık, p2=şiddet.
    method='kinney': p1=olasılık, p2=maruziyet, p3=sonuç."""
    try:
        if method.lower() == "l5x5":
            r = risk.risk_5x5(int(p1), int(p2))
        elif method.lower() == "kinney":
            r = risk.risk_kinney(p1, p2, p3)
        else:
            return _j({"error": "method 'L5x5' veya 'kinney' olmalı"})
    except ValueError as e:
        return _j({"error": str(e)})
    if save:
        con().execute("INSERT INTO aspect_risk(aspect,process,lifecycle_stage,method,score,level,significant)"
                      " VALUES(?,?,?,?,?,?,?)",
                      (aspect, process, lifecycle_stage, r["method"], r["score"], r["level"], int(r["significant"])))
        con().commit()
    return _j({"aspect": aspect, **r})


@mcp.tool()
def calculate_waste_and_emissions(activity_data: dict[str, float], period: str = "",
                                  waste_codes: list[str] | None = None,
                                  factor_override: dict[str, float] | None = None) -> str:
    """Faaliyet verisinden Kapsam 1-2-3 CO2e tahmini (+ atık kodu araması).
    activity_data örn: {"natural_gas_m3": 1200, "electricity_kwh": 8000}. `period` verilirse kaydedilir."""
    try:
        em = ghg.calculate_emissions(activity_data, factor_override)
    except ValueError as e:
        return _j({"error": str(e)})
    if period:
        for l in em["lines"]:
            con().execute("INSERT INTO emission_record(period,activity,quantity,scope,kg_co2e) VALUES(?,?,?,?,?)",
                          (period, l["activity"], l["quantity"], l["scope"], l["kg_co2e"]))
        con().commit()
    return _j({"emissions": em, "waste": [ghg.lookup_waste(c) for c in (waste_codes or [])]})


@mcp.tool()
def add_waste_record(code: str, quantity_kg: float, period: str) -> str:
    """Atık kaydı ekler (kod örnek sette varsa açıklama/tehlike bilgisi otomatik gelir)."""
    w = ghg.lookup_waste(code)
    con().execute("INSERT INTO waste_register(code,description,hazardous,quantity_kg,period,route) VALUES(?,?,?,?,?,?)",
                  (w.get("code", code), w.get("description", ""), int(w.get("hazardous", False)),
                   quantity_kg, period, w.get("suggested_route", "")))
    con().commit()
    return _j({"ok": True, **w})


@mcp.tool()
def add_capa(finding: str, clause: str = "", action: str = "", owner: str = "", due: str = "") -> str:
    """DÖF (düzeltici/önleyici faaliyet) kaydı açar."""
    cur = con().execute("INSERT INTO capa(clause,finding,action,owner,due) VALUES(?,?,?,?,?)",
                        (clause, finding, action, owner, due))
    con().commit()
    return _j({"ok": True, "id": cur.lastrowid})


@mcp.tool()
def generate_audit_evidence_pack(format: str = "markdown") -> str:
    """İç tetkik / YGG kanıt paketi. format: markdown | json."""
    try:
        return evidence.build_pack(con(), format)
    except ValueError as e:
        return _j({"error": str(e)})


@mcp.tool()
def scan_public_competitors(query: str = "", region: str = "both", urls: list[str] | None = None) -> str:
    """Halka açık sayfalardan özellik matrisi (robots.txt'e uyar). region: TR|EU|both."""
    return _j(scan.scan_public_competitors(query, region, urls))


@mcp.tool()
def list_benchmark_targets(region: str = "both") -> str:
    """Karşılaştırma hedefleri (TR / EU / GITHUB)."""
    t = {r: list(v) for r, v in scan.KNOWN_TARGETS.items()}
    return _j({region.upper(): t[region.upper()]} if region.upper() in t else t)


@mcp.tool()
def get_full_clause_checklist(clause: str = "all", lang: str = "en", revision_only: bool = False) -> str:
    """Returns full ISO 14001:2026 Clauses 4–10 checklist (36 items, EN/TR/FR/DE).
    Set `revision_only=True` to list only the 12 explicit 2026 revision focus items."""
    return _j(clauses_full.get_checklist(clause=clause, lang=lang, revision_only=revision_only))


@mcp.tool()
def score_full_gap_assessment(assessment_json: str, lang: str = "en") -> str:
    """Scores a JSON export downloaded from the ems-nexus browser GAP web app.
    Returns overall compliance %, per-clause maturity, Evidence Confidence KPI, and Top 3 priority gaps."""
    try:
        data = json.loads(assessment_json)
    except Exception as e:
        return _j({"error": f"Invalid JSON: {e}"})
    return _j(clauses_full.score_assessment(data, lang=lang))


@mcp.tool()
def get_competitor_benchmark() -> str:
    """Returns the Crawl4AI-collected GitHub & Google competitor matrix and EN/TR/FR/DE SEO keywords."""
    return _j(clauses_full.load_benchmark())


@mcp.tool()
def check_mandatory_documented_info(dossier_json: str) -> str:
    """Stage-1 / Transition GO/NO-GO gate checking all 16 mandatory ISO 14001:2026 documented information items."""
    try:
        data = json.loads(dossier_json)
    except Exception as e:
        return _j({"error": f"Invalid JSON: {e}"})
    return _j(cb_dossier.check_mandatory_readiness(data))


@mcp.tool()
def generate_cb_submission_dossier(dossier_json: str, output_dir: str = "cb_dossier_out") -> str:
    """Generates a real Certification Body Stage-1 / Transition submission dossier:
    native .docx Word docs + 10-sheet .xlsx Master EMS Registers + SHA-256 manifest + .zip archive."""
    try:
        data = json.loads(dossier_json)
        return _j(cb_dossier.generate_dossier(data, output_dir, make_zip=True))
    except Exception as e:
        return _j({"error": f"{type(e).__name__}: {e}"})


def main():
    mcp.run(transport="stdio")


if __name__ == "__main__":
    main()
