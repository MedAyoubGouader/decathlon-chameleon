# Architecture Sécurité — Decathlon Smart Description

> **Équipe NIGHT SHIFT** — Conçue selon les référentiels **OWASP Web Top 10** et **OWASP Top 10 for LLM Applications** (2 Cybersécurité · 1 Data/IA · 1 DevOps).

## 1. Défense en Profondeur (Couche par Couche)

| Couche | Protection implémentée | Fichier |
| :--- | :--- | :--- |
| **Transport & Headers** | `CSP` stricte (`object-src 'none'`, `frame-src 'none'`, `media-src 'self' blob:`), `HSTS` (2 ans + preload), `COOP`, `CORP`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy`, suppression du fingerprint `X-Powered-By`. | `next.config.ts` |
| **Edge Middleware API** | Limite dure de taille (`16 Ko` → `413`), vérification `Content-Type: application/json` (`415`), protection **CSRF Same-Origin** (`Origin` / `Host` + `Sec-Fetch-Site` → `403`), corrélation `X-Request-Id`. | `src/middleware.ts` |
| **Validation & Rate-Limit** | Schémas **Zod** stricts (regex slug anti path-traversal, bornes numériques, max 600 caractères), Rate-Limiter sliding-window par IP (`429` + `Retry-After`). | `src/lib/security.ts` |
| **OWASP LLM01 (Prompt Injection)** | Inspection multi-couches FR/EN du message actif **et de tout l'historique multi-tours** (anti-poisoning), détection Unicode zero-width/NFKC, Base64 smuggling, delimiter spoofing, SSTI (`{{...}}`), SSRF (`169.254.169.254`), XSS et SQLi. | `src/lib/security.ts` |
| **OWASP LLM02 & LLM06** | Rendu React JSX pur (**zéro `dangerouslySetInnerHTML`**), pare-feu de sortie `inspectOutputLeakage` empêchant toute fuite de secret/clé API, proxy serveur uniquement (zéro secret côté client). | `src/lib/ai-engine.ts` |
| **Protection SSML Audio** | Échappement XML/SSML strict + sanitisation sur `/api/tts` pour neutraliser toute injection de balises `<speak>`/`<voice>` dans le moteur neural. | `src/app/api/tts/route.ts` |
| **Conteneur DevOps** | Image Docker multi-stage Alpine exécutée en **utilisateur non-root (`nextjs:1001`)**, `no-new-privileges:true`, `HEALTHCHECK` intégré. | `Dockerfile`, `docker-compose.yml` |

## 2. Exécuter l'audit automatisé (38 tests fonctionnels & cybersécurité)

```bash
npm run test:all
```
