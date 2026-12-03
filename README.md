# 🦎 Decathlon Morph — La Description Produit Caméléon

> **Nuit de l'Info 2026 — Défi Decathlon Digital** (`Description Produit Caméléon / Smart Description`)  
> Conçu par une équipe de 4 élèves ingénieurs informatique (**2 Cybersécurité · 1 Data Science & IA · 1 DevOps**).

## ✨ Le Concept : Architecture Polymorphe pilotée par « Product DNA »

Au lieu de figer une paire de chaussettes à 3 € et un vélo Gravel Van Rysel à 1 149,99 € dans le même moule e-commerce, **Decathlon Morph** analyse en direct les vrais fichiers JSON officiels Decathlon ([chaussettes.json](src/data/raw/chaussettes.json), [velo.json](src/data/raw/velo.json)) ainsi qu’un 3ᵉ produit contrasté (*Tente Quechua 2 Seconds Easy Fresh&Black*) pour calculer un **Product DNA** et **métamorphoser intégralement l’interface, le ton et les outils**.

### 🎯 Validation des 4 Niveaux du Jury Decathlon

| Niveau | Réalisation |
| :--- | :--- |
| **Niveau 1 — Géométrie Variable** | **3 interfaces radicalement différentes** pilotées par les données (et non codées en dur) : **Mode Quick-Buy Confort** (Chaussettes RS 100 : sélecteur de lots x1/x3/x6, schéma anatomique du pied, impact CO₂ réel `1,45 kg CO2e`), **Mode Cockpit Atelier Van Rysel** (schéma interactif X-Ray SVG du vélo, 7 champs *« non concerné »* auto-filtrés, poids exact par taille `10,50–10,98 kg`), et **Mode Basecamp Outdoor** (Tente Quechua : simulateur Fresh&Black 99 % obscurité & météo). |
| **Niveau 2 — Créativité UX & Écosystème** | Guide des tailles interactif officiel (`154–200 cm` + jauge de charge max `110 kg`), **simulateur Terrain / Bikepacking** (pression pneus en bar/PSI + panoplie `-15 %` avec total Or `#FFCD4E`), pivot anti-rupture de stock vers les magasins & **Decathlon Seconde Vie**, simulateur de rachat 1/2/3 ans et indice de réparabilité. |
| **Niveau 3 — Accessibilité Augmentée** | Barre **Caméléon Access** 100 % clavier (WCAG AAA) : **Mode Zen anti-surcharge cognitive** (`Alt+Z`), police Dyslexie (*Atkinson Hyperlegible*), agrandissement `+18 %`, contraste élevé, réduction des animations et **synthèse audio narrative** (Web Speech API) synchronisée avec le niveau d’expertise. |
| **Niveau 4 — IA Contextuelle & Co-Pilot Morph** | **Au-delà du chatbot générique** : notre **Co-Pilot IA Morph** pilote l’interface en direct (*Action-Driven UI* : sélectionne la taille, change le terrain, illumine les zones du schéma X-Ray, affiche un Verdict de compatibilité honnête). Inclut le **curseur Débutant ↔ Intermédiaire ↔ Expert** en temps réel et le **tri/synthèse IA des avis par profil**. Architecture **hybride** : API LLM (`.env` Gemini/OpenAI/Mistral) + moteur local intelligent `0 ms` en fallback anti-crash démo. |

---

## 🛡️ Cybersécurité & Privacy by Design
- **Bouclier Anti-Prompt Injection** (démonstration live en 1 clic dans le Co-Pilot + inspecteur de télémétrie sécurité).
- **Proxy API serveur** (`/api/copilot`, `/api/adapt`, `/api/reviews`) : aucune clé API LLM exposée côté client.
- **Validation stricte Zod**, sanitisation XSS/Unicode zero-width, **Rate-Limiting** par IP, et en-têtes HTTP durcis (**CSP**, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).

---

## 🎨 Charte Officielle Decathlon (Vitamin Play)
- Bleu primaire **L'Orbit Cobalt `#3643BA`** (hover `#313DAA`), surfaces `#F5F4F5` / `#FFFFFF`, encre `#001018`, Rouge Promo `#D70321`, Or Panoplie `#FFCD4E`, Vert Éco `#02BE8A`.
- Contraste signature **Sharp-meets-Pill** (conteneurs nets + boutons pilules `rounded-full`).

---

## 🚀 Lancer en local (Dev & Production)

### Prérequis
- Node.js 20+ (testé sur Node 22 / 26) ou Docker

### Démarrage rapide
```bash
npm install
cp .env.example .env.local   # Optionnel : ajoutez GEMINI_API_KEY, OPENAI_API_KEY ou MISTRAL_API_KEY
npm run dev
```
Ouvrir [http://localhost:3000](http://localhost:3000).

> 💡 **Sans clé API externe ?** Aucun problème : le moteur sémantique local `0 ms` prend automatiquement le relais avec calculs physiques vélo/taille/pression, actions UI live et défense anti-prompt injection complète !

### Déploiement Docker (DevOps)
```bash
docker compose up --build -d
```
Le conteneur tourne en **multi-stage Alpine non-root** avec `HEALTHCHECK` intégré sur le port `3000`.

---

## 🧩 Extensibilité : Ajouter n’importe quel autre produit Decathlon en 3 lignes

Notre architecture est **100 % générique et pilotée par les données** (aucune fiche n’est figée en dur). N’importe quelle équipe Decathlon Digital peut brancher n’importe quel JSON officiel du catalogue (`chaussures`, `raquette`, `kayak`, `sac à dos`, `vélo`…) via `ingestDecathlonProductJson` ([src/lib/decathlon-ingest.ts](src/lib/decathlon-ingest.ts)) :

```ts
import { ingestDecathlonProductJson } from "@/lib/decathlon-ingest";
import trailShoeRaw from "@/data/raw/chaussures-trail.json";

const trailShoe = ingestDecathlonProductJson(trailShoeRaw);
// Automatiquement :
// 1. Analyse Product DNA + filtrage des champs « non concerné »
// 2. Sélection automatique de l'interface polymorphe adaptée
// 3. Intégration instantanée dans la galerie dynamique, l'accessibilité,
//    la description adaptative et le Coach Sportif IA (redirection incluse) !
```
