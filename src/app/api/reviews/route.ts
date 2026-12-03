import { NextRequest, NextResponse } from "next/server";
import { getProductBySlug } from "@/data/catalog";
import { analyzeProductReviews } from "@/lib/ai-engine";
import {
  checkRateLimit,
  extractClientIp,
  inspectPromptInjection,
  reviewsRequestSchema,
  sanitizeInput,
} from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest): Promise<NextResponse> {
  const clientIp = extractClientIp(request);
  const rateLimit = checkRateLimit(`reviews:${clientIp}`, 60, 60_000);

  if (!rateLimit.allowed) {
    const retrySeconds = Math.max(1, Math.ceil(rateLimit.resetInMs / 1000));
    return NextResponse.json(
      { error: "Trop de requêtes d'analyse d'avis. Réessayez dans quelques secondes." },
      {
        status: 429,
        headers: {
          "X-Cyber-Shield": "RATE-LIMITED",
          "Retry-After": String(retrySeconds),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Corps de requête JSON invalide." },
      {
        status: 400,
        headers: { "X-Cyber-Shield": "INVALID-PAYLOAD", "Cache-Control": "no-store" },
      }
    );
  }

  const parsed = reviewsRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Paramètres de filtrage invalides.";
    return NextResponse.json(
      { error: firstIssue },
      {
        status: 400,
        headers: { "X-Cyber-Shield": "VALIDATION-REJECTED", "Cache-Control": "no-store" },
      }
    );
  }

  const rawQuery = parsed.data.usageQuery ?? "";
  let sanitizedQuery: string | undefined;
  let shieldStatus: "CLEAN" | "SANITIZED" = "CLEAN";

  if (rawQuery) {
    const inspection = inspectPromptInjection(rawQuery);
    if (!inspection.safe) {
      return NextResponse.json(
        {
          error: "Requête de filtrage bloquée par le bouclier Cyber-Shield.",
          blockedReason: inspection.reason,
        },
        {
          status: 400,
          headers: {
            "X-Cyber-Shield": "BLOCKED-INJECTION",
            "X-Cyber-Risk-Score": String(inspection.riskScore),
            "Cache-Control": "no-store",
          },
        }
      );
    }
    sanitizedQuery = sanitizeInput(rawQuery);
    if (sanitizedQuery !== rawQuery.trim()) {
      shieldStatus = "SANITIZED";
    }
  }

  const product = getProductBySlug(parsed.data.productSlug);
  if (!product) {
    return NextResponse.json(
      { error: `Produit introuvable pour l'identifiant « ${parsed.data.productSlug} ».` },
      {
        status: 404,
        headers: { "X-Cyber-Shield": shieldStatus, "Cache-Control": "no-store" },
      }
    );
  }

  const analysis = analyzeProductReviews(product, parsed.data.filterLevel, sanitizedQuery);

  return NextResponse.json(analysis, {
    status: 200,
    headers: {
      "X-Cyber-Shield": shieldStatus,
      "X-RateLimit-Remaining": String(rateLimit.remaining),
      "Cache-Control": "no-store",
    },
  });
}
