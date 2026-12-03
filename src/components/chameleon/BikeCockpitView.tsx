"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ShoppingBag,
  Star,
  Check,
  AlertTriangle,
  ShieldCheck,
  Wrench,
  FileText,
  RefreshCw,
  MapPin,
  Sliders,
  Gauge,
  Compass,
  Sparkles,
  Filter,
  ChevronDown,
  ChevronUp,
  Scale,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import type {
  SmartProduct,
  ExpertiseLevel,
  TerrainPreset,
} from "@/types/product";
import type { AccessibilityState } from "@/types/accessibility";
import { cn } from "@/lib/cn";
import { ProductGallery } from "./ProductGallery";

export interface BikeCockpitProps {
  product: SmartProduct;
  level: ExpertiseLevel;
  a11y: AccessibilityState;
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
  selectedSize: string;
  onSelectSize: (size: string) => void;
  terrain: TerrainPreset;
  onSelectTerrain: (t: TerrainPreset) => void;
  highlightedHotspot: string | null;
  onHighlightHotspot: (id: string | null) => void;
  onAddToCart: (summary: string, total: number) => void;
  onOpenSecondLife: () => void;
}

type BikeHotspotId =
  | "frame"
  | "fork"
  | "drivetrain"
  | "brakes"
  | "tires"
  | "cockpit";

interface BikeHotspotSpec {
  id: BikeHotspotId;
  label: string;
  shortTitle: string;
  x: number;
  y: number;
  badge: string;
  keyStat: string;
  beginner: string;
  intermediate: string;
  expert: string;
}

const BIKE_HOTSPOTS: BikeHotspotSpec[] = [
  {
    id: "frame",
    label: "Cadre Aluminium 6061 T6",
    shortTitle: "Cadre Alu",
    x: 415,
    y: 168,
    badge: "Garantie à vie",
    keyStat: "Alu 6061 T6 • Axe traversant 12×142",
    beginner:
      "Un cadre solide, léger et confortable avec une position pas trop couchée pour rouler longtemps sans mal de dos, même sur les chemins.",
    intermediate:
      "Géométrie gravel équilibrée avec œillets garde-boue, porte-bagages et 3 porte-bidons : idéal pour alterner sorties sportives et bikepacking.",
    expert:
      "Aluminium 6061 T6 hydroformé à épaisseurs variables, routage interne, axe traversant 12×142 mm, boîtier BSA fileté, dégagement pneus jusqu'à 45 mm.",
  },
  {
    id: "fork",
    label: "Fourche 100% Carbone",
    shortTitle: "Fourche Carbone",
    x: 598,
    y: 185,
    badge: "Garantie 5 ans",
    keyStat: "Carbone • Œillets Cargo • 12×100",
    beginner:
      "Absorbe naturellement les vibrations des cailloux et du bitume abîmé pour soulager vos mains et vos poignets.",
    intermediate:
      "Allège l'avant du vélo pour une direction précise dans les virages et dispose de fixations latérales pour sacoches cargo.",
    expert:
      "Fourche full carbone à pivot conique 1\"1/8–1\"1/4, axe traversant 12×100 mm, inserts 3 points par fourreau (charge max 3 kg/côté) et passage interne.",
  },
  {
    id: "drivetrain",
    label: "SRAM Apex 1×12 vitesses",
    shortTitle: "SRAM Apex 1×12",
    x: 245,
    y: 288,
    badge: "Monoplateau",
    keyStat: "40T × Cassette 11-44T (12v)",
    beginner:
      "Un seul plateau à l'avant : fini la prise de tête pour changer de vitesse et zéro risque de dérailler sur les bosses !",
    intermediate:
      "12 vitesses fluides et silencieuses qui couvrent aussi bien les côtes raides en forêt que les belles relances sur route.",
    expert:
      "Groupe SRAM Apex Eagle/XPLR 1×12v mécanique : plateau 40 dents Direct Mount, cassette 11-44T (ratio mini 0,91), dérailleur à embrayage Roller Bearing Clutch.",
  },
  {
    id: "brakes",
    label: "Freins Disque Hydrauliques 160 mm",
    shortTitle: "Freins Hydr.",
    x: 642,
    y: 286,
    badge: "Tous temps",
    keyStat: "SRAM Apex Hydr. • Disques 160 mm",
    beginner:
      "Un freinage puissant et progressif avec deux doigts seulement, rassurant sous la pluie, dans la boue ou en descente.",
    intermediate:
      "Dosage précis sans fatigue des mains sur les longues descentes techniques, freinage constant même avec sacoches chargées.",
    expert:
      "Étriers SRAM Apex hydrauliques Flat Mount, disques 160 mm avant/arrière, modulation haute pression stable face à l'échauffement en descente prolongée.",
  },
  {
    id: "tires",
    label: "Hutchinson Touareg 700×45C",
    shortTitle: "Pneus 700×45C",
    x: 162,
    y: 325,
    badge: "Tubeless Ready",
    keyStat: "700×45C • Renfort Hardskin",
    beginner:
      "Des pneus larges et crantés qui accrochent sur les graviers et amortissent les chocs tout en restant rapides sur le goudron.",
    intermediate:
      "Polyvalence exemplaire piste/route avec protection anti-crevaison Hardskin et possibilité de passer en Tubeless pour rouler à plus basse pression.",
    expert:
      "Hutchinson Touareg 700×45C (45-622) tringles souples, carcasse 127 TPI Tubeless Ready, renfort textile Hardskin talon à talon, gomme bi-densité.",
  },
  {
    id: "cockpit",
    label: "Cintre Gravel Flare 16°",
    shortTitle: "Cintre Flare",
    x: 562,
    y: 92,
    badge: "Ergonomie Gravel",
    keyStat: "Flare 16° • Guidoline Gel",
    beginner:
      "Un guidon légèrement évasé vers l'extérieur qui offre une prise en main naturelle, stable et confortable sur les chemins.",
    intermediate:
      "Multiplie les positions de mains pour éviter l'engourdissement et améliore le bras de levier dans les descentes cassantes.",
    expert:
      "Cintre aluminium évasé (flare 16°, drop compact), largeur adaptée à la taille du cadre (400–440 mm), ruban confort anti-vibrations.",
  },
];

const OFFICIAL_SIZE_WEIGHTS: Record<string, number> = {
  XS: 10.5,
  S: 10.6,
  M: 10.7,
  L: 10.8,
  XL: 10.9,
  XXL: 10.98,
};

interface GravelTerrainConfig {
  id: TerrainPreset;
  label: string;
  shortDesc: string;
  baseBarMin: number;
  baseBarMax: number;
  suitabilityScore: number;
  verdict: string;
  tip: string;
}

