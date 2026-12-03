"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sparkles,
  BookOpen,
  CheckCircle2,
  XCircle,
  FlaskConical,
  HelpCircle,
  Zap,
  ChevronRight,
  Info,
} from "lucide-react";
import type {
  ChameleonArchetype,
  ExpertiseLevel,
  SmartProduct,
} from "@/types/product";
import { cn } from "@/lib/cn";
import { SectionHeader } from "@/components/ui/SectionHeader";

export interface SmartDynamicDescriptionProps {
  product: SmartProduct;
  level: ExpertiseLevel;
  reducedMotion?: boolean;
  zenMode?: boolean;
}

type DescriptionTab = "fast" | "story" | "fit";

interface GlossaryEntry {
  term: string;
  simple: string;
  benefit: string;
}

const GLOSSARY_BY_ARCHETYPE: Record<ChameleonArchetype, GlossaryEntry[]> = {
  "pro-tech-bike": [
    {
      term: "SRAM Apex 1×12",
      simple: "Un seul plateau à l'avant, 12 pignons à l'arrière (11-44 dents).",
      benefit:
        "Zéro déraillement, passage de vitesse intuitif d'une seule main, et assez de souplesse pour grimper chargé.",
    },
    {
      term: "fourche carbone",
      simple: "L'axe avant qui tient la roue est moulé en fibre de carbone légère.",
      benefit:
        "Filtre les vibrations des graviers pour éviter les fourmis dans les mains et allège l'avant du vélo.",
    },
    {
      term: "freins à disque hydrauliques",
      simple: "Freinage commandé par liquide sous pression avec disques 160 mm.",
      benefit:
        "Arrêt net sous la pluie ou dans la boue avec un seul doigt, sans fatigue en descente.",
    },
    {
      term: "Tubeless Ready",
      simple: "Jantes et pneus compatibles sans chambre à air (avec liquide préventif).",
      benefit:
        "Permet de rouler à plus basse pression pour le confort et colmate automatiquement les petites crevaisons.",
    },
    {
      term: "Hutchinson Touareg",
      simple: "Pneus gravel polyvalents de 45 mm à crampons bas au centre et latéraux marqués.",
      benefit:
        "Rendement fluide sur l'asphalte et accroche sécurisante dans les virages sur chemins blancs.",
    },
  ],
  "essential-textile": [
    {
      term: "bouclette",
      simple: "Tissage bouclé plus épais placé sous la voûte plantaire, le talon et les orteils.",
      benefit:
        "Amortit les chocs à chaque appui et limite drastiquement les échauffements et ampoules.",
    },
    {
      term: "élasthanne",
      simple: "Fibre élastique tissée autour de la cheville et du coup-de-pied.",
      benefit:
        "Empêche la chaussette de glisser au fond de la chaussure pendant les déplacements latéraux.",
    },
    {
      term: "coton",
      simple: "Fibre naturelle douce majoritaire (79 %).",
      benefit:
        "Contact agréable immédiat dès le premier enfilage pour le tennis loisir et le quotidien.",
    },
  ],
  "outdoor-basecamp": [
    {
      term: "Fresh&Black",
      simple: "Tissu breveté multicouche réfléchissant les rayons UV et bloquant 99 % de la lumière.",
      benefit:
        "Jusqu'à -17 °C de ressenti en plein soleil et nuit noire garantie pour dormir jusqu'à 11h en festival ou été.",
    },
    {
      term: "2 Seconds Easy",
      simple: "Structure parapluie à 2 tirettes latérales + repliage guidé par bouton poussoir.",
      benefit:
        "Montage chrono en 15 secondes sans arceaux à enfiler, et repliage intuitif sans coup de main complexe.",
    },
    {
      term: "Schmerber",
      simple: "Unité de mesure de la pression d'eau supportée par une toile (ici 2 000 mm toit / 5 000 mm sol).",
      benefit:
        "Validée sous une averse tropicale simulée de 200 L/h/m² pendant 3 heures : intérieur 100 % au sec.",
    },
  ],
};

const FIT_MATRIX_BY_ARCHETYPE: Record<
  ChameleonArchetype,
  { idealFor: string[]; avoidIf: string[] }
