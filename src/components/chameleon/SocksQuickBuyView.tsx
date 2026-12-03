"use client";

import React, { useMemo, useState } from "react";
import {
  ShoppingBag,
  Star,
  Check,
  Leaf,
  Sparkles,
  ShieldCheck,
  Ruler,
  Droplets,
  Info,
  Zap,
  Award,
} from "lucide-react";
import type { SmartProduct, ExpertiseLevel } from "@/types/product";
import type { AccessibilityState } from "@/types/accessibility";
import { cn } from "@/lib/cn";
import { ProductGallery } from "./ProductGallery";

export interface SocksQuickBuyProps {
  product: SmartProduct;
  level: ExpertiseLevel;
  a11y: AccessibilityState;
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
  selectedSize: string;
  onSelectSize: (size: string) => void;
  lotMultiplier: number;
  onSetLotMultiplier: (n: number) => void;
  onAddToCart: (summary: string, total: number) => void;
}

type FootZoneId = "heel" | "toe" | "sole" | "cuff";

interface FootZoneInfo {
  id: FootZoneId;
  title: string;
  shortLabel: string;
  badge: string;
  beginner: string;
  intermediate: string;
  expert: string;
  metric: string;
}

const FOOT_ZONES: FootZoneInfo[] = [
  {
    id: "heel",
    title: "Talon renforcé",
    shortLabel: "Talon",
    badge: "Anti-usure",
    beginner:
      "Un tissage plus épais à l'arrière pour éviter les trous prématurés et protéger votre talon des frottements de la chaussure.",
    intermediate:
      "Zone talon renforcée en polyamide pour absorber les appuis répétés sur court ou au quotidien sans perte d'épaisseur.",
    expert:
      "Maille renforcée haute densité (coton peigné + polyamide haute ténacité) testée > 25 000 cycles Martindale sur zone de friction arrière.",
    metric: "Résistance abrasion ×2",
  },
  {
    id: "toe",
    title: "Pointe anti-frottement",
    shortLabel: "Pointe",
    badge: "Zéro ampoule",
    beginner:
      "Couture ultra-plate au niveau des orteils : vous ne sentez aucune gêne dans vos baskets, même en marchant toute la journée.",
    intermediate:
      "Pointe remmaillée finement pour éliminer les surépaisseurs lors des démarrages et freinages brusques.",
    expert:
      "Finition couture plate basse pression sur boîte à orteils, limitant les micro-cisaillements cutanés lors des appuis latéraux.",
    metric: "Couture plate confort",
  },
  {
    id: "sole",
    title: "Bouclette amortissante",
    shortLabel: "Bouclette",
    badge: "Coussin & Sueur",
    beginner:
      "Une semelle intérieure toute douce en bouclette coton qui amortit chaque pas et garde vos pieds au sec.",
    intermediate:
      "Semelle en bouclette éponge sous toute la voûte plantaire pour absorber la transpiration et adoucir les impacts répétés.",
    expert:
      "Tissage bouclette coton majoritaire (77%+) offrant un tampon hygrométrique efficace et une dispersion homogène des pressions plantaires.",
    metric: "Absorption +35% coton",
  },
  {
    id: "cuff",
    title: "Maintien élasthanne mi-mollet",
    shortLabel: "Mi-mollet",
    badge: "Ne glisse pas",
    beginner:
      "Un bord élastique doux qui tient parfaitement la chaussette en place sans jamais glisser dans la chaussure ni couper la circulation.",
    intermediate:
      "Tige mi-mollet + bande de maintien au médio-pied pour une stabilité optimale en mouvement.",
    expert:
      "Tricotage bord-côte enrichi en élasthanne (2%) + bande élastiquée médio-pied assurant une tenue constante sans compression excessive.",
    metric: "Élasthanne 2% calibré",
  },
];

const LOT_OPTIONS = [
  { multiplier: 1, discountPercent: 0, tag: "Essentiel" },
  { multiplier: 2, discountPercent: 10, tag: "-10% pack" },
  { multiplier: 3, discountPercent: 15, tag: "-15% meilleur prix" },
] as const;

const SIZE_FOOT_CM: Record<string, string> = {
  "35/38": "22,0 – 24,5 cm",
  "39/42": "25,0 – 27,0 cm",
  "43/46": "27,5 – 30,0 cm",
  "47/50": "30,5 – 32,5 cm",
};

function formatEuro(val: number): string {
  return `${val.toFixed(2).replace(".", ",")} €`;
}

