# Decathlon Smart Description — Expérience Produit Caméléon

> **Nuit de l'Info 2026 — Défi Decathlon Digital : *La Description Produit Caméléon (Smart Description)***  
> **Équipe : NIGHT SHIFT** — 4 élèves ingénieurs en informatique (2 Cybersécurité · 1 Data Science & IA · 1 DevOps)

---

## Liens du projet

- **Application déployée (URL en ligne)** : [https://decathlon-chameleon.vercel.app](https://decathlon-chameleon.vercel.app)
- **Code source (Dépôt Git)** : [https://github.com/MedAyoubGouader/decathlon-chameleon](https://github.com/MedAyoubGouader/decathlon-chameleon)
- **Documentation sécurité détaillée** : [SECURITY.md](./SECURITY.md)

---

## 1. Le Concept : Interface Polymorphe pilotée par « Product DNA »

Un lot de chaussettes à 3 € et un vélo Gravel Van Rysel à 1 149,99 € n'ont ni la même complexité technique, ni les mêmes enjeux de réassurance. Notre application analyse dynamiquement les **vrais fichiers JSON fournis par Decathlon** ([chaussettes.json](./src/data/raw/chaussettes.json), [velo.json](./src/data/raw/velo.json)) ainsi qu'un troisième produit outdoor contrasté (*Tente Quechua 2 Seconds Easy Fresh&Black 2P*) pour calculer un **Product DNA** qui métamorphose automatiquement l'interface, les outils interactifs, le ton et les avis.

### Couverture des 4 axes du défi

| Axe | Ce qui a été implémenté |
| :--- | :--- |
| **1. Géométrie variable** | **3 interfaces radicalement différentes** pilotées par les données (et non codées en dur) : **Quick-Buy Confort** (Chaussettes RS 100 : sélecteur de lots x1/x2/x3 avec calcul du prix par paire, schéma anatomique du pied, impact carbone réel `1,45 kg CO2e`), **Cockpit Atelier** (Vélo Gravel Van Rysel : 8 champs *"non concerné"* automatiquement filtrés, poids réel par taille `10,50–10,98 kg`, studio 3D WebGL 360° PBR + hotspots interactifs), et **Basecamp Outdoor** (Tente Quechua : simulateur jour/nuit & météo Fresh&Black 99 % obscurité, 6 composants clés interactifs, chrono montage 15 s). |
| **2. Créativité UX & Écosystème** | Guide des tailles interactif (`154–200 cm`) + jauge de charge utile certifiée (`110 kg`), simulateur **Terrain / Bikepacking** (pression pneus en bar/PSI + panoplie `-15 %`), **Mini-Panier** fonctionnel avec Click & Collect 1h, **Decathlon Seconde Vie** (simulateur de rachat à 1/2/3 ans, coût réel mensuel, indice de réparabilité et pièces détachées / filière recyclage textile). |
| **3. Accessibilité augmentée** | Barre **Caméléon Access** 100 % clavier (WCAG AAA) : **Mode Zen** anti-surcharge cognitive (`Alt+Z`), police Dyslexie (*Atkinson Hyperlegible*), agrandissement du texte, contraste élevé, réduction des animations et **lecture audio en voix française naturelle** (`/api/tts` neural + fallback navigateur) synchronisée avec le niveau d'expertise. |
| **4. IA Contextuelle & Coach Sportif** | **Coach Sportif IA *Action-Driven*** : fenêtre flottante moderne capable d'**agir directement sur la page** (sélection de taille, changement de terrain, mise en avant Seconde Vie, redirection automatique vers un autre produit du catalogue en conservant l'historique). Inclut le sélecteur **Débutant / Intermédiaire / Expert** en temps réel, le **décodeur de jargon technique cliquable** et la **synthèse IA des avis par profil**. Architecture hybride : LLM externe optionnel (`.env`) + moteur local déterministe `0 ms` garantissant zéro panne en démonstration. |

---

## 2. Instructions pour lancer le projet

### Prérequis
- **Node.js 20+** (testé sur Node 22 / 26) et `npm`
- Ou **Docker / Docker Compose**

### Lancement en développement local
```bash
npm install
cp .env.example .env.local   # Optionnel : GEMINI_API_KEY, OPENAI_API_KEY ou MISTRAL_API_KEY
npm run dev
```
Ouvrir [http://localhost:3000](http://localhost:3000).

> **Sans clé API externe** : l'application fonctionne intégralement hors-ligne grâce à son moteur local `0 ms` (calculs géométrie vélo/pression/charge, connaissances services Decathlon, actions UI en direct et bouclier anti-injection OWASP).

### Build de production & tests automatisés
```bash
npm run typecheck
npm run build
npm run start
```
Dans un second terminal (ou en pointant vers l'URL déployée via `TEST_BASE_URL`) :
```bash
npm run test:all
```
Cette commande exécute **38 tests automatisés** couvrant le SSR, les en-têtes HTTP de sécurité, le middleware CSRF/413/415, les attaques OWASP LLM01 (prompt injection, empoisonnement d'historique, XSS, SQLi, SSTI, SSRF), le Coach IA, les 3 fiches polymorphes et la génération audio `/api/tts`.

### Déploiement Docker (multi-stage non-root)
```bash
docker compose up --build -d
```
Le conteneur tourne sous l'utilisateur non privilégié `nextjs:1001` avec `HEALTHCHECK` intégré sur le port `3000`.

---

## 3. Commentaires sur la réalisation

### Choix techniques
- **Next.js 15 (App Router) + TypeScript strict + Tailwind CSS v4** : architecture full-stack unifiée (SSR rapide, routes API isolées côté serveur, zéro clé API exposée côté client) respectant la charte visuelle Decathlon *Vitamin Play* (`#3643BA`, `#F5F4F5`, `#001018`, `#FFCD4E`, `#02BE8A`, `#D70321`).
- **Studio 3D PBR temps réel (Three.js WebGL)** : au lieu d'alourdir le site avec des dizaines de mégaoctets de fichiers `.glb`, nous avons construit des modèles 3D procéduraux légers avec éclairage HDRI (`RoomEnvironment`), ombres douces (`PCFSoftShadowMap`), textures procédurales (fibre carbone 3K, crampons gravel, disques ventilés 160 mm, toile ripstop, maille coton) et préréglages caméra fluides sur desktop et mobile tactile.
- **Ingestion générique du catalogue (`src/lib/decathlon-ingest.ts`)** : le moteur n'est pas limité aux 3 produits de démonstration. Toute nouvelle fiche JSON Decathlon peut être injectée via `ingestDecathlonProductJson(rawJson)` pour obtenir automatiquement son *Product DNA*, le filtrage des champs *"non concerné"* et l'interface adaptée.
- **Défense en profondeur (OWASP Web + OWASP LLM Top 10)** : middleware Edge (`src/middleware.ts`), schémas stricts Zod, rate-limiting par IP, garde anti-prompt injection multi-tours et pare-feu de sortie anti-fuite (`src/lib/security.ts`, détail dans [SECURITY.md](./SECURITY.md)).

### Usage de l'IA
1. **IA intégrée au produit** :
   - **Coach Sportif IA hybride** (`/api/copilot`) capable d'analyser la morphologie, la pratique et le budget de l'utilisateur pour piloter l'interface en temps réel (taille, terrain, Seconde Vie, redirection produit).
   - **Adaptation sémantique & synthèse d'avis** (`/api/adapt`, `/api/reviews`) pour ajuster le niveau de vocabulaire (*Débutant / Intermédiaire / Expert*) et résumer les retours terrain par profil.
   - **Synthèse vocale neurale française** (`/api/tts`) pour rendre la fiche et les réponses du Coach accessibles à l'écoute.
2. **IA en appui au développement** :
   - Utilisée ponctuellement pendant la Nuit de l'Info comme accélérateur d'itération (prototypage des géométries Three.js, génération de scénarios de tests automatisés et revue CSS responsive), tandis que la conception produit, l'architecture polymorphe, l'intégration des données JSON Decathlon, les tests et le durcissement cybersécurité OWASP ont été pilotés et validés par l'équipe **NIGHT SHIFT**.

### Difficultés rencontrées et solutions apportées
- **Hétérogénéité et bruit des JSON réels** : le fichier `velo.json` contient 8 champs de vélo électrique marqués *"non concerné"*. Nous avons conçu un parseur automatique dans `src/lib/product-dna.ts` qui détecte et masque ces attributs non pertinents tout en conservant les métriques utiles (poids exact par taille, charge max `110 kg`, géométrie).
- **Rendu 360° crédible et réactif sur mobile** : une simple rotation d'images 2D ne suffisait pas sur le vélo Gravel et cassait le tactile mobile. Nous avons basculé sur un studio Three.js WebGL PBR piloté par `PointerEvents` (`setPointerCapture` + `touch-none`) et des presets caméra dédiés.
- **Voix audio naturelle et CSP stricte** : les voix navigateur natives étaient robotiques et la CSP bloquait les blobs audio. Nous avons ajouté `/api/tts` (voix française neurale mise en cache mémoire) et configuré `media-src 'self' blob:` tout en neutralisant toute injection SSML/XML.
- **Équilibre entre sécurité OWASP LLM01 et fluidité UX** : notre garde anti-empoisonnement d'historique bloquait les messages légitimes envoyés juste après un test du bouton *« Tester la sécurité »*. Nous avons filtré côté client les tours déjà bloqués dans l'historique retransmis tout en gardant le blocage multi-tours 100 % actif côté API contre tout attaquant direct.
- **Densité d'information et responsivité 390 px** : nous avons épuré les fiches (synthèses en 2 points, avis limités à 4 cartes extensibles, descriptions révélées au survol via `SectionHeader`) et adapté la barre produits et les boutons flottants (`Access` / `Coach IA`) pour garantir zéro chevauchement sur smartphone.

---

## 4. Extensibilité : brancher un nouveau produit Decathlon en 3 lignes

```ts
import { ingestDecathlonProductJson } from "@/lib/decathlon-ingest";
import nouveauProduitRaw from "@/data/raw/nouveau-produit.json";

const smartProduct = ingestDecathlonProductJson(nouveauProduitRaw);
```
Le pipeline calcule automatiquement le **Product DNA**, filtre les champs *"non concerné"*, choisit l'archétype visuel adapté et rend le produit immédiatement disponible dans la galerie, l'accessibilité et le Coach Sportif IA.
