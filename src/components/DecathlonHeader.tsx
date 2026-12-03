"use client";

import React from "react";
import {
  Sparkles,
  ShoppingBag,
  ShieldCheck,
  Layers,
  Bike,
  Footprints,
  Tent,
} from "lucide-react";
import type { SmartProduct } from "@/types/product";
import { cn } from "@/lib/cn";

interface DecathlonHeaderProps {
  products: SmartProduct[];
  activeSlug: string;
  onSelectProduct: (slug: string) => void;
  cartCount: number;
  cartTotal: number;
  onOpenCopilot: () => void;
  zenMode: boolean;
}

function getArchetypeIcon(archetype: SmartProduct["dna"]["archetype"]) {
  if (archetype === "pro-tech-bike") return Bike;
  if (archetype === "outdoor-basecamp") return Tent;
  return Footprints;
}

export function DecathlonHeader({
  products,
  activeSlug,
  onSelectProduct,
  cartCount,
  cartTotal,
  onOpenCopilot,
  zenMode,
}: DecathlonHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#D9DDE1] bg-white/95 backdrop-blur-md">
      {/* Decathlon Crimson Commercial Promo Strip (hidden in Zen Mode) */}
      {!zenMode && (
        <div className="bg-[#D70321] px-4 py-1.5 text-center text-xs font-semibold tracking-wide text-white">
          <span className="inline-flex flex-wrap items-center justify-center gap-2">
            <span>🔥 OFFRE PANOPLIE : -15 % sur les accessoires adaptés à votre terrain</span>
            <span className="hidden opacity-60 sm:inline">•</span>
            <span className="hidden items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" />
              Nuit de l&apos;Info 2026 × Decathlon Digital
            </span>
          </span>
        </div>
      )}

      {/* Main Vitamin Play Navigation Bar */}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Official Decathlon L'Orbit Inspired Logo Mark */}
        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-2.5"
            aria-label="Decathlon Morph — Smart Description"
          >
            <svg
              width="34"
              height="34"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="40" height="40" rx="8" fill="#3643BA" />
              <path
                d="M11 26.5C11 19.5 16.5 13 24.5 13C28 13 30.5 14.8 30.5 17.8C30.5 22.8 24.2 27.5 16.5 27.5C13.6 27.5 11.8 26.9 11 26.5Z"
                stroke="#FFFFFF"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="24.5" cy="18.2" r="2.6" fill="#FFCD4E" />
            </svg>
            <div className="leading-none">
              <div className="flex items-center gap-1.5">
                <span className="font-[family-name:var(--font-jakarta)] text-lg font-extrabold tracking-tight text-[#3643BA]">
                  DECATHLON
                </span>
                <span className="rounded-full bg-[#E3E6FC] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#3643BA]">
                  MORPH
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-[#595959]">
                Smart Description Caméléon
              </p>
            </div>
          </div>
        </div>

        {/* Center: Instant Chameleon Product Switcher */}
        <nav
          aria-label="Sélecteur de produit Caméléon"
          className="order-3 flex w-full items-center gap-1.5 overflow-x-auto pb-0.5 lg:order-2 lg:w-auto lg:pb-0"
        >
          <span className="mr-1 hidden items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#687787] xl:inline-flex">
            <Layers className="h-3.5 w-3.5 text-[#3643BA]" />
            Tester le Morphing :
          </span>
          {products.map((p) => {
            const Icon = getArchetypeIcon(p.dna.archetype);
            const isActive = p.slug === activeSlug;
            const shortLabel =
              p.dna.archetype === "pro-tech-bike"
                ? "Vélo Gravel Van Rysel"
                : p.dna.archetype === "essential-textile"
                  ? "Chaussettes RS 100"
                  : "Tente Quechua 2s";
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => onSelectProduct(p.slug)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition-all cursor-pointer",
                  isActive
                    ? "bg-[#3643BA] text-white shadow-sm ring-2 ring-[#3643BA]/20"
                    : "bg-[#F5F4F5] text-[#1A2A34] hover:bg-[#E3E6FC] hover:text-[#3643BA]"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{shortLabel}</span>
                {p.isOfficialJson ? (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[9px] font-extrabold uppercase",
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-white text-[#3643BA]"
                    )}
                  >
                    JSON
                  </span>
                ) : (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[9px] font-extrabold uppercase",
                      isActive
                        ? "bg-[#02BE8A] text-[#001018]"
                        : "bg-[#E6F8F2] text-[#006F43]"
                    )}
                  >
                    +Bonus
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions: Co-Pilot & Cart */}
        <div className="order-2 flex items-center gap-2 lg:order-3">
          <button
            type="button"
            onClick={onOpenCopilot}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#3643BA] bg-[#E3E6FC] px-3.5 py-2 text-xs font-bold text-[#3643BA] transition-colors hover:bg-[#3643BA] hover:text-white cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Co-Pilot IA</span>
          </button>

          <div
            className="inline-flex items-center gap-2 rounded-full bg-[#F5F4F5] px-3.5 py-2 text-xs font-bold text-[#001018]"
            aria-label={`Panier : ${cartCount} articles pour ${cartTotal.toFixed(2)} euros`}
          >
            <div className="relative">
              <ShoppingBag className="h-4 w-4 text-[#3643BA]" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#D70321] text-[10px] font-extrabold text-white">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="tabular-nums">
              {cartTotal > 0 ? `${cartTotal.toFixed(2).replace(".", ",")} €` : "Panier"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