const GRAVEL_TERRAINS: GravelTerrainConfig[] = [
  {
    id: "asphalt",
    label: "Route & Vélotaf",
    shortDesc: "Bitume rapide, pistes cyclables, trajets quotidiens",
    baseBarMin: 3.2,
    baseBarMax: 3.6,
    suitabilityScore: 88,
    verdict: "Très bon rendement sur route",
    tip: "Montez à ~3,4 bar pour minimiser la résistance au roulement des Touareg 45C.",
  },
  {
    id: "gravel-dry",
    label: "Gravel Sec & Chemins",
    shortDesc: "Pistes blanches, sous-bois, graviers roulants",
    baseBarMin: 2.5,
    baseBarMax: 2.9,
    suitabilityScore: 98,
    verdict: "Terrain de prédilection absolu",
    tip: "Le sweet-spot du cadre alu + fourche carbone : grip précis et confort maximal.",
  },
  {
    id: "mud-rain",
    label: "Boue & Pluie",
    shortDesc: "Sentiers humides, automne/hiver, racines glissantes",
    baseBarMin: 2.1,
    baseBarMax: 2.4,
    suitabilityScore: 92,
    verdict: "Freins hydrauliques & garde au sol prêts",
    tip: "Baissez la pression vers 2,2 bar (idéalement en Tubeless) pour maximiser l'empreinte au sol.",
  },
  {
    id: "bikepacking",
    label: "Bikepacking Chargé",
    shortDesc: "Voyage itinérant 2–7 jours avec sacoches cadre/fourche",
    baseBarMin: 2.8,
    baseBarMax: 3.3,
    suitabilityScore: 95,
    verdict: "Prêt pour l'aventure longue distance",
    tip: "Compensez +0,3 bar à l'arrière avec sacoches et surveillez la limite totale de 110 kg.",
  },
];

function formatEuro(val: number): string {
  return `${Math.round(val).toLocaleString("fr-FR")} €`;
}

function formatEuroExact(val: number): string {
  return `${val.toFixed(2).replace(".", ",")} €`;
}

function recommendSizeForHeight(cm: number): string {
  if (cm < 165) return "XS";
  if (cm < 173) return "S";
  if (cm < 181) return "M";
  if (cm < 189) return "L";
  if (cm < 196) return "XL";
  return "XXL";
}

function barToPsi(bar: number): number {
  return Math.round(bar * 14.5038);
}

