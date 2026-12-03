import { NextRequest, NextResponse } from "next/server";
import { getProductBySlug } from "@/data/catalog";
import { runMorphingCopilot } from "@/lib/ai-engine";
import {
  checkRateLimit,
  copilotRequestSchema,
  extractClientIp,
} from "@/lib/security";
import type { CopilotResponsePayload } from "@/types/copilot";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest): Promise<NextResponse> {
  const startedAt = Date.now();
  const clientIp = extractClientIp(request);
  const rateLimit = checkRateLimit(`copilot:${clientIp}`, 30, 60_000);

  if (!rateLimit.allowed) {
    const retrySeconds = Math.max(1, Math.ceil(rateLimit.resetInMs / 1000));
    const rateLimitedPayload: CopilotResponsePayload = {
      reply: `⏱️ Trop de requêtes en peu de temps. Par mesure de sécurité, le Co-Pilote reprendra dans ${retrySeconds} seconde${retrySeconds > 1 ? "s" : ""}.`,
      actions: [],
      security: {
        status: "RATE_LIMITED",
        riskScore: 45,
        checksPassed: ["Sliding-Window Rate Limiter"],
        blockedReason: "Limite de requêtes atteinte (30 req/min par client).",
        engineUsed: "local-smart-engine",
        latencyMs: Math.max(1, Date.now() - startedAt),
      },
    };

    return NextResponse.json(rateLimitedPayload, {
      status: 429,
      headers: {
        "X-Cyber-Shield": "RATE-LIMITED",
        "X-RateLimit-Remaining": "0",
        "Retry-After": String(retrySeconds),
        "Cache-Control": "no-store",
      },
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Corps de requête JSON invalide." },
      {
        status: 400,
        headers: {
          "X-Cyber-Shield": "INVALID-PAYLOAD",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const parsed = copilotRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Paramètres de requête invalides.";
    return NextResponse.json(
      {
        error: firstIssue,
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      {
        status: 400,
        headers: {
          "X-Cyber-Shield": "VALIDATION-REJECTED",
          "X-RateLimit-Remaining": String(rateLimit.remaining),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const product = getProductBySlug(parsed.data.productSlug);
  if (!product) {
    return NextResponse.json(
      { error: `Produit introuvable pour l'identifiant « ${parsed.data.productSlug} ».` },
      {
        status: 404,
        headers: {
          "X-Cyber-Shield": "CLEAN",
          "X-RateLimit-Remaining": String(rateLimit.remaining),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const responsePayload = await runMorphingCopilot(product, parsed.data);

  const shieldHeader =
    responsePayload.security.status === "BLOCKED_INJECTION"
      ? "BLOCKED-INJECTION"
      : responsePayload.security.status === "SANITIZED"
        ? "SANITIZED"
        : "CLEAN";

  return NextResponse.json(responsePayload, {
    status: 200,
    headers: {
      "X-Cyber-Shield": shieldHeader,
      "X-Cyber-Risk-Score": String(responsePayload.security.riskScore),
      "X-AI-Engine": responsePayload.security.engineUsed,
      "X-RateLimit-Remaining": String(rateLimit.remaining),
      "Cache-Control": "no-store",
    },
  });
}
