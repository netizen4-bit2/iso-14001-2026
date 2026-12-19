# ems-nexus — Application d'analyse d'écart ISO 14001:2026 & Serveur MCP local

<p align="center">
  <strong>Boîte à outils open source gratuite (Apache-2.0) pour les Systèmes de Management Environnemental (SME) : application web locale (Clauses 4–10, 36 exigences, modes Entreprise/Consultant, radars, plan d'action, export Excel .xlsx) + serveur MCP Python local (13 outils) pour ALP Terminal, Antigravity, Claude Desktop &amp; Cursor.</strong>
</p>

<p align="center">
  <a href="README.md"><b>English 🇬🇧</b></a> • <a href="README.tr.md"><b>Türkçe 🇹🇷</b></a> • <b>Français 🇫🇷</b> • <a href="README.de.md"><b>Deutsch 🇩🇪</b></a>
</p>

<p align="center">
  <a href="https://netizen4-bit2.github.io/iso-14001-2026/fr/"><img src="https://img.shields.io/badge/Application_Web-Ouvrir-16A34A?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Application Web"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Licence-Apache_2.0-blue.svg?style=for-the-badge" alt="Licence Apache-2.0"></a>
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Soutenir-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Open Collective"></a>
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Soutenir-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon"></a>
  <a href="https://www.linkedin.com/in/nihatkasim"><img src="https://img.shields.io/badge/LinkedIn-Contact-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
</p>

---

## 🌐 Application web multilingue (100 % locale dans le navigateur)

* 🇫🇷 **[Français — Analyse d'écart ISO 14001:2026 (SME)](https://netizen4-bit2.github.io/iso-14001-2026/fr/)**
* 🇬🇧 **[English — ISO 14001:2026 GAP Analysis](https://netizen4-bit2.github.io/iso-14001-2026/)**
* 🇹🇷 **[Türkçe — TS EN ISO 14001:2026 GAP Analizi](https://netizen4-bit2.github.io/iso-14001-2026/tr/)**
* 🇩🇪 **[Deutsch — DIN EN ISO 14001:2026 Gap-Analyse (UMS)](https://netizen4-bit2.github.io/iso-14001-2026/de/)**
* 🤖 **Contexte IA / LLM :** [`llms.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms.txt) · [`llms-full.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms-full.txt) · [`sitemap.xml`](https://netizen4-bit2.github.io/iso-14001-2026/sitemap.xml)

Publiée le **15 avril 2026**, la norme **ISO 14001:2026** prévoit une transition de 36 mois (**31 oct. 2027** pour les certifications initiales selon QSI ; **avril 2029** fin de validité 2015 : **30 avr. 2029** QSI / **14 avr. 2029** TÜV SÜD et IHK Lippe).

---

## 📊 Benchmark GitHub & Marché (vérifié via Crawl4AI)

16/18 dépôts GitHub, logiciels SaaS, cabinets et certificateurs analysés via **Crawl4AI 0.9.5** ([`data/competitor_benchmark.json`](data/competitor_benchmark.json)) : **ems-nexus** est la seule solution open source **Apache-2.0** combinant une application web 4 langues (36 exigences Clauses 4–10, radar Chart.js, export Excel `.xlsx`, risques 5×5 & Kinney, estimation Scope 1–3) et un serveur **MCP stdio local de 15 outils** (incluant `check_mandatory_documented_info` et `generate_cb_submission_dossier` : `.docx` + `.xlsx` 10 onglets + `.zip` pour l'organisme certificateur) compatible **ALP Terminal (`alpai`)**, **Antigravity**, **Claude Desktop** et **Cursor**.

---

## 💻 Installation & Connexion MCP locale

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

* Skill agent inclus : [`skills/iso14001-2026-ems/SKILL.md`](skills/iso14001-2026-ems/SKILL.md).
* Tableau de bord web : `ems-web` (`http://127.0.0.1:8000`) ou `docker compose up`.
* Audit SEO Crawl4AI optionnel : `pip install -e .[crawl]` puis `python scripts/crawl4ai_seo_audit.py`.

---

## ⚠️ Limites transparentes

* Aucun texte protégé de la norme ISO n'est reproduit ; vérifiez toujours sur la version officielle achetée.
* Les facteurs d'émission (`electricity_kwh`, `waste_landfill_kg`) sont indicatifs : utilisez `factor_override` avant toute déclaration CSRD, VSME, MACF/CBAM ou TSRS.

---

## ☕ Soutenir le développement open source

<p align="center">
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Soutenir-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Open Collective"></a>
  &nbsp;&nbsp;
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Soutenir-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon"></a>
</p>

* 🌐 **Open Collective :** [opencollective.com/alpai](https://opencollective.com/alpai) · 💖 **Patreon :** [patreon.com/netizen4_bit](https://www.patreon.com/netizen4_bit) · 💼 **LinkedIn :** [linkedin.com/in/nihatkasim](https://www.linkedin.com/in/nihatkasim)

---

## 📄 Licence

**Apache-2.0** — voir [LICENSE](LICENSE).
