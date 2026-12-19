"""Faaliyet verisinden Kapsam 1/2/3 CO2e tahmini ve atık kodu eşleştirme.

Emisyon faktörleri IPCC 2006 varsayılan değerlerinden türetilmiş YAKLAŞIK değerlerdir
(kg CO2e / birim). Resmî raporlamada (SKDM/CBAM, ISO 14064-1, TSRS) kendi tesisinize ve
ulusal/üretici faktörlerine göre `factor_override` ile değiştirin.
Elektrik şebeke faktörü ülke/yıl bazlıdır; varsayılan kullanılırsa sonuçta uyarı çıkar.
"""
from __future__ import annotations

# key: (scope, unit, kg CO2e / unit, kaynak notu)
FACTORS = {
    "natural_gas_m3": (1, "m3", 1.93, "IPCC 2006 varsayılan, NCV ~48 MJ/kg; yaklaşık"),
    "diesel_l":       (1, "L", 2.68, "IPCC 2006 varsayılan, 0.84 kg/L; yaklaşık"),
    "gasoline_l":     (1, "L", 2.31, "IPCC 2006 varsayılan; yaklaşık"),
    "lpg_kg":         (1, "kg", 3.0, "IPCC 2006 varsayılan; yaklaşık"),
    "electricity_kwh": (2, "kWh", 0.45, "YER TUTUCU: resmî güncel şebeke faktörüyle değiştirin"),
    "business_travel_km_car": (3, "km", 0.17, "Genel binek araç ortalaması; yaklaşık"),
    "waste_landfill_kg": (3, "kg", 0.5, "Karma atık düzenli depolama; çok kaba tahmin"),
}
PLACEHOLDER = {"electricity_kwh", "waste_landfill_kg"}


def calculate_emissions(activity_data: dict[str, float],
                        factor_override: dict[str, float] | None = None) -> dict:
    factor_override = factor_override or {}
    scopes = {1: 0.0, 2: 0.0, 3: 0.0}
    lines, warnings = [], []
    for key, qty in activity_data.items():
        if key not in FACTORS:
            warnings.append(f"Bilinmeyen faaliyet anahtarı yok sayıldı: {key}")
            continue
        if qty < 0:
            raise ValueError(f"Negatif miktar: {key}={qty}")
        scope, unit, factor, note = FACTORS[key]
        if key in factor_override:
            factor, note = factor_override[key], "kullanıcı faktörü"
        elif key in PLACEHOLDER:
            warnings.append(f"{key}: varsayılan/yer tutucu faktör kullanıldı — doğrulayın.")
        co2e = qty * factor
        scopes[scope] += co2e
        lines.append({"activity": key, "quantity": qty, "unit": unit, "factor": factor,
                      "scope": scope, "kg_co2e": round(co2e, 2), "factor_note": note})
    total = sum(scopes.values())
    return {
        "scope1_kg": round(scopes[1], 2), "scope2_kg": round(scopes[2], 2),
        "scope3_kg": round(scopes[3], 2), "total_t_co2e": round(total / 1000, 3),
        "lines": lines, "warnings": warnings,
        "disclaimer": "Tahmindir; resmî beyan için doğrulanmış faktör ve metodoloji kullanın.",
    }


# --- Atık kodları (Avrupa Atık Listesi / Türkiye Atık Yönetimi Yönetmeliği Ek-4 ile aynı yapı) ---
# '*' = tehlikeli. Küçük örnek set; tam liste resmî kaynaktan içe aktarılmalıdır.
WASTE_CODES = {
    "13 02 05*": ("Mineral bazlı klorsuz motor/dişli yağları", True, "Lisanslı geri kazanım (R9 rafinasyon)"),
    "15 01 01": ("Kâğıt ve karton ambalaj", False, "Geri dönüşüm (R3)"),
    "15 01 02": ("Plastik ambalaj", False, "Geri dönüşüm (R3)"),
    "15 02 02*": ("Tehlikeli madde bulaşmış emici/filtre/bez", True, "Lisanslı yakma/bertaraf (D10/R1)"),
    "16 06 01*": ("Kurşun asitli aküler", True, "Akü geri kazanım tesisi (R4)"),
    "08 01 11*": ("Tehlikeli çözücü içeren boya/vernik atıkları", True, "Lisanslı bertaraf/geri kazanım"),
    "20 01 21*": ("Floresan lamba ve cıvalı atıklar", True, "Lisanslı geri kazanım"),
    "17 09 04": ("Karışık inşaat ve yıkıntı atıkları", False, "Hafriyat/İYA tesisi"),
    "20 03 01": ("Karışık belediye atıkları", False, "Düzenli depolama (D5)"),
}


def lookup_waste(code: str) -> dict:
    norm = " ".join(code.replace("*", " *").split()).replace(" *", "*")
    for k, (desc, haz, route) in WASTE_CODES.items():
        if k == norm or k.rstrip("*") == norm.rstrip("*"):
            return {"code": k, "description": desc, "hazardous": haz, "suggested_route": route,
                    "reporting": "Tehlikeli atıklar için MoTAT/EÇBS kaydı gerekir." if haz
                    else "Tehlikesiz atıklar için MoTAT 2.0 kapsamını güncel mevzuattan kontrol edin."}
    return {"code": code, "error": "Örnek veri setinde yok; resmî atık listesinden doğrulayın."}
