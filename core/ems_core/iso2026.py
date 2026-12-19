"""ISO 14001:2015 -> 2026 geçiş veri seti ve boşluk (gap) motoru.

NOT: Standart metni kopyalanmamıştır. Konu başlıkları kendi cümlelerimizle özetlenmiştir.
`verification` alanı bilginin kaynak durumunu gösterir; "unverified" kayıtlar,
resmî standart metni satın alınıp kontrol edilene kadar kesin kabul edilmemelidir.
"""
from __future__ import annotations

from datetime import date

PUBLICATION_DATE = date(2026, 4, 15)
INITIAL_CERT_CUTOFF = date(2027, 10, 31)  # sonrasında ilk belgelendirme yalnızca 2026'ya göre (QSI duyurusu)
TRANSITION_END = date(2029, 4, 30)  # QSI: 30.04.2029; TÜV SÜD / IHK: 14.04.2029 — kuruluşunuzla doğrulayın

# weight: geçiş hazırlığı skorundaki göreli ağırlık (1-3)
CLAUSES: list[dict] = [
    {"clause": "4.1", "clause_2015": "4.1", "change": "extended", "weight": 3,
     "topic": "İklim değişikliğinin ilgili husus olup olmadığının değerlendirilmesi; biyoçeşitlilik, kirlilik, kaynak durumu gibi diğer çevresel koşullar",
     "evidence_hint": "Bağlam analizi kaydı; 'iklim ilgisiz' denirse gerekçe dokümanı",
     "verification": "verified"},
    {"clause": "4.2", "clause_2015": "4.2", "change": "extended", "weight": 2,
     "topic": "İlgili tarafların iklim/çevresel koşullara dair ilgili ihtiyaç ve beklentileri",
     "evidence_hint": "İlgili taraf matrisi (iklim sütunu)",
     "verification": "verified"},
    {"clause": "4.3", "clause_2015": "4.3", "change": "extended", "weight": 2,
     "topic": "EYS kapsamının belirlenmesinde yaşam döngüsü bakış açısı",
     "evidence_hint": "Kapsam beyanı; yaşam döngüsü aşamaları haritası",
     "verification": "partially_verified"},  # bazı kaynaklar bunu 6.1.2 altında anıyor
    {"clause": "6.1.2", "clause_2015": "6.1.2", "change": "strengthened", "weight": 3,
     "topic": "Çevresel boyutların belirlenmesinde güçlendirilmiş yaşam döngüsü yaklaşımı",
     "evidence_hint": "Çevre boyutu/etki kaydı (hammadde→bertaraf)",
     "verification": "verified"},
    {"clause": "6.3", "clause_2015": None, "change": "new", "weight": 3,
     "topic": "EYS'yi etkileyen değişikliklerin planlı yönetimi",
     "evidence_hint": "Değişiklik yönetimi prosedürü ve değişiklik kayıtları",
     "verification": "verified"},
    {"clause": "8.1", "clause_2015": "8.1", "change": "extended", "weight": 2,
     "topic": "Dışarıdan sağlanan süreç, ürün ve hizmetlerin operasyonel kontrolü",
     "evidence_hint": "Tedarikçi çevre değerlendirmesi, sözleşme maddeleri",
     "verification": "verified"},
    {"clause": "9.2", "clause_2015": "9.2", "change": "clarified", "weight": 1,
     "topic": "İç tetkikte amaç, kapsam ve kriterlerin açıkça tanımlanması ve dokümante tetkik programı",
     "evidence_hint": "Tetkik planı/programı: amaç/kapsam/kriter alanları",
     "verification": "partially_verified"},  # QSI & ikincil kaynaklarda geçiyor; resmî ISO metniyle teyit edin
]

STATUS_SCORE = {"implemented": 1.0, "partial": 0.5, "missing": 0.0}


def normalize_input(current) -> dict[str, str]:
    """list[str] (hepsi implemented) veya {clause: status} kabul eder."""
    if current is None:
        return {}
    if isinstance(current, dict):
        out = {}
        for k, v in current.items():
            v = str(v).lower()
            if v not in STATUS_SCORE:
                raise ValueError(f"Geçersiz durum '{v}' (madde {k}); izinli: {list(STATUS_SCORE)}")
            out[str(k)] = v
        return out
    return {str(c): "implemented" for c in current}


def transition_timeline(today: date | None = None) -> dict:
    today = today or date.today()
    total = (TRANSITION_END - PUBLICATION_DATE).days
    elapsed = max(0, min(total, (today - PUBLICATION_DATE).days))
    return {
        "publication": PUBLICATION_DATE.isoformat(),
        "initial_cert_cutoff": INITIAL_CERT_CUTOFF.isoformat(),
        "transition_end": TRANSITION_END.isoformat(),
        "today": today.isoformat(),
        "days_to_initial_cutoff": (INITIAL_CERT_CUTOFF - today).days,
        "days_to_transition_end": (TRANSITION_END - today).days,
        "transition_elapsed_pct": round(100 * elapsed / total, 1),
    }


def gap_analysis(current, today: date | None = None) -> dict:
    status = normalize_input(current)
    known = {c["clause"] for c in CLAUSES}
    unknown = sorted(set(status) - known)
    items, got, tot = [], 0.0, 0
    for c in CLAUSES:
        st = status.get(c["clause"], "missing")
        score = STATUS_SCORE[st]
        got += score * c["weight"]
        tot += c["weight"]
        items.append({**c, "status": st})
    readiness = round(100 * got / tot, 1)
    gaps = [i for i in items if i["status"] != "implemented"]
    gaps.sort(key=lambda i: (-i["weight"], i["clause"]))
    return {
        "standard": "ISO 14001:2026",
        "readiness_pct": readiness,
        "items": items,
        "gaps": gaps,
        "unknown_clauses_ignored": unknown,
        "timeline": transition_timeline(today),
        "disclaimer": "Standart tam metni içermez; resmî metinle doğrulayın. "
                      "'unverified' kayıtlar bağımsız kaynakla teyit edilmemiştir.",
    }
