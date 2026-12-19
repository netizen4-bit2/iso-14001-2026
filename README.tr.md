# ems-nexus — ISO 14001:2026 GAP Analizi Web Uygulaması ve Yerel MCP Sunucusu

<p align="center">
  <strong>Ücretsiz ve Açık Kaynaklı (Apache-2.0) Çevre Yönetim Sistemi (ÇYS/EYS) Geçiş Platformu — Madde 4–10 Tarayıcı Web Uygulaması (36 Gereklilik, Firma/Danışman Modu, Radar Grafik, Aksiyon Planı, Excel .xlsx Çıktısı) + ALP Terminal, Antigravity, Claude Desktop ve Cursor İçin 13 Araçlı Yerel Python MCP Sunucusu.</strong>
</p>

<p align="center">
  <a href="README.md"><b>English 🇬🇧</b></a> • <b>Türkçe 🇹🇷</b> • <a href="README.fr.md"><b>Français 🇫🇷</b></a> • <a href="README.de.md"><b>Deutsch 🇩🇪</b></a>
</p>

<p align="center">
  <a href="https://netizen4-bit2.github.io/iso-14001-2026/tr/"><img src="https://img.shields.io/badge/Canlı_Web_Uygulaması-Aç-16A34A?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Canlı Web Uygulaması"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Lisans-Apache_2.0-blue.svg?style=for-the-badge" alt="Apache-2.0 Lisans"></a>
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Destek_Ol-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Open Collective"></a>
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Destek_Ol-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon"></a>
  <a href="https://www.linkedin.com/in/nihatkasim"><img src="https://img.shields.io/badge/LinkedIn-Bağlantı_Kur-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
</p>

---

## 🌐 Canlı Çok Dilli Web Uygulaması (Sunucusuz, %100 Tarayıcı İçi)