> = {
  "pro-tech-bike": {
    idealFor: [
      "Vous voulez un seul vélo fiable pour alterner route, chemins blancs et forêt.",
      "Vous prévoyez du bikepacking (œillets fourche + cadre, 110 kg max).",
      "Vous cherchez un freinage hydraulique rassurant par tous les temps.",
    ],
    avoidIf: [
      "Vous cherchez un VTT tout-suspendu pour descentes rocheuses engagées.",
      "Vous voulez une assistance électrique (ce modèle est 100 % musculaire).",
      "Vous ne souhaitez pas acheter de pédales dédiées séparément.",
    ],
  },
  "essential-textile": {
    idealFor: [
      "Tennis débutant, badminton, fitness ou port sportif quotidien.",
      "Vous cherchez un lot économique et résistant au lavage fréquent.",
      "Vous privilégiez la douceur du coton et un bon amorti talon/pointe.",
    ],
    avoidIf: [
      "Vous courez des marathons ou trails sous forte pluie (préférez 100 % synthétique anti-humidité).",
      "Vous recherchez une chaussette invisible sous la malléole (tige mi-mollet).",
    ],
  },
  "outdoor-basecamp": {
    idealFor: [
      "Week-ends camping, road-trips, festivals et bivouacs estivaux à 2.",
      "Vous détestez être réveillé à 6h30 par la chaleur et le soleil.",
      "Vous voulez monter et replier votre tente sans stress en moins d'une minute.",
    ],
    avoidIf: [
      "Vous faites du trek ultra-léger sur plusieurs jours (4,7 kg — privilégiez une tente Trekking MT900 < 2 kg).",
      "Vous campez en haute montagne hivernale sous neige lourde.",
    ],
  },
};

function getQuickMeters(archetype: ChameleonArchetype) {
  if (archetype === "pro-tech-bike") {
    return [
      { label: "Polyvalence Route / Chemin", score: 94 },
      { label: "Confort longue distance", score: 88 },
      { label: "Potentiel Bikepacking", score: 92 },
    ];
  }
  if (archetype === "outdoor-basecamp") {
    return [
      { label: "Obscurité & Fraîcheur", score: 99 },
      { label: "Rapidité de montage", score: 96 },
      { label: "Résistance pluie & vent", score: 86 },
    ];
  }
  return [
    { label: "Confort coton immédiat", score: 95 },
    { label: "Résistance aux frottements", score: 88 },
    { label: "Rapport qualité / prix", score: 98 },
  ];
}

const LEVEL_BADGE: Record<ExpertiseLevel, { label: string; desc: string }> = {
  beginner: {
    label: "Discours Débutant",
    desc: "Vulgarisé, clair et orienté sensations",
  },
  intermediate: {
    label: "Discours Intermédiaire",
    desc: "Équilibre bénéfices terrain & caractéristiques",
  },
  expert: {
    label: "Discours Expert",
    desc: "Précision mécanique, matériaux et métriques",
  },
};

