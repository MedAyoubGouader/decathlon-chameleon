"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Accessibility,
  Volume2,
  VolumeX,
  Eye,
  Type,
  Contrast,
  PauseCircle,
  RotateCcw,
  X,
  Keyboard,
  Sparkles,
  Square,
  Play,
} from "lucide-react";
import { cn } from "@/lib/cn";
import {
  DEFAULT_A11Y_STATE,
  type AccessibilityState,
} from "@/types/accessibility";

export interface ChameleonAccessBarProps {
  a11y: AccessibilityState;
  onChange: (next: AccessibilityState) => void;
  audioScript: string;
  productName: string;
  levelLabel: string;
}

export function ChameleonAccessBar({
  a11y,
  onChange,
  audioScript,
  productName,
  levelLabel,
}: ChameleonAccessBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const a11yRef = useRef<AccessibilityState>(a11y);
  const onChangeRef = useRef(onChange);

  a11yRef.current = a11y;
  onChangeRef.current = onChange;

  // Detect Web Speech API availability on client mount
  useEffect(() => {
    const supported =
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      typeof window.SpeechSynthesisUtterance !== "undefined";
    setSpeechSupported(supported);
  }, []);

  // Synchronize HTML accessibility classes idempotently
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    root.classList.toggle("a11y-dyslexia", a11y.dyslexiaFont);
    root.classList.toggle("a11y-large-text", a11y.largeText);
    root.classList.toggle("a11y-high-contrast", a11y.highContrast);
    root.classList.toggle("a11y-reduced-motion", a11y.reducedMotion);
  }, [
    a11y.dyslexiaFont,
    a11y.largeText,
    a11y.highContrast,
    a11y.reducedMotion,
  ]);

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (a11yRef.current.audioPlaying) {
      onChangeRef.current({ ...a11yRef.current, audioPlaying: false });
    }
  }, []);

  const startSpeech = useCallback(() => {
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      typeof window.SpeechSynthesisUtterance === "undefined"
    ) {
      setSpeechError("Synthèse vocale non prise en charge sur ce navigateur.");
      return;
    }

    const textToRead = audioScript.trim();
    if (!textToRead) {
      setSpeechError("Aucun script audio disponible pour ce produit.");
      return;
    }

    setSpeechError(null);
    window.speechSynthesis.cancel();

    const utterance = new window.SpeechSynthesisUtterance(textToRead);
    utterance.lang = "fr-FR";
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    // Pick best available French voice if loaded
    const voices = window.speechSynthesis.getVoices();
    const frenchVoice =
      voices.find(
        (v) =>
          v.lang.toLowerCase().startsWith("fr") &&
          /google|natural|denise|henri|thomas|amelie/i.test(v.name)
      ) ?? voices.find((v) => v.lang.toLowerCase().startsWith("fr"));

    if (frenchVoice) {
      utterance.voice = frenchVoice;
    }

    utterance.onstart = () => {
      onChangeRef.current({ ...a11yRef.current, audioPlaying: true });
    };

    utterance.onend = () => {
      onChangeRef.current({ ...a11yRef.current, audioPlaying: false });
    };

    utterance.onerror = (event) => {
      // Ignore expected "interrupted" or "canceled" events triggered by stopSpeech
      if (event.error !== "canceled" && event.error !== "interrupted") {
        setSpeechError("Impossible de démarrer la lecture vocale.");
      }
      onChangeRef.current({ ...a11yRef.current, audioPlaying: false });
    };

    onChangeRef.current({ ...a11yRef.current, audioPlaying: true });
    window.speechSynthesis.speak(utterance);
  }, [audioScript]);

  const toggleAudio = useCallback(() => {
    if (a11yRef.current.audioPlaying) {
      stopSpeech();
    } else {
      startSpeech();
    }
  }, [startSpeech, stopSpeech]);

  // Stop speech cleanly if audioScript changes while playing or on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const prevScriptRef = useRef(audioScript);
  useEffect(() => {
    if (prevScriptRef.current !== audioScript) {
      prevScriptRef.current = audioScript;
      if (a11yRef.current.audioPlaying) {
        stopSpeech();
      }
    }
  }, [audioScript, stopSpeech]);

  // Global keyboard shortcuts: Alt+Z toggles Zen Mode, Escape closes popover
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey && event.key.toLowerCase() === "z") {
        event.preventDefault();
        const current = a11yRef.current;
        onChangeRef.current({ ...current, zenMode: !current.zenMode });
        return;
      }
      if (event.key === "Escape" && isOpen) {
        event.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Click outside to close popover
  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [isOpen]);

  const toggleFlag = (
    key: Exclude<keyof AccessibilityState, "audioPlaying">
  ) => {
    onChange({
      ...a11y,
      [key]: !a11y[key],
    });
  };

  const handleReset = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeechError(null);
    onChange({ ...DEFAULT_A11Y_STATE });
  };

  const activeCount = [
    a11y.zenMode,
    a11y.audioPlaying,
    a11y.dyslexiaFont,
    a11y.largeText,
    a11y.highContrast,
    a11y.reducedMotion,
  ].filter(Boolean).length;

  return (
    <div
      ref={containerRef}
      className="fixed bottom-5 left-5 z-40 flex flex-col items-start"
    >
      {/* Expandable Popover Panel */}
      {isOpen && (
        <div
          id="chameleon-access-panel"
          role="region"
          aria-label="Panneau d'accessibilité Caméléon Access WCAG AAA"
          className="hc-card mb-3 w-[340px] max-w-[calc(100vw-2.5rem)] border-2 border-[#001018] bg-white shadow-[0_20px_50px_-12px_rgba(0,16,24,0.32)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-[#EFF1F3] bg-[#001018] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3643BA]">
                <Accessibility className="h-4 w-4 text-white" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider">
                  Caméléon Access
                </p>
                <p className="text-[11px] text-[#E3E6FC]">
                  Confort universel • WCAG AAA
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label="Fermer le panneau Caméléon Access"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* 6 Adaptive Controls */}
          <div className="max-h-[calc(100vh-140px)] space-y-1.5 overflow-y-auto p-3">
            {/* 1. Mode Zen (Anti-surcharge cognitive) */}
            <button
              type="button"
              role="switch"
              aria-checked={a11y.zenMode}
              aria-pressed={a11y.zenMode}
              onClick={() => toggleFlag("zenMode")}
              className={cn(
                "flex w-full items-center justify-between gap-3 border p-3 text-left transition-colors",
                a11y.zenMode
                  ? "border-[#3643BA] bg-[#E3E6FC]/55"
                  : "border-[#D9DDE1] bg-white hover:bg-[#F5F4F5]"
              )}
            >
              <div className="flex items-start gap-2.5">
                <Sparkles
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    a11y.zenMode ? "text-[#3643BA]" : "text-[#344450]"
                  )}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-extrabold text-[#001018]">
                    Mode Zen (Anti-surcharge)
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#595959]">
                    Simplifie la fiche en 3 blocs essentiels ultra-clairs.
                  </p>
                </div>
              </div>
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  a11y.zenMode ? "bg-[#3643BA]" : "bg-[#D9DDE1]"
                )}
              >
                <span
                  className={cn(
                    "h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                    a11y.zenMode ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </span>
            </button>

            {/* 2. Synthèse Audio Narrative (Web Speech API) */}
            <div
              className={cn(
                "border p-3 transition-colors",
                a11y.audioPlaying
                  ? "border-[#02BE8A] bg-[#E6F9F3]/75"
                  : "border-[#D9DDE1] bg-[#F5F4F5]/70"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  {a11y.audioPlaying ? (
                    <Volume2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#006F43]"
                      aria-hidden="true"
                    />
                  ) : (
                    <VolumeX
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#344450]"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <p className="text-xs font-extrabold text-[#001018]">
                      Synthèse Audio Narrative
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#595959]">
                      {productName} • Profil {levelLabel}
                    </p>
                  </div>
                </div>

                {/* Animated soundwave when playing */}
                {a11y.audioPlaying && (
                  <div
                    className="flex h-5 items-end gap-0.5 px-1"
                    aria-label="Lecture audio en cours"
                    role="status"
                  >
                    <span className="h-2.5 w-1 animate-bounce rounded-full bg-[#02BE8A] [animation-delay:0ms]" />
                    <span className="h-4 w-1 animate-bounce rounded-full bg-[#006F43] [animation-delay:120ms]" />
                    <span className="h-3 w-1 animate-bounce rounded-full bg-[#02BE8A] [animation-delay:240ms]" />
                    <span className="h-5 w-1 animate-bounce rounded-full bg-[#3643BA] [animation-delay:80ms]" />
                  </div>
                )}
              </div>

              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleAudio}
                  disabled={!speechSupported}
                  aria-pressed={a11y.audioPlaying}
                  className={cn(
                    "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                    a11y.audioPlaying
                      ? "bg-[#D70321] text-white hover:bg-[#AB0009]"
                      : "bg-[#3643BA] text-white hover:bg-[#313DAA]"
                  )}
                >
                  {a11y.audioPlaying ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Arrêter la lecture</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Écouter le résumé adapté</span>
                    </>
                  )}
                </button>
              </div>

              {!speechSupported && (
                <p className="mt-2 text-[11px] font-medium text-[#AB0009]">
                  Synthèse vocale non disponible sur ce navigateur.
                </p>
              )}
              {speechError && (
                <p className="mt-2 text-[11px] font-medium text-[#AB0009]">
                  {speechError}
                </p>
              )}
            </div>

            {/* 3. Police Dyslexie */}
            <button
              type="button"
              role="switch"
              aria-checked={a11y.dyslexiaFont}
              aria-pressed={a11y.dyslexiaFont}
              onClick={() => toggleFlag("dyslexiaFont")}
              className={cn(
                "flex w-full items-center justify-between gap-3 border p-3 text-left transition-colors",
                a11y.dyslexiaFont
                  ? "border-[#3643BA] bg-[#E3E6FC]/55"
                  : "border-[#D9DDE1] bg-white hover:bg-[#F5F4F5]"
              )}
            >
              <div className="flex items-start gap-2.5">
                <Type
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    a11y.dyslexiaFont ? "text-[#3643BA]" : "text-[#344450]"
                  )}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-extrabold text-[#001018]">
                    Police Dyslexie
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#595959]">
                    Atkinson Hyperlegible + espacement renforcé
                  </p>
                </div>
              </div>
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  a11y.dyslexiaFont ? "bg-[#3643BA]" : "bg-[#D9DDE1]"
                )}
              >
                <span
                  className={cn(
                    "h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                    a11y.dyslexiaFont ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </span>
            </button>

            {/* 4. Texte Agrandi (+18%) */}
            <button
              type="button"
              role="switch"
              aria-checked={a11y.largeText}
              aria-pressed={a11y.largeText}
              onClick={() => toggleFlag("largeText")}
              className={cn(
                "flex w-full items-center justify-between gap-3 border p-3 text-left transition-colors",
                a11y.largeText
                  ? "border-[#3643BA] bg-[#E3E6FC]/55"
                  : "border-[#D9DDE1] bg-white hover:bg-[#F5F4F5]"
              )}
            >
              <div className="flex items-start gap-2.5">
                <Eye
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    a11y.largeText ? "text-[#3643BA]" : "text-[#344450]"
                  )}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-extrabold text-[#001018]">
                    Texte Agrandi (+18%)
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#595959]">
                    Confort de lecture agrandi sur toute la fiche
                  </p>
                </div>
              </div>
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  a11y.largeText ? "bg-[#3643BA]" : "bg-[#D9DDE1]"
                )}
              >
                <span
                  className={cn(
                    "h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                    a11y.largeText ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </span>
            </button>

            {/* 5. Contraste Élevé (WCAG AAA) */}
            <button
              type="button"
              role="switch"
              aria-checked={a11y.highContrast}
              aria-pressed={a11y.highContrast}
              onClick={() => toggleFlag("highContrast")}
              className={cn(
                "flex w-full items-center justify-between gap-3 border p-3 text-left transition-colors",
                a11y.highContrast
                  ? "border-[#001018] bg-[#E3E6FC]/55"
                  : "border-[#D9DDE1] bg-white hover:bg-[#F5F4F5]"
              )}
            >
              <div className="flex items-start gap-2.5">
                <Contrast
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    a11y.highContrast ? "text-[#001018]" : "text-[#344450]"
                  )}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-extrabold text-[#001018]">
                    Contraste Élevé (WCAG AAA)
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#595959]">
                    Noir pur, blanc pur &amp; bordures haute lisibilité
                  </p>
                </div>
              </div>
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  a11y.highContrast ? "bg-[#001018]" : "bg-[#D9DDE1]"
                )}
              >
                <span
                  className={cn(
                    "h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                    a11y.highContrast ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </span>
            </button>

            {/* 6. Réduire les animations */}
            <button
              type="button"
              role="switch"
              aria-checked={a11y.reducedMotion}
              aria-pressed={a11y.reducedMotion}
              onClick={() => toggleFlag("reducedMotion")}
              className={cn(
                "flex w-full items-center justify-between gap-3 border p-3 text-left transition-colors",
                a11y.reducedMotion
                  ? "border-[#3643BA] bg-[#E3E6FC]/55"
                  : "border-[#D9DDE1] bg-white hover:bg-[#F5F4F5]"
              )}
            >
              <div className="flex items-start gap-2.5">
                <PauseCircle
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    a11y.reducedMotion ? "text-[#3643BA]" : "text-[#344450]"
                  )}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-extrabold text-[#001018]">
                    Réduire les animations
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#595959]">
                    Supprime les transitions &amp; mouvements visuels
                  </p>
                </div>
              </div>
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  a11y.reducedMotion ? "bg-[#3643BA]" : "bg-[#D9DDE1]"
                )}
              >
                <span
                  className={cn(
                    "h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                    a11y.reducedMotion ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </span>
            </button>
          </div>

          {/* Footer: Reset + Keyboard shortcut hint */}
          <div className="flex items-center justify-between gap-2 border-t border-[#EFF1F3] bg-[#F5F4F5] px-4 py-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#595959]">
              <Keyboard className="h-3.5 w-3.5 text-[#3643BA]" aria-hidden="true" />
              <span>
                <kbd className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#001018] shadow-xs">
                  Alt+Z
                </kbd>{" "}
                Mode Zen
              </span>
            </span>

            <button
              type="button"
              onClick={handleReset}
              disabled={activeCount === 0}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D9DDE1] bg-white px-3 py-1 text-xs font-bold text-[#001018] transition-colors hover:border-[#3643BA] hover:text-[#3643BA] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Réinitialiser</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Bottom-Left WCAG AAA Trigger Pill */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="chameleon-access-panel"
        aria-label={`Ouvrir les options d'accessibilité Caméléon Access${activeCount > 0 ? ` (${activeCount} modes actifs)` : ""}`}
        className={cn(
          "inline-flex items-center gap-2.5 rounded-full border-2 px-4 py-3 text-xs font-extrabold shadow-[0_10px_28px_-6px_rgba(0,16,24,0.32)] transition-all",
          isOpen
            ? "border-[#3643BA] bg-[#001018] text-white"
            : "border-[#001018] bg-white text-[#001018] hover:border-[#3643BA] hover:bg-[#F5F4F5]"
        )}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#3643BA] text-white">
          <Accessibility className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="tracking-tight">Caméléon Access</span>
        {a11y.audioPlaying && (
          <span
            className="inline-flex items-center gap-1 rounded-full bg-[#02BE8A] px-2 py-0.5 text-[10px] font-extrabold text-[#001018]"
            aria-label="Audio actif"
          >
            <Volume2 className="h-3 w-3" aria-hidden="true" />
            Audio
          </span>
        )}
        {activeCount > 0 && !a11y.audioPlaying && (
          <span className="rounded-full bg-[#3643BA] px-2 py-0.5 text-[10px] font-extrabold text-white">
            {activeCount}
          </span>
        )}
      </button>
    </div>
  );
}

export default ChameleonAccessBar;
