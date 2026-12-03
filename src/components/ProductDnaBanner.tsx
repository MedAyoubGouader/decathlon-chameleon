"use client";

import React, { useState } from "react";
import {
  Dna,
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
  { id: "beginner", label: "Débutant", hint: "Simple & rassurant" },
  { id: "intermediate", label: "Intermédiaire", hint: "Équilibré & pratique" },
  { id: "expert", label: "Expert", hint: "Specs & ingénierie" },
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

  return (
    <section
      aria-label="Moteur Caméléon Product DNA et Niveau d'expertise"
      className={cn(
        "border-b transition-colors",
        dna.isDarkCockpit && !zenMode
          ? "border-[#1A2A34] bg-[#142129] text-white"
          : "border-[#D9DDE1] bg-[#F7F8F9] text-[#001018]"
      )}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Computed Product DNA Telemetry */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold tracking-wide",
              dna.isDarkCockpit && !zenMode
                ? "bg-[#3643BA] text-white"
                : "bg-[#E3E6FC] text-[#3643BA]"
            )}
          >
            <Dna className="h-3.5 w-3.5" />
            <span>{dna.layoutModeLabel}</span>
          </div>

          {!zenMode && (
            <>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 text-xs font-semibold",
                  dna.isDarkCockpit ? "text-[#D9DDE1]" : "text-[#344450]"
                )}
              >
                <span>Indice technicité :</span>
                <strong className="font-extrabold tabular-nums">
                  {dna.complexityScore}/100
                </strong>
              </span>

              {dna.prunedNoiseCount > 0 && (
                <button
                  type="button"
                  onClick={() => setShowDnaDetails((v) => !v)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer",
                    dna.isDarkCockpit
                      ? "bg-[#02BE8A]/15 text-[#02BE8A] hover:bg-[#02BE8A]/25"
                      : "bg-[#E6F8F2] text-[#006F43] hover:bg-[#CFF3E6]"
                  )}
                  aria-expanded={showDnaDetails}
                >
                  <Filter className="h-3 w-3" />
                  <span>
                    {dna.prunedNoiseCount} champs &laquo; non concerné &raquo; filtrés
                  </span>
                  {showDnaDetails ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              )}
            </>
          )}
        </div>

        {/* Right: Real-time AI Expertise Level Switcher + Audio button */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <SlidersHorizontal
              className={cn(
                "h-3.5 w-3.5",
                dna.isDarkCockpit && !zenMode ? "text-[#FFCD4E]" : "text-[#3643BA]"
              )}
            />
            <span
              className={cn(
                "hidden sm:inline",
                dna.isDarkCockpit && !zenMode ? "text-[#D9DDE1]" : "text-[#344450]"
              )}
            >
              Discours IA :
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label="Choisir votre niveau sportif pour adapter la description"
            className={cn(
              "inline-flex rounded-full p-0.5",
              dna.isDarkCockpit && !zenMode
                ? "bg-[#1A2A34] border border-[#344450]"
                : "bg-white border border-[#D9DDE1]"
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
                    "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer",
                    active
                      ? "bg-[#3643BA] text-white shadow-xs"
                      : dna.isDarkCockpit && !zenMode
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
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer",
              audioPlaying
                ? "bg-[#D70321] text-white"
                : dna.isDarkCockpit && !zenMode
                  ? "bg-white/10 text-white hover:bg-white/20"
                  : "bg-white border border-[#D9DDE1] text-[#001018] hover:border-[#3643BA] hover:text-[#3643BA]"
            )}
            title="Écouter le résumé audio adapté à votre niveau"
          >
            {audioPlaying ? (
              <>
                <Square className="h-3 w-3 fill-current" />
                <span>Stop audio</span>
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Résumé audio</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Product DNA Engineering Drawer (great for jury demo!) */}
      {showDnaDetails && !zenMode && (
        <div
          className={cn(
            "border-t px-4 py-3 text-xs sm:px-6",
            dna.isDarkCockpit
              ? "border-[#1A2A34] bg-[#0E181F] text-[#D9DDE1]"
              : "border-[#D9DDE1] bg-white text-[#344450]"
          )}
        >
          <div className="mx-auto grid max-w-7xl gap-3 md:grid-cols-3">
            <div>
              <p className="font-bold uppercase tracking-wider text-[#02BE8A]">
                Pourquoi cette interface ?
              </p>
              <p className="mt-1 leading-relaxed">{dna.layoutRationale}</p>
            </div>
            <div>
              <p className="font-bold uppercase tracking-wider text-[#FFCD4E]">
                Modules activés dynamiquement
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {dna.activeModules.map((m) => (
                  <span
                    key={m}
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                      dna.isDarkCockpit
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
              <p className="font-bold uppercase tracking-wider text-[#D70321]">
                Bruit JSON éliminé automatiquement
              </p>
              <p className="mt-1 opacity-90">
                Champs inutiles masqués pour éviter la surcharge :{" "}
                <span className="font-mono text-[11px]">
                  {dna.prunedFieldsSample.join(", ")}
                </span>
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
