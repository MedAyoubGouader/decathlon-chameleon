"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ShoppingBag,
  Star,
  Check,
  Sun,
  CloudRain,
  Wind,
  Moon,
  Thermometer,
  Timer,
  Package,
  ShieldCheck,
  RefreshCw,
  Sparkles,
  Play,
  RotateCcw,
  Mountain,
  Tent,
  Droplets,
} from "lucide-react";
import type {
  SmartProduct,
  ExpertiseLevel,
  TerrainPreset,
} from "@/types/product";
import type { AccessibilityState } from "@/types/accessibility";
import { cn } from "@/lib/cn";
import { ProductGallery } from "./ProductGallery";

export interface TentBasecampProps {
  product: SmartProduct;
  level: ExpertiseLevel;
  a11y: AccessibilityState;
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
  terrain: TerrainPreset;
  onSelectTerrain: (t: TerrainPreset) => void;
  onAddToCart: (summary: string, total: number) => void;
  onOpenSecondLife: () => void;
}

interface PitchStep {
  step: number;
  timeRange: string;
  secondsTarget: number;
  title: string;
  subtitle: string;
  detail: string;
}

const PITCH_STEPS: PitchStep[] = [
  {
    step: 1,
    timeRange: "0 – 5 s",
    secondsTarget: 5,
    title: "1. Tirez",
    subtitle: "Système breveté parapluie Easy",
    detail:
      "Sortez la tente de sa housse cylindrique compacte et tirez simplement sur les 2 cordelettes latérales jusqu'au clic de verrouillage.",
  },
  {
    step: 2,
    timeRange: "5 – 11 s",
    secondsTarget: 11,
    title: "2. Clipsez",
    subtitle: "Ancrage 4 coins & haubans",
    detail:
      "Plantez les sardines aux 4 coins et tendez les haubans réfléchissants : la structure autoportante résiste instantanément jusqu'à 50 km/h.",
  },
  {
    step: 3,
    timeRange: "11 – 15 s",
    secondsTarget: 15,
    title: "3. Dormez",
    subtitle: "Repliage tout aussi simple par bouton",
    detail:
      "Ouvrez les aérations hautes et installez vos matelas (130 × 205 cm). Au départ, appuyez sur le bouton central pour replier sans aucun effort !",
  },
];

function formatEuro(val: number): string {
  return `${val.toFixed(2).replace(".", ",")} €`;
}

function formatEuroWhole(val: number): string {
  return Number.isInteger(val)
    ? `${val.toLocaleString("fr-FR")} €`
    : formatEuro(val);
}