export function SocksQuickBuyView({
  product,
  level,
  a11y,
  selectedModelId,
  onSelectModel,
  selectedSize,
  onSelectSize,
  lotMultiplier,
  onSetLotMultiplier,
  onAddToCart,
}: SocksQuickBuyProps) {
  const [activeZone, setActiveZone] = useState<FootZoneId>("sole");
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const activeVariant = useMemo(
    () =>
      product.variants.find((v) => v.modelId === selectedModelId) ??
      product.variants[0],
    [product.variants, selectedModelId]
  );

  const activeSku = useMemo(
    () =>
      activeVariant?.skus.find((s) => s.sizeLabel === selectedSize) ??
      activeVariant?.skus[0],
    [activeVariant, selectedSize]
  );

  const baseLotPrice = activeSku?.price ?? product.price;
  const pairsPerLot = activeSku?.itemQuantity ?? product.itemQuantity ?? 3;
  const safeMultiplier = lotMultiplier >= 3 ? 3 : lotMultiplier === 2 ? 2 : 1;

  const activeLotOption =
    LOT_OPTIONS.find((opt) => opt.multiplier === safeMultiplier) ??
    LOT_OPTIONS[0];

  const totalPairs = safeMultiplier * pairsPerLot;
  const grossTotal = baseLotPrice * safeMultiplier;
  const finalTotal = Number(
    (grossTotal * (1 - activeLotOption.discountPercent / 100)).toFixed(2)
  );
  const savingsEuro = Number((grossTotal - finalTotal).toFixed(2));
  const pricePerPair = finalTotal / totalPairs;

  const copy = product.adaptiveCopy[level];
  const selectedZoneObj =
    FOOT_ZONES.find((z) => z.id === activeZone) ?? FOOT_ZONES[2];

  const climate = product.climateImpact;
  const climateTotal = climate.totalKg > 0 ? climate.totalKg : 1.45;
  const prodPct = Math.round((climate.productionKg / climateTotal) * 100);
  const transportPct = Math.round((climate.transportKg / climateTotal) * 100);
  const usePct = Math.round((climate.useKg / climateTotal) * 100);
  const eolPct = Math.max(2, 100 - prodPct - transportPct - usePct);

  const handleQuickAdd = () => {
    const colorLabel = activeVariant?.colorName ?? "Standard";
    const sizeLabel = activeSku?.sizeLabel ?? selectedSize;
    const summary = `${product.name} (${colorLabel}, taille ${sizeLabel}) — ${safeMultiplier} lot${safeMultiplier > 1 ? "s" : ""} (${totalPairs} paires)`;
    onAddToCart(summary, finalTotal);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  // =========================================================================
  // ZEN MODE: Ultra-calm, anti-cognitive overload 3-block summary layout
  // =========================================================================
  if (a11y.zenMode) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col gap-6 py-2">
        {/* Bloc 1 : L'essentiel produit */}
        <section
          className="hc-card grid gap-6 rounded-none border border-[#D9DDE1] bg-white p-6 md:grid-cols-12"
          aria-label="Bloc 1 : Présentation essentielle du produit"
        >
          <div className="md:col-span-5">
            <ProductGallery
              images={activeVariant?.images ?? []}
              productName={product.name}
              badgeText={`LOT DE ${pairsPerLot}`}
              colorVariants={product.variants}
              selectedModelId={selectedModelId}
              onSelectModel={onSelectModel}
            />
          </div>
          <div className="flex flex-col justify-center gap-3 md:col-span-7">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#E3E6FC] px-3 py-1 text-xs font-bold text-[#3643BA]">
              Mode Zen actif • 3 blocs essentiels
            </span>
            <p className="text-xs font-bold tracking-wider text-[#595959] uppercase">
              {product.brand} • {product.natureLabel}
            </p>
            <h1 className="font-display text-2xl font-extrabold text-[#001018]">
              {product.name}
            </h1>
            <p className="text-base leading-relaxed text-[#344450]">
              {copy.summary}
            </p>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="text-3xl font-black text-[#001018]">
                {formatEuro(finalTotal)}
              </span>
              <span className="rounded-full bg-[#FFCD4E] px-3 py-1 text-sm font-extrabold text-[#001018]">
                {formatEuro(pricePerPair)} / paire
              </span>
            </div>
          </div>
        </section>

        {/* Bloc 2 : Choix rapide & Panier */}
        <section
          className="hc-card flex flex-col gap-5 rounded-none border border-[#D9DDE1] bg-white p-6"
          aria-label="Bloc 2 : Sélection de la pointure et quantité"
        >
          <h2 className="font-display text-lg font-extrabold text-[#001018]">
            1. Choisissez votre pointure et quantité
          </h2>
          <div className="flex flex-wrap gap-2">
            {(activeVariant?.skus ?? []).map((sku) => {
              const isSelected = sku.sizeLabel === selectedSize;
              return (
                <button
                  key={sku.skuId}
                  type="button"
                  onClick={() => onSelectSize(sku.sizeLabel)}
                  className={cn(
                    "min-w-[84px] rounded-none border-2 px-4 py-2.5 text-sm font-bold",
                    isSelected
                      ? "border-[#3643BA] bg-[#3643BA] text-white"
                      : "border-[#D9DDE1] bg-white text-[#001018] hover:border-[#3643BA]"
                  )}
                >
                  {sku.sizeLabel}
                </button>
              );
            })}
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {LOT_OPTIONS.map((opt) => {
              const isActive = opt.multiplier === safeMultiplier;
              const pairs = opt.multiplier * pairsPerLot;
              const price =
                baseLotPrice * opt.multiplier * (1 - opt.discountPercent / 100);
              return (
                <button
                  key={opt.multiplier}
                  type="button"
                  onClick={() => onSetLotMultiplier(opt.multiplier)}
                  className={cn(
                    "rounded-none border-2 p-3 text-left",
                    isActive
                      ? "border-[#3643BA] bg-[#E3E6FC]/50"
                      : "border-[#D9DDE1] bg-white"
                  )}
                >
                  <div className="text-sm font-extrabold text-[#001018]">
                    {opt.multiplier} lot{opt.multiplier > 1 ? "s" : ""} ({pairs}{" "}
                    paires)
                  </div>
                  <div className="text-xs font-bold text-[#3643BA]">
                    {formatEuro(price)} • {formatEuro(price / pairs)}/paire
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#3643BA] px-6 py-4 text-base font-extrabold text-white hover:bg-[#313DAA]"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {justAdded
              ? "Ajouté au panier !"
              : `Ajouter au panier — ${formatEuro(finalTotal)}`}
          </button>
        </section>

        {/* Bloc 3 : 3 points à retenir & transparence */}
        <section
          className="hc-card flex flex-col gap-4 rounded-none border border-[#D9DDE1] bg-[#F5F4F5] p-6"
          aria-label="Bloc 3 : Points essentiels à retenir"
        >
          <h2 className="font-display text-lg font-extrabold text-[#001018]">
            2. L&apos;essentiel en 3 points
          </h2>
          <ul className="flex flex-col gap-2.5">
            {copy.keyTakeaways.slice(0, 3).map((point, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm font-medium text-[#001018]"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#006F43]"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="rounded-none border-l-4 border-[#3643BA] bg-white p-3 text-sm text-[#344450]">
            <strong className="text-[#001018]">Transparence Decathlon :</strong>{" "}
            {copy.honestAlert} • Impact climat :{" "}
            <strong>
              {climateTotal.toFixed(2).replace(".", ",")} kg CO₂e
            </strong>{" "}
            (Éco-score {climate.ecoScore}).
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // STANDARD MODE: Warm, Bright, Ultra-Scannable 15-Second Quick-Buy Layout
  // =========================================================================
  return (
    <div className="flex flex-col gap-8">
      {/* Archetype 1 Identity Strip */}
      <div className="hc-card flex flex-wrap items-center justify-between gap-3 rounded-none border border-[#EFF1F3] bg-[#F5F4F5] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3643BA] px-3 py-1 text-xs font-extrabold tracking-wide text-white uppercase">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            Mode « Essentiel / Quick-Buy Confort »
          </span>
          <span className="text-xs font-semibold text-[#595959]">
            Parcours express 15 secondes • Complexité produit{" "}
            <strong className="text-[#001018]">
              {product.dna.complexityScore}/100
            </strong>
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-[#006F43]">
          <Leaf className="h-4 w-4" aria-hidden="true" />
          <span>
            Éco-score {climate.ecoScore} •{" "}
            {climateTotal.toFixed(2).replace(".", ",")} kg CO₂e
          </span>
        </div>
      </div>

      {/* Main 2-Column Retail Hero */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Crisp Vitamin Play Studio Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery
            images={activeVariant?.images ?? []}
            productName={product.name}
            badgeText={`LOT DE ${pairsPerLot} PAIRES`}
            isDark={false}
            colorVariants={product.variants}
            selectedModelId={selectedModelId}
            onSelectModel={onSelectModel}
            archetype={product.dna.archetype}
            level={level}
            reducedMotion={a11y.reducedMotion}
            zenMode={a11y.zenMode}
          />
        </div>

        {/* Right: Ultra-Scannable Quick-Buy Decision Column */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          {/* Header: Brand + Rating + Adaptive Copy */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#E3E6FC] px-2.5 py-0.5 text-xs font-extrabold tracking-wider text-[#3643BA] uppercase">
                  {product.brand}
                </span>
                <span className="text-xs font-semibold text-[#595959]">
                  {product.natureLabel}
                </span>
              </div>
              <div
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#001018]"
                aria-label={`Note ${product.rating} sur 5 basée sur ${product.reviewCount} avis`}
              >
                <Star
                  className="h-4 w-4 fill-[#FFCD4E] text-[#E5A500]"
                  aria-hidden="true"
                />
                <span>{product.rating.toFixed(1).replace(".", ",")}</span>
                <span className="text-xs font-medium text-[#595959]">
                  ({product.reviewCount.toLocaleString("fr-FR")} avis)
                </span>
              </div>
            </div>

            <h1 className="font-display text-2xl leading-tight font-extrabold text-[#001018] sm:text-3xl">
              {product.name}
            </h1>
            <p className="text-sm font-bold text-[#3643BA]">{copy.headline}</p>
            <p className="text-sm leading-relaxed text-[#344450]">
              {copy.summary}
            </p>
          </div>

          {/* Decathlon Gold Price & Live Per-Pair Highlight */}
          <div className="hc-card flex flex-wrap items-center justify-between gap-4 rounded-none border border-[#D9DDE1] bg-white p-4">
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-3xl font-black tracking-tight text-[#001018] tabular-nums">
                  {formatEuro(finalTotal)}
                </span>
                {savingsEuro > 0 && (
                  <span className="text-sm font-semibold text-[#687787] line-through tabular-nums">
                    {formatEuro(grossTotal)}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs font-medium text-[#595959]">
                Pour {safeMultiplier} lot{safeMultiplier > 1 ? "s" : ""} (
                {totalPairs} paires au total)
              </p>
            </div>

            {/* Gold Price-Per-Pair Highlight */}
            <div className="flex flex-col items-end gap-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCD4E] px-3.5 py-1.5 text-sm font-black text-[#001018] shadow-xs tabular-nums">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                {formatEuro(pricePerPair)} / paire
              </span>
              {savingsEuro > 0 && (
                <span className="text-xs font-extrabold text-[#006F43]">
                  Vous économisez {formatEuro(savingsEuro)} (-
                  {activeLotOption.discountPercent}%)
                </span>
              )}
            </div>
          </div>

          {/* Dynamic Lot Calculator */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold tracking-wider text-[#001018] uppercase">
                Calculateur de lots malin
              </span>
              <span className="text-xs font-semibold text-[#006F43]">
                Plus vous équipez votre tiroir, moins la paire coûte !
              </span>
            </div>
            <div
              className="grid grid-cols-3 gap-2.5"
              role="radiogroup"
              aria-label="Sélection du nombre de lots"
            >
              {LOT_OPTIONS.map((opt) => {
                const isSelected = opt.multiplier === safeMultiplier;
                const pairs = opt.multiplier * pairsPerLot;
                const optTotal =
                  baseLotPrice *
                  opt.multiplier *
                  (1 - opt.discountPercent / 100);
                const optPerPair = optTotal / pairs;
                return (
                  <button
                    key={opt.multiplier}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSetLotMultiplier(opt.multiplier)}
                    className={cn(
                      "hc-card relative flex flex-col items-start justify-between rounded-none border-2 p-3 text-left transition-all",
                      isSelected
                        ? "border-[#3643BA] bg-[#E3E6FC]/55 shadow-xs"
                        : "border-[#D9DDE1] bg-white hover:border-[#3643BA]/60"
                    )}
                  >
                    {opt.discountPercent > 0 && (
                      <span
                        className={cn(
                          "mb-1.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-black uppercase",
                          opt.multiplier === 3
                            ? "bg-[#FFCD4E] text-[#001018]"
                            : "bg-[#02BE8A]/20 text-[#006F43]"
                        )}
                      >
                        -{opt.discountPercent}% pack
                      </span>
                    )}
                    <span className="text-sm font-extrabold text-[#001018]">
                      {opt.multiplier} lot{opt.multiplier > 1 ? "s" : ""}
                    </span>
                    <span className="text-xs font-medium text-[#595959]">
                      {pairs} paires
                    </span>
                    <div className="mt-2 flex w-full items-baseline justify-between border-t border-[#EFF1F3] pt-1.5">
                      <span className="text-sm font-black text-[#3643BA] tabular-nums">
                        {formatEuro(optTotal)}
                      </span>
                      <span className="text-[11px] font-bold text-[#595959] tabular-nums">
                        {formatEuro(optPerPair)}/p
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Smart Shoe-Size Selector & Helper */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold tracking-wider text-[#001018] uppercase">
                Pointure :{" "}
                <span className="text-[#3643BA]">{selectedSize}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#595959]">
                <Ruler className="h-3.5 w-3.5 text-[#3643BA]" aria-hidden="true" />
                {SIZE_FOOT_CM[selectedSize]
                  ? `Pied ${SIZE_FOOT_CM[selectedSize]}`
                  : "Guide pointure inclus"}
              </span>
            </div>

            <div
              className="grid grid-cols-3 gap-2 sm:grid-cols-4"
              role="radiogroup"
              aria-label="Choix de la pointure"
            >
              {(activeVariant?.skus ?? []).map((sku) => {
                const isSelected = sku.sizeLabel === selectedSize;
                const oos = !sku.availableOnline;
                return (
                  <button
                    key={sku.skuId}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectSize(sku.sizeLabel)}
                    className={cn(
                      "flex flex-col items-center justify-center rounded-none border-2 px-3 py-2.5 transition-all",
                      oos && "vp-size-oos opacity-65",
                      isSelected
                        ? "border-[#3643BA] bg-[#3643BA] text-white"
                        : "border-[#D9DDE1] bg-white text-[#001018] hover:border-[#3643BA]"
                    )}
                  >
                    <span className="text-sm font-extrabold">
                      {sku.sizeLabel}
                    </span>
                    {SIZE_FOOT_CM[sku.sizeLabel] && (
                      <span
                        className={cn(
                          "text-[10px] font-medium",
                          isSelected ? "text-[#E3E6FC]" : "text-[#687787]"
                        )}
                      >
                        {SIZE_FOOT_CM[sku.sizeLabel]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <p className="flex items-start gap-2 rounded-none bg-[#F5F4F5] px-3 py-2 text-xs text-[#344450]">
              <Info
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3643BA]"
                aria-hidden="true"
              />
              <span>
                <strong>Astuce pointure :</strong> entre deux tailles (ex. 42,5),
                prenez le dessus (43/46) pour garder un confort optimal après
                lavage à 40°C.
              </span>
            </p>
          </div>

          {/* Primary Quick-Add Cobalt Pill CTA */}
          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleQuickAdd}
              className={cn(
                "inline-flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-4 text-base font-extrabold text-white shadow-sm transition-colors",
                justAdded
                  ? "bg-[#006F43]"
                  : "bg-[#3643BA] hover:bg-[#313DAA] active:bg-[#262F82]"
              )}
            >
              {justAdded ? (
                <>
                  <Check className="h-5 w-5" aria-hidden="true" />
                  <span>Ajouté au panier !</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                  <span>
                    Ajouter {totalPairs} paires au panier —{" "}
                    {formatEuro(finalTotal)}
                  </span>
                </>
              )}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#595959]">
              <span className="inline-flex items-center gap-1.5 text-[#006F43]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                En stock • Retrait 1h gratuit en magasin
              </span>
              <span>Garantie {product.secondLife.warrantyHeadline}</span>
            </div>
          </div>

          {/* Honest Decathlon Voice Box */}
          <div className="hc-card rounded-none border-l-4 border-[#FFCD4E] bg-[#FFFBEB] p-3.5 text-xs leading-relaxed text-[#1A2A34]">
            <strong className="font-extrabold text-[#001018]">
              L&apos;avis honnête Decathlon :
            </strong>{" "}
            {copy.honestAlert}
          </div>
        </div>
      </div>

      {/* Interactive Modules Row: Foot Anatomy SVG + Real Carbon Impact & Care */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Module A: Interactive Foot Anatomy & Comfort SVG Diagram */}
        <section
          className="hc-card flex flex-col justify-between gap-5 rounded-none border border-[#D9DDE1] bg-white p-5 sm:p-6 lg:col-span-7"
          aria-label="Anatomie interactive du confort chaussette"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-extrabold tracking-wider text-[#3643BA] uppercase">
                Anatomie Confort Interactive
              </span>
              <h2 className="font-display text-lg font-extrabold text-[#001018]">
                Où agissent les renforts ?
              </h2>
            </div>
            <span className="rounded-full bg-[#E3E6FC] px-3 py-1 text-xs font-bold text-[#171C4F]">
              Niveau :{" "}
              {level === "beginner"
                ? "Débutant"
                : level === "intermediate"
                  ? "Intermédiaire"
                  : "Expert"}
            </span>
          </div>

          {/* Zone Quick-Select Pills */}
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Zones anatomiques de la chaussette"
          >
            {FOOT_ZONES.map((zone) => {
              const isActive = zone.id === activeZone;
              return (
                <button
                  key={zone.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveZone(zone.id)}
                  onMouseEnter={() => setActiveZone(zone.id)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-bold transition-all",
                    isActive
                      ? "bg-[#3643BA] text-white shadow-xs"
                      : "bg-[#F5F4F5] text-[#001018] hover:bg-[#E3E6FC]"
                  )}
                >
                  {zone.title}
                </button>
              );
            })}
          </div>

          {/* Clean Interactive Vector Sock & Foot Comfort Diagram */}
          <div className="relative overflow-hidden rounded-none border border-[#EFF1F3] bg-[#F5F4F5] p-3">
            <svg
              viewBox="0 0 560 280"
              className="h-auto w-full"
              role="img"
              aria-label="Schéma anatomique interactif de la chaussette RS 100"
            >
              {/* Subtle architectural studio grid */}
              <defs>
                <pattern
                  id="sockGrid"
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 24 0 L 0 0 0 24"
                    fill="none"
                    stroke="#D9DDE1"
                    strokeWidth="0.6"
                    opacity="0.55"
                  />
                </pattern>
              </defs>
              <rect width="560" height="280" fill="url(#sockGrid)" />

              {/* Base Sock Silhouette */}
              <path
                d="M195 26 H290 V135 C290 156 305 168 338 175 L418 190 C448 196 462 214 456 232 C450 248 430 255 395 255 H228 C184 255 162 232 162 195 C162 175 174 162 186 146 L195 26 Z"
                fill="#FFFFFF"
                stroke="#001018"
                strokeWidth="3"
                strokeLinejoin="round"
              />

              {/* 1. CUFF ZONE (Maintien élasthanne mi-mollet) */}
              <g
                className="cursor-pointer"
                onClick={() => setActiveZone("cuff")}
                onMouseEnter={() => setActiveZone("cuff")}
              >
                <path
                  d="M195 26 H290 V86 H191 L195 26 Z"
                  fill={activeZone === "cuff" ? "#3643BA" : "#E3E6FC"}
                  fillOpacity={activeZone === "cuff" ? 0.88 : 0.75}
                  stroke={activeZone === "cuff" ? "#171C4F" : "#3643BA"}
                  strokeWidth={activeZone === "cuff" ? 3 : 1.5}
                />
                {/* Ribbing texture lines */}
                {[212, 228, 244, 260, 276].map((x) => (
                  <line
                    key={x}
                    x1={x}
                    y1="30"
                    x2={x - 1}
                    y2="82"
                    stroke={activeZone === "cuff" ? "#FFFFFF" : "#3643BA"}
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                    opacity="0.7"
                  />
                ))}
                {/* Elastic midfoot band */}
                <path
                  d="M275 162 L322 172 L308 242 L262 242 Z"
                  fill={activeZone === "cuff" ? "#3643BA" : "#E3E6FC"}
                  fillOpacity={activeZone === "cuff" ? 0.55 : 0.4}
                />
                <circle
                  cx="242"
                  cy="56"
                  r={activeZone === "cuff" ? 11 : 8}
                  fill="#FFCD4E"
                  stroke="#001018"
                  strokeWidth="2"
                />
                <text
                  x="242"
                  y="60"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#001018"
                >
                  4
                </text>
              </g>

              {/* 2. HEEL ZONE (Talon renforcé) */}
              <g
                className="cursor-pointer"
                onClick={() => setActiveZone("heel")}
                onMouseEnter={() => setActiveZone("heel")}
              >
                <path
                  d="M185 152 C168 168 162 182 162 198 C162 228 180 248 214 253 L236 218 C215 208 205 190 212 166 L185 152 Z"
                  fill={activeZone === "heel" ? "#3643BA" : "#02BE8A"}
                  fillOpacity={activeZone === "heel" ? 0.9 : 0.45}
                  stroke={activeZone === "heel" ? "#171C4F" : "#006F43"}
                  strokeWidth={activeZone === "heel" ? 3 : 1.5}
                />
                <circle
                  cx="190"
                  cy="210"
                  r={activeZone === "heel" ? 11 : 8}
                  fill="#FFCD4E"
                  stroke="#001018"
                  strokeWidth="2"
                />
                <text
                  x="190"
                  y="214"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#001018"
                >
                  1
                </text>
              </g>

              {/* 3. SOLE ZONE (Bouclette amortissante) */}
              <g
                className="cursor-pointer"
                onClick={() => setActiveZone("sole")}
                onMouseEnter={() => setActiveZone("sole")}
              >
                <path
                  d="M214 232 H396 L390 255 H226 C218 255 213 253 208 250 L214 232 Z"
                  fill={activeZone === "sole" ? "#3643BA" : "#FFCD4E"}
                  fillOpacity={activeZone === "sole" ? 0.92 : 0.72}
                  stroke={activeZone === "sole" ? "#171C4F" : "#E5A500"}
                  strokeWidth={activeZone === "sole" ? 3 : 1.5}
                />
                <circle
                  cx="306"
                  cy="243"
                  r={activeZone === "sole" ? 11 : 8}
                  fill="#FFFFFF"
                  stroke="#001018"
                  strokeWidth="2"
                />
                <text
                  x="306"
                  y="247"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#001018"
                >
                  3
                </text>
              </g>

              {/* 4. TOE ZONE (Pointe anti-frottement) */}
              <g
                className="cursor-pointer"
                onClick={() => setActiveZone("toe")}
                onMouseEnter={() => setActiveZone("toe")}
              >
                <path
                  d="M398 186 L418 190 C448 196 462 214 456 232 C450 248 430 255 395 255 L398 186 Z"
                  fill={activeZone === "toe" ? "#3643BA" : "#02BE8A"}
                  fillOpacity={activeZone === "toe" ? 0.9 : 0.45}
                  stroke={activeZone === "toe" ? "#171C4F" : "#006F43"}
                  strokeWidth={activeZone === "toe" ? 3 : 1.5}
                />
                <circle
                  cx="426"
                  cy="222"
                  r={activeZone === "toe" ? 11 : 8}
                  fill="#FFCD4E"
                  stroke="#001018"
                  strokeWidth="2"
                />
                <text
                  x="426"
                  y="226"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#001018"
                >
                  2
                </text>
              </g>

              {/* Callout Labels on Canvas */}
              <g fontSize="11" fontWeight="700" fill="#001018">
                <line
                  x1="292"
                  y1="56"
                  x2="352"
                  y2="56"
                  stroke="#3643BA"
                  strokeWidth="1.5"
                />
                <text x="358" y="53">
                  4. Maintien mi-mollet
                </text>
                <text x="358" y="67" fontSize="10" fill="#595959" fontWeight="600">
                  Élasthanne calibré
                </text>

                <line
                  x1="162"
                  y1="210"
                  x2="108"
                  y2="210"
                  stroke="#006F43"
                  strokeWidth="1.5"
                />
                <text x="16" y="206">
                  1. Talon renforcé
                </text>
                <text x="16" y="220" fontSize="10" fill="#595959" fontWeight="600">
                  Anti-abrasion
                </text>

                <line
                  x1="454"
                  y1="204"
                  x2="486"
                  y2="170"
                  stroke="#006F43"
                  strokeWidth="1.5"
                />
                <text x="410" y="152">
                  2. Pointe plate
                </text>
                <text x="410" y="165" fontSize="10" fill="#595959" fontWeight="600">
                  Anti-frottement
                </text>
              </g>
            </svg>
          </div>

          {/* Dynamic Level-Adapted Explanation Card */}
          <div className="rounded-none border-l-4 border-[#3643BA] bg-[#F5F4F5] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-extrabold text-[#001018]">
                  {selectedZoneObj.title}
                </span>
                <span className="rounded-full bg-[#3643BA] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {selectedZoneObj.badge}
                </span>
              </div>
              <span className="text-xs font-extrabold text-[#006F43]">
                {selectedZoneObj.metric}
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#344450]">
              {selectedZoneObj[level]}
            </p>
          </div>
        </section>

        {/* Module B: Real Carbon Impact Breakdown + Wash Durability & Care */}
        <section
          className="hc-card flex flex-col justify-between gap-5 rounded-none border border-[#D9DDE1] bg-white p-5 sm:p-6 lg:col-span-5"
          aria-label="Impact climat, durabilité lavage et entretien"
        >
          {/* Carbon Impact Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-extrabold tracking-wider text-[#006F43] uppercase">
                Empreinte Carbone Réelle
              </span>
              <h2 className="font-display text-lg font-extrabold text-[#001018]">
                {climateTotal.toFixed(2).replace(".", ",")} kg CO₂e / lot
              </h2>
              <p className="text-xs text-[#595959]">
                Équivaut à environ{" "}
                <strong>{(climateTotal * 4.6).toFixed(1).replace(".", ",")} km</strong>{" "}
                en voiture thermique
              </p>
            </div>
            <div
              className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full bg-[#02BE8A] text-white shadow-xs"
              aria-label={`Note environnementale ${climate.ecoScore}`}
            >
              <span className="text-[9px] font-bold uppercase">Éco</span>
              <span className="text-lg leading-none font-black">
                {climate.ecoScore}
              </span>
            </div>
          </div>

          {/* Segmented CO2 Breakdown Bar */}
          <div className="flex flex-col gap-2.5">
            <div
              className="flex h-4 w-full overflow-hidden rounded-full bg-[#EFF1F3]"
              role="img"
              aria-label={`Répartition CO2 : Production ${prodPct}%, Transport ${transportPct}%, Usage ${usePct}%, Fin de vie ${eolPct}%`}
            >
              <div
                style={{ width: `${prodPct}%` }}
                className="bg-[#3643BA]"
                title={`Fabrication : ${climate.productionKg} kg`}
              />
              <div
                style={{ width: `${transportPct}%` }}
                className="bg-[#007DBC]"
                title={`Transport : ${climate.transportKg} kg`}
              />
              <div
                style={{ width: `${usePct}%` }}
                className="bg-[#02BE8A]"
                title={`Usage & lavage : ${climate.useKg} kg`}
              />
              <div
                style={{ width: `${eolPct}%` }}
                className="bg-[#FFCD4E]"
                title={`Fin de vie : ${climate.endOfLifeKg} kg`}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center justify-between rounded-none bg-[#F5F4F5] px-2.5 py-1.5">
                <span className="flex items-center gap-1.5 font-semibold text-[#001018]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#3643BA]" />
                  Fabrication
                </span>
                <span className="font-bold tabular-nums">
                  {climate.productionKg.toFixed(2).replace(".", ",")} kg
                </span>
              </div>
              <div className="flex items-center justify-between rounded-none bg-[#F5F4F5] px-2.5 py-1.5">
                <span className="flex items-center gap-1.5 font-semibold text-[#001018]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#007DBC]" />
                  Transport
                </span>
                <span className="font-bold tabular-nums">
                  {climate.transportKg.toFixed(2).replace(".", ",")} kg
                </span>
              </div>
              <div className="flex items-center justify-between rounded-none bg-[#F5F4F5] px-2.5 py-1.5">
                <span className="flex items-center gap-1.5 font-semibold text-[#001018]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#02BE8A]" />
                  Usage / Lavage
                </span>
                <span className="font-bold tabular-nums">
                  {climate.useKg.toFixed(2).replace(".", ",")} kg
                </span>
              </div>
              <div className="flex items-center justify-between rounded-none bg-[#F5F4F5] px-2.5 py-1.5">
                <span className="flex items-center gap-1.5 font-semibold text-[#001018]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FFCD4E]" />
                  Fin de vie
                </span>
                <span className="font-bold tabular-nums">
                  {climate.endOfLifeKg.toFixed(2).replace(".", ",")} kg
                </span>
              </div>
            </div>
          </div>

          {/* Wash Durability Meter */}
          <div className="rounded-none border border-[#EFF1F3] bg-[#F5F4F5] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-extrabold text-[#001018]">
                <Droplets
                  className="h-4 w-4 text-[#007DBC]"
                  aria-hidden="true"
                />
                Indice de tenue au lavage
              </span>
              <span className="rounded-full bg-[#02BE8A]/20 px-2.5 py-0.5 font-extrabold text-[#006F43]">
                50+ cycles à 40°C
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#D9DDE1]">
              <div className="h-full w-[88%] rounded-full bg-[#02BE8A]" />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#595959]">
              {product.labTests}
            </p>
          </div>

          {/* Care Symbols & Composition Strip */}
          <div className="flex flex-col gap-2.5 border-t border-[#EFF1F3] pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(product.careSymbols.length > 0
                ? product.careSymbols
                : [
                    "Lavage 40°C",
                    "Pas de javel",
                    "Séchage air libre",
                    "Pas de repassage",
                  ]
              ).map((sym, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-[#D9DDE1] bg-white px-2.5 py-1 text-[11px] font-bold text-[#001018]"
                >
                  {sym}
                </span>
              ))}
            </div>
            <p className="text-xs text-[#595959]">
              <strong className="text-[#001018]">Composition :</strong>{" "}
              {activeVariant?.composition ??
                "Coton majoritaire, polyamide renforcé, élasthanne."}
            </p>
          </div>
        </section>
      </div>

      {/* Essential Benefits Strip (Level-Adaptive) */}
      {product.benefits.length > 0 && (
        <section aria-label="Bénéfices clés du produit">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {product.benefits.map((benefit) => {
              const displayDesc =
                level === "expert" && benefit.expertText
                  ? benefit.expertText
                  : level === "beginner" && benefit.beginnerText
                    ? benefit.beginnerText
                    : benefit.value;
              return (
                <div
                  key={benefit.id}
                  className="hc-card flex flex-col gap-1.5 rounded-none border border-[#D9DDE1] bg-white p-4"
                >
                  <div className="flex items-center gap-2">
                    <Award
                      className="h-4 w-4 text-[#3643BA]"
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-sm font-extrabold text-[#001018]">
                      {benefit.label}
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-[#344450]">
                    {displayDesc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default SocksQuickBuyView;
