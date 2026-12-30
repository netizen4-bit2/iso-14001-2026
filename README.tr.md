# ems-nexus — TS EN ISO 14001:2026 GAP Analizi Web Uygulaması ve Yerel MCP Sunucusu

[English](README.md) | **Türkçe** | [Français](README.fr.md) | [Deutsch](README.de.md)

ems-nexus, ISO 14001:2026 Çevre Yönetim Sistemi (ÇYS) geçişi için geliştirilmiş açık kaynaklı (Apache-2.0) bir araç setidir. Sunucusuz tarayıcı web uygulaması ile Antigravity, [ALP Terminal](https://github.com/netizen4-bit2/alpai), Claude Desktop ve Cursor için 15 araçlı yerel Python [Model Context Protocol](https://modelcontextprotocol.io/) (MCP) sunucusunu (`ems-mcp`) birleştirir.

Canlı web uygulaması (tamamen tarayıcınızda `localStorage` ile çalışır; hesap veya sunucuya yükleme yoktur):
- Türkçe: [netizen4-bit2.github.io/iso-14001-2026/tr/](https://netizen4-bit2.github.io/iso-14001-2026/tr/)
- English: [netizen4-bit2.github.io/iso-14001-2026/](https://netizen4-bit2.github.io/iso-14001-2026/)
- Français: [netizen4-bit2.github.io/iso-14001-2026/fr/](https://netizen4-bit2.github.io/iso-14001-2026/fr/)
- Deutsch: [netizen4-bit2.github.io/iso-14001-2026/de/](https://netizen4-bit2.github.io/iso-14001-2026/de/)

---

## Geçiş takvimi

ISO 14001:2026, **15 Nisan 2026** tarihinde yayımlanarak ISO 14001:2015'ten 36 aylık geçiş sürecini başlattı:
- **İlk belgelendirme sınırı:** 31 Ekim 2027 (QSI Türkiye geçiş duyurusu).
- **Geçiş son tarihi:** Nisan 2029 (kamuya açık belgelendirme kuruluşu özetleri QSI Türkiye için 30 Nisan 2029, TÜV SÜD / IHK Lippe için 14 Nisan 2029 tarihini belirtmektedir; kesin denetim pencerenizi akredite belgelendirme kuruluşunuzla teyit edin).

ems-nexus; Madde 4–10 kapsamını Türkiye (EÇBS, MoTAT 2.0, SAY, TSRS, SKDM) ve AB (CSRD/ESRS, VSME, CBAM/MACF) sürdürülebilirlik çerçeveleriyle birlikte yerel bir çalışma alanında sunar.

---

## Özellikler

- **Madde 4–10 kapsamı:** 7 ana madde (27 alt madde) boyunca 36 denetlenebilir gereklilik ve 12 açık 2026 revizyon kontrol noktası (`4.1.2`, `4.1.3`, `4.2.2`, `4.3.1`, `6.1.2.1`, `6.1.4.1`, `6.3.1`, `6.3.2`, `8.1.2`, `8.1.3`, `9.2.1`, `9.2.2`).
- **Firma ve Danışman modları:** Sade öz değerlendirme (Firma Modu) ile denetçi soruları, kanıt kaydı, öncelik, sorumlu ve hedef tarih takibi (Danışman Modu) arasında geçiş.
- **Grafikler, aksiyon planı ve dışa aktarım:** Radar ve puan dağılım grafikleri, efor ve maliyet takipli otomatik aksiyon planı, çoklu firma `localStorage` kayıtları ile çok sekmeli Excel (`.xlsx`), Yazdır/PDF ve MCP uyumlu `.json` dışa aktarımı.
- **Aşama-1 Belgelendirme Kuruluşu dosya paketi:** Word (`.docx`) belgeleri, 10 sekmeli `.xlsx` ana kayıt dosyası, SHA-256 doğrulama özeti ve `.zip` teslim paketi üretir.
- **Yerleşik risk ve emisyon hesaplayıcıları:** L-Tipi 5×5 ve Kinney (W.T. Fine) risk puanlaması ile Kapsam 1–3 CO₂e hesaplayıcı (`factor_override` ile özel emisyon faktörü desteği).
- **Yerel Python MCP sunucusu (`ems-mcp`):** `stdio` üzerinden hem `mcp` 1.x (`FastMCP`) hem 2.x (`MCPServer`) destekler; `skills/iso14001-2026-ems/SKILL.md` dahildir.

---

## MCP araçları (`ems-mcp`)

| Araç | Amaç |
| :--- | :--- |
| `generate_cb_submission_dossier` | Aşama-1 / geçiş belgelendirme kuruluşu paketi üretir (`.docx`, 10 sekmeli `.xlsx`, SHA-256 özet, `.zip`). |
| `check_mandatory_documented_info` | 16 zorunlu ISO 14001:2026 dokümante edilmiş bilgi kalemini (9 doküman + 7 kanıt kaydı) denetler. |
| `get_full_clause_checklist` | Madde 4–10 kontrol listesini döner (`en`, `tr`, `fr`, `de`; isteğe bağlı `revision_only=True`). |
| `score_full_gap_assessment` | Web uygulamasından alınan `.json` çıktısını puanlar (genel %, madde olgunluğu, Kanıt Güveni, ilk 3 boşluk). |
| `check_iso_2026_gap` | Kritik 2026 geçiş maddelerine göre ağırlıklı hazırlık kontrolü. |
| `set_clause_status` | Madde durumunu (`implemented`, `partial`, `missing`) ve denetim notlarını günceller. |
| `get_transition_timeline` | 31 Ekim 2027 ve 30 Nisan 2029 tarihlerine kalan gün sayısını hesaplar. |
| `assess_risk` | L-Tipi 5×5 veya Kinney çevre boyutu risk puanı hesaplar. |
| `calculate_waste_and_emissions` | Kapsam 1–3 CO₂e tahmini (`factor_override` destekli) ve örnek atık kodu sorgular. |
| `add_waste_record` | Tehlikeli atık işareti ve bertaraf yöntemiyle atık kaydı ekler. |
| `add_capa` | Madde, sorumlu ve termin tarihiyle DÖF / CAPA bulgusu oluşturur. |
| `generate_audit_evidence_pack` | İç tetkik / YGG kanıt paketi üretir (`markdown` veya `json`). |
| `scan_public_competitors` | `robots.txt` uyumlu kamuya açık özellik tarayıcı. |
| `list_benchmark_targets` | TR, AB ve GitHub kıyaslama hedeflerini listeler. |
| `get_competitor_benchmark` | Kamuya açık rakip matrisini ve çok dilli anahtar kelimeleri döner. |

---

## Hızlı kurulum

```bash
git clone https://github.com/netizen4-bit2/iso-14001-2026.git
cd iso-14001-2026
pip install -e .
```

### MCP istemcisine ekleme

```json
{
  "mcpServers": {
    "ems-nexus": {
      "command": "ems-mcp"
    }
  }
}
```

SQLite varsayılan olarak `:memory:` modunda çalışır; kayıtları diske yazmak için `EMS_DB=data/ems.db` tanımlayın. [ALP Terminal](https://github.com/netizen4-bit2/alpai) içinde **Ayarlar > Aktif MCP Sunucuları** bölümüne `https://github.com/netizen4-bit2/iso-14001-2026` adresini yapıştırabilirsiniz.

---

## Sorumluluk reddi ve gizlilik

36 kontrol maddesinin tamamı hazırlık amaçlı özgün özetlerdir ve telifli ISO standart metnini içermez—uygunluğu her zaman resmi olarak satın alınmış ISO 14001:2026 standardı üzerinden doğrulayın. Yerleşik emisyon faktörleri örnek niteliğindedir; resmi bildirimler için doğrulanmış ulusal veya tedarikçi faktörlerini kullanın.

---

## Lisans ve destek

[Apache Lisansı 2.0](LICENSE) ile dağıtılmaktadır.

- Kaynak kod: [github.com/netizen4-bit2/iso-14001-2026](https://github.com/netizen4-bit2/iso-14001-2026)
- Masaüstü istemcisi: [ALP Terminal](https://netizen4-bit2.github.io/alpai/)
- Geliştirmeyi destekle: [Open Collective](https://opencollective.com/alpai) · [Patreon](https://www.patreon.com/netizen4_bit)
- İletişim: [LinkedIn](https://www.linkedin.com/in/nihatkasim)
