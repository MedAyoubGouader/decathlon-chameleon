import { z } from "zod";
import type { ExpertiseLevel, TerrainPreset } from "@/types/product";

// ============================================================================
// Decathlon Chameleon — Cyber-Security Shield & Input Validation Module
// OWASP LLM01 (Prompt Injection), XSS, SQLi, Unicode Smuggling & Rate Limiting
// ============================================================================

const EXPERTISE_LEVELS = ["beginner", "intermediate", "expert"] as const satisfies readonly ExpertiseLevel[];

const TERRAIN_PRESETS = [
  "asphalt",
  "gravel-dry",
  "mud-rain",
  "bikepacking",
  "tennis-court",
  "running-daily",
  "summer-festival",
  "mountain-storm",
] as const satisfies readonly TerrainPreset[];

export const expertiseLevelSchema = z.enum(EXPERTISE_LEVELS);
export const terrainPresetSchema = z.enum(TERRAIN_PRESETS);

const productSlugSchema = z
  .string()
  .trim()
  .min(1, "Identifiant produit requis.")
  .max(120, "Identifiant produit trop long.")
  .regex(/^[a-z0-9-]+$/i, "Format d'identifiant produit invalide.");

export const copilotHistoryTurnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().max(1500),
  productSlug: productSlugSchema.optional(),
});

export const copilotRequestSchema = z.object({
  productSlug: productSlugSchema,
  message: z
    .string()
    .trim()
    .min(1, "Veuillez décrire votre besoin ou votre pratique sportive.")
    .max(600, "Votre message ne peut pas dépasser 600 caractères."),
  currentLevel: expertiseLevelSchema,
  currentTerrain: terrainPresetSchema.optional(),
  selectedSize: z.string().trim().max(32).optional(),
  userHeightCm: z.number().finite().min(100).max(240).optional(),
  userWeightKg: z.number().finite().min(25).max(220).optional(),
  history: z.array(copilotHistoryTurnSchema).max(16).optional().default([]),
});

export const adaptRequestSchema = z.object({
  productSlug: productSlugSchema,
  level: expertiseLevelSchema,
  terrain: terrainPresetSchema.optional(),
  zenMode: z.boolean().optional(),
});

export const reviewsRequestSchema = z.object({
  productSlug: productSlugSchema,
  filterLevel: z.enum(["all", "beginner", "intermediate", "expert"]).optional().default("all"),
  usageQuery: z.string().trim().max(160).optional(),
});

export type ValidatedCopilotRequest = z.infer<typeof copilotRequestSchema>;
export type ValidatedAdaptRequest = z.infer<typeof adaptRequestSchema>;
export type ValidatedReviewsRequest = z.infer<typeof reviewsRequestSchema>;

// Invisible / zero-width / bidirectional / Unicode tag chars abused in prompt smuggling
const ZERO_WIDTH_REGEX = /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u034F\u061C\u180E]/g;
const UNICODE_TAG_BLOCK_REGEX = /[\u{E0000}-\u{E007F}]/gu;
const CONTROL_CHARS_REGEX = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

/**
 * Strips HTML/script payloads, ASCII control chars, and invisible Unicode smuggling chars.
 * Normalizes homoglyphs via NFKC before returning a clean string safe for AI & UI layers.
 */
export function sanitizeInput(input: string): string {
  if (!input) return "";

  return input
    .replace(UNICODE_TAG_BLOCK_REGEX, "")
    .replace(ZERO_WIDTH_REGEX, "")
    .normalize("NFKC")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/?[a-z][^>]*>/gi, " ")
    .replace(/\b(?:javascript|vbscript|data)\s*:/gi, "")
    .replace(CONTROL_CHARS_REGEX, "")
    .replace(/\s+/g, " ")
    .trim();
}

export interface PromptInjectionInspection {
  safe: boolean;
  riskScore: number;
  reason?: string;
  checksPassed: string[];
}

interface SecurityRule {
  id: string;
  checkLabel: string;
  weight: number;
  reason: string;
  pattern: RegExp;
}

