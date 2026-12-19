# ems-nexus — ISO 14001:2026 Geçiş Aracı ve Yerel MCP Sunucusu

<p align="center">
  <strong>Ücretsiz ve açık kaynaklı (Apache-2.0) Çevre Yönetim Sistemi (ÇYS/EYS) geçiş araç seti: tarayıcı içi ağırlıklı boşluk analizi, L Tipi 5×5 ve Kinney risk matrisi, Kapsam 1–3 CO₂e tahmini, Starlette web paneli ve yerel Python stdio MCP sunucusu.</strong>
</p>

<p align="center">
  <a href="README.md"><b>English 🇬🇧</b></a> • <b>Türkçe 🇹🇷</b> • <a href="README.fr.md"><b>Français 🇫🇷</b></a> • <a href="README.de.md"><b>Deutsch 🇩🇪</b></a>
</p>

<p align="center">
  <a href="https://netizen4-bit2.github.io/iso-14001-2026/tr/"><img src="https://img.shields.io/badge/Canlı_Demo-Aç-16A34A?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Canlı Demo"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Lisans-Apache_2.0-blue.svg?style=for-the-badge" alt="Apache-2.0 Lisans"></a>
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Destek_Ol-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Open Collective"></a>
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Destek_Ol-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon"></a>
  <a href="https://www.linkedin.com/in/nihatkasim"><img src="https://img.shields.io/badge/LinkedIn-Bağlantı_Kur-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
</p>

---

## 🌐 Çok Dilli Canlı Web Demo (Sunucusuz, %100 Tarayıcı İçi)

