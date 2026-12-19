# ems-nexus — Outil de transition ISO 14001:2026 & Serveur MCP local

<p align="center">
  <strong>Boîte à outils open source gratuite (Apache-2.0) pour les Systèmes de Management Environnemental (SME) : analyse d'écart ISO 14001:2026 dans le navigateur, risques 5×5 et Kinney, estimation CO₂e Scope 1–3, tableau de bord Starlette et serveur MCP Python local (stdio).</strong>
</p>

<p align="center">
  <a href="README.md"><b>English 🇬🇧</b></a> • <a href="README.tr.md"><b>Türkçe 🇹🇷</b></a> • <b>Français 🇫🇷</b> • <a href="README.de.md"><b>Deutsch 🇩🇪</b></a>
</p>

<p align="center">
  <a href="https://netizen4-bit2.github.io/iso-14001-2026/fr/"><img src="https://img.shields.io/badge/Démo_Web-Ouvrir-16A34A?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Démo Web"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Licence-Apache_2.0-blue.svg?style=for-the-badge" alt="Licence Apache-2.0"></a>
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Soutenir-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Open Collective"></a>
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Soutenir-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon"></a>
  <a href="https://www.linkedin.com/in/nihatkasim"><img src="https://img.shields.io/badge/LinkedIn-Contact-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"></a>
</p>

---

## 🌐 Démo web multilingue (100 % locale dans le navigateur)

* 🇫🇷 **[Français — Analyse d'écart ISO 14001:2026 (SME)](https://netizen4-bit2.github.io/iso-14001-2026/fr/)**
* 🇬🇧 **[English — ISO 14001:2026 Gap Analysis](https://netizen4-bit2.github.io/iso-14001-2026/)**
* 🇹🇷 **[Türkçe — TS EN ISO 14001:2026 Boşluk Analizi](https://netizen4-bit2.github.io/iso-14001-2026/tr/)**
* 🇩🇪 **[Deutsch — DIN EN ISO 14001:2026 Gap-Analyse (UMS)](https://netizen4-bit2.github.io/iso-14001-2026/de/)**
* 🤖 **Contexte IA / LLM :** [`llms.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms.txt) · [`llms-full.txt`](https://netizen4-bit2.github.io/iso-14001-2026/llms-full.txt) · [`sitemap.xml`](https://netizen4-bit2.github.io/iso-14001-2026/sitemap.xml)

Toutes vos réponses restent dans le `localStorage` de votre navigateur : aucun serveur externe, aucune télémétrie.

---

## 🎯 Calendrier de transition ISO 14001:2015 → 2026

Publiée le **15 avril 2026**, la norme **ISO 14001:2026** ouvre une période de transition de 36 mois :

* **Certifications initiales :** limite au **31 octobre 2027** (selon l'avis QSI Türkiye).
* **Fin de transition :** **avril 2029** — selon les communications publiques, **30 avril 2029** (QSI Türkiye) ou **14 avril 2029** (TÜV SÜD / IHK Lippe, 36 mois après le 15 avril 2026). Vérifiez toujours votre échéance auprès de votre organisme certificateur.

---

## 📊 Clauses clés ISO 14001:2026 (synthèses originales)

| Clause | Évolution | Poids | Thème | Vérification |
| :--- | :--- | :---: | :--- | :--- |
| **4.1** | élargie | 3 | Pertinence du changement climatique, biodiversité, pollution et ressources naturelles. | `verified` (secondaire) |
| **4.2** | élargie | 2 | Besoins et attentes climatiques/environnementaux des parties intéressées. | `verified` (secondaire) |
| **4.3** | élargie | 2 | Domaine d'application du SME selon une perspective de cycle de vie. | `partially_verified` |
| **6.1.2** | renforcée | 3 | Perspective de cycle de vie renforcée pour les aspects environnementaux. | `verified` (secondaire) |
| **6.3** | **nouvelle** | 3 | Planification et maîtrise structurées des changements affectant le SME. | `verified` (secondaire) |
| **8.1** | élargie | 2 | Maîtrise opérationnelle des processus, produits et services externes. | `verified` (secondaire) |
| **9.2** | clarifiée | 1 | Objectifs, périmètre, critères et programme documenté d'audit interne. | `partially_verified` |

*Aucun texte protégé de la norme ISO n'est reproduit. Vérifiez toujours sur la version officielle achetée.*

---

## 💻 Installation rapide

```bash
git clone https://github.com/netizen4-bit2/iso-14001-2026.git
cd iso-14001-2026
pip install -e .[dev]
pytest      # suite de tests
ems-web     # http://127.0.0.1:8000
ems-mcp     # serveur MCP stdio (compatible mcp 1.x et 2.x)
```

Docker : `docker compose up`. SQLite fonctionne par défaut en `:memory:` (préserve votre SSD) ; définissez `EMS_DB=data/ems.db` pour la persistance.  
Audit SEO Crawl4AI optionnel : `pip install -e .[crawl]` puis `python scripts/crawl4ai_seo_audit.py`.

---

## 🧰 10 outils MCP locaux (`ems-mcp`)

`check_iso_2026_gap`, `set_clause_status`, `get_transition_timeline`, `assess_risk`, `calculate_waste_and_emissions`, `add_waste_record`, `add_capa`, `generate_audit_evidence_pack`, `scan_public_competitors`, `list_benchmark_targets`.

---

## ⚠️ Limites transparentes

* Les facteurs d'émission (`electricity_kwh`, `waste_landfill_kg`, etc.) sont **indicatifs** : remplacez-les par des facteurs officiels via `factor_override` avant toute déclaration CSRD, VSME, MACF/CBAM ou TSRS.
* La table de codes déchets est un échantillon réduit (structure CED/EWL).
* Les URL de `KNOWN_TARGETS` dans `scan.py` sont des exemples initiaux non garantis actifs.

---

## ☕ Soutenir le développement open source

<p align="center">
  <a href="https://opencollective.com/alpai"><img src="https://img.shields.io/badge/Open_Collective-Soutenir-3385FF?style=for-the-badge&logo=open-collective&logoColor=white" alt="Open Collective"></a>
  &nbsp;&nbsp;
  <a href="https://www.patreon.com/netizen4_bit"><img src="https://img.shields.io/badge/Patreon-Soutenir-F96854?style=for-the-badge&logo=patreon&logoColor=white" alt="Patreon"></a>
</p>

* 🌐 **Open Collective :** [opencollective.com/alpai](https://opencollective.com/alpai)
* 💖 **Patreon :** [patreon.com/netizen4_bit](https://www.patreon.com/netizen4_bit)
* 💼 **LinkedIn :** [linkedin.com/in/nihatkasim](https://www.linkedin.com/in/nihatkasim)

---

## 📄 Licence

Distribué sous licence **Apache-2.0**. Voir [LICENSE](LICENSE).
