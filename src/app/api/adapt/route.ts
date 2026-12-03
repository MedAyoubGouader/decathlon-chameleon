import { NextRequest, NextResponse } from "next/server";
import { getProductBySlug } from "@/data/catalog";
import { adaptProductContent } from "@/lib/ai-engine";
import {
  adaptRequestSchema,
  checkRateLimit,
  extractClientIp,
} from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest): Promise<NextResponse> {
  const clientIp = extractClientIp(request);
  const rateLimit = checkRateLimit(`adapt:${clientIp}`, 60, 60_000);

  if (!rateLimit.allowed) {
    const retrySeconds = Math.max(1, Math.ceil(rateLimit.resetInMs / 1000));
    return NextResponse.json(
      { error: "Trop de requêtes d'adaptation. Réessayez dans quelques secondes." },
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

  const parsed = adaptRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Paramètres d'adaptation invalides.";
    return NextResponse.json(
      { error: firstIssue },
      {
        status: 400,
        headers: { "X-Cyber-Shield": "VALIDATION-REJECTED", "Cache-Control": "no-store" },
      }
    );
  }

  const product = getProductBySlug(parsed.data.productSlug);
  if (!product) {
    return NextResponse.json(
      { error: `Produit introuvable pour l'identifiant « ${parsed.data.productSlug} ».` },
      {
        status: 404,
        headers: { "X-Cyber-Shield": "CLEAN", "Cache-Control": "no-store" },
      }
    );
  }

  const adapted = adaptProductContent(product, parsed.data.level, parsed.data.terrain);

  return NextResponse.json(
    {
      ...adapted,
      zenModeRecommended: Boolean(parsed.data.zenMode),
    },
    {
      status: 200,
      headers: {
        "X-Cyber-Shield": "CLEAN",
        "X-Adapted-Level": parsed.data.level,
        "X-RateLimit-Remaining": String(rateLimit.remaining),
        "Cache-Control": "no-store",
      },
    }
  );
}
