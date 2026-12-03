"use client";

import React from "react";
import {
  SlidersHorizontal,
  Sparkles,
  Volume2,
  Square,
  ChevronRight,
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
  const dark = product.dna.isDarkCockpit && !zenMode;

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
        {/* Left: Clean Decathlon Breadcrumb */}
        <nav
          aria-label="Fil d'Ariane"
          className={cn(
            "flex items-center gap-1.5 text-xs font-medium",
            dark ? "text-[#D9DDE1]" : "text-[#595959]"
          )}
        >
          <span>Decathlon</span>
          <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
          <span className="font-bold uppercase tracking-wide">
            {product.brand}
          </span>
          <ChevronRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
          <span
            className={cn(
              "capitalize font-semibold",
              dark ? "text-white" : "text-[#001018]"
            )}
          >
            {product.natureLabel}
          </span>
        </nav>

        {/* Right: Single-Row Sport Level Switcher + Natural Studio Audio */}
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
    </section>
  );
}
