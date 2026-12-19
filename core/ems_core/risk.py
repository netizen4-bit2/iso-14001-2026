"""Çevre boyutu risk değerlendirme: L Tipi 5x5 matris ve Kinney (W.T. Fine) yöntemi."""
from __future__ import annotations

# (üst sınır dahil, seviye)
BANDS_5X5 = [(4, "Düşük"), (9, "Orta"), (14, "Yüksek"), (25, "Kritik")]

KINNEY_P = {0.1, 0.2, 0.5, 1, 3, 6, 10}   # olasılık
KINNEY_E = {0.5, 1, 2, 3, 6, 10}          # maruziyet / sıklık
KINNEY_C = {1, 3, 7, 15, 40, 100}         # sonuç / şiddet
BANDS_KINNEY = [(20, "Kabul edilebilir"), (70, "Olası risk"), (200, "Önemli risk"),
                (400, "Yüksek risk"), (float("inf"), "Çok yüksek risk")]


def _band(score, bands):
    for limit, name in bands:
        if score <= limit:
            return name
    return bands[-1][1]


def risk_5x5(likelihood: int, severity: int) -> dict:
    for n, v in (("likelihood", likelihood), ("severity", severity)):
        if not isinstance(v, int) or not 1 <= v <= 5:
            raise ValueError(f"{n} 1-5 arası tamsayı olmalı, gelen: {v!r}")
    score = likelihood * severity
    return {"method": "L5x5", "score": score, "level": _band(score, BANDS_5X5),
            "significant": score >= 10}


def risk_kinney(probability: float, exposure: float, consequence: float) -> dict:
    for n, v, allowed in (("probability", probability, KINNEY_P),
                          ("exposure", exposure, KINNEY_E),
                          ("consequence", consequence, KINNEY_C)):
        if v not in allowed:
            raise ValueError(f"{n} değeri {v!r} geçersiz; izinli: {sorted(allowed)}")
    score = probability * exposure * consequence
    return {"method": "Kinney", "score": round(score, 2), "level": _band(score, BANDS_KINNEY),
            "significant": score > 70}
