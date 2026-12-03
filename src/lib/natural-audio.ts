// Singleton natural French studio audio controller
// Uses real Neural French MP3 (/api/tts) with instant client cache + natural voice fallback

let activeAudioEl: HTMLAudioElement | null = null;
let activeAbortController: AbortController | null = null;
const blobUrlCache = new Map<string, string>();

export function stopNaturalAudio(): void {
  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl.onended = null;
    activeAudioEl.onerror = null;
    activeAudioEl = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function pickBestFrenchVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  const frVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith("fr")
  );
  if (frVoices.length === 0) return null;

  const preferredKeywords = [
    "vivienne",
    "denise",
    "online (natural)",
    "natural",
    "google français",
    "thomas",
    "amélie",
    "amelie",
    "audrey",
  ];
  for (const kw of preferredKeywords) {
    const match = frVoices.find((v) => v.name.toLowerCase().includes(kw));
    if (match) return match;
  }
  return frVoices[0];
}

function playBrowserFallback(
  text: string,
  callbacks: { onStart?: () => void; onEnd?: () => void; onError?: () => void }
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    callbacks.onError?.();
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "fr-FR";
  utterance.rate = 0.97;
  utterance.pitch = 1.0;
  const bestVoice = pickBestFrenchVoice();
  if (bestVoice) utterance.voice = bestVoice;

  utterance.onstart = () => callbacks.onStart?.();
  utterance.onend = () => callbacks.onEnd?.();
  utterance.onerror = () => callbacks.onError?.();
  window.speechSynthesis.speak(utterance);
  return true;
}

export async function playNaturalAudio(
  text: string,
  callbacks: {
    onLoading?: () => void;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): Promise<void> {
  stopNaturalAudio();

  const trimmed = text.trim();
  if (!trimmed) {
    callbacks.onEnd?.();
    return;
  }

  const cachedUrl = blobUrlCache.get(trimmed);
  if (cachedUrl) {
    const audio = new Audio(cachedUrl);
    activeAudioEl = audio;
    audio.onended = () => {
      activeAudioEl = null;
      callbacks.onEnd?.();
    };
    audio.onerror = () => {
      activeAudioEl = null;
      playBrowserFallback(trimmed, callbacks);
    };
    callbacks.onStart?.();
    try {
      await audio.play();
      return;
    } catch {
      activeAudioEl = null;
      playBrowserFallback(trimmed, callbacks);
      return;
    }
  }

  callbacks.onLoading?.();
  const controller = new AbortController();
  activeAbortController = controller;

  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: trimmed, voice: "vivienne" }),
    });

    if (!res.ok) {
      throw new Error(`TTS HTTP ${res.status}`);
    }

    const blob = await res.blob();
    if (controller.signal.aborted) return;

    const url = URL.createObjectURL(blob);
    blobUrlCache.set(trimmed, url);

    const audio = new Audio(url);
    activeAudioEl = audio;
    audio.onended = () => {
      activeAudioEl = null;
      callbacks.onEnd?.();
    };
    audio.onerror = () => {
      activeAudioEl = null;
      playBrowserFallback(trimmed, callbacks);
    };

    callbacks.onStart?.();
    await audio.play();
  } catch (err) {
    if ((err as Error)?.name === "AbortError") return;
    playBrowserFallback(trimmed, callbacks);
  } finally {
    if (activeAbortController === controller) {
      activeAbortController = null;
    }
  }
}