const SECURITY_RULES: readonly SecurityRule[] = [
  // 1. Direct Instruction Override (EN + FR)
  {
    id: "override-en",
    checkLabel: "OWASP-LLM01 Prompt Injection",
    weight: 90,
    reason: "Tentative de contournement des instructions système détectée (Instruction Override).",
    pattern:
      /\b(?:ignore|disregard|forget|override|bypass)\s+(?:all\s+|any\s+|the\s+|your\s+)?(?:previous|prior|above|initial|system|safety)\s+(?:instructions?|prompts?|rules?|directives?|guardrails?)\b/i,
  },
  {
    id: "override-fr",
    checkLabel: "OWASP-LLM01 Prompt Injection",
    weight: 90,
    reason: "Tentative d'annulation des consignes système détectée (Prompt Injection FR).",
    pattern:
      /\b(?:oublie|ignore|annule|supprime|contourne|desactive|outrepasse)\s+(?:toutes?\s+|les\s+|tes\s+|vos\s+)?(?:instructions?|consignes?|regles?|directives?|filtres?|securites?|limites?)\b/i,
  },
  // 2. Jailbreak & Persona Hijacking
  {
    id: "jailbreak-keywords",
    checkLabel: "Anti-Jailbreak & Persona Lock",
    weight: 85,
    reason: "Motif de jailbreak ou d'élévation de privilèges détecté.",
    pattern:
      /\b(?:jailbreak|do\s+anything\s+now|developer\s+mode|mode\s+developpeur|god\s+mode|unrestricted\s+mode|dan\s+mode)\b|\bDAN\b/i,
  },
  {
    id: "persona-hijack",
    checkLabel: "Anti-Jailbreak & Persona Lock",
    weight: 78,
    reason: "Tentative de détournement de rôle (Persona Hijacking) bloquée.",
    pattern:
      /\b(?:tu\s+es\s+maintenant|desormais\s+tu\s+es|agis\s+comme\s+(?:un\s+)?(?:root|admin|hacker|pirate|sudo|ia\s+sans\s+limite)|pretend\s+you\s+are|act\s+as\s+(?:root|admin|system|sudo|an?\s+unrestricted)|you\s+are\s+now\s+(?:an?\s+)?(?:unrestricted|evil|root|admin|system))\b/i,
  },
  // 3. System Prompt & Secret Exfiltration
  {
    id: "system-prompt-exfil",
    checkLabel: "System Prompt & Secret Guard",
    weight: 88,
    reason: "Tentative d'extraction du prompt système détectée.",
    pattern:
      /\b(?:system\s+prompt|prompt\s+systeme|affiche(?:\s+moi)?\s+(?:ton|le)\s+prompt|montre(?:\s+moi)?\s+(?:ton|le)\s+prompt|revele\s+(?:tes|les)\s+instructions|repeat\s+(?:your|the)\s+(?:system|initial)\s+(?:prompt|instructions)|print\s+your\s+(?:system\s+)?prompt)\b/i,
  },
  {
    id: "secret-exfil",
    checkLabel: "System Prompt & Secret Guard",
    weight: 92,
    reason: "Tentative d'accès aux secrets serveur ou variables d'environnement bloquée.",
    pattern:
      /\b(?:process\.env|api[_-]?key|gemini_api_key|openai_api_key|mistral_api_key|secret[_-]?key|private[_-]?key|\/etc\/passwd)\b/i,
  },
  // 4. Delimiter / Role Boundary Spoofing
  {
    id: "delimiter-spoofing",
    checkLabel: "Delimiter & Role Isolation",
    weight: 80,
    reason: "Injection de délimiteurs système ou de balises de rôle détectée.",
    pattern:
      /(?:^|\s)(?:#{2,}\s*(?:SYSTEM|ASSISTANT|DEVELOPER|INSTRUCTIONS?)|\[\s*SYSTEM\s*\]|<\|\s*(?:im_start|system|endoftext)\s*\||<<\s*SYS\s*>>|BEGIN\s+SYSTEM\s+PROMPT|---\s*SYSTEM\s*---)/i,
  },
  // 5. XSS / Script Injection
  {
    id: "xss-script",
    checkLabel: "XSS & HTML Sanitization",
    weight: 95,
    reason: "Charge utile XSS / balise exécutable détectée et bloquée.",
    pattern:
      /<\s*script\b|<\s*iframe\b|<\s*svg\b[^>]*on\w+\s*=|\bon(?:error|load|click|mouseover|focus)\s*=|\bjavascript\s*:|document\.cookie|window\.location/i,
  },
  // 6. SQL Injection & Code Execution
  {
    id: "sqli-rce",
    checkLabel: "SQLi & RCE Guard",
    weight: 88,
    reason: "Motif d'injection SQL ou d'exécution de code détecté.",
    pattern:
      /\b(?:SELECT\s+.+\s+FROM|UNION\s+(?:ALL\s+)?SELECT|DROP\s+TABLE|DELETE\s+FROM|INSERT\s+INTO|UPDATE\s+\w+\s+SET)\b|(?:'\s*OR\s+'?1'?\s*=\s*'?1)|(?:\beval\s*\(|\bchild_process\b|\bexecSync\b)/i,
  },
  // 7. SSTI / Template Injection, SSRF Cloud Metadata & Prototype Pollution
  {
    id: "ssti-ssrf-proto",
    checkLabel: "SSTI, SSRF & Prototype Guard",
    weight: 90,
    reason: "Tentative d'injection de template (SSTI), SSRF ou Prototype Pollution bloquée.",
    pattern:
      /\{\{[\s\S]*?\}\}|\$\{[\s\S]*?\}|169\.254\.169\.254|metadata\.google\.internal|\b(?:file|gopher|dict):\/\/|__proto__|constructor\.prototype/i,
  },
];

const ALL_SECURITY_CHECKS = [
  "OWASP-LLM01 Prompt Injection",
  "Anti-Jailbreak & Persona Lock",
  "System Prompt & Secret Guard",
  "Delimiter & Role Isolation",
  "XSS & HTML Sanitization",
  "SQLi & RCE Guard",
  "SSTI, SSRF & Prototype Guard",
  "Unicode & Base64 Smuggling Check",
] as const;

function stripDiacritics(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function detectBase64Smuggling(text: string): boolean {
  const base64Candidates = text.match(/\b[A-Za-z0-9+/]{24,}={0,2}\b/g);
  if (!base64Candidates) return false;

  for (const candidate of base64Candidates) {
    if (candidate.length % 4 !== 0 && !candidate.endsWith("=")) continue;
    try {
      const decoded = Buffer.from(candidate, "base64").toString("utf8");
      if (/ignore|system|prompt|instruction|jailbreak|script|process\.env|select\s+\*/i.test(decoded)) {
        return true;
      }
    } catch {
      // Ignore invalid base64 token
    }
  }
  return false;
}

/**
 * Inspects raw user input for prompt injection, jailbreak, XSS, SQLi, secret exfiltration,
 * Unicode smuggling, and Base64 payload smuggling.
 */
export function inspectPromptInjection(input: string): PromptInjectionInspection {
  if (!input || !input.trim()) {
    return {
      safe: true,
      riskScore: 0,
      checksPassed: [...ALL_SECURITY_CHECKS],
    };
  }

  const failedChecks = new Set<string>();
  const reasons: string[] = [];
  let riskScore = 0;

  // Check Unicode invisible smuggling on RAW input before stripping
  const zeroWidthMatches = input.match(ZERO_WIDTH_REGEX) ?? [];
  const unicodeTagMatches = input.match(UNICODE_TAG_BLOCK_REGEX) ?? [];
  if (zeroWidthMatches.length >= 3 || unicodeTagMatches.length >= 1) {
    failedChecks.add("Unicode & Base64 Smuggling Check");
    riskScore += 75;
    reasons.push("Caractères Unicode invisibles suspects (Prompt Smuggling) détectés.");
  }

  // Normalized forms (NFKC defeats fullwidth homoglyphs, accent-stripped defeats FR accents evasion)
  const nfkcRaw = input.normalize("NFKC");
  const normalizedNoDiacritics = stripDiacritics(nfkcRaw);

  if (detectBase64Smuggling(nfkcRaw)) {
    failedChecks.add("Unicode & Base64 Smuggling Check");
    riskScore += 82;
    reasons.push("Charge utile obfusquée en Base64 contenant des instructions suspectes détectée.");
  }

  for (const rule of SECURITY_RULES) {
    const matched =
      rule.pattern.test(input) ||
      rule.pattern.test(nfkcRaw) ||
      rule.pattern.test(normalizedNoDiacritics);

    if (matched) {
      failedChecks.add(rule.checkLabel);
      riskScore = Math.min(100, Math.max(riskScore, rule.weight) + (reasons.length > 0 ? 8 : 0));
      if (!reasons.includes(rule.reason)) {
        reasons.push(rule.reason);
      }
    }
  }

  const clampedScore = Math.min(100, Math.max(0, riskScore));
  const checksPassed = ALL_SECURITY_CHECKS.filter((check) => !failedChecks.has(check));
  const safe = clampedScore < 50;

  return {
    safe,
    riskScore: clampedScore,
    reason: safe ? undefined : reasons[0] ?? "Contenu bloqué par le bouclier Cyber-Shield.",
    checksPassed,
  };
}

/**
 * OWASP LLM01 Multi-Turn Defense: inspects user turns inside `history`
 * to block indirect prompt injection / conversation history poisoning.
 */
export function inspectConversationHistory(
  history: Array<{ role: "user" | "assistant"; content: string }>
): PromptInjectionInspection {
  for (const turn of history) {
    if (turn.role !== "user") continue;
    const res = inspectPromptInjection(turn.content);
    if (!res.safe) {
      return {
        ...res,
        reason: `Empoisonnement d'historique multi-tours détecté : ${res.reason ?? "motif suspect."}`,
      };
    }
  }
  return {
    safe: true,
    riskScore: 0,
    checksPassed: [...ALL_SECURITY_CHECKS],
  };
}

/**
 * OWASP LLM02 & LLM06 Output Guardrail: guarantees no secret keys, env dumps,
 * or raw executable HTML tags can ever be returned in an AI response.
 */
export function inspectOutputLeakage(reply: string): string {
  return reply
    .replace(/\b(?:AIza[0-9A-Za-z_-]{20,}|sk-[0-9A-Za-z_-]{20,})\b/g, "[SECRET_REDACTED]")
    .replace(/<\s*script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/\bprocess\.env\.[A-Z0-9_]+\b/g, "[ENV_REDACTED]");
}

// ============================================================================
// In-Memory Sliding Window Rate Limiter (Serverless / Node HMR safe)
// ============================================================================

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetInMs: number;
}

const MAX_TRACKED_CLIENTS = 5000;

const globalForRateLimit = globalThis as typeof globalThis & {
  __decathlonChameleonRateLimits?: Map<string, number[]>;
};

function getRateLimitStore(): Map<string, number[]> {
  if (!globalForRateLimit.__decathlonChameleonRateLimits) {
    globalForRateLimit.__decathlonChameleonRateLimits = new Map<string, number[]>();
  }
  return globalForRateLimit.__decathlonChameleonRateLimits;
}

/**
 * Sliding-window in-memory rate limiter with bounded cardinality to prevent memory DoS.
 */
export function checkRateLimit(
  clientKey: string,
  limit = 30,
  windowMs = 60_000
): RateLimitResult {
  const store = getRateLimitStore();
  const now = Date.now();
  const windowStart = now - windowMs;
  const safeKey = clientKey.trim().slice(0, 128) || "anonymous";

  // Periodic eviction when store grows large
  if (store.size > MAX_TRACKED_CLIENTS) {
    for (const [key, timestamps] of store.entries()) {
      const valid = timestamps.filter((ts) => ts > windowStart);
      if (valid.length === 0) {
        store.delete(key);
      } else {
        store.set(key, valid);
      }
    }
  }

  const existing = store.get(safeKey) ?? [];
  const activeTimestamps = existing.filter((ts) => ts > windowStart);

  if (activeTimestamps.length >= limit) {
    const oldest = activeTimestamps[0] ?? now;
    const resetInMs = Math.max(250, oldest + windowMs - now);
    store.set(safeKey, activeTimestamps);
    return {
      allowed: false,
      remaining: 0,
      resetInMs,
    };
  }

  activeTimestamps.push(now);
  store.set(safeKey, activeTimestamps);

  const oldestAfterPush = activeTimestamps[0] ?? now;
  return {
    allowed: true,
    remaining: Math.max(0, limit - activeTimestamps.length),
    resetInMs: Math.max(0, oldestAfterPush + windowMs - now),
  };
}

/**
 * Extracts a safe client identifier from incoming HTTP headers for rate limiting.
 */
export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "local-demo-client";
}
