# ems-nexus

ISO 14001:2026 geçişi için **yerel MCP sunucusu + web raporlama paneli**. Tek çekirdek (`core/ems_core`), iki arayüz.

```
core/ems_core/   iso2026 (gap + takvim) · risk (5x5, Kinney) · ghg (Kapsam 1-3, atık kodu) · scan · evidence · db
mcp-server/      FastMCP (stdio) araçları
web-app/         Starlette + Jinja2 paneli (JSON / Markdown / yazdır-PDF çıktıları)
.agents/         Antigravity workspace MCP tanımı
```

## Kurulum
```
pip install -e .[dev]
pytest                     # 10 test
ems-web                    # http://127.0.0.1:8000
ems-mcp                    # stdio MCP (istemci başlatır)
```
Docker: `docker compose up`. Kalıcılık için `EMS_DB=path/ems.db` (varsayılan `:memory:`, yani diske yazmaz).
Canlı arama için isteğe bağlı: `GOOGLE_CSE_KEY`, `GOOGLE_CSE_CX`.

## MCP araçları
`check_iso_2026_gap`, `set_clause_status`, `get_transition_timeline`, `assess_risk`,
`calculate_waste_and_emissions`, `add_waste_record`, `add_capa`, `generate_audit_evidence_pack`,
`scan_public_competitors`, `list_benchmark_targets`.

## Önemli sınırlar (dürüstlük notu)
- ISO standart metni **içermez**; maddeler kendi cümlelerimizle özetlenmiştir. Resmî metinle doğrulayın.
- Madde 4.3 ve 9.2 kaynaklarda net teyit edilemedi → `verification` alanı ile işaretli.
- Emisyon faktörleri **yaklaşık/yer tutucu**; elektrik şebeke faktörünü resmî kaynaktan girin. SKDM/TSRS resmî beyanı için yeterli değildir.
- Atık kod tablosu küçük bir örnek settir; tam liste resmî kaynaktan içe aktarılmalı.
- Tarayıcı `robots.txt`'e uyar, içerik saklamaz. `KNOWN_TARGETS` URL'leri doğrulanmamış başlangıç tahminleridir.

## Lisans
Apache-2.0 (LICENSE dosyasını yayından önce ekleyin).
