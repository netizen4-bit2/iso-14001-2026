"""Full Clauses 4–10 ISO 14001:2026 checklist loader & web-export scorer.

Reads `data/clauses_4_10.json` (original paraphrased requirements, no copyrighted ISO text).
Directly interoperable with the static browser web app (`docs/`) JSON exports.
"""
from __future__ import annotations

import json
from pathlib import Path

_DATA_FILE = Path(__file__).resolve().parents[2] / "data" / "clauses_4_10.json"
_BENCH_FILE = Path(__file__).resolve().parents[2] / "data" / "competitor_benchmark.json"


def load_master() -> dict:
    return json.loads(_DATA_FILE.read_text(encoding="utf-8"))


def load_benchmark() -> dict:
    return json.loads(_BENCH_FILE.read_text(encoding="utf-8"))


def get_checklist(clause: str = "all", lang: str = "en", revision_only: bool = False) -> dict:
    lang = lang if lang in ("en", "tr", "fr", "de") else "en"
    master = load_master()
    out_clauses = []
    total = 0
    for c in master["clauses"]:
        if clause != "all" and str(c["id"]) != str(clause):
            continue
        secs = []
        for s in c["sections"]:
            items = []
            for it in s["items"]:
                if revision_only and not it["rev2026"]:
                    continue
                total += 1
                items.append({
                    "code": it["code"],
                    "rev2026": it["rev2026"],
                    "verification": it["verification"],
                    "tags": it["tags"],
                    "requirement": it[lang]["req"],
                    "audit_prompt": it[lang]["q"],
                    "firm_question": it[lang]["firmQ"],
                    "hint": it[lang]["hint"],
                })
            if items:
                secs.append({"id": s["id"], "title": s["title"][lang], "items": items})
        if secs:
            out_clauses.append({"id": c["id"], "title": c["title"][lang], "sections": secs})
    return {
        "standard": master["standard"],
        "language": lang,
        "filter": {"clause": clause, "revision_only": revision_only},
        "total_items": total,
        "clauses": out_clauses,
        "note": master["note"],
    }


def _status_label(pct: float, answered: int) -> str:
    if not answered:
        return "Unassessed"
    if pct >= 85:
        return "Ready"
    if pct >= 60:
        return "Close"
    if pct >= 30:
        return "Work Needed"
    return "Critical"


def score_assessment(assessment: dict, lang: str = "en") -> dict:
    """Scores a web-app JSON export (`{"answers": {"4.1.2": {"s": 3, "ev": "...", "pri": "HIGH"}}}`)."""
    lang = lang if lang in ("en", "tr", "fr", "de") else "en"
    answers = assessment.get("answers", {}) or {}
    master = load_master()
    clause_stats = []
    all_scored, all_sum, all_total = 0, 0, 0
    high_cnt, high_with_ev = 0, 0
    gap_candidates = []

    for c in master["clauses"]:
        c_total, c_n, c_sum = 0, 0, 0
        for s in c["sections"]:
            for it in s["items"]:
                c_total += 1
                all_total += 1
                a = answers.get(it["code"])
                if a and isinstance(a.get("s"), int) and not isinstance(a.get("s"), bool):
                    sc = max(0, min(4, a["s"]))
                    c_n += 1
                    c_sum += sc
                    all_scored += 1
                    all_sum += sc
                    if sc >= 3:
                        high_cnt += 1
                        if str(a.get("ev", "")).strip():
                            high_with_ev += 1
                    if sc <= 2:
                        gap_candidates.append({
                            "clause": c["id"],
                            "code": it["code"],
                            "score": sc,
                            "rev2026": it["rev2026"],
                            "priority": str(a.get("pri", "")).upper(),
                            "requirement": it[lang]["req"],
                            "gap": str(a.get("gap", "")).strip(),
                            "action": str(a.get("act", "")).strip(),
                        })
        pct = round(100 * c_sum / (c_n * 4), 1) if c_n else 0.0
        clause_stats.append({
            "clause": c["id"],
            "title": c["title"][lang],
            "total": c_total,
            "answered": c_n,
            "avg_score": round(c_sum / c_n, 2) if c_n else None,
            "compliance_pct": pct if c_n else None,
            "status": _status_label(pct, c_n),
        })

    overall_pct = round(100 * all_sum / (all_scored * 4), 1) if all_scored else 0.0
    pr_rank = {"HIGH": 0, "YÜKSEK": 0, "ÉLEVÉ": 0, "HOCH": 0, "MEDIUM": 1, "ORTA": 1, "MOYEN": 1, "MITTEL": 1, "LOW": 2, "DÜŞÜK": 2, "FAIBLE": 2, "NIEDRIG": 2}
    gap_candidates.sort(key=lambda g: (pr_rank.get(g["priority"], 3), not g["rev2026"], g["score"]))
    seen, top3 = set(), []
    for g in gap_candidates:
        if g["clause"] not in seen:
            seen.add(g["clause"])
            top3.append(g)
        if len(top3) == 3:
            break

    return {
        "standard": "ISO 14001:2026",
        "company": (assessment.get("info") or {}).get("firma", ""),
        "total_items": all_total,
        "answered": all_scored,
        "avg_score": round(all_sum / all_scored, 2) if all_scored else None,
        "compliance_pct": overall_pct if all_scored else None,
        "status": _status_label(overall_pct, all_scored),
        "evidence_confidence_pct": round(100 * high_with_ev / high_cnt, 1) if high_cnt else None,
        "clauses": clause_stats,
        "top_3_priority_gaps": top3,
        "total_low_score_gaps": len(gap_candidates),
    }
