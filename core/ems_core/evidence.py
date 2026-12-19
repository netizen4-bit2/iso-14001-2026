"""İç tetkik / yönetimin gözden geçirmesi için kanıt paketi (markdown veya json)."""
from __future__ import annotations

import json
from datetime import date

from .iso2026 import gap_analysis
from .db import clause_statuses


def build_pack(con, fmt: str = "markdown", today: date | None = None) -> str:
    if fmt not in ("markdown", "json"):
        raise ValueError("format 'markdown' veya 'json' olmalı")
    gap = gap_analysis(clause_statuses(con), today)
    q = lambda sql: [dict(r) for r in con.execute(sql)]
    data = {
        "gap": gap,
        "significant_aspects": q("SELECT * FROM aspect_risk WHERE significant=1 ORDER BY score DESC"),
        "waste": q("SELECT code,description,hazardous,SUM(quantity_kg) AS total_kg FROM waste_register GROUP BY code"),
        "emissions": q("SELECT scope,SUM(kg_co2e) AS kg_co2e FROM emission_record GROUP BY scope"),
        "open_capa": q("SELECT * FROM capa WHERE status!='closed'"),
        "changes": q("SELECT * FROM change_log ORDER BY date DESC"),
    }
    if fmt == "json":
        return json.dumps(data, ensure_ascii=False, indent=2, default=str)
    t = gap["timeline"]
    L = ["# ISO 14001:2026 İç Tetkik / YGG Kanıt Paketi", "",
         f"- Hazırlık skoru: **%{gap['readiness_pct']}**",
         f"- 2015 belgeleri geçersiz olacak tarih: {t['transition_end']} ({t['days_to_transition_end']} gün kaldı)",
         f"- Bu tarihten sonra ilk belgelendirme yalnızca 2026: {t['initial_cert_cutoff']}", "",
         "## Madde durumu", "", "| Madde | Konu | Durum | Beklenen kanıt | Doğrulama |", "|---|---|---|---|---|"]
    for i in gap["items"]:
        L.append(f"| {i['clause']} | {i['topic']} | {i['status']} | {i['evidence_hint']} | {i['verification']} |")
    L += ["", "## Önemli çevre boyutları", ""]
    L += [f"- {r['aspect']} ({r['method']}: {r['score']} / {r['level']})" for r in data["significant_aspects"]] or ["- Kayıt yok"]
    L += ["", "## Atık özeti", ""]
    L += [f"- {r['code']} {r['description']}: {r['total_kg']} kg" for r in data["waste"]] or ["- Kayıt yok"]
    L += ["", "## Emisyon (kg CO2e)", ""]
    L += [f"- Kapsam {r['scope']}: {round(r['kg_co2e'], 1)}" for r in data["emissions"]] or ["- Kayıt yok"]
    L += ["", "## Açık DÖF", ""]
    L += [f"- [{r['clause']}] {r['finding']} (sorumlu: {r['owner'] or '-'}, termin: {r['due'] or '-'})" for r in data["open_capa"]] or ["- Yok"]
    L += ["", f"> {gap['disclaimer']}"]
    return "\n".join(L)
