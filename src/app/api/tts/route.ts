import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import {
  checkRateLimit,
  extractClientIp,
  sanitizeInput,
} from "@/lib/security";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const ttsRequestSchema = z.object({
  text: z
    .string()
    .trim()
    .min(2, "Texte audio trop court.")
    .max(1200, "Texte audio trop long (max 1200 caractères)."),
  voice: z.enum(["vivienne", "denise", "henri"]).optional().default("vivienne"),
});

const VOICE_MAP = {
  vivienne: "fr-FR-VivienneMultilingualNeural",
  denise: "fr-FR-DeniseNeural",
  henri: "fr-FR-HenriNeural",
} as const;

// In-memory audio cache (bounded to 40 entries for 0ms repeat playback)
const globalCache = globalThis as unknown as {
  __decathlonTtsCache?: Map<string, Uint8Array>;
};
const audioCache =
  globalCache.__decathlonTtsCache ??
  (globalCache.__decathlonTtsCache = new Map<string, Uint8Array>());

function polishFrenchNarration(raw: string): string {
  return raw
    // Neutralize any XML/SSML injection characters before passing to neural TTS
    .replace(/[<>&"'`]/g, " ")
    .replace(/\bCO2e?\b/gi, "CO2")
    .replace(/\b1[x×]12v?\b/gi, "mono-plateau 12 vitesses")
    .replace(/\b(\d+)\s*mm\b/gi, "$1 millimètres")
    .replace(/\b(\d+)\s*cm\b/gi, "$1 centimètres")
    .replace(/\b(\d+)\s*km\/h\b/gi, "$1 kilomètres heure")
    .replace(/\b(\d+)\s*kg\b/gi, "$1 kilos")
    .replace(/Fresh\s*&\s*Black/gi, "Fresh and Black")
    .replace(/SRAM/g, "Sram")
    .replace(/\s+/g, " ")
    .trim();
}

async function synthesizeWithOpenAI(text: string): Promise<Uint8Array | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "tts-1",
        voice: "nova",
        input: text,
        response_format: "mp3",
      }),
    });
    if (!res.ok) return null;
    return new Uint8Array(await res.arrayBuffer());
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function synthesizeWithNeuralEdge(
  text: string,
  voiceName: string
): Promise<Uint8Array> {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(
    voiceName,
    OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3
  );
  const { audioStream } = tts.toStream(text);
  const chunks: Buffer[] = [];
  for await (const chunk of audioStream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const combined = Buffer.concat(chunks);
  if (combined.length < 256) {
    throw new Error("Empty neural audio stream");
  }
  return new Uint8Array(combined);
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`tts:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Trop de requêtes audio. Réessayez dans quelques secondes." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête audio invalide." }, { status: 400 });
  }

  const parsed = ttsRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Texte invalide." },
      { status: 400 }
    );
  }

  const cleanText = polishFrenchNarration(sanitizeInput(parsed.data.text));
  const voiceKey = parsed.data.voice;
  const cacheKey = `${voiceKey}:${cleanText}`;

  const cached = audioCache.get(cacheKey);
  if (cached) {
    return new NextResponse(Buffer.from(cached), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=3600",
        "X-Audio-Engine": "neural-cache",
      },
    });
  }

  try {
    let audioBytes = await synthesizeWithOpenAI(cleanText);
    let engine = "openai-tts";

    if (!audioBytes) {
      engine = "neural-fr-studio";
      try {
        audioBytes = await synthesizeWithNeuralEdge(
          cleanText,
          VOICE_MAP[voiceKey]
        );
      } catch {
        audioBytes = await synthesizeWithNeuralEdge(
          cleanText,
          VOICE_MAP.denise
        );
      }
    }

    if (audioCache.size >= 40) {
      const oldestKey = audioCache.keys().next().value;
      if (oldestKey) audioCache.delete(oldestKey);
    }
    audioCache.set(cacheKey, audioBytes);

    return new NextResponse(Buffer.from(audioBytes), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=3600",
        "X-Audio-Engine": engine,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Synthèse vocale studio indisponible." },
      { status: 503 }
    );
  }
}