export function BikeCockpitView({
  product,
  level,
  a11y,
  selectedModelId,
  onSelectModel,
  selectedSize,
  onSelectSize,
  terrain,
  onSelectTerrain,
  highlightedHotspot,
  onHighlightHotspot,
  onAddToCart,
  onOpenSecondLife,
}: BikeCockpitProps) {
  const [showPrunedFields, setShowPrunedFields] = useState<boolean>(false);
  const [riderHeightCm, setRiderHeightCm] = useState<number>(177);
  const [riderAndGearKg, setRiderAndGearKg] = useState<number>(76);
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const [packJustAdded, setPackJustAdded] = useState<boolean>(false);

  const activeTerrainId: TerrainPreset = GRAVEL_TERRAINS.some(
    (t) => t.id === terrain
  )
    ? terrain
    : "gravel-dry";

  const activeTerrain =
    GRAVEL_TERRAINS.find((t) => t.id === activeTerrainId) ?? GRAVEL_TERRAINS[1];

  // Accessories selection synced when terrain changes
  const [selectedAccIds, setSelectedAccIds] = useState<string[]>(() =>
    product.accessories
      .filter((a) => a.terrains.includes(activeTerrainId))
      .map((a) => a.id)
  );

  useEffect(() => {
    const matching = product.accessories
      .filter((a) => a.terrains.includes(activeTerrainId))
      .map((a) => a.id);
    setSelectedAccIds(
      matching.length > 0
        ? matching
        : product.accessories.slice(0, 2).map((a) => a.id)
    );
  }, [activeTerrainId, product.accessories]);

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

  const bikePrice = activeSku?.price ?? product.price;
  const previousPrice = activeSku?.previousPrice ?? product.previousPrice;
  const discountRate = activeSku?.discountRate ?? product.discountRate;

  const activeHotspotId: BikeHotspotId = BIKE_HOTSPOTS.some(
    (h) => h.id === highlightedHotspot
  )
    ? (highlightedHotspot as BikeHotspotId)
    : "drivetrain";

  const activeHotspot =
    BIKE_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? BIKE_HOTSPOTS[2];

  const matchingFunctionality = product.functionalities.find(
    (fn) => fn.hotspotId === activeHotspot.id
  );

  // Calculator derived metrics
  const recommendedSize = recommendSizeForHeight(riderHeightCm);
  const recommendedSku = activeVariant?.skus.find(
    (s) => s.sizeLabel.toUpperCase() === recommendedSize
  );
  const recommendedWeightKg =
    recommendedSku?.weightKg ?? OFFICIAL_SIZE_WEIGHTS[recommendedSize] ?? 10.7;

  const selectedSkuWeightKg =
    activeSku?.weightKg ??
    OFFICIAL_SIZE_WEIGHTS[activeSku?.sizeLabel.toUpperCase() ?? "M"] ??
    10.7;

  const estimatedSaddleHeightCm = (riderHeightCm * 0.45 * 0.885).toFixed(1);
  const maxLoadKg = product.maxLoadKg ?? 110;
  const totalSystemKg = Number(
    (riderAndGearKg + recommendedWeightKg).toFixed(1)
  );
  const loadPercent = Math.round((totalSystemKg / maxLoadKg) * 100);
  const remainingPayloadKg = Number((maxLoadKg - totalSystemKg).toFixed(1));

  // Tire pressure adjusted slightly for rider weight
  const weightBarDelta = (riderAndGearKg - 75) * 0.012;
  const pressureMin = Number(
    Math.max(1.8, Math.min(4.2, activeTerrain.baseBarMin + weightBarDelta)).toFixed(1)
  );
  const pressureMax = Number(
    Math.max(2.1, Math.min(4.5, activeTerrain.baseBarMax + weightBarDelta)).toFixed(1)
  );

  // Panoplie pack pricing (-15% on selected accessories)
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
  const packGrandTotal = Number((bikePrice + accessoriesDiscounted).toFixed(2));

  const copy = product.adaptiveCopy[level];
  const isOutOfStockOnline = activeSku ? !activeSku.availableOnline : false;
  const availableAlternativeSku = activeVariant?.skus.find(
    (s) => s.availableOnline && s.sizeLabel !== activeSku?.sizeLabel
  );

  const toggleAccessory = (id: string) => {
    setSelectedAccIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddBikeOnly = () => {
    const sizeLbl = activeSku?.sizeLabel ?? selectedSize;
    const modeNote = isOutOfStockOnline ? " — Retrait magasin 1h" : "";
    onAddToCart(
      `${product.name} (Taille ${sizeLbl}, ${selectedSkuWeightKg.toFixed(2).replace(".", ",")} kg${modeNote})`,
      bikePrice
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const handleAddPack = () => {
    const sizeLbl = activeSku?.sizeLabel ?? selectedSize;
    const accCount = selectedAccessories.length;
    onAddToCart(
      `Panoplie ${activeTerrain.label} : ${product.name} (${sizeLbl}) + ${accCount} accessoire${accCount > 1 ? "s" : ""} (-15%)`,
      packGrandTotal
    );
    setPackJustAdded(true);
    setTimeout(() => setPackJustAdded(false), 1800);
  };

  // =========================================================================
  // ZEN MODE: Calming 3-Block Summary (Hides dark telemetry & dense widgets)
  // =========================================================================
  if (a11y.zenMode) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col gap-6 py-2">
        {/* Bloc 1 : Identité & Prix */}
        <section
          className="hc-card grid gap-6 rounded-none border border-[#D9DDE1] bg-white p-6 md:grid-cols-12"
          aria-label="Bloc 1 : Présentation simplifiée du vélo"
        >
          <div className="md:col-span-5">
            <ProductGallery
              images={activeVariant?.images ?? []}
              productName={product.name}
              badgeText={discountRate ? `-${discountRate}%` : undefined}
              colorVariants={product.variants}
              selectedModelId={selectedModelId}
              onSelectModel={onSelectModel}
            />
          </div>
          <div className="flex flex-col justify-center gap-3 md:col-span-7">
            <span className="inline-flex w-fit rounded-full bg-[#E3E6FC] px-3 py-1 text-xs font-bold text-[#3643BA]">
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
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-[#001018]">
                {formatEuro(bikePrice)}
              </span>
              {previousPrice && (
                <span className="text-base text-[#687787] line-through">
                  {formatEuro(previousPrice)}
                </span>
              )}
              {discountRate && (
                <span className="rounded-full bg-[#D70321] px-2.5 py-0.5 text-xs font-black text-white">
                  -{discountRate}%
                </span>
              )}
            </div>
          </div>
        </section>

        {/* Bloc 2 : Taille & Action */}
        <section
          className="hc-card flex flex-col gap-4 rounded-none border border-[#D9DDE1] bg-white p-6"
          aria-label="Bloc 2 : Sélection de la taille et commande"
        >
          <h2 className="font-display text-lg font-extrabold text-[#001018]">
            1. Choisissez la taille du cadre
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
                    "min-w-[78px] rounded-none border-2 px-4 py-2.5 text-sm font-bold",
                    !sku.availableOnline && "vp-size-oos",
                    isSelected
                      ? "border-[#3643BA] bg-[#3643BA] text-white"
                      : "border-[#D9DDE1] bg-white text-[#001018]"
                  )}
                >
                  {sku.sizeLabel}
                </button>
              );
            })}
          </div>

          {isOutOfStockOnline && (
            <div className="rounded-none border-l-4 border-[#FFCD4E] bg-[#FFFBEB] p-3.5 text-sm text-[#001018]">
              Taille {selectedSize} épuisée en livraison web, mais disponible en{" "}
              <strong>retrait magasin</strong> ou en{" "}
              <button
                type="button"
                onClick={onOpenSecondLife}
                className="font-extrabold text-[#3643BA] underline"
              >
                Decathlon Seconde Vie ({formatEuro(product.secondLife.secondLifePrice)})
              </button>
              .
            </div>
          )}

          <button
            type="button"
            onClick={handleAddBikeOnly}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#3643BA] px-6 py-4 text-base font-extrabold text-white hover:bg-[#313DAA]"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {justAdded
              ? "Ajouté !"
              : isOutOfStockOnline
                ? `Réserver en magasin — ${formatEuro(bikePrice)}`
                : `Ajouter au panier — ${formatEuro(bikePrice)}`}
          </button>
        </section>

        {/* Bloc 3 : 3 Essentiels & Garantie */}
        <section
          className="hc-card flex flex-col gap-3 rounded-none border border-[#D9DDE1] bg-[#F5F4F5] p-6"
          aria-label="Bloc 3 : Points clés et garanties"
        >
          <h2 className="font-display text-lg font-extrabold text-[#001018]">
            2. L&apos;essentiel à savoir avant de rouler
          </h2>
          <ul className="flex flex-col gap-2">
            {copy.keyTakeaways.slice(0, 3).map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm font-medium text-[#001018]"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#006F43]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="rounded-none border-l-4 border-[#3643BA] bg-white p-3 text-sm text-[#344450]">
            <strong>Transparence :</strong> {copy.honestAlert} • Charge max{" "}
            {maxLoadKg} kg • {product.secondLife.warrantyHeadline}.
          </p>
        </section>
      </div>
    );
  }

  // =========================================================================
  // STANDARD MODE: High-Precision Van Rysel Engineering Cockpit
  // =========================================================================
  return (
    <div className="flex flex-col gap-8">
      {/* 1. Dark Charcoal Engineering Telemetry Header Bar */}
      <section
        className="hc-card rounded-none bg-[#142129] text-white"
        aria-label="Barre de télémétrie ADN Produit Van Rysel"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3643BA] px-3 py-1 text-xs font-extrabold tracking-wider text-white uppercase">
              <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
              Cockpit Atelier Van Rysel
            </span>
            <span className="text-xs font-semibold text-slate-300">
              Complexité technique{" "}
              <strong className="text-white">
                {product.dna.complexityScore}/100
              </strong>
            </span>
          </div>

          {/* LIVE PRODUCT DNA BADGE: Real decathlon.fr bug solved! */}
          <button
            type="button"
            onClick={() => setShowPrunedFields((v) => !v)}
            aria-expanded={showPrunedFields}
            className="inline-flex items-center gap-2 rounded-full border border-[#02BE8A]/60 bg-[#02BE8A]/15 px-3.5 py-1.5 text-xs font-bold text-[#02BE8A] transition-colors hover:bg-[#02BE8A]/25"
          >
            <Filter className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {product.dna.prunedNoiseCount || 7} champs « non concerné »
              (batterie/moteur VAE) filtrés automatiquement
            </span>
            {showPrunedFields ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Expandable Pruned Fields Proof Drawer */}
        {showPrunedFields && (
          <div className="border-t border-[#263844] bg-[#0F1920] px-5 py-3.5 text-xs">
            <p className="font-bold text-[#FFCD4E]">
              Nettoyage Caméléon en direct sur le JSON officiel Decathlon :
            </p>
            <p className="mt-1 text-slate-300">
              Ce vélo gravel est 100% musculaire. Notre analyseur d&apos;ADN a
              automatiquement purgé les champs e-bike parasites (« non concerné »)
              qui polluent la fiche classique :
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {(product.dna.prunedFieldsSample.length > 0
                ? product.dna.prunedFieldsSample
                : [
                    "Capacité batterie : non concerné",
                    "Couple moteur : non concerné",
                    "Position moteur : non concerné",
                    "Autonomie électrique : non concerné",
                    "Temps de charge : non concerné",
                    "Écran VAE : non concerné",
                    "Assistance marche : non concerné",
                  ]
              ).map((field, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-slate-700 bg-[#1A2A34] px-2.5 py-0.5 text-[11px] font-medium text-slate-300 line-through decoration-[#D70321]"
                >
                  {field}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Quick Telemetry KPI Strip */}
        <div className="grid grid-cols-2 divide-x divide-[#263844] border-t border-[#263844] text-xs sm:grid-cols-4">
          <div className="px-4 py-2.5">
            <span className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Poids Taille {activeSku?.sizeLabel ?? selectedSize}
            </span>
            <span className="font-display text-sm font-extrabold text-white tabular-nums">
              {selectedSkuWeightKg.toFixed(2).replace(".", ",")} kg
            </span>
          </div>
          <div className="px-4 py-2.5">
            <span className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Transmission
            </span>
            <span className="font-display text-sm font-extrabold text-white">
              SRAM Apex 1×12v
            </span>
          </div>
          <div className="px-4 py-2.5">
            <span className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Charge max certifiée
            </span>
            <span className="font-display text-sm font-extrabold text-[#FFCD4E] tabular-nums">
              {maxLoadKg} kg (vélo + cycliste)
            </span>
          </div>
          <div className="px-4 py-2.5">
            <span className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Réparabilité Atelier
            </span>
            <span className="font-display text-sm font-extrabold text-[#02BE8A] tabular-nums">
              {product.secondLife.repairabilityScore.toFixed(1).replace(".", ",")}{" "}
              / 10
            </span>
          </div>
        </div>
      </section>

      {/* 2. Main Hero Grid: Dark Studio Gallery + Sharp Vitamin Play Buy-Box */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ProductGallery
            images={activeVariant?.images ?? []}
            productName={product.name}
            badgeText={
              discountRate ? `-${discountRate}% OFFRE ATELIER` : "VAN RYSEL GRAVEL"
            }
            isDark={true}
            colorVariants={product.variants}
            selectedModelId={selectedModelId}
            onSelectModel={onSelectModel}
          />
        </div>

        <div className="hc-card flex flex-col justify-between gap-5 rounded-none border border-[#D9DDE1] bg-white p-5 sm:p-6 lg:col-span-5">
          {/* Identity & Rating */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#142129] px-2.5 py-0.5 text-xs font-extrabold tracking-wider text-white uppercase">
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
                  ({product.reviewCount} avis)
                </span>
              </div>
            </div>

            <h1 className="font-display text-2xl leading-tight font-extrabold text-[#001018]">
              {product.name}
            </h1>
            <p className="text-sm font-bold text-[#3643BA]">{copy.headline}</p>
            <p className="text-sm leading-relaxed text-[#344450]">
              {copy.summary}
            </p>
          </div>

          {/* Pricing Block with Promo Red -14% Pill */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#EFF1F3] py-3.5">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-display text-3xl font-black text-[#001018] tabular-nums">
                  {formatEuro(bikePrice)}
                </span>
                {previousPrice && (
                  <span className="text-base font-semibold text-[#687787] line-through tabular-nums">
                    {formatEuro(previousPrice)}
                  </span>
                )}
                {discountRate && (
                  <span className="rounded-full bg-[#D70321] px-2.5 py-0.5 text-xs font-black text-white">
                    -{discountRate}%
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs font-medium text-[#595959]">
                Ou 4× {formatEuroExact(bikePrice / 4)} sans frais • Monté &
                réglé en Atelier
              </p>
            </div>
          </div>

          {/* Sharp Size Swatches with Exact Weight per Size */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold tracking-wider text-[#001018] uppercase">
                Taille cadre :{" "}
                <span className="text-[#3643BA]">{selectedSize}</span>
              </span>
              <span className="font-semibold text-[#595959]">
                Poids exact :{" "}
                <strong className="text-[#001018] tabular-nums">
                  {selectedSkuWeightKg.toFixed(2).replace(".", ",")} kg
                </strong>
              </span>
            </div>

            <div
              className="grid grid-cols-3 gap-2"
              role="radiogroup"
              aria-label="Sélection de la taille du cadre"
            >
              {(activeVariant?.skus ?? []).map((sku) => {
                const isSelected = sku.sizeLabel === selectedSize;
                const oos = !sku.availableOnline;
                const wt =
                  sku.weightKg ??
                  OFFICIAL_SIZE_WEIGHTS[sku.sizeLabel.toUpperCase()];
                return (
                  <button
                    key={sku.skuId}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectSize(sku.sizeLabel)}
                    className={cn(
                      "flex flex-col items-center justify-center rounded-none border-2 px-2 py-2.5 transition-all",
                      oos && "vp-size-oos bg-[#F7F8F9]",
                      isSelected
                        ? "border-[#3643BA] bg-[#3643BA] text-white"
                        : "border-[#D9DDE1] bg-white text-[#001018] hover:border-[#3643BA]"
                    )}
                  >
                    <span className="text-sm font-extrabold">
                      {sku.sizeLabel}
                    </span>
                    <span
                      className={cn(
                        "text-[10px] font-semibold tabular-nums",
                        isSelected ? "text-[#E3E6FC]" : "text-[#687787]"
                      )}
                    >
                      {oos
                        ? "Magasin / 2nde Vie"
                        : wt
                          ? `${wt.toFixed(2).replace(".", ",")} kg`
                          : "En stock"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SMART STOCK-OUT PIVOT (No dead-end when !availableOnline!) */}
          {isOutOfStockOnline && activeSku && (
            <div
              className="rounded-none border-2 border-[#FFCD4E] bg-[#FFFBEB] p-4"
              role="status"
              aria-live="polite"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#E5A500]"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-2 text-xs">
                  <p className="font-extrabold text-[#001018]">
                    Taille {activeSku.sizeLabel} épuisée en livraison web — 2
                    solutions immédiates :
                  </p>

                  {/* Store pickup list */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <MapPin
                      className="h-3.5 w-3.5 text-[#006F43]"
                      aria-hidden="true"
                    />
                    <span className="font-bold text-[#006F43]">
                      Retrait 1h dispo :
                    </span>
                    {(activeSku.availableInStores.length > 0
                      ? activeSku.availableInStores
                      : ["Decathlon Campus Lille", "Decathlon Paris Madeleine"]
                    ).map((store, idx) => (
                      <span
                        key={idx}
                        className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-[#001018] ring-1 ring-[#D9DDE1]"
                      >
                        {store}
                      </span>
                    ))}
                  </div>

                  {/* Seconde Vie Pivot + Alternative Size */}
                  <div className="mt-1 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onOpenSecondLife}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#006F43] px-3.5 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-[#029E73]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Decathlon Seconde Vie ({formatEuro(product.secondLife.secondLifePrice)})
                    </button>
                    {availableAlternativeSku && (
                      <button
                        type="button"
                        onClick={() =>
                          onSelectSize(availableAlternativeSku.sizeLabel)
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-[#3643BA] bg-white px-3 py-1.5 text-xs font-bold text-[#3643BA] hover:bg-[#E3E6FC]"
                      >
                        Voir taille {availableAlternativeSku.sizeLabel} en stock
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Primary Action CTAs */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleAddBikeOnly}
              className={cn(
                "inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-base font-extrabold text-white shadow-sm transition-colors",
                justAdded
                  ? "bg-[#006F43]"
                  : "bg-[#3643BA] hover:bg-[#313DAA] active:bg-[#262F82]"
              )}
            >
              {justAdded ? (
                <>
                  <Check className="h-5 w-5" aria-hidden="true" />
                  <span>Ajouté à votre sélection !</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                  <span>
                    {isOutOfStockOnline
                      ? `Réserver en magasin (Taille ${selectedSize}) — ${formatEuro(bikePrice)}`
                      : `Ajouter au panier (Taille ${selectedSize}) — ${formatEuro(bikePrice)}`}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSecondLife}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[#006F43] bg-white px-5 py-2.5 text-xs font-extrabold text-[#006F43] transition-colors hover:bg-[#02BE8A]/10"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>
                Disponible en Seconde Vie dès{" "}
                {formatEuro(product.secondLife.secondLifePrice)} (
                {product.secondLife.secondLifeStockCount} vélo
                {product.secondLife.secondLifeStockCount > 1 ? "s" : ""} vérifié
                {product.secondLife.secondLifeStockCount > 1 ? "s" : ""} Atelier)
              </span>
            </button>
          </div>

          {/* Honest Alert Callout */}
          <div className="rounded-none border-l-4 border-[#D70321] bg-[#F5F4F5] p-3 text-xs leading-relaxed text-[#1A2A34]">
            <strong className="font-extrabold text-[#001018]">
              Note honnête Atelier :
            </strong>{" "}
            {copy.honestAlert}
          </div>
        </div>
      </div>

      {/* 3. INTERACTIVE X-RAY SVG GRAVEL BIKE DIAGRAM (Synced with AI Co-Pilot!) */}
      <section
        className="hc-card overflow-hidden rounded-none border border-[#263844] bg-[#142129] text-white"
        aria-label="Radiographie interactive des composants du vélo gravel"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263844] px-5 py-4 sm:px-6">
          <div>
            <span className="text-[11px] font-extrabold tracking-wider text-[#02BE8A] uppercase">
              Radiographie X-Ray • Synchronisée Co-Pilote IA
            </span>
            <h2 className="font-display text-xl font-extrabold text-white">
              Inspectez les 6 composants clés du Gravel SRAM Apex
            </h2>
          </div>
          <span className="rounded-full border border-[#3643BA] bg-[#3643BA]/25 px-3.5 py-1 text-xs font-bold text-[#E3E6FC]">
            Discours adapté :{" "}
            {level === "beginner"
              ? "Débutant"
              : level === "intermediate"
                ? "Intermédiaire"
                : "Expert"}
          </span>
        </div>

        <div className="grid lg:grid-cols-12">
          {/* Interactive SVG Blueprint Stage */}
          <div className="relative flex flex-col justify-between bg-[#0E181E] p-4 sm:p-6 lg:col-span-8">
            <svg
              viewBox="0 0 820 420"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Schéma X-Ray interactif du vélo Gravel Van Rysel avec 6 points d'inspection"
            >
              <defs>
                <pattern
                  id="cockpitGrid"
                  width="28"
                  height="28"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 28 0 L 0 0 0 28"
                    fill="none"
                    stroke="#1E303C"
                    strokeWidth="0.8"
                  />
                </pattern>
                <radialGradient id="hotspotGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#02BE8A" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#02BE8A" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Engineering Grid Background */}
              <rect width="820" height="420" fill="url(#cockpitGrid)" />
              <line
                x1="40"
                y1="378"
                x2="780"
                y2="378"
                stroke="#2D4250"
                strokeWidth="2"
                strokeDasharray="6 6"
              />

              {/* REAR WHEEL (700x45C Gravel Tire + Rim + 160mm Rotor + Spokes) */}
              <g>
                <circle
                  cx="212"
                  cy="286"
                  r="88"
                  fill="none"
                  stroke={activeHotspotId === "tires" ? "#02BE8A" : "#4A6170"}
                  strokeWidth={activeHotspotId === "tires" ? "16" : "14"}
                />
                <circle
                  cx="212"
                  cy="286"
                  r="77"
                  fill="none"
                  stroke="#94A9B8"
                  strokeWidth="3"
                />
                {/* Knobby tread dashes */}
                <circle
                  cx="212"
                  cy="286"
                  r="95"
                  fill="none"
                  stroke={activeHotspotId === "tires" ? "#FFCD4E" : "#344450"}
                  strokeWidth="3"
                  strokeDasharray="5 7"
                />
                {/* Spokes */}
                {[0, 30, 60, 90, 120, 150].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  return (
                    <line
                      key={`rs-${deg}`}
                      x1={212 - Math.cos(rad) * 75}
                      y1={286 - Math.sin(rad) * 75}
                      x2={212 + Math.cos(rad) * 75}
                      y2={286 + Math.sin(rad) * 75}
                      stroke="#344450"
                      strokeWidth="1.2"
                    />
                  );
                })}
                {/* Rear 12v Cassette & Disc Rotor */}
                <circle
                  cx="212"
                  cy="286"
                  r="24"
                  fill="#1A2A34"
                  stroke={
                    activeHotspotId === "drivetrain" ? "#FFCD4E" : "#687787"
                  }
                  strokeWidth="3"
                  strokeDasharray="4 2"
                />
                <circle cx="212" cy="286" r="10" fill="#94A9B8" />
              </g>

              {/* FRONT WHEEL (700x45C Gravel Tire + 160mm Disc Brake) */}
              <g>
                <circle
                  cx="624"
                  cy="286"
                  r="88"
                  fill="none"
                  stroke={activeHotspotId === "tires" ? "#02BE8A" : "#4A6170"}
                  strokeWidth={activeHotspotId === "tires" ? "16" : "14"}
                />
                <circle
                  cx="624"
                  cy="286"
                  r="77"
                  fill="none"
                  stroke="#94A9B8"
                  strokeWidth="3"
                />
                <circle
                  cx="624"
                  cy="286"
                  r="95"
                  fill="none"
                  stroke={activeHotspotId === "tires" ? "#FFCD4E" : "#344450"}
                  strokeWidth="3"
                  strokeDasharray="5 7"
                />
                {[0, 30, 60, 90, 120, 150].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  return (
                    <line
                      key={`fs-${deg}`}
                      x1={624 - Math.cos(rad) * 75}
                      y1={286 - Math.sin(rad) * 75}
                      x2={624 + Math.cos(rad) * 75}
                      y2={286 + Math.sin(rad) * 75}
                      stroke="#344450"
                      strokeWidth="1.2"
                    />
                  );
                })}
                {/* Front 160mm Hydraulic Rotor */}
                <circle
                  cx="624"
                  cy="286"
                  r="25"
                  fill="none"
                  stroke={activeHotspotId === "brakes" ? "#D70321" : "#94A9B8"}
                  strokeWidth={activeHotspotId === "brakes" ? "4" : "2.5"}
                  strokeDasharray="6 3"
                />
                <circle cx="624" cy="286" r="9" fill="#CBD5E1" />
                {/* Hydraulic Caliper */}
                <rect
                  x="603"
                  y="258"
                  width="15"
                  height="22"
                  rx="3"
                  fill={activeHotspotId === "brakes" ? "#D70321" : "#64748B"}
                />
              </g>

              {/* ALUMINUM GRAVEL FRAME (6061 T6) */}
              <g
                stroke={activeHotspotId === "frame" ? "#5261E0" : "#E2E8F0"}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              >
                {/* Chainstays */}
                <line x1="212" y1="286" x2="395" y2="294" strokeWidth="8" />
                {/* Seatstays */}
                <line x1="212" y1="286" x2="338" y2="156" strokeWidth="6" />
                {/* Seat tube */}
                <line x1="395" y1="294" x2="332" y2="136" strokeWidth="10" />
                {/* Top tube */}
                <line x1="336" y1="152" x2="544" y2="132" strokeWidth="10" />
                {/* Down tube */}
                <line x1="395" y1="294" x2="546" y2="144" strokeWidth="13" />
                {/* Head tube */}
                <line x1="538" y1="112" x2="556" y2="162" strokeWidth="13" />
              </g>

              {/* Bottle Cage Mount Dots on Down Tube */}
              <circle cx="468" cy="222" r="2.5" fill="#FFCD4E" />
              <circle cx="496" cy="194" r="2.5" fill="#FFCD4E" />

              {/* CARBON FORK */}
              <path
                d="M554 158 L624 286"
                stroke={activeHotspotId === "fork" ? "#02BE8A" : "#94A9B8"}
                strokeWidth="10"
                strokeLinecap="round"
              />
              {/* Fork cargo mounts */}
              <circle cx="585" cy="214" r="2.5" fill="#FFCD4E" />
              <circle cx="598" cy="238" r="2.5" fill="#FFCD4E" />

              {/* SEATPOST & SADDLE */}
              <line
                x1="332"
                y1="136"
                x2="314"
                y2="92"
                stroke="#94A9B8"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M276 88 Q314 82 356 90 Q332 98 286 96 Z"
                fill="#E2E8F0"
              />

              {/* FLARED GRAVEL COCKPIT (Stem + Drop Bar + STI Hydraulic Hoods) */}
              <g
                fill="none"
                stroke={activeHotspotId === "cockpit" ? "#FFCD4E" : "#E2E8F0"}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Stem */}
                <line x1="538" y1="112" x2="532" y2="94" strokeWidth="7" />
                <line x1="532" y1="94" x2="574" y2="88" strokeWidth="8" />
                {/* Drop bar curve */}
                <path
                  d="M574 88 C610 86 626 106 616 130 C608 148 588 152 562 150"
                  strokeWidth="8"
                />
                {/* Hydraulic brake hood */}
                <path
                  d="M598 92 L614 72 L622 80 L612 104"
                  stroke={activeHotspotId === "brakes" ? "#D70321" : "#3643BA"}
                  strokeWidth="6"
                />
              </g>

              {/* DRIVETRAIN: SRAM Apex 1x12 Chainring + Chain + Rear Derailleur */}
              <g>
                {/* Chain upper & lower */}
                <line
                  x1="212"
                  y1="264"
                  x2="395"
                  y2="270"
                  stroke={
                    activeHotspotId === "drivetrain" ? "#FFCD4E" : "#94A9B8"
                  }
                  strokeWidth="2.5"
                  strokeDasharray="4 2"
                />
                <line
                  x1="226"
                  y1="316"
                  x2="395"
                  y2="318"
                  stroke={
                    activeHotspotId === "drivetrain" ? "#FFCD4E" : "#94A9B8"
                  }
                  strokeWidth="2.5"
                  strokeDasharray="4 2"
                />
                {/* 40T Chainring */}
                <circle
                  cx="395"
                  cy="294"
                  r="24"
                  fill="#142129"
                  stroke={
                    activeHotspotId === "drivetrain" ? "#FFCD4E" : "#CBD5E1"
                  }
                  strokeWidth="4"
                />
                <line
                  x1="395"
                  y1="294"
                  x2="424"
                  y2="328"
                  stroke="#CBD5E1"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                {/* Rear Derailleur cage */}
                <path
                  d="M214 294 L228 326 L216 334"
                  fill="none"
                  stroke={
                    activeHotspotId === "drivetrain" ? "#FFCD4E" : "#94A9B8"
                  }
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </g>

              {/* 6 INTERACTIVE PULSING HOTSPOTS */}
              {BIKE_HOTSPOTS.map((hs, idx) => {
                const isSelected = hs.id === activeHotspotId;
                return (
                  <g
                    key={hs.id}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspecter ${hs.label}`}
                    onClick={() => onHighlightHotspot(hs.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onHighlightHotspot(hs.id);
                      }
                    }}
                  >
                    {isSelected && (
                      <circle
                        cx={hs.x}
                        cy={hs.y}
                        r="30"
                        fill="url(#hotspotGlow)"
                      />
                    )}
                    {!a11y.reducedMotion && (
                      <circle
                        cx={hs.x}
                        cy={hs.y}
                        r={isSelected ? "20" : "15"}
                        fill="none"
                        stroke={isSelected ? "#FFCD4E" : "#02BE8A"}
                        strokeWidth="2"
                        className="animate-ping"
                        style={{ transformOrigin: `${hs.x}px ${hs.y}px` }}
                      />
                    )}
                    <circle
                      cx={hs.x}
                      cy={hs.y}
                      r={isSelected ? "15" : "12"}
                      fill={isSelected ? "#3643BA" : "#02BE8A"}
                      stroke={isSelected ? "#FFCD4E" : "#FFFFFF"}
                      strokeWidth="3"
                    />
                    <text
                      x={hs.x}
                      y={hs.y + 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="900"
                      fill="#FFFFFF"
                    >
                      {idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Quick Hotspot Pills Bar */}
            <div
              className="mt-3 flex flex-wrap gap-2"
              role="tablist"
              aria-label="Sélection rapide d'un composant du vélo"
            >
              {BIKE_HOTSPOTS.map((hs, idx) => {
                const isSelected = hs.id === activeHotspotId;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onHighlightHotspot(hs.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all",
                      isSelected
                        ? "bg-[#3643BA] text-white ring-2 ring-[#FFCD4E]"
                        : "bg-[#1A2A34] text-slate-200 hover:bg-[#243844]"
                    )}
                  >
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/15 text-[10px] font-black">
                      {idx + 1}
                    </span>
                    <span>{hs.shortTitle}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Inspector Card (Dynamically adapted to ExpertiseLevel) */}
          <div className="flex flex-col justify-between gap-4 border-t border-[#263844] bg-[#142129] p-5 sm:p-6 lg:col-span-4 lg:border-t-0 lg:border-l">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#FFCD4E] px-3 py-0.5 text-[11px] font-black text-[#001018] uppercase">
                  {activeHotspot.badge}
                </span>
                <span className="text-[11px] font-bold text-[#02BE8A] uppercase">
                  Point actif
                </span>
              </div>

              <h3 className="font-display text-xl font-extrabold text-white">
                {activeHotspot.label}
              </h3>

              <div className="rounded-none border border-[#263844] bg-[#0E181E] px-3.5 py-2.5 text-xs font-bold text-[#E3E6FC]">
                {activeHotspot.keyStat}
              </div>

              <p className="text-sm leading-relaxed text-slate-200">
                {activeHotspot[level]}
              </p>

              {matchingFunctionality && (
                <div className="rounded-none border-l-2 border-[#02BE8A] bg-[#1A2A34] p-3 text-xs text-slate-300">
                  <span className="block font-bold text-white">
                    Fiche technique officielle ({matchingFunctionality.title}) :
                  </span>
                  <span className="mt-0.5 block">
                    {matchingFunctionality.value}
                  </span>
                </div>
              )}
            </div>

            <div className="border-t border-[#263844] pt-3 text-xs text-slate-400">
              Astuce : demandez au{" "}
              <strong className="text-white">Co-Pilote IA</strong> « Parle-moi
              des freins » ou « C&apos;est quoi le monoplateau ? » pour cibler
              ce schéma automatiquement.
            </div>
          </div>
        </div>
      </section>

      {/* 4. SMART FRAME SIZE, EXACT WEIGHT & 110 KG SAFETY CALCULATOR */}
      <section
        className="hc-card rounded-none border border-[#D9DDE1] bg-white p-5 sm:p-6"
        aria-label="Calculateur morphologique taille de cadre, poids exact et charge maximale"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFF1F3] pb-4">
          <div>
            <span className="text-[11px] font-extrabold tracking-wider text-[#3643BA] uppercase">
              Calculateur Morphologique Atelier
            </span>
            <h2 className="font-display text-xl font-extrabold text-[#001018]">
              Taille exacte, poids réel & contrôle charge max 110 kg
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSelectSize(recommendedSize)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#3643BA] px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-[#313DAA]"
          >
            <span>Appliquer la taille {recommendedSize}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          {/* Interactive Sliders */}
          <div className="flex flex-col justify-center gap-5 lg:col-span-6">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <label
                  htmlFor="rider-height-slider"
                  className="font-extrabold text-[#001018]"
                >
                  Votre taille (cm)
                </label>
                <span className="rounded-full bg-[#E3E6FC] px-3 py-0.5 font-black text-[#3643BA] tabular-nums">
                  {riderHeightCm} cm
                </span>
              </div>
              <input
                id="rider-height-slider"
                type="range"
                min={154}
                max={200}
                step={1}
                value={riderHeightCm}
                onChange={(e) => setRiderHeightCm(Number(e.target.value))}
                className="h-2.5 w-full cursor-pointer accent-[#3643BA]"
              />
              <div className="mt-1 flex justify-between text-[11px] font-semibold text-[#687787]">
                <span>154 cm (XS)</span>
                <span>177 cm (M)</span>
                <span>200 cm (XXL)</span>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <label
                  htmlFor="rider-weight-slider"
                  className="font-extrabold text-[#001018]"
                >
                  Poids cycliste + équipement / sacoches (kg)
                </label>
                <span className="rounded-full bg-[#F5F4F5] px-3 py-0.5 font-black text-[#001018] tabular-nums">
                  {riderAndGearKg} kg
                </span>
              </div>
              <input
                id="rider-weight-slider"
                type="range"
                min={50}
                max={115}
                step={1}
                value={riderAndGearKg}
                onChange={(e) => setRiderAndGearKg(Number(e.target.value))}
                className="h-2.5 w-full cursor-pointer accent-[#3643BA]"
              />
              <div className="mt-1 flex justify-between text-[11px] font-semibold text-[#687787]">
                <span>50 kg</span>
                <span>82 kg</span>
                <span>115 kg (test limite)</span>
              </div>
            </div>
          </div>

          {/* Live Telemetry Output Cards */}
          <div className="flex flex-col gap-4 lg:col-span-6">
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-none border border-[#3643BA] bg-[#E3E6FC]/40 p-3 text-center">
                <span className="block text-[10px] font-extrabold text-[#3643BA] uppercase">
                  Taille idéale
                </span>
                <span className="font-display text-2xl font-black text-[#001018]">
                  {recommendedSize}
                </span>
              </div>
              <div className="rounded-none border border-[#D9DDE1] bg-[#F5F4F5] p-3 text-center">
                <span className="block text-[10px] font-extrabold text-[#595959] uppercase">
                  Poids exact ({recommendedSize})
                </span>
                <span className="font-display text-2xl font-black text-[#001018] tabular-nums">
                  {recommendedWeightKg.toFixed(2).replace(".", ",")}
                  <span className="text-xs font-bold"> kg</span>
                </span>
              </div>
              <div className="rounded-none border border-[#D9DDE1] bg-[#F5F4F5] p-3 text-center">
                <span className="block text-[10px] font-extrabold text-[#595959] uppercase">
                  Hauteur selle est.
                </span>
                <span className="font-display text-2xl font-black text-[#001018] tabular-nums">
                  {estimatedSaddleHeightCm.replace(".", ",")}
                  <span className="text-xs font-bold"> cm</span>
                </span>
              </div>
            </div>

            {/* Live 110 kg Max Load Safety Bar */}
            <div className="rounded-none border border-[#D9DDE1] bg-[#F7F8F9] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-[#001018]">
                  <Scale className="h-4 w-4 text-[#3643BA]" aria-hidden="true" />
                  Charge totale système (cycliste + sacoches + vélo)
                </span>
                <span
                  className={cn(
                    "font-black tabular-nums",
                    loadPercent > 100
                      ? "text-[#D70321]"
                      : loadPercent >= 88
                        ? "text-[#B45309]"
                        : "text-[#006F43]"
                  )}
                >
                  {totalSystemKg.toFixed(1).replace(".", ",")} / {maxLoadKg} kg (
                  {loadPercent}%)
                </span>
              </div>

              <div
                className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-[#D9DDE1]"
                role="progressbar"
                aria-valuenow={Math.min(loadPercent, 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Pourcentage de la charge maximale autorisée de 110 kg"
              >
                <div
                  style={{ width: `${Math.min(loadPercent, 100)}%` }}
                  className={cn(
                    "h-full rounded-full transition-all",
                    loadPercent > 100
                      ? "bg-[#D70321]"
                      : loadPercent >= 88
                        ? "bg-[#FFCD4E]"
                        : "bg-[#02BE8A]"
                  )}
                />
              </div>

              <p className="mt-2 text-xs font-medium text-[#344450]">
                {remainingPayloadKg >= 0 ? (
                  <>
                    Marge bagagerie disponible :{" "}
                    <strong className="text-[#006F43]">
                      +{remainingPayloadKg.toFixed(1).replace(".", ",")} kg
                    </strong>{" "}
                    avant la limite homologuée de {maxLoadKg} kg.
                  </>
                ) : (
                  <span className="font-bold text-[#D70321]">
                    Attention : limite homologuée {maxLoadKg} kg dépassée de{" "}
                    {Math.abs(remainingPayloadKg).toFixed(1).replace(".", ",")} kg
                    — allégez vos sacoches pour préserver roues et garantie.
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. LIVE TERRAIN & PANOPLIE SIMULATOR (-15% Gold Total) */}
      <section
        className="hc-card rounded-none border border-[#D9DDE1] bg-white p-5 sm:p-6"
        aria-label="Simulateur de terrain, pression pneus et panoplie contextualisée"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-extrabold tracking-wider text-[#3643BA] uppercase">
              Simulateur Terrain & Panoplie -15%
            </span>
            <h2 className="font-display text-xl font-extrabold text-[#001018]">
              Adaptez pression & équipement à votre sortie
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFCD4E] px-3.5 py-1 text-xs font-black text-[#001018]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            -15% immédiat sur les accessoires du pack
          </span>
        </div>

        {/* 4 Terrain Preset Buttons */}
        <div
          className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
          role="radiogroup"
          aria-label="Choix du terrain de pratique"
        >
          {GRAVEL_TERRAINS.map((preset) => {
            const isSelected = preset.id === activeTerrainId;
            return (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onSelectTerrain(preset.id)}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-none border-2 p-3.5 text-left transition-all",
                  isSelected
                    ? "border-[#3643BA] bg-[#E3E6FC]/55"
                    : "border-[#D9DDE1] bg-[#F7F8F9] hover:border-[#3643BA]/60"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-display text-sm font-extrabold text-[#001018]">
                    {preset.label}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-black",
                      isSelected
                        ? "bg-[#3643BA] text-white"
                        : "bg-white text-[#006F43]"
                    )}
                  >
                    {preset.suitabilityScore}/100
                  </span>
                </div>
                <span className="text-xs text-[#595959]">
                  {preset.shortDesc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Pressure + Matching Panoplie Grid */}
        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          {/* Left: Tire Pressure & Terrain Suitability Telemetry */}
          <div className="flex flex-col justify-between gap-4 rounded-none bg-[#142129] p-5 text-white lg:col-span-5">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#02BE8A] uppercase">
                  <Gauge className="h-4 w-4" aria-hidden="true" />
                  Pression Pneus 700×45C
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold">
                  Pour {riderAndGearKg} kg
                </span>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="font-display text-3xl font-black text-[#FFCD4E] tabular-nums">
                  {pressureMin.toFixed(1).replace(".", ",")} –{" "}
                  {pressureMax.toFixed(1).replace(".", ",")} bar
                </span>
                <span className="text-xs font-semibold text-slate-300 tabular-nums">
                  ({barToPsi(pressureMin)}–{barToPsi(pressureMax)} PSI)
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold text-[#02BE8A]">
                <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Adéquation {activeTerrain.suitabilityScore}/100 —{" "}
                  {activeTerrain.verdict}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-slate-300">
                {activeTerrain.tip}
              </p>
            </div>

            {/* Iconic Decathlon Gold Pack Total Box */}
            <div className="rounded-none bg-[#FFCD4E] p-4 text-[#001018]">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>
                  Vélo ({selectedSize}) + {selectedAccessories.length}{" "}
                  accessoire{selectedAccessories.length > 1 ? "s" : ""}
                </span>
                {packSavings > 0 && (
                  <span className="rounded-full bg-[#001018] px-2.5 py-0.5 text-[11px] font-black text-[#FFCD4E]">
                    -{formatEuroExact(packSavings)}
                  </span>
                )}
              </div>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-xs font-extrabold uppercase">
                  Total Panoplie
                </span>
                <span className="font-display text-2xl font-black tabular-nums">
                  {formatEuroExact(packGrandTotal)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleAddPack}
                className={cn(
                  "mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-3 text-xs font-extrabold text-white transition-colors",
                  packJustAdded
                    ? "bg-[#006F43]"
                    : "bg-[#3643BA] hover:bg-[#313DAA]"
                )}
              >
                {packJustAdded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Panoplie ajoutée au panier !</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>Ajouter la panoplie complète</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Selectable Contextual Accessories */}
          <div className="flex flex-col gap-2.5 lg:col-span-7">
            <p className="text-xs font-extrabold tracking-wider text-[#595959] uppercase">
              Accessoires pré-sélectionnés pour « {activeTerrain.label} » :
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {product.accessories.map((acc) => {
                const isChecked = selectedAccIds.includes(acc.id);
                const isRecommendedForTerrain =
                  acc.terrains.includes(activeTerrainId);
                const disc = acc.packDiscountPercent || 15;
                const discountedPrice = acc.price * (1 - disc / 100);
                return (
                  <label
                    key={acc.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-none border-2 p-3.5 transition-all",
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
                        {isRecommendedForTerrain && (
                          <span className="rounded-full bg-[#02BE8A]/20 px-2 py-0.5 text-[10px] font-extrabold text-[#006F43]">
                            Conseillé
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] leading-snug text-[#595959]">
                        {acc.reason}
                      </span>
                      <div className="mt-1 flex items-center gap-2 text-xs">
                        <span className="font-black text-[#3643BA] tabular-nums">
                          {formatEuroExact(discountedPrice)}
                        </span>
                        <span className="text-[11px] text-[#687787] line-through tabular-nums">
                          {formatEuroExact(acc.price)}
                        </span>
                        <span className="rounded-full bg-[#FFCD4E] px-1.5 py-0.5 text-[10px] font-black text-[#001018]">
                          -{disc}%
                        </span>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 6. ATELIER & GARANTIE STRIP */}
      <section
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        aria-label="Garanties Atelier Decathlon, notice et conseils pédales"
      >
        <div className="hc-card flex flex-col gap-1.5 rounded-none border border-[#D9DDE1] bg-white p-4">
          <ShieldCheck
            className="h-5 w-5 text-[#3643BA]"
            aria-hidden="true"
          />
          <h3 className="font-display text-sm font-extrabold text-[#001018]">
            Cadre garanti à vie
          </h3>
          <p className="text-xs leading-relaxed text-[#595959]">
            Garantie à vie sur le cadre aluminium 6061 T6, potence et cintre.
            Fourche 100% carbone garantie 5 ans.
          </p>
        </div>

        <div className="hc-card flex flex-col gap-1.5 rounded-none border border-[#D9DDE1] bg-white p-4">
          <Wrench className="h-5 w-5 text-[#006F43]" aria-hidden="true" />
          <h3 className="font-display text-sm font-extrabold text-[#001018]">
            Révision 6 mois offerte
          </h3>
          <p className="text-xs leading-relaxed text-[#595959]">
            Contrôle complet de sécurité en Atelier Decathlon (tension câbles,
            purge freins, serrage axes) offert dans les 6 mois.
          </p>
        </div>

        <div className="hc-card flex flex-col justify-between gap-2 rounded-none border border-[#D9DDE1] bg-white p-4">
          <div className="flex flex-col gap-1.5">
            <FileText className="h-5 w-5 text-[#007DBC]" aria-hidden="true" />
            <h3 className="font-display text-sm font-extrabold text-[#001018]">
              Notice & Couples de serrage
            </h3>
            <p className="text-xs leading-relaxed text-[#595959]">
              Documentation officielle Van Rysel et accès direct aux pièces
              détachées (patte de dérailleur, plaquettes, roulements).
            </p>
          </div>
          {product.noticeUrl && (
            <a
              href={product.noticeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#3643BA] hover:underline"
            >
              <span>Consulter la notice PDF</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>

        <div className="hc-card flex flex-col gap-1.5 rounded-none border border-[#FFCD4E] bg-[#FFFBEB] p-4">
          <AlertTriangle
            className="h-5 w-5 text-[#E5A500]"
            aria-hidden="true"
          />
          <h3 className="font-display text-sm font-extrabold text-[#001018]">
            Point honnête : Pédales
          </h3>
          <p className="text-xs leading-relaxed text-[#344450]">
            Livré avec des pédales plates d&apos;essai et éclairages. Pour vos
            vraies sorties gravel, nous conseillons des pédales automatiques SPD
            ou plates aluminium à picots.
          </p>
        </div>
      </section>
    </div>
  );
}

export default BikeCockpitView;
