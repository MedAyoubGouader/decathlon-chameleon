"use client";

import React, { useMemo, useState } from "react";
import {
  Wrench,
  ShieldCheck,
  Recycle,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  BadgeCheck,
  PackageCheck,
  ArrowRight,
  Info,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { SmartProduct } from "@/types/product";

export interface SecondLifeCardProps {
  product: SmartProduct;
  highlighted?: boolean;
}

type BuybackHorizon = "year1" | "year2" | "year3";

const HORIZON_OPTIONS: {
  id: BuybackHorizon;
  label: string;
  months: number;
  sublabel: string;
}[] = [
  { id: "year1", label: "1 an", months: 12, sublabel: "Revente rapide" },
  { id: "year2", label: "2 ans", months: 24, sublabel: "Cycle idéal" },
  { id: "year3", label: "3 ans", months: 36, sublabel: "Usage long" },
];

function formatEur(value: number): string {
  const hasDecimals = Math.round(value * 100) % 100 !== 0;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(value);
}

function getRepairabilityTone(score: number): {
  stroke: string;
  badgeBg: string;
  badgeText: string;
  label: string;
} {
  if (score >= 8) {
    return {
      stroke: "#02BE8A",
      badgeBg: "bg-[#E6F9F3] border-[#02BE8A]/40",
      badgeText: "text-[#006F43]",
      label: "Très facilement réparable",
    };
  }
  if (score >= 6) {
    return {
      stroke: "#E5A500",
      badgeBg: "bg-[#FFF8E1] border-[#FFCD4E]",
      badgeText: "text-[#7A5600]",
      label: "Réparable en atelier",
    };
  }
  return {
    stroke: "#D70321",
    badgeBg: "bg-[#FDECEF] border-[#D70321]/30",
    badgeText: "text-[#AB0009]",
    label: "Réparabilité limitée",
  };
}

export function SecondLifeCard({
  product,
  highlighted = false,
}: SecondLifeCardProps) {
  const [horizon, setHorizon] = useState<BuybackHorizon>("year2");
  const [showSecondLifeDetails, setShowSecondLifeDetails] = useState(false);
  const [warrantyExpanded, setWarrantyExpanded] = useState(false);

  const { secondLife, price } = product;

  const repairabilityClamped = Math.max(
    0,
    Math.min(10, secondLife.repairabilityScore)
  );
  const repairTone = getRepairabilityTone(repairabilityClamped);

  // Circular SVG gauge geometry
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const progressOffset =
    circumference - (repairabilityClamped / 10) * circumference;

  const simulation = useMemo(() => {
    const selectedOption =
      HORIZON_OPTIONS.find((opt) => opt.id === horizon) ?? HORIZON_OPTIONS[1];
    const buybackValue = secondLife.buybackEstimates[horizon];
    const netCost = Math.max(0, Number((price - buybackValue).toFixed(2)));
    const monthlyNetCost = netCost / selectedOption.months;
    const recoveredPercent =
      price > 0 ? Math.min(100, Math.round((buybackValue / price) * 100)) : 0;
    const netPercent = Math.max(0, 100 - recoveredPercent);

    return {
      selectedOption,
      buybackValue,
      netCost,
      monthlyNetCost,
      recoveredPercent,
      netPercent,
    };
  }, [horizon, price, secondLife.buybackEstimates]);

  const secondLifeSavings = Math.max(
    0,
    Number((price - secondLife.secondLifePrice).toFixed(2))
  );
  const secondLifeDiscountPct =
    price > 0 ? Math.round((secondLifeSavings / price) * 100) : 0;

  return (
    <section
      id="seconde-vie-card"
      aria-labelledby="second-life-heading"
      className={cn(
        "hc-card relative bg-white border transition-all duration-300",
        highlighted
          ? "border-[#3643BA] ring-2 ring-[#3643BA]/30 shadow-[0_12px_36px_-12px_rgba(54,67,186,0.28)]"
          : "border-[#D9DDE1]"
      )}
    >
      {/* Top highlight ribbon when triggered by Co-Pilot */}
      {highlighted && (
        <div className="flex items-center justify-between gap-2 bg-[#3643BA] px-5 py-2 text-xs font-semibold tracking-wide text-white">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#FFCD4E]" aria-hidden="true" />
            Écosystème Seconde Vie mis en avant par votre Co-Pilot Morph IA
          </span>
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] uppercase">
            Budget malin
          </span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFF1F3] px-5 py-5 sm:px-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F9F3] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#006F43]">
              <Recycle className="h-3.5 w-3.5" aria-hidden="true" />
              Circularité &amp; Durabilité Decathlon
            </span>
            {secondLife.workshopEligible && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3E6FC] px-3 py-1 text-xs font-semibold text-[#3643BA]">
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                Éligible Atelier Decathlon
              </span>
            )}
          </div>
          <h2
            id="second-life-heading"
            className="font-display text-xl font-extrabold tracking-tight text-[#001018] sm:text-2xl"
          >
            Réparabilité, Rachat &amp; Seconde Vie
          </h2>
          <p className="text-sm text-[#595959]">
            Anticipez la valeur réelle de votre équipement sur toute sa durée de
            vie.
          </p>
        </div>

        {/* Warranty Pill */}
        <button
          type="button"
          onClick={() => setWarrantyExpanded((prev) => !prev)}
          aria-expanded={warrantyExpanded}
          className="inline-flex items-center gap-2 rounded-full border border-[#D9DDE1] bg-[#F5F4F5] px-4 py-2 text-left text-xs font-bold text-[#001018] transition-colors hover:border-[#3643BA] hover:bg-[#E3E6FC]/50"
        >
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-[#3643BA]"
            aria-hidden="true"
          />
          <span>{secondLife.warrantyHeadline}</span>
          <Info className="h-3.5 w-3.5 text-[#595959]" aria-hidden="true" />
        </button>
      </div>

      {warrantyExpanded && (
        <div className="border-b border-[#EFF1F3] bg-[#F5F4F5] px-5 py-3 text-xs leading-relaxed text-[#344450] sm:px-6">
          <strong className="font-bold text-[#001018]">
            Détail garantie :{" "}
          </strong>
          {secondLife.warrantyDetails}
        </div>
      )}

      {/* Main Grid: Left = Repairability & Atelier, Right = Buyback Simulator */}
      <div className="grid grid-cols-1 divide-y divide-[#EFF1F3] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Column 1: Indice de réparabilité + Pièces détachées + Atelier */}
        <div className="flex flex-col justify-between gap-5 p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#595959]">
                Indice de réparabilité
              </h3>
              <span
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                  repairTone.badgeBg,
                  repairTone.badgeText
                )}
              >
                {repairTone.label}
              </span>
            </div>

            {/* Circular Gauge + Bar */}
            <div className="mt-4 flex items-center gap-5">
              <div
                className="relative flex h-24 w-24 shrink-0 items-center justify-center"
                role="img"
                aria-label={`Indice de réparabilité de ${repairabilityClamped.toFixed(1)} sur 10`}
              >
                <svg
                  className="h-24 w-24 -rotate-90"
                  viewBox="0 0 84 84"
                  aria-hidden="true"
                >
                  <circle
                    cx="42"
                    cy="42"
                    r={radius}
                    fill="none"
                    stroke="#EFF1F3"
                    strokeWidth="8"
                  />
                  <circle
                    cx="42"
                    cy="42"
                    r={radius}
                    fill="none"
                    stroke={repairTone.stroke}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={progressOffset}
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-2xl font-extrabold leading-none text-[#001018]">
                    {repairabilityClamped.toFixed(1)}
                  </span>
                  <span className="text-[11px] font-semibold text-[#595959]">
                    / 10
                  </span>
                </div>
              </div>

              <div className="flex-1 space-y-2.5">
                <p className="text-xs leading-relaxed text-[#344450]">
                  Conçu pour durer et être entretenu facilement grâce aux
                  tutoriels et pièces d&apos;origine Decathlon.
                </p>
                {/* Segmented mini bar */}
                <div
                  className="h-2 w-full overflow-hidden rounded-full bg-[#EFF1F3]"
                  aria-hidden="true"
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${(repairabilityClamped / 10) * 100}%`,
                      backgroundColor: repairTone.stroke,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-medium text-[#595959]">
                  <span>0</span>
                  <span>5</span>
                  <span>10 (Optimal)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Spare Parts & Atelier Actions */}
          <div className="space-y-3 border-t border-[#EFF1F3] pt-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#001018]">
                <CheckCircle2
                  className={cn(
                    "h-4 w-4",
                    secondLife.sparePartsAvailable
                      ? "text-[#02BE8A]"
                      : "text-[#687787]"
                  )}
                  aria-hidden="true"
                />
                {secondLife.sparePartsAvailable
                  ? "Pièces détachées d'origine disponibles"
                  : "Pièces sur demande en atelier"}
              </span>
            </div>

            {secondLife.sparePartsUrl && (
              <a
                href={secondLife.sparePartsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#3643BA] bg-white px-4 py-2.5 text-xs font-bold text-[#3643BA] transition-colors hover:bg-[#3643BA] hover:text-white"
              >
                <span>Accéder aux pièces détachées &amp; notices</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}

            {secondLife.workshopEligible && (
              <div className="bg-[#F5F4F5] p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#001018]">
                  <Wrench
                    className="h-4 w-4 text-[#3643BA]"
                    aria-hidden="true"
                  />
                  <span>Services Atelier Decathlon inclus en magasin</span>
                </div>
                <ul className="mt-2 space-y-1 text-xs text-[#344450]">
                  <li className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3643BA]" />
                    Révision sécurité, réglages &amp; diagnostic expert
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3643BA]" />
                    Montage accessoires &amp; remplacement pièces d&apos;usure
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Column 2: Simulateur de Rachat Decathlon Seconde Vie */}
        <div className="flex flex-col justify-between gap-5 p-5 sm:p-6 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#595959]">
                  Simulateur de Rachat Decathlon Seconde Vie
                </h3>
                <p className="mt-0.5 text-sm font-semibold text-[#001018]">
                  Calculez votre coût réel d&apos;usage si vous revendez à
                  Decathlon
                </p>
              </div>

              {/* Horizon Toggle */}
              <div
                role="tablist"
                aria-label="Durée d'utilisation avant rachat"
                className="inline-flex rounded-full bg-[#F5F4F5] p-1"
              >
                {HORIZON_OPTIONS.map((opt) => {
                  const active = horizon === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setHorizon(opt.id)}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 text-xs font-bold transition-all",
                        active
                          ? "bg-[#3643BA] text-white shadow-sm"
                          : "text-[#344450] hover:text-[#001018]"
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Equation Cards: Prix neuf - Reprise = Coût réel */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="border border-[#EFF1F3] bg-[#F5F4F5] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#595959]">
                  Prix neuf aujourd&apos;hui
                </p>
                <p className="mt-1 font-display text-xl font-extrabold text-[#001018]">
                  {formatEur(price)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#595959]">
                  Investissement initial
                </p>
              </div>

              <div className="border border-[#02BE8A]/40 bg-[#E6F9F3]/70 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#006F43]">
                  Reprise estimée ({simulation.selectedOption.label})
                </p>
                <p className="mt-1 font-display text-xl font-extrabold text-[#006F43]">
                  - {formatEur(simulation.buybackValue)}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#006F43]">
                  {simulation.recoveredPercent}% récupérés en reprise
                </p>
              </div>

              <div className="border-2 border-[#3643BA] bg-[#E3E6FC]/35 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#3643BA]">
                  Coût réel d&apos;usage
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-[#001018]">
                  {formatEur(simulation.netCost)}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-[#3643BA]">
                  soit {formatEur(simulation.monthlyNetCost)} / mois
                </p>
              </div>
            </div>

            {/* Visual Cost Breakdown Bar */}
            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="text-[#3643BA]">
                  Coût réel net ({simulation.netPercent}%)
                </span>
                <span className="text-[#006F43]">
                  Valeur récupérée en rachat ({simulation.recoveredPercent}%)
                </span>
              </div>
              <div
                className="flex h-3 w-full overflow-hidden rounded-full bg-[#EFF1F3]"
                role="img"
                aria-label={`Répartition du coût : ${simulation.netPercent}% coût net et ${simulation.recoveredPercent}% récupérés via le rachat Decathlon`}
              >
                <div
                  className="h-full bg-[#3643BA] transition-all duration-500"
                  style={{ width: `${simulation.netPercent}%` }}
                />
                <div
                  className="h-full bg-[#02BE8A] transition-all duration-500"
                  style={{ width: `${simulation.recoveredPercent}%` }}
                />
              </div>
              <p className="text-[11px] text-[#595959]">
                Estimation indicative en bon état d&apos;usage, validée par nos
                techniciens en magasin Decathlon (paiement en bon d&apos;achat
                ou virement).
              </p>
            </div>
          </div>

          {/* Inline Offre Seconde Vie disponible */}
          <div className="border border-[#02BE8A]/45 bg-[#F5F4F5] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                {secondLife.secondLifeStockCount > 0 &&
                secondLife.secondLifePrice > 0 ? (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#02BE8A]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#006F43]">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        Offre Seconde Vie en stock
                      </span>
                      {secondLifeDiscountPct > 0 && (
                        <span className="rounded-full bg-[#FFCD4E] px-2.5 py-0.5 text-[11px] font-extrabold text-[#001018]">
                          -{secondLifeDiscountPct}% vs neuf
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-[#001018]">
                      {secondLife.secondLifeStockCount}{" "}
                      {secondLife.secondLifeStockCount > 1
                        ? "exemplaires reconditionnés en atelier"
                        : "exemplaire reconditionné en atelier"}{" "}
                      dès{" "}
                      <span className="text-[#006F43]">
                        {formatEur(secondLife.secondLifePrice)}
                      </span>
                    </p>
                    {secondLifeSavings > 0 && (
                      <p className="text-xs text-[#595959]">
                        Économisez{" "}
                        <strong className="text-[#001018]">
                          {formatEur(secondLifeSavings)}
                        </strong>{" "}
                        tout en prolongeant la vie d&apos;un produit vérifié &amp;
                        garanti 2 ans.
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#02BE8A]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#006F43]">
                        <Recycle className="h-3 w-3" aria-hidden="true" />
                        Filière Recyclage Textile Decathlon
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#001018]">
                      Produit textile d&apos;hygiène non éligible à la revente
                      Seconde Vie
                    </p>
                    <p className="text-xs text-[#595959]">
                      Déposez vos chaussettes usagées en borne de collecte
                      magasin pour recyclage fibre (100 % valorisé).
                    </p>
                  </>
                )}
              </div>

              {secondLife.secondLifeStockCount > 0 &&
                secondLife.secondLifePrice > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowSecondLifeDetails((prev) => !prev)}
                    aria-expanded={showSecondLifeDetails}
                    className="inline-flex items-center gap-2 rounded-full bg-[#3643BA] px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#313DAA]"
                  >
                    <span>
                      {showSecondLifeDetails
                        ? "Masquer le stock"
                        : "Voir les modèles reconditionnés"}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
            </div>

            {showSecondLifeDetails && (
              <div className="mt-3.5 grid grid-cols-1 gap-2 border-t border-[#D9DDE1] pt-3.5 text-xs sm:grid-cols-3">
                <div className="flex items-start gap-2 bg-white p-2.5">
                  <BadgeCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#02BE8A]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-bold text-[#001018]">
                      Contrôle Atelier
                    </p>
                    <p className="text-[11px] text-[#595959]">
                      Inspecté, nettoyé et testé par nos techniciens
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2 bg-white p-2.5">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#3643BA]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-bold text-[#001018]">
                      Garantie 2 ans incluse
                    </p>
                    <p className="text-[11px] text-[#595959]">
                      Même tranquillité d&apos;esprit qu&apos;un produit neuf
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2 bg-white p-2.5">
                  <Recycle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#006F43]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-bold text-[#001018]">
                      Impact CO₂ évité
                    </p>
                    <p className="text-[11px] text-[#595959]">
                      Jusqu&apos;à {product.climateImpact.productionKg} kg CO₂e
                      préservés
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default SecondLifeCard;