* 🇹🇷 **[Türkçe Web Uygulamasını Aç (TS EN ISO 14001:2026 GAP Analizi)](https://netizen4-bit2.github.io/iso-14001-2026/tr/)**
* 🇬🇧 **[English Web App (ISO 14001:2026 GAP Analysis)](https://netizen4-bit2.github.io/iso-14001-2026/)**
* 🇫🇷 **[Application française (Analyse d'écart SME)](https://netizen4-bit2.github.io/iso-14001-2026/fr/)**
* 🇩🇪 **[Deutsche Web-App (DIN EN ISO 14001:2026 Gap-Analyse UMS)](https://netizen4-bit2.github.io/iso-14001-2026/de/)**
* 🤖 **YZ / LLM Bağlamı:** [`llms.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms.txt) · [`llms-full.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms-full.txt) · [`sitemap.xml`](https://netizen4-bit2.github.io/iso-14001-2026/sitemap.xml)

Tüm yanıtlar yalnızca tarayıcının `localStorage` alanında saklanır; sunucu yüklemesi ve izleme yoktur.

---

## ⚡ Neden ems-nexus?

**ISO 14001:2026**, **15 Nisan 2026**'da yayımlanarak 36 aylık geçiş sürecini başlattı (**31 Ekim 2027** ilk belgelendirme sınırı — QSI Türkiye; **Nisan 2029** geçiş sonu: QSI **30 Nisan 2029**, TÜV SÜD / IHK Lippe **14 Nisan 2029**).

`ems-nexus`, **[iso56001-gap](https://github.com/netizen4-bit2/iso56001-gap)** deneyimini **ISO 14001:2026**'ya taşır ve **Türkiye (EÇBS, MoTAT 2.0, Sıfır Atık/SAY, TSRS, SKDM)** ile **AB (CSRD/ESRS, VSME, CBAM/MACF)** mevzuat farkındalığını tek Python çekirdeğinde + yerel MCP sunucusunda birleştirir.

---

## 📊 Crawl4AI Doğrulamalı GitHub ve Pazar Kıyaslaması

18 halka açık GitHub deposu, SaaS platformu, danışmanlık ve belgelendirme kuruluşunun **16'sı Crawl4AI 0.9.5** ile taranmıştır ([`data/competitor_benchmark.json`](data/competitor_benchmark.json)):

| Platform / Depo | Bölge | Tür | Öne Çıkan Odak | ems-nexus Farkı |
| :--- | :--- | :--- | :--- | :--- |
| **ems-nexus** | **TR + AB** | **Açık Kaynak (Apache-2.0)** | **Madde 4–10 Web App (4 dil), Radar, `.xlsx`, 5×5/Kinney, Kapsam 1–3, 13 MCP aracı** | **Ücretsiz, sunucusuz + yerel MCP** |
| [elevate-qcs/iso-14001-2026-requirements](https://github.com/elevate-qcs/iso-14001-2026-requirements) | Global | GitHub Veri | CSV + JSON ISO 14001:2026 şeması | Web arayüzü, risk/GHG ve MCP yok |
| [Rmilburn1980/ehs-dashboard](https://github.com/Rmilburn1980/ehs-dashboard) | Global | GitHub App | EHS hazırlık ve 14001:2026 öz değerlendirme | TR/FR/DE, Excel ve MCP yok |
| [edpauce/iso-agents](https://github.com/edpauce/iso-agents) | Global | GitHub MCP | Annex SL `.docx` doküman üreten MCP | İnteraktif GAP paneli ve risk/GHG yok |
| [CevreApp](https://www.cevreapp.com/) | Türkiye | Ticari SaaS | Tesis, evrak, ziyaret, atık, UÇBS, EKT/AFR/İTR | Kapalı bulut; açık kaynak/MCP yok |
| [Orange Leaves Academy](https://orangeleaves.com.tr/) | Türkiye | Danışmanlık | ISO 14001 danışmanlık ve eğitim | Hizmet odaklı, yazılım aracı değil |
| [TDC Sécurité](https://www.tdc-securite.fr/) | Fransa | Ticari HSE | EvRP, Document Unique, çevre analizi | Ticari; açık kaynak/MCP yok |
| [BlueKanGo](https://www.bluekango.com/fr/) | Fransa / AB | Ticari SaaS | QHSE, RSE/ESG raporlama | Kurumsal SaaS; yerel MCP yok |
| [Quentic](https://www.quentic.de/) | Almanya / AB | Ticari SaaS | Yapay zekâ destekli HSE ve sürdürülebilirlik | Kurumsal SaaS; yerel MCP yok |
| [Glocal Insight](https://glocalinsight.com/) | ABD / Global | Danışmanlık | İndirilebilir Excel şablonları | Statik Excel; radar ve MCP yok |
| [LRQA](https://www.lrqa.com/en/iso-14001/) / [DQS](https://www.dqsglobal.com/de-de/zertifizieren/iso-14001-zertifizierung) | Global / DE | Belgelendirme | Akredite denetim ve eğitim | ems-nexus'u tamamlar |

---

## 🏗️ Mimari

```mermaid
flowchart LR
    Web["Tarayıcı Web App (docs/)<br/>TR/EN/FR/DE · Radar · .xlsx · localStorage"]
    Core["Python Çekirdeği (core/ems_core)<br/>36 Madde · 5x5/Kinney · Kapsam 1–3 · SQLite :memory:"]
    MCP["ems-mcp (stdio)<br/>mcp 1.x & 2.x + SKILL.md"]
    Apps["ALP Terminal (alpai) · Antigravity<br/>Claude Desktop · Cursor"]
    Web -. ".json aktar" .-> MCP
    Core --> MCP --> Apps
    Core --> Dash["ems-web (Starlette + Jinja2)"]
```

---

## 🧰 15 Yerel MCP Aracı (`ems-mcp`) ve Belgelendirme Dosyası Otomasyonu (`ems-dossier`)

`check_mandatory_documented_info`, `generate_cb_submission_dossier` (gerçek `.docx` Word + 10 sekmeli `.xlsx` Ana Kayıt + SHA-256 manifest + `.zip`), `get_full_clause_checklist`, `score_full_gap_assessment`, `check_iso_2026_gap`, `set_clause_status`, `get_transition_timeline`, `assess_risk`, `calculate_waste_and_emissions`, `add_waste_record`, `add_capa`, `generate_audit_evidence_pack`, `scan_public_competitors`, `list_benchmark_targets`, `get_competitor_benchmark`.

CLI: `pip install -e .[dossier]` → `ems-dossier cb_intake.json -o out/`

---

## 💻 Masaüstü YZ Uygulamalarına Bağlama (ALP Terminal, Antigravity, Claude Desktop, Cursor)

```bash
git clone https://github.com/netizen4-bit2/iso-14001-2026.git
cd iso-14001-2026
pip install -e .[dev]
pytest
```

```json
{
  "mcpServers": {
    "ems-nexus": {
      "command": "ems-mcp",
      "env": { "EMS_DB": ":memory:" }
    }
  }
}
```

* **ALP Terminal ([`alpai`](https://github.com/netizen4-bit2/alpai)):** *Ayarlar → Active MCP Servers* bölümüne depo URL'sini yapıştırın. [`skills/iso14001-2026-ems/SKILL.md`](skills/iso14001-2026-ems/SKILL.md) dosyası otomatik keşfedilir.
* **Web paneli:** `ems-web` (`http://127.0.0.1:8000`) veya `docker compose up`.
* **Crawl4AI SEO denetimi:** `pip install -e .[crawl]` → `python scripts/crawl4ai_seo_audit.py`.

---

## ⚠️ Dürüst Sınırlar ve Telif Notu

* **Telifli ISO standart tam metni içermez;** 36 maddenin tamamı özgün kısa özetlerdir (`4.3.1`, `6.1.4.1`, `9.2.1`, `9.2.2` resmî TS EN ISO 14001:2026 metninden doğrulanmalıdır).
* Dahili emisyon faktörleri (`electricity_kwh`, `waste_landfill_kg`) ve atık kodları örnek yer tutuculardır; resmî SKDM/TSRS/CSRD beyanı öncesinde `factor_override` kullanın.

---

## ☕ Açık Kaynak Geliştirmeyi Destekleyin

<p align="center">
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Destek_Ol-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Open Collective"></a>
  &nbsp;&nbsp;
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Destek_Ol-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon"></a>
</p>

* 🌐 **Open Collective:** [opencollective.com/alpai](https://opencollective.com/alpai)
* 💖 **Patreon:** [patreon.com/netizen4_bit](https://www.patreon.com/netizen4_bit)
* 💼 **LinkedIn:** [linkedin.com/in/nihatkasim](https://www.linkedin.com/in/nihatkasim)

---

## 📄 Lisans

**Apache-2.0** lisansı ile dağıtılmaktadır. Bkz. [LICENSE](LICENSE).
