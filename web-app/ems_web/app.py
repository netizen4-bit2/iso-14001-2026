"""Web raporlama paneli (Starlette + Jinja2). Aynı ems_core motoru ve SQLite DB."""
from __future__ import annotations

import os
from pathlib import Path

from starlette.applications import Starlette
from starlette.responses import JSONResponse, PlainTextResponse, RedirectResponse
from starlette.routing import Route
from starlette.templating import Jinja2Templates

from ems_core import db, evidence, iso2026, risk

T = Jinja2Templates(directory=str(Path(__file__).parent / "templates"))
_con = None


def con():
    global _con
    if _con is None:
        _con = db.connect()
    return _con


async def dashboard(request):
    gap = iso2026.gap_analysis(db.clause_statuses(con()))
    q = lambda s: [dict(r) for r in con().execute(s)]
    ctx = {
        "gap": gap,
        "aspects": q("SELECT * FROM aspect_risk ORDER BY score DESC LIMIT 10"),
        "emissions": q("SELECT scope, SUM(kg_co2e) AS kg FROM emission_record GROUP BY scope"),
        "capa": q("SELECT * FROM capa WHERE status!='closed'"),
    }
    return T.TemplateResponse(request, "dashboard.html", ctx)


async def update_clause(request):
    f = await request.form()
    clause, status = str(f.get("clause", "")), str(f.get("status", ""))
    if status in iso2026.STATUS_SCORE and clause in {c["clause"] for c in iso2026.CLAUSES}:
        con().execute("UPDATE clause_status SET status=?, updated_at=CURRENT_TIMESTAMP WHERE clause=?", (status, clause))
        con().commit()
    return RedirectResponse("/", status_code=303)


async def add_risk(request):
    f = await request.form()
    try:
        if f.get("method") == "kinney":
            r = risk.risk_kinney(float(f["a"]), float(f["b"]), float(f["c"]))
        else:
            r = risk.risk_5x5(int(f["a"]), int(f["b"]))
    except (ValueError, KeyError) as e:
        return PlainTextResponse(f"Geçersiz giriş: {e}", status_code=400)
    con().execute("INSERT INTO aspect_risk(aspect,method,score,level,significant) VALUES(?,?,?,?,?)",
                  (str(f.get("aspect", "?"))[:200], r["method"], r["score"], r["level"], int(r["significant"])))
    con().commit()
    return RedirectResponse("/", status_code=303)


async def api_gap(request):
    return JSONResponse(iso2026.gap_analysis(db.clause_statuses(con())))


async def export_md(request):
    return PlainTextResponse(evidence.build_pack(con(), "markdown"), media_type="text/markdown; charset=utf-8")


async def export_json(request):
    return PlainTextResponse(evidence.build_pack(con(), "json"), media_type="application/json; charset=utf-8")


app = Starlette(routes=[
    Route("/", dashboard),
    Route("/clause", update_clause, methods=["POST"]),
    Route("/risk", add_risk, methods=["POST"]),
    Route("/api/gap", api_gap),
    Route("/export/evidence.md", export_md),
    Route("/export/evidence.json", export_json),
])


def main():
    import uvicorn
    uvicorn.run(app, host=os.environ.get("EMS_HOST", "127.0.0.1"), port=int(os.environ.get("EMS_PORT", "8000")))


if __name__ == "__main__":
    main()