export function SmartDynamicDescription({
  product,
  level,
  reducedMotion = false,
  zenMode = false,
}: SmartDynamicDescriptionProps) {
  const [activeTab, setActiveTab] = useState<DescriptionTab>("fast");
  const [selectedTerm, setSelectedTerm] = useState<GlossaryEntry | null>(null);
  const [showLabTests, setShowLabTests] = useState<boolean>(false);

  const copy = product.adaptiveCopy[level];
  const glossary = GLOSSARY_BY_ARCHETYPE[product.dna.archetype];
  const fitMatrix = FIT_MATRIX_BY_ARCHETYPE[product.dna.archetype];
  const meters = useMemo(
    () => getQuickMeters(product.dna.archetype),
    [product.dna.archetype]
  );

  // Highlight glossary terms interactively inside any French paragraph
  const renderInteractiveText = (text: string) => {
    if (!glossary.length) return text;
    const escaped = glossary.map((g) =>
      g.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );
    const regex = new RegExp(`(${escaped.join("|")})`, "gi");
    const parts = text.split(regex);

    return parts.map((part, idx) => {
      const match = glossary.find(
        (g) => g.term.toLowerCase() === part.toLowerCase()
      );
      if (!match) return <React.Fragment key={idx}>{part}</React.Fragment>;
      const isSelected = selectedTerm?.term === match.term;
      return (
        <button
          key={idx}
          type="button"
          onClick={() =>
            setSelectedTerm((prev) =>
              prev?.term === match.term ? null : match
            )
          }
          className={cn(
            "inline items-baseline border-b-2 border-dotted border-[#3643BA] px-0.5 font-bold text-[#3643BA] transition-colors hover:bg-[#E3E6FC] cursor-pointer",
            isSelected && "bg-[#E3E6FC]"
          )}
          title={`Cliquer pour décoder : ${match.term}`}
        >
          {part}
        </button>
      );
    });
  };

  if (zenMode) return null;

  return (
    <section
      aria-label="Description intelligente et interactive du produit"
      className="hc-card border border-[#D9DDE1] bg-white"
    >
      {/* Top Interactive Header + Hover-Reveal Description + Mode Tabs */}
      <div className="border-b border-[#EFF1F3] bg-[#F7F8F9] px-5 py-4 sm:px-6">
        <SectionHeader
          eyebrow={LEVEL_BADGE[level].label}
          title="Comprendre ce produit en un coup d'œil"
          description={`${LEVEL_BADGE[level].desc}. Basculez entre la synthèse 10 s, le traducteur de termes techniques et notre avis honnête pour vérifier si ce produit vous correspond.`}
          rightSlot={
            <div
              role="tablist"
              aria-label="Modes de lecture de la description"
              className="inline-flex rounded-full border border-[#D9DDE1] bg-white p-0.5"
            >
              {(
                [
                  { id: "fast", label: "En 10 s", icon: Zap },
                  { id: "story", label: "Histoire & Jargon", icon: BookOpen },
                  { id: "fit", label: "Fait pour vous ?", icon: HelpCircle },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer",
                      active
                        ? "bg-[#001018] text-white shadow-xs"
                        : "text-[#344450] hover:text-[#3643BA]"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          }
        />
      </div>

      {/* Animated Morphing Body */}
      <div className="p-4 sm:p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${product.slug}-${level}-${activeTab}`}
            initial={reducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {/* TAB 1: 10-Second Visual Synthesis */}
            {activeTab === "fast" && (
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="space-y-3.5 lg:col-span-7">
                  <div>
                    <h2 className="font-display text-lg font-extrabold leading-tight text-[#001018] sm:text-xl">
                      {copy.headline}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#344450]">
                      {renderInteractiveText(copy.summary)}
                    </p>
                  </div>

                  {/* 3 Concise Key Takeaways */}
                  <div className="grid gap-2 sm:grid-cols-3">
                    {copy.keyTakeaways.slice(0, 3).map((point, idx) => (
                      <div
                        key={idx}
                        className="border-l-3 border-[#3643BA] bg-[#F5F4F5] p-2.5"
                      >
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#3643BA]">
                          Atout #{idx + 1}
                        </span>
                        <p className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug text-[#001018]">
                          {point}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Honest Transparency Note */}
                  <div className="flex items-start gap-2 border border-[#FFCD4E] bg-[#FFFBEB] px-3 py-2 text-xs text-[#001018]">
                    <Info
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E5A500]"
                      aria-hidden="true"
                    />
                    <p className="line-clamp-2">
                      <strong>À savoir :</strong> {copy.honestAlert}
                    </p>
                  </div>
                </div>

                {/* Right: Visual Performance Meters */}
                <div className="flex flex-col justify-between gap-4 border border-[#EFF1F3] bg-[#F7F8F9] p-4 lg:col-span-5">
                  <div className="space-y-3.5">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#344450]">
                      Profil de performance terrain
                    </p>
                    {meters.map((m) => (
                      <div key={m.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-bold text-[#001018]">
                          <span>{m.label}</span>
                          <span className="tabular-nums text-[#3643BA]">
                            {m.score} %
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#D9DDE1]">
                          <motion.div
                            initial={
                              reducedMotion ? { width: `${m.score}%` } : { width: 0 }
                            }
                            animate={{ width: `${m.score}%` }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                            className="h-full rounded-full bg-gradient-to-r from-[#3643BA] to-[#02BE8A]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Interactive Glossary Chips */}
                  <div className="border-t border-[#D9DDE1] pt-3">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#595959]">
                      Décodeur express (cliquez un terme)
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {glossary.map((item) => {
                        const active = selectedTerm?.term === item.term;
                        return (
                          <button
                            key={item.term}
                            type="button"
                            onClick={() =>
                              setSelectedTerm(active ? null : item)
                            }
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer",
                              active
                                ? "bg-[#3643BA] text-white"
                                : "border border-[#D9DDE1] bg-white text-[#3643BA] hover:border-[#3643BA]"
                            )}
                          >
                            <span>{item.term}</span>
                            <ChevronRight className="h-3 w-3" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Full Interactive Story + Decathlon Lab Tests */}
            {activeTab === "story" && (
              <div className="space-y-5">
                <div className="grid gap-5 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-8">
                    <h3 className="font-display text-lg font-extrabold text-[#001018]">
                      Conçu pour : {product.designedFor}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#344450]">
                      {renderInteractiveText(copy.summary)}
                    </p>
                    <p className="text-sm leading-relaxed text-[#344450]">
                      {renderInteractiveText(product.catchline)}
                    </p>

                    {/* Benefits adapted dynamically */}
                    <div className="grid gap-3 pt-2 sm:grid-cols-2">
                      {product.benefits.slice(0, 4).map((b) => {
                        const adapted =
                          level === "beginner"
                            ? b.beginnerText ?? b.value
                            : level === "expert"
                              ? b.expertText ?? b.value
                              : b.value;
                        return (
                          <div
                            key={b.id}
                            className="border border-[#EFF1F3] bg-[#F7F8F9] p-3.5"
                          >
                            <p className="text-xs font-extrabold uppercase tracking-wide text-[#3643BA]">
                              {b.label}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[#001018]">
                              {renderInteractiveText(adapted)}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Lab Tests Proof Panel */}
                  <div className="flex flex-col justify-between gap-4 border border-[#D9DDE1] bg-[#142129] p-4 text-white lg:col-span-4">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#02BE8A]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#02BE8A]">
                        <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                        Validé en laboratoire Decathlon
                      </span>
                      <p className="mt-3 text-xs leading-relaxed text-[#D9DDE1]">
                        {showLabTests
                          ? product.labTests
                          : `${product.labTests.slice(0, 180)}${product.labTests.length > 180 ? "…" : ""}`}
                      </p>
                      {product.labTests.length > 180 && (
                        <button
                          type="button"
                          onClick={() => setShowLabTests((v) => !v)}
                          className="mt-2 text-xs font-bold text-[#FFCD4E] underline cursor-pointer"
                        >
                          {showLabTests ? "Réduire" : "Lire tout le protocole"}
                        </button>
                      )}
                    </div>
                    <div className="border-t border-white/15 pt-3 text-[11px] text-[#D9DDE1]">
                      <strong className="text-white">Entretien :</strong>{" "}
                      {product.maintenanceAdvice.slice(0, 130)}
                      {product.maintenanceAdvice.length > 130 ? "…" : ""}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Radical Honesty — Fait pour vous / Pas pour vous */}
            {activeTab === "fit" && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="border-t-4 border-[#02BE8A] bg-[#F2FBF7] p-5">
                  <p className="flex items-center gap-2 text-sm font-extrabold text-[#006F43]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Idéal pour vous si…
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {fitMatrix.idealFor.map((line, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs font-medium leading-relaxed text-[#001018]"
                      >
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#02BE8A]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t-4 border-[#E5A500] bg-[#FFFBEB] p-5">
                  <p className="flex items-center gap-2 text-sm font-extrabold text-[#8A5A00]">
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Mieux vaut regarder ailleurs si…
                  </p>
                  <ul className="mt-3 space-y-2.5">
                    {fitMatrix.avoidIf.map((line, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-xs font-medium leading-relaxed text-[#001018]"
                      >
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5A500]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Live Interactive Term Translator Callout */}
        <AnimatePresence>
          {selectedTerm && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: 6 }}
              className="mt-4 flex flex-wrap items-start justify-between gap-3 border-l-4 border-[#3643BA] bg-[#E3E6FC]/55 p-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#3643BA]">
                  Décodeur technique • {selectedTerm.term}
                </p>
                <p className="text-xs font-semibold text-[#001018]">
                  <strong>En clair :</strong> {selectedTerm.simple}
                </p>
                <p className="text-xs text-[#344450]">
                  <strong>Sur le terrain :</strong> {selectedTerm.benefit}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTerm(null)}
                className="rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#3643BA] hover:bg-[#3643BA] hover:text-white cursor-pointer"
              >
                Fermer
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default SmartDynamicDescription;