export function TentBasecampView({
  product,
  level,
  a11y,
  selectedModelId,
  onSelectModel,
  terrain,
  onSelectTerrain,
  onAddToCart,
  onOpenSecondLife,
}: TentBasecampProps) {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [isChronoRunning, setIsChronoRunning] = useState<boolean>(false);
  const [chronoSeconds, setChronoSeconds] = useState<number>(15);
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const [packJustAdded, setPackJustAdded] = useState<boolean>(false);

  const weatherMode: "summer-festival" | "mountain-storm" =
    terrain === "mountain-storm" ? "mountain-storm" : "summer-festival";

  const activeVariant = useMemo(
    () =>
      product.variants.find((v) => v.modelId === selectedModelId) ??
      product.variants[0],
    [product.variants, selectedModelId]
  );

  const activeSku = activeVariant?.skus[0];
  const tentPrice = activeSku?.price ?? product.price;
  const copy = product.adaptiveCopy[level];

  // Contextual camping accessories synced with active weather/terrain
  const [selectedAccIds, setSelectedAccIds] = useState<string[]>(() =>
    product.accessories
      .filter((a) => a.terrains.includes(weatherMode))
      .map((a) => a.id)
  );

  useEffect(() => {
    const matching = product.accessories
      .filter((a) => a.terrains.includes(weatherMode))
      .map((a) => a.id);
    setSelectedAccIds(
      matching.length > 0
        ? matching
        : product.accessories.slice(0, 2).map((a) => a.id)
    );
  }, [weatherMode, product.accessories]);

  // Interactive 15-second chrono simulator (respects reducedMotion)
  useEffect(() => {
    if (!isChronoRunning) return;
    if (a11y.reducedMotion) {
      setChronoSeconds(15);
      setActiveStep(3);
      setIsChronoRunning(false);
      return;
    }

    const interval = setInterval(() => {
      setChronoSeconds((prev) => {
        const next = prev + 1;
        if (next <= 5) setActiveStep(1);
        else if (next <= 11) setActiveStep(2);
        else setActiveStep(3);

        if (next >= 15) {
          setIsChronoRunning(false);
          return 15;
        }
        return next;
      });
    }, 260);

    return () => clearInterval(interval);
  }, [isChronoRunning, a11y.reducedMotion]);

  const startChrono = () => {
    setChronoSeconds(0);
    setActiveStep(1);
    setIsChronoRunning(true);
  };

  const resetChrono = () => {
    setIsChronoRunning(false);
    setChronoSeconds(0);
    setActiveStep(1);
  };

  const selectedAccessories = product.accessories.filter((a) =>
    selectedAccIds.includes(a.id)
  );
  const accessoriesGross = selectedAccessories.reduce(
    (sum, a) => sum + a.price,
    0
  );
  const accessoriesDiscounted = selectedAccessories.reduce(
    (sum, a) => sum + a.price * (1 - (a.packDiscountPercent || 15) / 100),
    0
  );
  const packSavings = Number((accessoriesGross - accessoriesDiscounted).toFixed(2));
  const packTotal = Number((tentPrice + accessoriesDiscounted).toFixed(2));

  const toggleAccessory = (id: string) => {
    setSelectedAccIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddTentOnly = () => {
    onAddToCart(
      `${product.name} (${activeVariant?.colorName ?? "Blanc Fresh&Black"})`,
      tentPrice
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const handleAddPack = () => {
    const modeLbl =
      weatherMode === "mountain-storm" ? "Bivouac Orage" : "Festival Soleil";
    onAddToCart(
      `Pack Basecamp ${modeLbl} : ${product.name} + ${selectedAccessories.length} accessoire${selectedAccessories.length > 1 ? "s" : ""} (-15%)`,
      packTotal
    );
    setPackJustAdded(true);
    setTimeout(() => setPackJustAdded(false), 1800);
  };

  const weatherCopy =
    weatherMode === "summer-festival"
      ? {
          beginner:
            "Même en plein soleil d'été à 10h du matin, la chambre reste dans le noir complet (99%) et jusqu'à 17°C plus fraîche qu'une tente classique.",
          intermediate:
            "Le tissu breveté Fresh&Black renvoie les rayons solaires et bloque la chaleur tout en garantissant une ventilation haute et basse anti-condensation.",
          expert:
            "Double-toit polyester enduit dioxyde de titane (TiO₂) + couche occultante carbone : indice UPF 50+, réduction thermique mesurée jusqu'à -17°C et obscurité certifiée 99% en laboratoire Quechua.",
        }[level]
      : {
          beginner:
            "Testée sous une douche de 200 litres d'eau par heure : vous dormez parfaitement au sec même pendant un gros orage d'été ou une nuit venteuse.",
          intermediate:
            "Imperméabilité colonne d'eau 2000 mm Schmerber sur le double-toit, tapis de sol 5000 mm et structure autoportante validée en soufflerie à 50 km/h (Force 6).",
          expert:
            "Double-toit PU 2000 mm Schmerber à coutures étanchées bandes thermocollées, tapis de sol PE 5000 mm, arceaux fibre de verre haute élasticité validés sur plateau tournant soufflerie 50 km/h (Force 6).",
        }[level];

  const activeStepObj =
    PITCH_STEPS.find((s) => s.step === activeStep) ?? PITCH_STEPS[0];

  // =========================================================================
  // ZEN MODE: Calming 3-Block Outdoor Summary Layout
  // =========================================================================
  if (a11y.zenMode) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col gap-6 py-2">
        {/* Bloc 1 : Identité & Prix */}
        <section
          className="hc-card grid gap-6 rounded-none border border-[#D9DDE1] bg-white p-6 md:grid-cols-12"
          aria-label="Bloc 1 : Présentation essentielle de la tente"
        >
          <div className="md:col-span-5">
            <ProductGallery
              images={activeVariant?.images ?? []}
              productName={product.name}
              badgeText="FRESH & BLACK"
              colorVariants={product.variants}
              selectedModelId={selectedModelId}
              onSelectModel={onSelectModel}
            />
          </div>
          <div className="flex flex-col justify-center gap-3 md:col-span-7">
            <span className="inline-flex w-fit rounded-full bg-[#E3E6FC] px-3 py-1 text-xs font-bold text-[#3643BA]">
              Mode Zen actif • 3 blocs essentiels
            </span>
            <p className="text-xs font-bold tracking-wider text-[#029E73] uppercase">
              {product.brand} • {product.natureLabel}
            </p>
            <h1 className="font-display text-2xl font-extrabold text-[#001018]">
              {product.name}
            </h1>
            <p className="text-base leading-relaxed text-[#344450]">
              {copy.summary}
            </p>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-[#001018]">
                {formatEuroWhole(tentPrice)}
              </span>
              <span className="text-xs font-bold text-[#006F43]">
                Garantie 5 ans • 4,7 kg • 59×20×20 cm
              </span>
            </div>
          </div>
        </section>

        {/* Bloc 2 : Action rapide */}
        <section
          className="hc-card flex flex-col gap-4 rounded-none border border-[#D9DDE1] bg-white p-6"
          aria-label="Bloc 2 : Commande ou Seconde Vie"
        >
          <h2 className="font-display text-lg font-extrabold text-[#001018]">
            1. Prête à partir en camping en 15 secondes
          </h2>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleAddTentOnly}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#3643BA] px-6 py-4 text-base font-extrabold text-white hover:bg-[#313DAA]"
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {justAdded
                ? "Ajoutée au panier !"
                : `Ajouter au panier — ${formatEuroWhole(tentPrice)}`}
            </button>
            <button
              type="button"
              onClick={onOpenSecondLife}
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#029E73] bg-white px-5 py-4 text-sm font-extrabold text-[#006F43]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Seconde Vie ({formatEuroWhole(product.secondLife.secondLifePrice)})
            </button>
          </div>
        </section>

        {/* Bloc 3 : 3 Points clés */}
        <section
          className="hc-card flex flex-col gap-3 rounded-none border border-[#D9DDE1] bg-[#F5F4F5] p-6"
          aria-label="Bloc 3 : Points clés et transparence"
        >
          <h2 className="font-display text-lg font-extrabold text-[#001018]">
            2. L&apos;essentiel à retenir
          </h2>
          <ul className="flex flex-col gap-2">
            {copy.keyTakeaways.slice(0, 3).map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm font-medium text-[#001018]"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#029E73]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="rounded-none border-l-4 border-[#012B49] bg-white p-3 text-sm text-[#344450]">
            <strong>Transparence Quechua :</strong> {copy.honestAlert}
          </p>
        </section>
      </div>
    );
  }

  // =========================================================================
  // STANDARD MODE: Deep Alpine + Emerald Quechua Basecamp Experience
  // =========================================================================
  return (
    <div className="flex flex-col gap-8">
      {/* 1. Deep Alpine Basecamp Identity Bar */}
      <section
        className="hc-card flex flex-wrap items-center justify-between gap-3 rounded-none bg-[#012B49] px-5 py-3.5 text-white"
        aria-label="Barre de statut Basecamp Outdoor Quechua"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#029E73] px-3.5 py-1 text-xs font-extrabold tracking-wider text-white uppercase">
            <Mountain className="h-3.5 w-3.5" aria-hidden="true" />
            Mode « Basecamp Outdoor Quechua »
          </span>
          <span className="text-xs font-semibold text-sky-100">
            Simulation météo & montage chrono • Complexité{" "}
            <strong className="text-white">
              {product.dna.complexityScore}/100
            </strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
          <span className="inline-flex items-center gap-1 text-[#FFCD4E]">
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            99% obscurité
          </span>
          <span className="inline-flex items-center gap-1 text-[#02BE8A]">
            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
            15 s chrono
          </span>
          <span className="inline-flex items-center gap-1 text-sky-200">
            <Wind className="h-3.5 w-3.5" aria-hidden="true" />
            50 km/h Force 6
          </span>
        </div>
      </section>

      {/* 2. Main Hero Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ProductGallery
            images={activeVariant?.images ?? []}
            productName={product.name}
            badgeText="FRESH & BLACK • 2P"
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

        <div className="hc-card flex flex-col justify-between gap-5 rounded-none border border-[#D9DDE1] bg-white p-5 sm:p-6 lg:col-span-6">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#012B49] px-3 py-0.5 text-xs font-extrabold tracking-wider text-white uppercase">
                  {product.brand}
                </span>
                <span className="text-xs font-semibold text-[#595959]">
                  {product.natureLabel}
                </span>
              </div>
              <div className="inline-flex items-center gap-1 text-sm font-bold text-[#001018]">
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
            <p className="text-sm font-bold text-[#029E73]">{copy.headline}</p>
            <p className="text-sm leading-relaxed text-[#344450]">
              {copy.summary}
            </p>
          </div>

          {/* 4 Basecamp Quick Specs Tiles */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-none border border-[#EFF1F3] bg-[#F5F4F5] p-2.5 text-center">
              <span className="block text-[10px] font-bold text-[#595959] uppercase">
                Montage
              </span>
              <span className="font-display text-base font-black text-[#012B49]">
                15 sec
              </span>
            </div>
            <div className="rounded-none border border-[#EFF1F3] bg-[#F5F4F5] p-2.5 text-center">
              <span className="block text-[10px] font-bold text-[#595959] uppercase">
                Poids total
              </span>
              <span className="font-display text-base font-black text-[#012B49]">
                4,7 kg
              </span>
            </div>
            <div className="rounded-none border border-[#EFF1F3] bg-[#F5F4F5] p-2.5 text-center">
              <span className="block text-[10px] font-bold text-[#595959] uppercase">
                Housse
              </span>
              <span className="font-display text-base font-black text-[#012B49]">
                59×20×20
              </span>
            </div>
            <div className="rounded-none border border-[#EFF1F3] bg-[#F5F4F5] p-2.5 text-center">
              <span className="block text-[10px] font-bold text-[#595959] uppercase">
                Imperméabilité
              </span>
              <span className="font-display text-base font-black text-[#029E73]">
                2000 mm
              </span>
            </div>
          </div>

          {/* Price + Cobalt Pill CTA */}
          <div className="flex flex-col gap-3 border-t border-[#EFF1F3] pt-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-3xl font-black text-[#001018] tabular-nums">
                  {formatEuroWhole(tentPrice)}
                </span>
                <span className="rounded-full bg-[#02BE8A]/20 px-2.5 py-0.5 text-xs font-extrabold text-[#006F43]">
                  En stock • Retrait 1h
                </span>
              </div>
              <span className="text-xs font-bold text-[#595959]">
                Éco-score {product.climateImpact.ecoScore} • Garantie 5 ans
              </span>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleAddTentOnly}
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-4 text-base font-extrabold text-white shadow-sm transition-colors",
                  justAdded
                    ? "bg-[#006F43]"
                    : "bg-[#3643BA] hover:bg-[#313DAA] active:bg-[#262F82]"
                )}
              >
                {justAdded ? (
                  <>
                    <Check className="h-5 w-5" aria-hidden="true" />
                    <span>Ajoutée au panier !</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                    <span>Ajouter au panier — {formatEuroWhole(tentPrice)}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenSecondLife}
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#029E73] bg-white px-5 py-3.5 text-xs font-extrabold text-[#006F43] transition-colors hover:bg-[#02BE8A]/10"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>
                  Seconde Vie ({formatEuroWhole(product.secondLife.secondLifePrice)})
                </span>
              </button>
            </div>
          </div>

          {/* Honest Outdoor Alert */}
          <div className="rounded-none border-l-4 border-[#029E73] bg-[#F5F4F5] p-3.5 text-xs leading-relaxed text-[#1A2A34]">
            <strong className="font-extrabold text-[#012B49]">
              L&apos;avis honnête Quechua :
            </strong>{" "}
            {copy.honestAlert}
          </div>
        </div>
      </div>

      {/* 3. INTERACTIVE FRESH&BLACK DAY/SUN & WEATHER SIMULATOR */}
      <section
        className="hc-card overflow-hidden rounded-none border border-[#012B49] bg-[#012B49] text-white"
        aria-label="Simulateur interactif Fresh and Black soleil et orage"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 px-5 py-4 sm:px-6">
          <div>
            <span className="text-[11px] font-extrabold tracking-wider text-[#02BE8A] uppercase">
              Simulateur Météo Fresh&amp;Black en Coupe
            </span>
            <h2 className="font-display text-xl font-extrabold text-white">
              Testez la technologie Fresh&amp;Black face aux éléments
            </h2>
          </div>

          {/* Dual Environment Toggle Pills */}
          <div
            className="flex flex-wrap gap-2"
            role="radiogroup"
            aria-label="Conditions météo simulées"
          >
            <button
              type="button"
              role="radio"
              aria-checked={weatherMode === "summer-festival"}
              onClick={() => onSelectTerrain("summer-festival")}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition-all",
                weatherMode === "summer-festival"
                  ? "bg-[#FFCD4E] text-[#001018] shadow-sm"
                  : "bg-white/10 text-white hover:bg-white/20"
              )}
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
              <span>Festival / Plein soleil 35°C</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={weatherMode === "mountain-storm"}
              onClick={() => onSelectTerrain("mountain-storm")}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition-all",
                weatherMode === "mountain-storm"
                  ? "bg-[#02BE8A] text-[#001018] shadow-sm"
                  : "bg-white/10 text-white hover:bg-white/20"
              )}
            >
              <CloudRain className="h-4 w-4" aria-hidden="true" />
              <span>Bivouac Orage &amp; Vent 50 km/h</span>
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12">
          {/* Animated Tent Cutaway SVG */}
          <div className="p-4 sm:p-6 lg:col-span-7">
            <div className="overflow-hidden rounded-none border border-white/15">
              <svg
                viewBox="0 0 680 300"
                className="h-auto w-full select-none"
                role="img"
                aria-label={
                  weatherMode === "summer-festival"
                    ? "Coupe interactive montrant 99% d'obscurité et -17°C de ressenti sous un soleil à 35°C"
                    : "Coupe interactive montrant l'imperméabilité 2000 mm Schmerber et la résistance au vent 50 km/h"
                }
              >
                <defs>
                  <linearGradient id="sunSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#007DBC" />
                    <stop offset="100%" stopColor="#7DD3FC" />
                  </linearGradient>
                  <linearGradient id="stormSky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#081624" />
                    <stop offset="100%" stopColor="#1B3B54" />
                  </linearGradient>
                  <linearGradient id="darkChamber" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#090D16" />
                    <stop offset="100%" stopColor="#111827" />
                  </linearGradient>
                </defs>

                {/* Dynamic Sky */}
                <rect
                  width="680"
                  height="245"
                  fill={
                    weatherMode === "summer-festival"
                      ? "url(#sunSky)"
                      : "url(#stormSky)"
                  }
                />

                {/* Alpine Mountain Silhouette */}
                <path
                  d="M0 245 L90 155 L175 215 L290 125 L415 215 L540 140 L680 220 V245 Z"
                  fill={
                    weatherMode === "summer-festival" ? "#026A5B" : "#0E293D"
                  }
                  opacity="0.55"
                />

                {/* Ground */}
                <rect
                  y="245"
                  width="680"
                  height="55"
                  fill={
                    weatherMode === "summer-festival" ? "#029E73" : "#0D3B32"
                  }
                />

                {/* WEATHER EFFECTS: SUN vs STORM */}
                {weatherMode === "summer-festival" ? (
                  <g>
                    {/* Blazing Sun */}
                    <circle
                      cx="595"
                      cy="58"
                      r="32"
                      fill="#FFCD4E"
                      className={a11y.reducedMotion ? "" : "animate-pulse"}
                    />
                    <circle
                      cx="595"
                      cy="58"
                      r="44"
                      fill="#FFCD4E"
                      opacity="0.25"
                    />
                    <text
                      x="595"
                      y="62"
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="900"
                      fill="#001018"
                    >
                      35°C
                    </text>

                    {/* Solar rays bouncing off Fresh&Black TiO2 reflective roof */}
                    <path
                      d="M555 82 L448 122 L472 78"
                      fill="none"
                      stroke="#FFCD4E"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="6 4"
                    />
                    <path
                      d="M545 64 L390 105 L412 62"
                      fill="none"
                      stroke="#FFCD4E"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="6 4"
                    />
                    <rect
                      x="442"
                      y="36"
                      width="112"
                      height="24"
                      rx="12"
                      fill="#001018"
                      fillOpacity="0.82"
                    />
                    <text
                      x="498"
                      y="52"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="800"
                      fill="#FFCD4E"
                    >
                      Rayons UV réfléchis
                    </text>
                  </g>
                ) : (
                  <g>
                    {/* Storm Clouds */}
                    <path
                      d="M40 54 C40 38 65 28 88 38 C100 22 135 24 146 42 C164 42 174 54 166 66 H48 C38 66 34 60 40 54 Z"
                      fill="#334E68"
                    />
                    <path
                      d="M460 58 C460 40 488 30 512 40 C528 24 568 26 582 44 C605 44 615 58 605 70 H470 C458 70 455 64 460 58 Z"
                      fill="#243B53"
                    />

                    {/* Diagonal Rain Streaks */}
                    {[70, 125, 180, 240, 310, 385, 455, 520, 580, 635].map(
                      (rx, idx) => (
                        <line
                          key={rx}
                          x1={rx}
                          y1={65 + (idx % 3) * 18}
                          x2={rx - 22}
                          y2={125 + (idx % 3) * 20}
                          stroke="#7DD3FC"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          opacity="0.85"
                          className={a11y.reducedMotion ? "" : "animate-pulse"}
                        />
                      )
                    )}

                    {/* Wind Force 6 Vector Arrows */}
                    <g stroke="#02BE8A" strokeWidth="3" fill="none">
                      <path d="M28 140 H148 M136 132 L148 140 L136 148" />
                      <path d="M45 176 H132 M120 168 L132 176 L120 184" />
                    </g>
                    <rect
                      x="24"
                      y="100"
                      width="134"
                      height="26"
                      rx="13"
                      fill="#02BE8A"
                    />
                    <text
                      x="91"
                      y="117"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="900"
                      fill="#001018"
                    >
                      VENT 50 km/h (F6)
                    </text>
                  </g>
                )}

                {/* TENT OUTER FLYSHEET (Fresh&Black Reflective White Shell) */}
                <path
                  d="M170 245 C195 130 265 92 340 92 C415 92 485 130 510 245 Z"
                  fill="#F8FAFC"
                  stroke="#012B49"
                  strokeWidth="4"
                />
                {/* Easy Umbrella Top Hub */}
                <circle
                  cx="340"
                  cy="96"
                  r="10"
                  fill="#029E73"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                {/* Guy Lines (Haubans) */}
                <line
                  x1="216"
                  y1="168"
                  x2="132"
                  y2="248"
                  stroke="#FFCD4E"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <line
                  x1="464"
                  y1="168"
                  x2="548"
                  y2="248"
                  stroke="#FFCD4E"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />

                {/* CUTAWAY INTERIOR CHAMBER (Pitch Black 99% Obscurity!) */}
                <path
                  d="M214 242 C232 156 282 126 340 126 C398 126 448 156 466 242 Z"
                  fill="url(#darkChamber)"
                  stroke="#02BE8A"
                  strokeWidth="2.5"
                />

                {/* Sealed Waterproof Groundsheet (5000mm) */}
                <rect x="208" y="238" width="264" height="9" fill="#029E73" />

                {/* Sleeping Pad Icon inside Pitch Black Chamber */}
                <rect
                  x="258"
                  y="224"
                  width="164"
                  height="14"
                  rx="4"
                  fill="#3643BA"
                />
                <circle cx="276" cy="218" r="7" fill="#E3E6FC" />

                {/* Interior Telemetry Callout */}
                {weatherMode === "summer-festival" ? (
                  <g>
                    <text
                      x="340"
                      y="168"
                      textAnchor="middle"
                      fontSize="22"
                      fontWeight="900"
                      fill="#FFCD4E"
                    >
                      99% OBSCURITÉ
                    </text>
                    <text
                      x="340"
                      y="192"
                      textAnchor="middle"
                      fontSize="14"
                      fontWeight="800"
                      fill="#02BE8A"
                    >
                      -17°C de ressenti (≈ 18°C)
                    </text>
                    <text
                      x="340"
                      y="211"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill="#CBD5E1"
                    >
                      Grasse matinée garantie même à 10h !
                    </text>
                  </g>
                ) : (
                  <g>
                    <text
                      x="340"
                      y="168"
                      textAnchor="middle"
                      fontSize="20"
                      fontWeight="900"
                      fill="#02BE8A"
                    >
                      100% AU SEC
                    </text>
                    <text
                      x="340"
                      y="192"
                      textAnchor="middle"
                      fontSize="13"
                      fontWeight="800"
                      fill="#FFFFFF"
                    >
                      Toit 2000 mm • Sol 5000 mm
                    </text>
                    <text
                      x="340"
                      y="211"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill="#7DD3FC"
                    >
                      Test douche 200 L/h/m² validé
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* Right: Dynamic Lab Metrics & Expertise-Adapted Explanation */}
          <div className="flex flex-col justify-between gap-4 border-t border-white/15 p-5 sm:p-6 lg:col-span-5 lg:border-t-0 lg:border-l">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FFCD4E]">
                  {weatherMode === "summer-festival"
                    ? "Scénario Canicule & Festival"
                    : "Scénario Orage Alpin"}
                </span>
                <span className="text-[11px] font-bold text-sky-200 uppercase">
                  Niveau{" "}
                  {level === "beginner"
                    ? "Débutant"
                    : level === "intermediate"
                      ? "Intermédiaire"
                      : "Expert"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {weatherMode === "summer-festival" ? (
                  <>
                    <div className="rounded-none bg-white/10 p-3">
                      <div className="flex items-center gap-1.5 text-xs text-sky-200">
                        <Moon className="h-3.5 w-3.5 text-[#FFCD4E]" />
                        <span>Obscurité</span>
                      </div>
                      <p className="mt-1 font-display text-2xl font-black text-[#FFCD4E]">
                        99%
                      </p>
                    </div>
                    <div className="rounded-none bg-white/10 p-3">
                      <div className="flex items-center gap-1.5 text-xs text-sky-200">
                        <Thermometer className="h-3.5 w-3.5 text-[#02BE8A]" />
                        <span>Fraîcheur</span>
                      </div>
                      <p className="mt-1 font-display text-2xl font-black text-[#02BE8A]">
                        -17°C
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-none bg-white/10 p-3">
                      <div className="flex items-center gap-1.5 text-xs text-sky-200">
                        <Droplets className="h-3.5 w-3.5 text-[#7DD3FC]" />
                        <span>Colonne d&apos;eau</span>
                      </div>
                      <p className="mt-1 font-display text-2xl font-black text-[#7DD3FC]">
                        2000 mm
                      </p>
                    </div>
                    <div className="rounded-none bg-white/10 p-3">
                      <div className="flex items-center gap-1.5 text-xs text-sky-200">
                        <Wind className="h-3.5 w-3.5 text-[#02BE8A]" />
                        <span>Soufflerie</span>
                      </div>
                      <p className="mt-1 font-display text-2xl font-black text-[#02BE8A]">
                        50 km/h
                      </p>
                    </div>
                  </>
                )}
              </div>

              <p className="text-sm leading-relaxed text-sky-50">
                {weatherCopy}
              </p>
            </div>

            <div className="rounded-none border border-white/15 bg-black/25 p-3 text-xs text-sky-200">
              <strong className="text-white">Test laboratoire Quechua :</strong>{" "}
              {product.labTests}
            </div>
          </div>
        </div>
      </section>

      {/* 4. CHRONO MONTAGE "2 SECONDS EASY" — INTERACTIVE 3-STEP TIMELINE */}
      <section
        className="hc-card rounded-none border border-[#D9DDE1] bg-white p-5 sm:p-6"
        aria-label="Chrono montage interactif 2 Seconds Easy en 3 étapes"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFF1F3] pb-4">
          <div>
            <span className="text-[11px] font-extrabold tracking-wider text-[#029E73] uppercase">
              Chrono Montage 2 Seconds Easy
            </span>
            <h2 className="font-display text-xl font-extrabold text-[#001018]">
              15 secondes chrono du sac au couchage
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className="rounded-full bg-[#012B49] px-4 py-1.5 font-display text-sm font-black text-[#FFCD4E] tabular-nums"
              aria-live="polite"
            >
              {String(chronoSeconds).padStart(2, "0")} s / 15 s
            </span>
            <button
              type="button"
              onClick={startChrono}
              disabled={isChronoRunning}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3643BA] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#313DAA] disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isChronoRunning ? "Montage en cours..." : "Simuler 15s"}</span>
            </button>
            <button
              type="button"
              onClick={resetChrono}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D9DDE1] text-[#001018] hover:border-[#3643BA]"
              aria-label="Réinitialiser le chronomètre"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Visual Progress Track */}
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EFF1F3]">
          <div
            style={{ width: `${Math.min(100, (chronoSeconds / 15) * 100)}%` }}
            className="h-full rounded-full bg-[#029E73] transition-all duration-200"
          />
        </div>

        {/* 3 Interactive Step Cards */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3" role="tablist">
          {PITCH_STEPS.map((st) => {
            const isSelected = st.step === activeStep;
            const isDone = chronoSeconds >= st.secondsTarget;
            return (
              <button
                key={st.step}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setIsChronoRunning(false);
                  setActiveStep(st.step);
                  setChronoSeconds(st.secondsTarget);
                }}
                className={cn(
                  "flex flex-col items-start gap-2 rounded-none border-2 p-4 text-left transition-all",
                  isSelected
                    ? "border-[#029E73] bg-[#02BE8A]/10"
                    : "border-[#D9DDE1] bg-[#F7F8F9] hover:border-[#029E73]/60"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-black",
                      isSelected
                        ? "bg-[#012B49] text-[#FFCD4E]"
                        : isDone
                          ? "bg-[#029E73] text-white"
                          : "bg-white text-[#595959]"
                    )}
                  >
                    {st.timeRange}
                  </span>
                  <Tent
                    className={cn(
                      "h-4 w-4",
                      isSelected ? "text-[#029E73]" : "text-[#687787]"
                    )}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="font-display text-lg font-extrabold text-[#001018]">
                  {st.title}
                </h3>
                <span className="text-xs font-bold text-[#029E73]">
                  {st.subtitle}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-none border-l-4 border-[#029E73] bg-[#F5F4F5] p-4 text-sm leading-relaxed text-[#1A2A34]">
          <strong className="font-extrabold text-[#001018]">
            {activeStepObj.title} ({activeStepObj.timeRange}) :
          </strong>{" "}
          {activeStepObj.detail}
        </div>
      </section>

      {/* 5. COMPACT PACK TELEMETRY + CONTEXTUAL CAMPING PANOPLIE (-15% GOLD TOTAL) */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Compact Pack Telemetry & Repairability */}
        <section
          className="hc-card flex flex-col justify-between gap-4 rounded-none border border-[#D9DDE1] bg-white p-5 sm:p-6 lg:col-span-5"
          aria-label="Encombrement plié, poids et réparabilité"
        >
          <div>
            <span className="text-[11px] font-extrabold tracking-wider text-[#012B49] uppercase">
              Encombrement &amp; Durabilité
            </span>
            <h2 className="font-display text-lg font-extrabold text-[#001018]">
              Housse compacte 59 × 20 × 20 cm
            </h2>
            <p className="mt-1 text-xs text-[#595959]">
              Fini le disque encombrant des anciennes 2 Seconds : elle se glisse
              facilement dans un coffre citadin ou s&apos;attache sous un sac.
            </p>
          </div>

          <div className="rounded-none border border-[#EFF1F3] bg-[#F5F4F5] p-4">
            <div className="flex items-center justify-between text-xs font-bold text-[#001018]">
              <span className="inline-flex items-center gap-1.5">
                <Package className="h-4 w-4 text-[#029E73]" aria-hidden="true" />
                Volume housse cylindrique
              </span>
              <span className="font-black text-[#012B49]">23,6 L • 4,7 kg</span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-white p-2">
                <span className="block text-[10px] text-[#595959]">Longueur</span>
                <strong className="text-[#001018]">59 cm</strong>
              </div>
              <div className="bg-white p-2">
                <span className="block text-[10px] text-[#595959]">Diamètre</span>
                <strong className="text-[#001018]">20 cm</strong>
              </div>
              <div className="bg-white p-2">
                <span className="block text-[10px] text-[#595959]">Chambre</span>
                <strong className="text-[#001018]">130×205</strong>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-none border border-[#02BE8A]/40 bg-[#02BE8A]/10 p-3.5 text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-5 w-5 shrink-0 text-[#006F43]"
                aria-hidden="true"
              />
              <div>
                <p className="font-extrabold text-[#001018]">
                  Réparabilité{" "}
                  {product.secondLife.repairabilityScore
                    .toFixed(1)
                    .replace(".", ",")}
                  /10 • Garantie 5 ans
                </p>
                <p className="text-[#344450]">
                  Arceaux, double-toit et housse disponibles en pièces détachées.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Contextual Camping Panoplie (-15% Decathlon Gold Total) */}
        <section
          className="hc-card flex flex-col justify-between gap-4 rounded-none border border-[#D9DDE1] bg-white p-5 sm:p-6 lg:col-span-7"
          aria-label="Panoplie camping contextualisée avec remise 15 pour cent"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-extrabold tracking-wider text-[#3643BA] uppercase">
                Panoplie Basecamp ({weatherMode === "mountain-storm" ? "Orage" : "Festival"})
              </span>
              <h2 className="font-display text-lg font-extrabold text-[#001018]">
                Complétez votre bivouac avec -15% pack
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFCD4E] px-3 py-1 text-xs font-black text-[#001018]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Pack -15%
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {product.accessories.map((acc) => {
              const isChecked = selectedAccIds.includes(acc.id);
              const disc = acc.packDiscountPercent || 15;
              const discPrice = acc.price * (1 - disc / 100);
              const matchesWeather = acc.terrains.includes(weatherMode);
              return (
                <label
                  key={acc.id}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-none border-2 p-3 transition-all",
                    isChecked
                      ? "border-[#3643BA] bg-[#E3E6FC]/30"
                      : "border-[#EFF1F3] bg-[#F7F8F9] hover:border-[#D9DDE1]"
                  )}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleAccessory(acc.id)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#3643BA]"
                  />
                  <div className="flex flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="text-xs font-extrabold text-[#001018]">
                        {acc.name}
                      </span>
                      {matchesWeather && (
                        <span className="rounded-full bg-[#02BE8A]/20 px-2 py-0.5 text-[10px] font-extrabold text-[#006F43]">
                          Recommandé
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#595959]">
                      {acc.reason}
                    </span>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-black text-[#3643BA] tabular-nums">
                        {formatEuro(discPrice)}
                      </span>
                      <span className="text-[11px] text-[#687787] line-through tabular-nums">
                        {formatEuro(acc.price)}
                      </span>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          {/* Decathlon Gold Total Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-none bg-[#FFCD4E] p-4 text-[#001018]">
            <div>
              <div className="flex items-center gap-2 text-xs font-extrabold">
                <span>
                  Tente + {selectedAccessories.length} accessoire
                  {selectedAccessories.length > 1 ? "s" : ""}
                </span>
                {packSavings > 0 && (
                  <span className="rounded-full bg-[#001018] px-2 py-0.5 text-[10px] font-black text-[#FFCD4E]">
                    Économie {formatEuro(packSavings)}
                  </span>
                )}
              </div>
              <div className="font-display text-2xl font-black tabular-nums">
                {formatEuro(packTotal)}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddPack}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-extrabold text-white transition-colors",
                packJustAdded
                  ? "bg-[#006F43]"
                  : "bg-[#3643BA] hover:bg-[#313DAA]"
              )}
            >
              {packJustAdded ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Pack ajouté !</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>Ajouter le pack Basecamp</span>
                </>
              )}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

export default TentBasecampView;
