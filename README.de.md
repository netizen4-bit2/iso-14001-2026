# ems-nexus — ISO 14001:2026 Übergangs-Toolkit & lokaler MCP-Server

<p align="center">
  <strong>Kostenloses Open-Source-Toolkit (Apache-2.0) für Umweltmanagementsysteme (UMS): browser-lokale DIN EN ISO 14001:2026 Gap-Analyse, L-Typ-5×5- &amp; Kinney-Risikobewertung, Scope-1–3-CO₂e-Schätzung, Starlette-Web-Dashboard und lokaler Python-stdio-MCP-Server.</strong>
</p>

<p align="center">
  <a href="README.md"><b>English 🇬🇧</b></a> • <a href="README.tr.md"><b>Türkçe 🇹🇷</b></a> • <a href="README.fr.md"><b>Français 🇫🇷</b></a> • <b>Deutsch 🇩🇪</b>
</p>

<p align="center">
  <a href="https://netizen4-bit2.github.io/iso-14001-2026/de/"><img src="https://img.shields.io/badge/Live_Demo-Öffnen-16A34A?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Live Demo"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Lizenz-Apache_2.0-blue.svg?style=for-the-badge" alt="Apache-2.0 Lizenz"></a>
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Unterstützen-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Open Collective"></a>
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Unterstützen-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon"></a>
  <a href="https://www.linkedin.com/in/nihatkasim"><img src="https://img.shields.io/badge/LinkedIn-Vernetzen-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
</p>

---

## 🌐 Mehrsprachige Live-Demo (100 % lokal im Browser)

* 🇩🇪 **[Deutsch — DIN EN ISO 14001:2026 Gap-Analyse (UMS)](https://netizen4-bit2.github.io/iso-14001-2026/de/)**
* 🇬🇧 **[English — ISO 14001:2026 Gap Analysis](https://netizen4-bit2.github.io/iso-14001-2026/)**
* 🇹🇷 **[Türkçe — TS EN ISO 14001:2026 Boşluk Analizi](https://netizen4-bit2.github.io/iso-14001-2026/tr/)**
* 🇫🇷 **[Français — Analyse d'écart ISO 14001:2026 (SME)](https://netizen4-bit2.github.io/iso-14001-2026/fr/)**
* 🤖 **KI- / LLM-Kontext:** [`llms.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms.txt) · [`llms-full.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms-full.txt) · [`sitemap.xml`](https://netizen4-bit2.github.io/iso-14001-2026/sitemap.xml)

Alle Bewertungen verbleiben ausschließlich im `localStorage` Ihres Browsers — ohne Server-Uploads und ohne Telemetrie.

---

## 🎯 Übergangszeitplan ISO 14001:2015 → 2026

Mit der Veröffentlichung am **15. April 2026** beginnt eine 36-monatige Übergangsfrist:

* **Stichtag Erstzertifizierung:** **31. Oktober 2027** (laut QSI-Mitteilung).
* **Ende der Übergangsfrist:** **April 2029** — TÜV SÜD und IHK Lippe nennen den **14. April 2029** (36 Monate ab 15. April 2026), QSI Türkiye den **30. April 2029**. Bitte prüfen Sie die exakte Frist mit Ihrer akkreditierten Zertifizierungsstelle.

---

## 📊 Zentrale Schwerpunkte ISO 14001:2026 (eigene Kurzfassungen)

| Kapitel | Änderung | Gewicht | Thema | Prüfniveau |
| :--- | :--- | :---: | :--- | :--- |
| **4.1** | erweitert | 3 | Relevanz von Klimawandel sowie Biodiversität, Umweltverschmutzung und Ressourcenverfügbarkeit. | `verified` (Sekundärquelle) |
| **4.2** | erweitert | 2 | Klima- und umweltbezogene Erwartungen interessierter Parteien. | `verified` (Sekundärquelle) |
| **4.3** | erweitert | 2 | UMS-Anwendungsbereich unter Berücksichtigung der Lebenswegbetrachtung. | `partially_verified` |
| **6.1.2** | gestärkt | 3 | Gestärkte Lebenswegbetrachtung bei der Ermittlung von Umweltaspekten. | `verified` (Sekundärquelle) |
| **6.3** | **neu** | 3 | Strukturiertes Änderungsmanagement für das UMS. | `verified` (Sekundärquelle) |
| **8.1** | erweitert | 2 | Betriebliche Steuerung extern bereitgestellter Prozesse, Produkte und Dienstleistungen (Lieferketten). | `verified` (Sekundärquelle) |
| **9.2** | präzisiert | 1 | Klare Auditziele, -umfänge, -kriterien und dokumentiertes internes Auditprogramm. | `partially_verified` |

*Enthält keinen urheberrechtlich geschützten ISO-Normtext; stets anhand der offiziellen Norm prüfen.*

---

## 💻 Schnelle Installation

```bash
git clone https://github.com/netizen4-bit2/iso-14001-2026.git
cd iso-14001-2026
pip install -e .[dev]
pytest      # Test-Suite
ems-web     # http://127.0.0.1:8000
ems-mcp     # lokaler stdio-MCP-Server (kompatibel mit mcp 1.x & 2.x)
```

Docker: `docker compose up`. Standardmäßig läuft SQLite in `:memory:` (SSD-schonend); für Persistenz `EMS_DB=data/ems.db` setzen.  
Optionaler Crawl4AI-SEO-Check: `pip install -e .[crawl]` und `python scripts/crawl4ai_seo_audit.py`.

---

## 🧰 10 lokale MCP-Tools (`ems-mcp`)

`check_iso_2026_gap`, `set_clause_status`, `get_transition_timeline`, `assess_risk`, `calculate_waste_and_emissions`, `add_waste_record`, `add_capa`, `generate_audit_evidence_pack`, `scan_public_competitors`, `list_benchmark_targets`.

---

## ⚠️ Grenzen & Hinweise

* Eingebaute Emissionsfaktoren (v. a. `electricity_kwh`, `waste_landfill_kg`) sind **Platzhalterwerte** — für offizielle CSRD-/VSME-/CBAM-/TSRS-Meldungen über `factor_override` validierte Faktoren verwenden.
* Die Abfallcode-Tabelle ist ein kleines Beispielset (EWL-Struktur).
* `KNOWN_TARGETS`-URLs in `scan.py` sind unverbindliche Startplatzhalter.

---

## ☕ Open-Source-Entwicklung unterstützen

<p align="center">
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Unterstützen-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Open Collective"></a>
  &nbsp;&nbsp;
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Unterstützen-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon"></a>
</p>

* 🌐 **Open Collective:** [opencollective.com/alpai](https://opencollective.com/alpai)
* 💖 **Patreon:** [patreon.com/netizen4_bit](https://www.patreon.com/netizen4_bit)
* 💼 **LinkedIn:** [linkedin.com/in/nihatkasim](https://www.linkedin.com/in/nihatkasim)

---

## 📄 Lizenz

Veröffentlicht unter der **Apache-2.0-Lizenz**. Siehe [LICENSE](LICENSE).
