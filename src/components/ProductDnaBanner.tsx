"use client";

import React, { useState } from "react";
import {
  Layers,
  SlidersHorizontal,
  Filter,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Volume2,
  Square,
} from "lucide-react";
import type { ExpertiseLevel, SmartProduct } from "@/types/product";
import { cn } from "@/lib/cn";

interface ProductDnaBannerProps {
  product: SmartProduct;
  level: ExpertiseLevel;
  onChangeLevel: (level: ExpertiseLevel) => void;
  zenMode: boolean;
  audioPlaying: boolean;
  onToggleAudio: () => void;
}

const LEVELS: Array<{ id: ExpertiseLevel; label: string; hint: string }> = [
  { id: "beginner", label: "Débutant", hint: "Simple et clair" },
  { id: "intermediate", label: "Intermédiaire", hint: "Équilibré et pratique" },
  { id: "expert", label: "Expert", hint: "Détails techniques avancés" },
];

export function ProductDnaBanner({
  product,
  level,
  onChangeLevel,
  zenMode,
  audioPlaying,
  onToggleAudio,
}: ProductDnaBannerProps) {
  const [showDnaDetails, setShowDnaDetails] = useState(false);
  const { dna } = product;
  const dark = dna.isDarkCockpit && !zenMode;

  return (
    <section
      aria-label="Personnalisation de la fiche produit"
      className={cn(
        "border-b transition-colors",
        dark
          ? "border-[#1E2E39] bg-[#142129] text-white"
          : "border-[#D9DDE1] bg-[#F7F8F9] text-[#001018]"
      )}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-2 sm:px-6">
        {/* Left: Adaptive View Mode & Smart Filtering */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowDnaDetails((v) => !v)}
            aria-expanded={showDnaDetails}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide transition-colors cursor-pointer",
              dark
                ? "bg-[#3643BA] text-white hover:bg-[#313DAA]"
                : "bg-[#E3E6FC] text-[#3643BA] hover:bg-[#D5DAFB]"
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Vue {dna.layoutModeLabel}</span>
            {showDnaDetails ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </button>

          {!zenMode && dna.prunedNoiseCount > 0 && (
            <button
              type="button"
              onClick={() => setShowDnaDetails((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer",
                dark
                  ? "bg-[#02BE8A]/15 text-[#02BE8A] hover:bg-[#02BE8A]/25"
                  : "bg-[#E6F8F2] text-[#006F43] hover:bg-[#CFF3E6]"
              )}
            >
              <Filter className="h-3 w-3" />
              <span>
                Fiche épurée • {dna.prunedNoiseCount} infos hors sujet masquées
              </span>
            </button>
          )}
        </div>

        {/* Right: Single-Row Sport Level Switcher + Audio */}
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 text-[11px] font-bold sm:flex">
            <SlidersHorizontal
              className={cn(
                "h-3.5 w-3.5",
                dark ? "text-[#FFCD4E]" : "text-[#3643BA]"
              )}
            />
            <span className={dark ? "text-[#D9DDE1]" : "text-[#344450]"}>
              Votre niveau :
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Adapter la fiche à votre niveau sportif"
            className={cn(
              "inline-flex rounded-full p-0.5",
              dark
                ? "border border-[#344450] bg-[#1A2A34]"
                : "border border-[#D9DDE1] bg-white"
            )}
          >
            {LEVELS.map((item) => {
              const active = level === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChangeLevel(item.id)}
                  title={item.hint}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-all cursor-pointer",
                    active
                      ? "bg-[#3643BA] text-white shadow-xs"
                      : dark
                        ? "text-[#D9DDE1] hover:text-white"
                        : "text-[#344450] hover:text-[#3643BA]"
                  )}
                >
                  {active && <Sparkles className="h-3 w-3 text-[#FFCD4E]" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleAudio}
            aria-pressed={audioPlaying}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer",
              audioPlaying
                ? "bg-[#D70321] text-white"
                : dark
                  ? "bg-white/10 text-white hover:bg-white/20"
                  : "border border-[#D9DDE1] bg-white text-[#001018] hover:border-[#3643BA] hover:text-[#3643BA]"
            )}
            title="Écouter le résumé audio adapté à votre niveau"
          >
            {audioPlaying ? (
              <>
                <Square className="h-3 w-3 fill-current" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Écouter</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Smart Adaptation Transparency Drawer */}
      {showDnaDetails && !zenMode && (
        <div
          className={cn(
            "border-t px-4 py-3 text-xs sm:px-6",
            dark
              ? "border-[#1A2A34] bg-[#0E181F] text-[#D9DDE1]"
              : "border-[#D9DDE1] bg-white text-[#344450]"
          )}
        >
          <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
            <div>
              <p className="font-bold uppercase tracking-wider text-[#02BE8A]">
                Interface adaptée à ce produit
              </p>
              <p className="mt-1 leading-relaxed">{dna.layoutRationale}</p>
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-[#FFCD4E]">
                Outils activés pour vous aider
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {dna.activeModules.map((m) => (
                  <span
                    key={m}
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                      dark
                        ? "bg-[#1A2A34] text-white"
                        : "bg-[#F5F4F5] text-[#001018]"
                    )}
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-[#02BE8A]">
                Caractéristiques non pertinentes masquées
              </p>
              <p className="mt-1 opacity-90">
                {dna.prunedNoiseCount > 0
                  ? `Nous avons automatiquement masqué ${dna.prunedNoiseCount} lignes « non concerné » (${dna.prunedFieldsSample.slice(0, 4).join(", ")}…) pour garder uniquement l'essentiel.`
                  : "Toutes les caractéristiques de cet article sont pertinentes et affichées."}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