* 🇹🇷 **[Türkçe — TS EN ISO 14001:2026 Boşluk Analizi](https://netizen4-bit2.github.io/iso-14001-2026/tr/)**
* 🇬🇧 **[English — ISO 14001:2026 Gap Analysis](https://netizen4-bit2.github.io/iso-14001-2026/)**
* 🇫🇷 **[Français — Analyse d'écart ISO 14001:2026 (SME)](https://netizen4-bit2.github.io/iso-14001-2026/fr/)**
* 🇩🇪 **[Deutsch — DIN EN ISO 14001:2026 Gap-Analyse (UMS)](https://netizen4-bit2.github.io/iso-14001-2026/de/)**
* 🤖 **YZ / LLM Bağlamı:** [`llms.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms.txt) · [`llms-full.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms-full.txt) · [`sitemap.xml`](https://netizen4-bit2.github.io/iso-14001-2026/sitemap.xml)

Tüm gap analizi yanıtları yalnızca tarayıcınızın `localStorage` alanında tutulur; sunucuya veri gönderilmez ve telemetri yoktur.

---

## 🎯 Geçiş Takvimi ve Kapsam

**ISO 14001:2026**, **15 Nisan 2026**'da yayımlanarak 2015 sürümünün yerini aldı (36 aylık geçiş süresi):

* **İlk belgelendirme sınırı:** **31 Ekim 2027** (QSI Türkiye geçiş duyurusu).
* **Geçiş sonu:** **Nisan 2029** — halka açık belgelendirme kuruluşu duyurularında **30 Nisan 2029** (QSI Türkiye) ve **14 Nisan 2029** (TÜV SÜD / IHK Lippe) tarihleri görülmektedir. Kesin tarihi akredite belgelendirme kuruluşunuzla teyit edin.

`ems-nexus`, Türkiye (**TS EN ISO 14001:2026, EÇBS, MoTAT 2.0, SAY, TSRS, SKDM**) ve AB (**CSRD/ESRS, VSME, CBAM**) kavramlarını aynı açık kaynak Python çekirdeğinde birleştirir.

---

## 📊 Öne Çıkan ISO 14001:2015 → 2026 Odak Maddeleri (Özgün Özet)

| Madde | Değişim | Ağırlık | Konu | Doğrulama |
| :--- | :--- | :---: | :--- | :--- |
| **4.1** | genişletildi | 3 | İklim değişikliğinin ilgili husus olup olmadığı; biyoçeşitlilik, kirlilik ve kaynak durumu. | `verified` (ikincil) |
| **4.2** | genişletildi | 2 | İlgili tarafların iklim ve çevresel koşullara dair ihtiyaç ve beklentileri. | `verified` (ikincil) |
| **4.3** | genişletildi | 2 | EYS kapsamının yaşam döngüsü bakış açısıyla gerçekçi belirlenmesi. | `partially_verified` |
| **6.1.2** | güçlendirildi | 3 | Çevresel boyutların belirlenmesinde güçlendirilmiş yaşam döngüsü yaklaşımı. | `verified` (ikincil) |
| **6.3** | **yeni** | 3 | EYS'yi etkileyen değişikliklerin planlı ve sistematik yönetimi. | `verified` (ikincil) |
| **8.1** | genişletildi | 2 | Dışarıdan sağlanan süreç, ürün ve hizmetlerin operasyonel kontrolü. | `verified` (ikincil) |
| **9.2** | netleştirildi | 1 | İç tetkikte amaç, kapsam, kriter ve dokümante tetkik programı. | `partially_verified` |

*Telifli ISO standart tam metni içermez; her zaman resmî TS EN ISO 14001:2026 metniyle doğrulayın.*

---

## 💻 Kurulum ve Çalıştırma

```bash
git clone https://github.com/netizen4-bit2/iso-14001-2026.git
cd iso-14001-2026
pip install -e .[dev]
pytest      # test paketi
ems-web     # http://127.0.0.1:8000
ems-mcp     # stdio MCP sunucusu (mcp 1.x ve 2.x uyumlu)
```

Docker: `docker compose up`. SSD aşınmasını azaltmak için SQLite varsayılan olarak `:memory:` çalışır; kalıcılık için `EMS_DB=data/ems.db` ayarlayın.  
İsteğe bağlı canlı arama: `GOOGLE_CSE_KEY`, `GOOGLE_CSE_CX`.  
İsteğe bağlı Crawl4AI SEO denetimi: `pip install -e .[crawl]` ve `python scripts/crawl4ai_seo_audit.py`.

---

## 🧰 10 Yerel MCP Aracı (`ems-mcp`)

`check_iso_2026_gap`, `set_clause_status`, `get_transition_timeline`, `assess_risk`, `calculate_waste_and_emissions`, `add_waste_record`, `add_capa`, `generate_audit_evidence_pack`, `scan_public_competitors`, `list_benchmark_targets`.

---

## ⚠️ Önemli Sınırlar

* Emisyon faktörleri (özellikle `electricity_kwh`, `waste_landfill_kg`) **yaklaşık/yer tutucudur**; resmî SKDM/TSRS/CSRD beyanı öncesinde `factor_override` ile doğrulanmış faktör girin.
* Atık kodu tablosu küçük bir örnek settir; üretim kullanımı için tam resmî listeyi içe aktarın.
* `scan.py` içindeki `KNOWN_TARGETS` URL'leri başlangıç tahminleridir.

---

## 🔗 İlgili Açık Kaynak Araçlar

* **[ALP Terminal](https://github.com/netizen4-bit2/alpai)** — Yerel YZ ajan masaüstü uygulaması ve FastMCP istemcisi (Ollama / BYOK).
* **[ISO 56001:2024 GAP Aracı](https://github.com/netizen4-bit2/iso56001-gap)** — Tarayıcı içi İYS boşluk analizi (94 gereklilik).
* **[LeadDirect-MCP](https://github.com/netizen4-bit2/leaddirect-mcp)** · **[ScholarDirect-MCP](https://github.com/netizen4-bit2/scholardirect-mcp)** · **[JobsDirect-MCP](https://github.com/netizen4-bit2/jobsdirect-mcp)**

---

## ☕ Açık Kaynak Geliştirmeyi Destekleyin

<p align="center">
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Destek_Ol-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Open Collective"></a>
  &nbsp;&nbsp;
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Destek_Ol-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon"></a>
</p>

* 🌐 **Open Collective (Kredi Kartı / Apple Pay / Fatura):** [opencollective.com/alpai](https://opencollective.com/alpai)
* 💖 **Patreon:** [patreon.com/netizen4_bit](https://www.patreon.com/netizen4_bit)
* 💼 **İletişim ve Danışmanlık:** [LinkedIn (Nihat Kasim)](https://www.linkedin.com/in/nihatkasim)

---

## 📄 Lisans

**Apache-2.0** lisansı ile dağıtılmaktadır. Ayrıntılar için [LICENSE](LICENSE) dosyasına bakın.
