import json
import pytest
from ems_core import db, evidence, ghg, iso2026, risk, scan
from datetime import date


def test_gap_list_and_dict():
    g = iso2026.gap_analysis(["4.1", "6.3"], date(2026, 12, 20))
    assert 0 < g["readiness_pct"] < 100
    assert any(i["clause"] == "6.3" and i["status"] == "implemented" for i in g["items"])
    g2 = iso2026.gap_analysis({"6.3": "partial", "9.9": "implemented"})
    assert g2["unknown_clauses_ignored"] == ["9.9"]
    with pytest.raises(ValueError):
        iso2026.gap_analysis({"6.3": "bogus"})


def test_full_and_zero():
    assert iso2026.gap_analysis([c["clause"] for c in iso2026.CLAUSES])["readiness_pct"] == 100
    assert iso2026.gap_analysis([])["readiness_pct"] == 0


def test_timeline():
    t = iso2026.transition_timeline(date(2026, 12, 20))
    assert t["days_to_transition_end"] == (date(2029, 4, 30) - date(2026, 12, 20)).days
    assert 0 < t["transition_elapsed_pct"] < 100


def test_risk():
    assert risk.risk_5x5(5, 5)["level"] == "Kritik"
    assert risk.risk_5x5(1, 2)["level"] == "Düşük"
    assert risk.risk_kinney(10, 10, 100)["level"] == "Çok yüksek risk"
    with pytest.raises(ValueError):
        risk.risk_5x5(6, 1)
    with pytest.raises(ValueError):
        risk.risk_kinney(2, 1, 1)


def test_emissions():
    r = ghg.calculate_emissions({"diesel_l": 100, "electricity_kwh": 1000, "x": 1})
    assert r["scope1_kg"] == 268.0 and r["scope2_kg"] == 450.0
    assert len(r["warnings"]) == 2
    r = ghg.calculate_emissions({"electricity_kwh": 1000}, {"electricity_kwh": 0.5})
    assert r["scope2_kg"] == 500 and not r["warnings"]


def test_waste():
    assert ghg.lookup_waste("13 02 05")["hazardous"] is True
    assert ghg.lookup_waste("15 01 01")["hazardous"] is False
    assert "error" in ghg.lookup_waste("99 99 99")


def test_evidence_roundtrip():
    con = db.connect(":memory:")
    con.execute("UPDATE clause_status SET status='implemented' WHERE clause='6.3'")
    con.execute("INSERT INTO capa(clause,finding) VALUES('6.3','Değişiklik prosedürü yok')")
    md = evidence.build_pack(con, "markdown")
    assert "6.3" in md and "Değişiklik prosedürü yok" in md
    assert json.loads(evidence.build_pack(con, "json"))["gap"]["standard"] == "ISO 14001:2026"
    with pytest.raises(ValueError):
        evidence.build_pack(con, "pdf")


def test_scan_robots_and_features():
    pages = {
        "https://a.test/robots.txt": (200, "User-agent: *\nDisallow: /private"),
        "https://a.test/": (200, "<title>X</title><body>ISO 14001 waste Scope 1 CBAM open source API</body>"),
        "https://a.test/private": (200, "secret"),
    }
    f = lambda u: pages.get(u, (404, ""))
    scan._cache.clear(); scan._robots.clear()
    res = scan.scan_public_competitors(urls=["https://a.test/", "https://a.test/private"], fetch=f)
    ok, blocked = res["results"]
    assert ok["features"]["iso14001"] and ok["features"]["cbam_skdm"] and not ok["features"]["vsme"]
    assert "skipped" in blocked
    assert list(res["feature_matrix"]) == ["https://a.test/"]


def test_web_app():
    from starlette.testclient import TestClient
    from ems_web.app import app
    c = TestClient(app)
    r = c.get("/")
    assert r.status_code == 200 and "ISO 14001:2026" in r.text
    assert c.post("/clause", data={"clause": "6.3", "status": "implemented"}, follow_redirects=False).status_code == 303
    assert c.post("/risk", data={"aspect": "Yakıt", "method": "l5x5", "a": "4", "b": "4", "c": "1"},
                  follow_redirects=False).status_code == 303
    assert c.post("/risk", data={"aspect": "x", "method": "l5x5", "a": "9", "b": "1"}).status_code == 400
    assert c.get("/api/gap").json()["readiness_pct"] > 0
    assert "Kanıt Paketi" in c.get("/export/evidence.md").text


def test_mcp_tools():
    from ems_mcp import server
    out = json.loads(server.check_iso_2026_gap({"6.3": "partial"}))
    assert out["standard"] == "ISO 14001:2026"
    assert "error" in json.loads(server.set_clause_status("6.3", "nope"))
    assert json.loads(server.assess_risk("Atık", "kinney", 3, 6, 7))["score"] == 126
    em = json.loads(server.calculate_waste_and_emissions({"diesel_l": 10}, "2026-Q4", ["15 01 02"]))
    assert em["emissions"]["scope1_kg"] == 26.8 and em["waste"][0]["code"] == "15 01 02"
    chk = json.loads(server.get_full_clause_checklist(clause="all", lang="en", revision_only=True))
    assert chk["total_items"] == 12
    sc = json.loads(server.score_full_gap_assessment(json.dumps({"info": {"firma": "Acme"}, "answers": {"4.1.2": {"s": 4, "ev": "memo.pdf"}, "6.3.1": {"s": 1, "pri": "HIGH"}}})))
    assert sc["answered"] == 2 and sc["evidence_confidence_pct"] == 100.0 and sc["top_3_priority_gaps"][0]["code"] == "6.3.1"
    bm = json.loads(server.get_competitor_benchmark())
    assert bm["sources_ok"] >= 10
    gate = json.loads(server.check_mandatory_documented_info(json.dumps({"firma": "Acme"})))
    assert gate["total_mandatory"] == 16 and gate["stage_gate"].startswith("NO-GO")


def test_cb_dossier_generation(tmp_path):
    import zipfile
    from openpyxl import load_workbook
    from ems_core import cb_dossier

    payload = {
        "firma": "Acme Green Manufacturing",
        "certification_body": "TÜV SÜD",
        "cb_email": "audit@example.com",
        "scope_statement": "Design and manufacturing of industrial pumps at Izmir site (cradle-to-gate).",
        "authorized_signatory": "Ada Demir",
        "evidence_status": {d["id"]: "ready" for d in cb_dossier.MANDATORY_DOCS},
        "answers": {"4.1.2": {"s": 4, "ev": "climate_memo.pdf"}},
    }
    res = cb_dossier.generate_dossier(payload, tmp_path, make_zip=True)
    assert res["ok"] and res["stage_gate"].startswith("GO") and res["file_count"] == 8
    zp = tmp_path / res["zip_path"].split("\\")[-1].split("/")[-1]
    assert zp.exists()
    with zipfile.ZipFile(zp) as zf:
        names = zf.namelist()
        assert any(n.endswith("00_Transmittal_Cover_Letter.docx") for n in names)
        assert any(n.endswith("04_Master_EMS_Registers.xlsx") for n in names)
        assert any(n.endswith("08_Submission_Manifest.json") for n in names)
        manifest = json.loads(zf.read([n for n in names if n.endswith("08_Submission_Manifest.json")][0]))
        assert len(manifest["files"]) == 7
    wb = load_workbook(tmp_path / res["dossier_dir"].split("\\")[-1].split("/")[-1] / "04_Master_EMS_Registers.xlsx")
    assert len(wb.sheetnames) == 10


