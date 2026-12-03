"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  X,
  ImageOff,
  Check,
  Crosshair,
  Search,
  RotateCw,
  Sun,
  CloudRain,
  Moon,
  Sunrise,
  Sparkles,
  SlidersHorizontal,
  Thermometer,
  Wind,
  Layers,
  Play,
  Pause,
} from "lucide-react";
import type {
  ChameleonArchetype,
  ExpertiseLevel,
  ProductColorVariant,
} from "@/types/product";
import { cn } from "@/lib/cn";
import { Product3DViewer } from "./Product3DViewer";

export interface PhotoHotspot {
  id: string;
  label: string;
  xPercent: number;
  yPercent: number;
  beginner: string;
  intermediate: string;
  expert: string;
  metric: string;
}

export interface ProductGalleryProps {
  images: string[];
  productName: string;
  badgeText?: string;
  isDark?: boolean;
  colorVariants?: ProductColorVariant[];
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
  archetype?: ChameleonArchetype;
  level?: ExpertiseLevel;
  reducedMotion?: boolean;
  zenMode?: boolean;
  onSelectTerrain?: (terrain: "summer-festival" | "mountain-storm") => void;
}

type StudioMode = "hotspots" | "spin" | "loupe" | "split";
type TentSkyTime = "dawn" | "noon" | "night" | "storm";

const PHOTO_HOTSPOTS: Record<ChameleonArchetype, PhotoHotspot[]> = {
  "pro-tech-bike": [
    {
      id: "fork",
      label: "Fourche 100 % Carbone",
      xPercent: 68,
      yPercent: 45,
      metric: "3 œillets bikepacking",
      beginner:
        "Absorbe les secousses des chemins caillouteux pour protéger vos poignets.",
      intermediate:
        "Allège l'avant du vélo et accepte des cages de bikepacking jusqu'à 3 kg par côté.",
      expert:
        "Pivot conique, fourreaux full-carbon à axe traversant 12×100 mm, garantie 5 ans.",
    },
    {
      id: "drivetrain",
      label: "Transmission SRAM Apex 1×12",
      xPercent: 41,
      yPercent: 63,
      metric: "40T • Cassette 11–44",
      beginner:
        "Une seule manette simple : impossible de croiser la chaîne ou de dérailler.",
      intermediate:
        "12 vitesses mécaniques fluides couvrant aussi bien le plat rapide que les côtes raides.",
      expert:
        "Groupe SRAM Apex XPLR 1×12v, plateau 40 dents, cassette 11–44T, dérailleur à embrayage.",
    },
    {
      id: "tires",
      label: "Pneus Hutchinson Touareg",
      xPercent: 25,
      yPercent: 58,
      metric: "700×45C Tubeless Ready",
      beginner:
        "Pneus larges très rassurants qui ne chassent pas sur les graviers ni l'herbe.",
      intermediate:
        "Bande centrale rapide sur route et crampons latéraux mordants en virage gravel.",
      expert:
        "Section 45 mm Tubeless Ready, carcasse renforcée Hardskin, pression 2,4–3,6 bar.",
    },
    {
      id: "cockpit",
      label: "Poste de pilotage Flare",
      xPercent: 63,
      yPercent: 26,
      metric: "Cintre évasé 16°",
      beginner:
        "Position plus relevée et naturelle qu'un vélo de course pour moins fatiguer le dos.",
      intermediate:
        "Mains larges dans le bas du cintre pour un contrôle stable en descente technique.",
      expert:
        "Cintre aluminium flare gravel ergonomique + étriers hydrauliques SRAM Apex D1 160 mm.",
    },
  ],
  "essential-textile": [
    {
      id: "cuff",
      label: "Tige mi-mollet maintien actif",
      xPercent: 49,
      yPercent: 24,
      metric: "Élasthanne anti-glisse",
      beginner:
        "Reste parfaitement en place sans serrer le mollet ni tomber dans la chaussure.",
      intermediate:
        "Bande côtelée souple avec élasthanne conçue pour les appuis latéraux rapides.",
      expert:
        "Tricotage côte élastique mi-mollet + bande de maintien médio-pied stabilisatrice.",
    },
    {
      id: "terry",
      label: "Bouclette confort coton 79 %",
      xPercent: 52,
      yPercent: 62,
      metric: "Amorti anti-ampoules",
      beginner:
        "Tissu moelleux sous le pied pour jouer longtemps sans échauffement.",
      intermediate:
        "Bouclette absorbante sur les zones d'appui pour limiter irritations et transpiration.",
      expert:
        "79 % coton peigné, 18 % polyester, 2 % polyamide, 1 % élasthanne — bouclette ciblée.",
    },
    {
      id: "reinforce",
      label: "Talon & pointe renforcés",
      xPercent: 40,
      yPercent: 72,
      metric: "Haute résistance abrasion",
      beginner:
        "Ne se troue pas au bout de quelques lavages même en usage sportif régulier.",
      intermediate:
        "Renforts haute densité aux zones de frottement intensif talon et gros orteil.",
      expert:
        "Validé par tests laboratoire Decathlon Martindale abrasion & stabilité dimensionnelle.",
    },
  ],
  "outdoor-basecamp": [
    {
      id: "fabric",
      label: "Toile brevetée Fresh&Black",
      xPercent: 50,
      yPercent: 27,
      metric: "99 % obscurité • -17 °C",
      beginner:
        "Bloque le soleil du matin pour dormir au frais et dans le noir jusqu'à midi.",
      intermediate:
        "Tissu multicouche anti-UV UPF 50+ réfléchissant le rayonnement solaire direct.",
      expert:
        "Enduction TiO₂ + film noir intérieur : -17 °C vs tente standard, 99 % opacité mesurée.",
    },
    {
      id: "easy",
      label: "Système Easy 2 secondes",
      xPercent: 28,
      yPercent: 51,
      metric: "Montage 15 s • Repliage guidé",
      beginner:
        "Tirez sur les 2 cordelettes : votre tente s'ouvre toute seule comme un parapluie.",
      intermediate:
        "Fini le pliage en 8 impossible : appuyez sur les 2 boutons poussoirs pour replier.",
      expert:
        "Structure autoportante pré-assemblée à moyeux verrouillables et poulies guidées.",
    },
    {
      id: "chamber",
      label: "Chambre 2 places & rangements",
      xPercent: 57,
      yPercent: 55,
      metric: "205 × 145 cm • H 110 cm",
      beginner:
        "De la place pour 2 grands matelas + poches filet et crochet lampe au plafond.",
      intermediate:
        "Chambre respirante spacieuse (205 × 145 cm) avec 2 poches intérieures et moustiquaire.",
      expert:
        "Volume utile 2,97 m² + hauteur crête 110 cm, compatible 2 matelas 70 cm ou double 140 cm.",
    },
    {
      id: "vents",
      label: "Ventilations mécaniques",
      xPercent: 68,
      yPercent: 37,
      metric: "Flux d'air anti-condensation",
      beginner:
        "L'air circule naturellement la nuit pour éviter la buée et garder la tente fraîche.",
      intermediate:
        "2 aérations latérales réglables de l'intérieur + espace sous double-toit traversant.",
      expert:
        "Convection naturelle double-flux (entrées basses + extracteurs hauts) réduisant la condensation.",
    },
    {
      id: "floor",
      label: "Tapis de sol & imperméabilité",
      xPercent: 67,
      yPercent: 69,
      metric: "2 000 mm / Sol 5 000 mm",
      beginner:
        "Reste 100 % au sec même sous un gros orage d'été ou sur herbe détrempée.",
      intermediate:
        "Coutures entièrement étanchées par bandes thermocollées et jupe Bleu Canard protectrice.",
      expert:
        "Colonne d'eau 2 000 mm toit / 5 000 mm tapis PE 120 g/m² — validée douche 200 L/h/m².",
    },
    {
      id: "poles",
      label: "Arceaux fibre & haubans Force 6",
      xPercent: 37,
      yPercent: 36,
      metric: "Vent 50 km/h • Pièces 10 ans",
      beginner:
        "Reste stable même quand le vent souffle fort — et chaque arceau se remplace facilement.",
      intermediate:
        "Arceaux en fibre de verre souples testés en soufflerie à 50 km/h (Force 6).",
      expert:
        "Architecture dôme croisée à haute élasticité + réparabilité 8,9/10 (SAV pièces 10 ans).",
    },
  ],
};

const TENT_STORY_LABELS = [
  "Studio 3/4",
  "Ouverte",
  "Intérieur 99 % Noir",
  "Système Easy",
  "Tirette 2s",
  "Sac 59 cm",
  "Rangement",
  "En Campement",
];

const BIKE_ANGLE_LABELS = [
  "Profil",
  "3/4 Avant",
  "Cadre",
  "Transmission",
  "Poste",
  "Fourche",
  "Freins",
  "Pneus",
  "Selle",
  "Détail",
  "Terrain",
  "Action",
];

const SOCKS_ANGLE_LABELS = [
  "Lot de 3",
  "Détail maille",
  "Profil",
  "Renfort talon",
  "Porté",
  "Tissu",
  "Pack",
];

const TENT_SKY_THEMES: Record<
  TentSkyTime,
  {
    label: string;
    hour: string;
    extTemp: string;
    intTemp: string;
    note: string;
    bgClass: string;
    imgFilter: string;
    icon: typeof Sun;
  }
> = {
  dawn: {
    label: "07h Lever",
    hour: "07:00",
    extTemp: "19 °C",
    intTemp: "17 °C",
    note: "Soleil rasant bloqué • Sommeil prolongé",
    bgClass: "from-[#FDE68A]/45 via-[#FED7AA]/30 to-[#E2E8F0]",
    imgFilter: "brightness(1.03) saturate(1.06)",
    icon: Sunrise,
  },
  noon: {
    label: "14h Canicule",
    hour: "14:00",
    extTemp: "35 °C",
    intTemp: "18 °C",
    note: "-17 °C ressenti grâce à Fresh&Black UPF 50+",
    bgClass: "from-[#F59E0B]/40 via-[#FEF3C7]/45 to-[#E0F2FE]",
    imgFilter: "brightness(1.09) contrast(1.06) saturate(1.12)",
    icon: Sun,
  },
  night: {
    label: "22h Nuit",
    hour: "22:00",
    extTemp: "12 °C",
    intTemp: "16 °C",
    note: "Isolation double-toit & obscurité totale",
    bgClass: "from-[#0B132B] via-[#1C2541] to-[#3A506B]",
    imgFilter: "brightness(0.82) contrast(1.12) saturate(0.9)",
    icon: Moon,
  },
  storm: {
    label: "Orage 50 km/h",
    hour: "Alerte",
    extTemp: "14 °C",
    intTemp: "100 % sec",
    note: "2 000 mm Schmerber • Vent Force 6 validé",
    bgClass: "from-[#0F172A] via-[#1E293B] to-[#334155]",
    imgFilter: "brightness(0.84) contrast(1.14) saturate(0.82)",
    icon: CloudRain,
  },
};

function inferArchetype(
  explicit: ChameleonArchetype | undefined,
  productName: string
): ChameleonArchetype {
  if (explicit) return explicit;
  const lower = productName.toLowerCase();
  if (lower.includes("vélo") || lower.includes("gravel")) return "pro-tech-bike";
  if (lower.includes("tente") || lower.includes("quechua"))
    return "outdoor-basecamp";
  return "essential-textile";
}

function StudioFallbackSvg({
  productName,
  isDark,
}: {
  productName: string;
  isDark: boolean;
}) {
  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center p-8 text-center select-none",
        isDark ? "bg-[#142129] text-slate-300" : "bg-[#F5F4F5] text-[#595959]"
      )}
      role="img"
      aria-label={`Visuel studio indisponible pour ${productName}`}
    >
      <ImageOff className="mb-2 h-6 w-6 text-[#3643BA]" aria-hidden="true" />
      <span className="text-xs font-semibold">Visuel temporairement indisponible</span>
    </div>
  );
}

export function ProductGallery({
  images,
  productName,
  badgeText,
  isDark = false,
  colorVariants,
  selectedModelId,
  onSelectModel,
  archetype,
  level = "beginner",
  reducedMotion = false,
  zenMode = false,
  onSelectTerrain,
}: ProductGalleryProps) {
  const safeImages = images.length > 0 ? images : [""];
  const resolvedArchetype = inferArchetype(archetype, productName);
  const hotspots = PHOTO_HOTSPOTS[resolvedArchetype];

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const [zoomOpen, setZoomOpen] = useState<boolean>(false);

  // Polymorphic Visual Studio states
  const [studioMode, setStudioMode] = useState<StudioMode>("hotspots");
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [tentSky, setTentSky] = useState<TentSkyTime>("dawn");
  const [splitPercent, setSplitPercent] = useState<number>(52);

  // 3D Parallax & Loupe cursor state
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [cursorPos, setCursorPos] = useState<{
    x: number;
    y: number;
    inside: boolean;
  }>({ x: 50, y: 50, inside: false });

  // 360° Drag-to-Spin + Auto-Turntable state
  const dragStartRef = useRef<{ x: number; startIndex: number; pointerId: number } | null>(null);
  const [isDraggingSpin, setIsDraggingSpin] = useState<boolean>(false);
  const [isAutoSpinning, setIsAutoSpinning] = useState<boolean>(false);

  // Auto-spin turntable timer when in 360° mode
  useEffect(() => {
    if (studioMode !== "spin" || !isAutoSpinning || isDraggingSpin || reducedMotion || safeImages.length <= 1) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % safeImages.length);
    }, 650);
    return () => window.clearInterval(timer);
  }, [studioMode, isAutoSpinning, isDraggingSpin, reducedMotion, safeImages.length]);

  // Floating glass dock cursor-following & active-item auto-centering refs
  const dockRef = useRef<HTMLDivElement | null>(null);
  const dockItemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dockTargetScrollRef = useRef<number | null>(null);
  const dockRafRef = useRef<number | null>(null);
  const [dockCursorX, setDockCursorX] = useState<number | null>(null);

  useEffect(() => {
    setActiveIndex(0);
    setActiveHotspotId(null);
    setStudioMode("hotspots");
    setTentSky("dawn");
  }, [selectedModelId, images.length, productName]);

  // Smoothly center the active pill in the bottom dock whenever activeIndex changes
  useEffect(() => {
    const container = dockRef.current;
    const activeBtn = dockItemRefs.current[activeIndex];
    if (!container || !activeBtn) return;
    if (dockRafRef.current) {
      cancelAnimationFrame(dockRafRef.current);
      dockRafRef.current = null;
    }
    dockTargetScrollRef.current = null;
    const targetLeft =
      activeBtn.offsetLeft -
      container.clientWidth / 2 +
      activeBtn.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [activeIndex, reducedMotion, safeImages.length]);

  useEffect(() => {
    return () => {
      if (dockRafRef.current) cancelAnimationFrame(dockRafRef.current);
    };
  }, []);

  const handleDockMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = dockRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    setDockCursorX(relX);

    const maxScroll = container.scrollWidth - container.clientWidth;
    if (maxScroll <= 2) return;

    // Normalize with a 12% dead-zone margin on left & right edges so first/last pills are easily reachable
    const pad = rect.width * 0.12;
    const ratio = Math.max(
      0,
      Math.min(1, (relX - pad) / Math.max(1, rect.width - pad * 2))
    );
    dockTargetScrollRef.current = ratio * maxScroll;

    if (reducedMotion) {
      container.scrollLeft = dockTargetScrollRef.current;
      return;
    }

    if (dockRafRef.current === null) {
      const animateScroll = () => {
        const el = dockRef.current;
        const target = dockTargetScrollRef.current;
        if (!el || target === null) {
          dockRafRef.current = null;
          return;
        }
        const diff = target - el.scrollLeft;
        if (Math.abs(diff) < 0.75) {
          el.scrollLeft = target;
          dockRafRef.current = null;
          return;
        }
        el.scrollLeft += diff * 0.16;
        dockRafRef.current = requestAnimationFrame(animateScroll);
      };
      dockRafRef.current = requestAnimationFrame(animateScroll);
    }
  };

  const handleDockMouseLeave = () => {
    setDockCursorX(null);
    dockTargetScrollRef.current = null;
    if (dockRafRef.current) {
      cancelAnimationFrame(dockRafRef.current);
      dockRafRef.current = null;
    }
  };

  const handleDockWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const container = dockRef.current;
    if (!container) return;
    const maxScroll = container.scrollWidth - container.clientWidth;
    if (maxScroll <= 2) return;
    e.preventDefault();
    container.scrollLeft += e.deltaY + e.deltaX;
  };

  const currentUrl = safeImages[activeIndex] ?? "";
  const isCurrentBroken = !currentUrl || Boolean(failedUrls[currentUrl]);
  const activeHotspot =
    hotspots.find((h) => h.id === activeHotspotId) ?? null;

  const selectedVariant = colorVariants?.find(
    (v) => v.modelId === selectedModelId
  );

  const handleMarkFailed = useCallback((url: string) => {
    if (!url) return;
    setFailedUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  }, []);

  const handlePrev = useCallback(() => {
    setActiveHotspotId(null);
    setActiveIndex((prev) => (prev === 0 ? safeImages.length - 1 : prev - 1));
  }, [safeImages.length]);

  const handleNext = useCallback(() => {
    setActiveHotspotId(null);
    setActiveIndex((prev) => (prev === safeImages.length - 1 ? 0 : prev + 1));
  }, [safeImages.length]);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomOpen(false);
      else if (e.key === "ArrowLeft") handlePrev();
      else if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomOpen, handlePrev, handleNext]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(
      0,
      Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const y = Math.max(
      0,
      Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)
    );
    setCursorPos({ x, y, inside: true });

    if (studioMode === "spin" && dragStartRef.current && safeImages.length > 1) {
      const deltaPx = e.clientX - dragStartRef.current.x;
      const stepPx = Math.max(
        18,
        Math.floor(rect.width / (safeImages.length * 1.6))
      );
      const indexShift = Math.round(deltaPx / stepPx);
      const nextIdx =
        (((dragStartRef.current.startIndex + indexShift) % safeImages.length) +
          safeImages.length) %
        safeImages.length;
      if (nextIdx !== activeIndex) {
        setActiveIndex(nextIdx);
      }
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (studioMode !== "spin") return;
    // Don't hijack clicks on buttons or range slider inside the stage
    if ((e.target as HTMLElement).closest("button, input")) return;
    setIsAutoSpinning(false);
    dragStartRef.current = {
      x: e.clientX,
      startIndex: activeIndex,
      pointerId: e.pointerId,
    };
    setIsDraggingSpin(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
  };

  const handlePointerUp = (e?: React.PointerEvent<HTMLDivElement>) => {
    if (e && dragStartRef.current) {
      try {
        e.currentTarget.releasePointerCapture(dragStartRef.current.pointerId);
      } catch {
        // Ignore
      }
    }
    dragStartRef.current = null;
    setIsDraggingSpin(false);
  };

  const getImageTransform = (): React.CSSProperties => {
    if (reducedMotion || zenMode) return {};
    if (activeHotspot && studioMode === "hotspots" && activeIndex === 0) {
      const tx = (50 - activeHotspot.xPercent) * 0.45;
      const ty = (50 - activeHotspot.yPercent) * 0.45;
      return {
        transform: `scale(1.24) translate(${tx}%, ${ty}%)`,
        transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
      };
    }
    if (studioMode === "hotspots" && cursorPos.inside && !activeHotspot) {
      const tiltX = ((cursorPos.y - 50) / 50) * -3.5;
      const tiltY = ((cursorPos.x - 50) / 50) * 3.5;
      return {
        transform: `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.03)`,
        transition: "transform 140ms ease-out",
      };
    }
    return {
      transform: "scale(1)",
      transition: "transform 300ms ease-out",
    };
  };

  const spinDegrees =
    safeImages.length > 1
      ? Math.round((activeIndex / safeImages.length) * 360)
      : 0;

  const isBike = resolvedArchetype === "pro-tech-bike";
  const isTent = resolvedArchetype === "outdoor-basecamp";
  const isSocks = resolvedArchetype === "essential-textile";
  const activeSky = TENT_SKY_THEMES[tentSky];

  const angleLabels = isTent
    ? TENT_STORY_LABELS
    : isBike
      ? BIKE_ANGLE_LABELS
      : SOCKS_ANGLE_LABELS;

  return (
    <div className="flex flex-col gap-3">
      {/* ====================================================================
          INNOVATIVE POLYMORPHIC VISUAL STAGE (NOT classic decathlon.fr!)
      ==================================================================== */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          setCursorPos((p) => ({ ...p, inside: false }));
          if (!isDraggingSpin) handlePointerUp();
        }}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={cn(
          "hc-card group relative aspect-[4/3] w-full overflow-hidden border select-none transition-colors duration-500",
          isBike && "border-[#263844] bg-[#0F1820]",
          isTent && `border-[#CBD5E1] bg-gradient-to-b ${activeSky.bgClass}`,
          isSocks &&
            "border-[#E2E8F0] bg-gradient-to-br from-[#F8FAFC] via-[#EEF2FF] to-[#F5F4F5]",
          studioMode === "spin" &&
            (isDraggingSpin
              ? "cursor-grabbing touch-none"
              : "cursor-grab touch-none"),
          studioMode === "loupe" && "cursor-crosshair"
        )}
      >
        {/* ARCHETYPE-SPECIFIC AMBIENT STAGE BACKDROPS */}
        {/* 1. Bike: Blueprint Technical Topographic Grid */}
        {isBike && !zenMode && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "linear-gradient(rgba(82,97,224,0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(82,97,224,0.28) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />
        )}

        {/* 2. Tent: Live 24h Sky Stars / Rain / Sun Glow */}
        {isTent && tentSky === "night" && !zenMode && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-75"
            style={{
              backgroundImage:
                "radial-gradient(1.5px 1.5px at 18% 22%, #FFFFFF, transparent), radial-gradient(1.5px 1.5px at 42% 14%, #FFCD4E, transparent), radial-gradient(2px 2px at 76% 18%, #FFFFFF, transparent), radial-gradient(1.5px 1.5px at 86% 32%, #FFFFFF, transparent), radial-gradient(1px 1px at 28% 36%, #E2E8F0, transparent)",
            }}
          />
        )}
        {isTent && tentSky === "storm" && !zenMode && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 opacity-45"
            style={{
              backgroundImage:
                "repeating-linear-gradient(108deg, rgba(255,255,255,0.45) 0px, rgba(255,255,255,0.45) 1px, transparent 1px, transparent 16px)",
            }}
          />
        )}

        {/* 3. Socks: Soft Color-Morphing Radial Pedestal Aura */}
        {isSocks && !zenMode && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-all duration-500"
            style={{
              background: `radial-gradient(circle at 50% 48%, ${
                selectedVariant?.swatchHex &&
                selectedVariant.swatchHex.toLowerCase() !== "#ffffff"
                  ? `${selectedVariant.swatchHex}26`
                  : "#3643BA18"
              } 0%, transparent 66%)`,
            }}
          />
        )}

        {/* FLOATING TOP STUDIO BAR — clean 1-row layout with fixed corner badges (zero overlap on mobile) */}
        {!zenMode && (
          <div className="absolute top-2.5 right-2.5 left-2.5 z-30 flex items-center justify-between gap-1.5 sm:top-3 sm:right-3 sm:left-3">
            {/* Left: Mode Switcher Glass Pills (scrolls cleanly without scrollbar on narrow mobile) */}
            <div className="flex max-w-[calc(100%-44px)] items-center gap-1 overflow-x-auto rounded-full bg-[#001018]/80 p-1 text-[10px] text-white shadow-lg backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setStudioMode("hotspots");
                  setShowHotspots((v) =>
                    studioMode === "hotspots" ? !v : true
                  );
                  setActiveIndex(0);
                }}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 font-bold transition-colors sm:px-2.5 cursor-pointer",
                  studioMode === "hotspots" && showHotspots
                    ? "bg-[#3643BA] text-white"
                    : "text-white/80 hover:bg-white/15 hover:text-white"
                )}
              >
                <Crosshair className="h-3 w-3" aria-hidden="true" />
                <span>Points clés</span>
              </button>

              {safeImages.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setStudioMode("spin");
                    setActiveHotspotId(null);
                    setIsAutoSpinning(!reducedMotion);
                  }}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 font-bold transition-colors sm:px-2.5 cursor-pointer",
                    studioMode === "spin"
                      ? "bg-[#3643BA] text-white"
                      : "text-white/80 hover:bg-white/15 hover:text-white"
                  )}
                >
                  <RotateCw
                    className={cn(
                      "h-3 w-3",
                      studioMode === "spin" && !reducedMotion && "animate-spin"
                    )}
                    aria-hidden="true"
                  />
                  <span>360° 3D</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setStudioMode("loupe");
                  setActiveHotspotId(null);
                }}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 font-bold transition-colors sm:px-2.5 cursor-pointer",
                  studioMode === "loupe"
                    ? "bg-[#3643BA] text-white"
                    : "text-white/80 hover:bg-white/15 hover:text-white"
                )}
              >
                <Search className="h-3 w-3" aria-hidden="true" />
                <span>Loupe HD</span>
              </button>

              {isTent && (
                <button
                  type="button"
                  onClick={() => {
                    setStudioMode("split");
                    setActiveHotspotId(null);
                  }}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 font-bold transition-colors sm:px-2.5 cursor-pointer",
                    studioMode === "split"
                      ? "bg-[#02BE8A] text-[#001018]"
                      : "text-[#02BE8A] hover:bg-white/15"
                  )}
                >
                  <Moon className="h-3 w-3" aria-hidden="true" />
                  <span>Fresh&amp;Black</span>
                </button>
              )}
            </div>

            {/* Right: Promo Badge (desktop) + Fullscreen Zoom */}
            <div className="flex shrink-0 items-center gap-1.5">
              {badgeText && (
                <span className="hidden rounded-full bg-[#D70321] px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-white shadow-sm sm:inline-block">
                  {badgeText}
                </span>
              )}
              {!isCurrentBroken && (
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Agrandir la photo en plein écran"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#001018]/80 text-white shadow-sm backdrop-blur-md transition-colors hover:bg-[#3643BA] cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ARCHETYPE FLOATING FLOATING CONTEXT CHIPS */}
        {/* Bike Telemetry HUD Corner (hidden during 3D 360° mode so zero overlap with 3D camera presets) */}
        {isBike && !zenMode && !activeHotspot && studioMode !== "spin" && (
          <div className="pointer-events-none absolute top-16 left-3 z-20 hidden flex-col gap-1.5 sm:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#001018]/70 px-2.5 py-1 text-[10px] font-bold text-[#FFCD4E] backdrop-blur-md">
              <Layers className="h-3 w-3" />
              SRAM Apex 1×12 • 700×45C
            </span>
          </div>
        )}

        {/* Tent Live Thermal Telemetry moved cleanly into the 24h bar below to keep photo 100% uncluttered */}

        {/* Socks Floating Comfort Bubbles */}
        {isSocks && !zenMode && !activeHotspot && (
          <div className="pointer-events-none absolute top-16 left-3 z-20 hidden flex-col gap-1.5 sm:flex">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-extrabold text-[#3643BA] shadow-sm backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-[#FFCD4E]" />
              79 % Coton Bouclette
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F8F2]/95 px-2.5 py-1 text-[10px] font-extrabold text-[#006F43] shadow-sm backdrop-blur-md">
              1,45 kg CO₂e • Score A
            </span>
          </div>
        )}

        {/* MAIN PRODUCT VISUAL OR LIVE 3D 360° WEBGL VIEWER */}
        {studioMode === "spin" && !zenMode ? (
          <Product3DViewer
            archetype={resolvedArchetype}
            swatchHex={selectedVariant?.swatchHex}
            reducedMotion={reducedMotion}
          />
        ) : isCurrentBroken ? (
          <StudioFallbackSvg productName={productName} isDark={isDark} />
        ) : (
          <div className="relative h-full w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentUrl}
              alt={`${productName} — ${angleLabels[activeIndex] ?? `vue ${activeIndex + 1}`}`}
              onError={() => handleMarkFailed(currentUrl)}
              draggable={false}
              style={{
                ...getImageTransform(),
                filter: isTent ? activeSky.imgFilter : "none",
              }}
              className={cn(
                "h-full w-full object-contain transition-all duration-300",
                isBike ? "p-6 pb-16 sm:p-8 sm:pb-20" : "p-6 pb-16 sm:p-7 sm:pb-18",
                isTent && "drop-shadow-[0_18px_28px_rgba(0,16,24,0.28)]",
                isSocks && "drop-shadow-[0_16px_26px_rgba(54,67,186,0.16)]"
              )}
            />

            {/* FRESH&BLACK Interactive Before/After Split Curtain (Tent) */}
            {studioMode === "split" && isTent && !zenMode && (
              <div className="absolute inset-0 z-20">
                <div
                  className="pointer-events-none absolute inset-y-0 right-0 bg-[#050B14]/84 backdrop-blur-[1px]"
                  style={{ width: `${100 - splitPercent}%` }}
                >
                  <div className="absolute right-4 bottom-20 rounded-full bg-[#02BE8A] px-3 py-1 text-[11px] font-extrabold text-[#001018] shadow-md">
                    Fresh&amp;Black : 99 % obscurité • -17 °C
                  </div>
                </div>
                <div className="pointer-events-none absolute bottom-20 left-4 rounded-full bg-[#FFCD4E] px-3 py-1 text-[11px] font-extrabold text-[#001018] shadow-md">
                  Tente classique 7h : +34 °C
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_14px_rgba(0,0,0,0.7)]"
                  style={{ left: `${splitPercent}%` }}
                >
                  <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#3643BA] bg-white text-[#3643BA] shadow-lg">
                    <SlidersHorizontal className="h-4 w-4" />
                  </div>
                </div>
                <input
                  type="range"
                  min={12}
                  max={88}
                  value={splitPercent}
                  onChange={(e) => setSplitPercent(Number(e.target.value))}
                  aria-label="Comparer tente classique et technologie Fresh&Black"
                  className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
                />
              </div>
            )}

            {/* Interactive AR Hotspots on Photo */}
            {studioMode === "hotspots" &&
              showHotspots &&
              activeIndex === 0 &&
              !zenMode && (
                <div className="pointer-events-none absolute inset-0 z-20">
                  {hotspots.map((spot) => {
                    const isSelected = activeHotspotId === spot.id;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        onClick={() =>
                          setActiveHotspotId(isSelected ? null : spot.id)
                        }
                        aria-label={`Inspecter ${spot.label}`}
                        aria-pressed={isSelected}
                        style={{
                          left: `${spot.xPercent}%`,
                          top: `${spot.yPercent}%`,
                        }}
                        className={cn(
                          "pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full border-2 shadow-lg transition-transform hover:scale-115 sm:h-8 sm:w-8 cursor-pointer",
                          isSelected
                            ? "scale-115 border-white bg-[#FFCD4E] text-[#001018]"
                            : "border-white bg-[#3643BA] text-white"
                        )}
                      >
                        {!reducedMotion && !isSelected && (
                          <span className="absolute inset-0 animate-ping rounded-full bg-[#3643BA]/60" />
                        )}
                        <span className="relative h-2 w-2 rounded-full bg-current sm:h-2.5 sm:w-2.5" />
                      </button>
                    );
                  })}
                </div>
              )}

            {/* Floating Glassmorphic Hotspot Detail Card */}
            {activeHotspot && studioMode === "hotspots" && !zenMode && (
              <div className="absolute right-3 bottom-16 left-3 z-30 border border-white/25 bg-[#001018]/90 p-3.5 text-white shadow-2xl backdrop-blur-md sm:left-auto sm:w-[340px]">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full bg-[#FFCD4E] px-2 py-0.5 text-[10px] font-extrabold text-[#001018]">
                      {activeHotspot.metric}
                    </span>
                    <h4 className="mt-1 font-display text-sm font-extrabold">
                      {activeHotspot.label}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveHotspotId(null)}
                    aria-label="Fermer le point clé"
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#E3E6FC]">
                  {level === "beginner"
                    ? activeHotspot.beginner
                    : level === "expert"
                      ? activeHotspot.expert
                      : activeHotspot.intermediate}
                </p>
              </div>
            )}

            {/* 2.4× Precision HD Magnifying Loupe */}
            {studioMode === "loupe" && cursorPos.inside && !zenMode && (
              <div
                aria-hidden="true"
                style={{
                  left: `${cursorPos.x}%`,
                  top: `${cursorPos.y}%`,
                  backgroundImage: `url("${currentUrl}")`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "240% 240%",
                  backgroundPosition: `${cursorPos.x}% ${cursorPos.y}%`,
                }}
                className="pointer-events-none absolute z-30 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border-3 border-[#3643BA] bg-white shadow-2xl ring-4 ring-white/60"
              />
            )}

            {/* Interactive 360° Orbital Turntable HUD (Auto-Play + Slider + Drag) */}
            {studioMode === "spin" && !zenMode && safeImages.length > 1 && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute right-3 bottom-15 left-3 z-30 flex justify-center sm:bottom-16"
              >
                <div className="flex items-center gap-2.5 rounded-full border border-white/15 bg-[#001018]/90 px-3 py-1.5 text-xs font-bold text-white shadow-xl backdrop-blur-md">
                  <button
                    type="button"
                    onClick={() => setIsAutoSpinning((v) => !v)}
                    aria-label={
                      isAutoSpinning
                        ? "Mettre en pause la rotation 360°"
                        : "Lancer la rotation automatique 360°"
                    }
                    className="inline-flex h-6 items-center gap-1 rounded-full bg-[#3643BA] px-2.5 text-[10px] font-extrabold text-white transition-colors hover:bg-[#5261E0] cursor-pointer"
                  >
                    {isAutoSpinning ? (
                      <>
                        <Pause className="h-3 w-3" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" />
                        <span>Tourner</span>
                      </>
                    )}
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={safeImages.length - 1}
                    value={activeIndex}
                    onChange={(e) => {
                      setIsAutoSpinning(false);
                      setActiveIndex(Number(e.target.value));
                    }}
                    aria-label="Angle de rotation 360 degrés"
                    className="h-1.5 w-24 cursor-ew-resize accent-[#FFCD4E] sm:w-36"
                  />

                  <span className="min-w-[38px] text-right font-mono text-[11px] font-extrabold text-[#FFCD4E] tabular-nums">
                    {spinDegrees}°
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* FLOATING BOTTOM GLASS STORY DOCK (CURSOR-FOLLOWING GLIDE + AUTO-CENTER ACTIVE PILL) */}
        {safeImages.length > 1 && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute right-3 bottom-3 left-3 z-30 flex items-center justify-between gap-2 overflow-hidden rounded-full bg-[#001018]/86 px-2 py-1.5 text-white shadow-xl backdrop-blur-md"
          >
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Angle précédent"
              className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#3643BA] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="relative min-w-0 flex-1 overflow-hidden">
              {/* Subtle cursor-following spotlight halo */}
              {dockCursorX !== null && !reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 w-28 -translate-x-1/2 rounded-full bg-[#5261E0]/25 blur-md transition-opacity"
                  style={{ left: `${dockCursorX}px` }}
                />
              )}

              <div
                ref={dockRef}
                role="listbox"
                aria-label="Angles et vues du produit"
                onMouseMove={handleDockMouseMove}
                onMouseLeave={handleDockMouseLeave}
                onWheel={handleDockWheel}
                className="relative flex items-center gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {safeImages.map((imgUrl, idx) => {
                  const isActive = idx === activeIndex;
                  const label = angleLabels[idx] ?? `Vue ${idx + 1}`;
                  return (
                    <button
                      key={`${imgUrl.slice(0, 48)}-${idx}`}
                      ref={(el) => {
                        dockItemRefs.current[idx] = el;
                      }}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => {
                        if (studioMode === "spin") setStudioMode("hotspots");
                        setActiveIndex(idx);
                        if (idx !== 0) setActiveHotspotId(null);
                      }}
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer",
                        isActive
                          ? "bg-[#3643BA] text-white shadow-xs ring-1 ring-white/30"
                          : "text-white/75 hover:bg-white/15 hover:text-white"
                      )}
                    >
                      <span className="h-4 w-4 overflow-hidden rounded-full border border-white/30 bg-white">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imgUrl}
                          alt=""
                          aria-hidden="true"
                          onError={() => handleMarkFailed(imgUrl)}
                          className="h-full w-full object-cover"
                        />
                      </span>
                      <span className={isActive ? "inline" : "hidden sm:inline"}>
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Angle suivant"
              className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#3643BA] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* TENT SPECIAL: Real Interactive 24h Condition Simulator (syncs photo, Fresh&Black curtain, terrain & accessories pack!) */}
      {isTent && !zenMode && (
        <div className="flex flex-col gap-2.5 border border-[#D9DDE1] bg-[#0F1820] px-3.5 py-3 text-white">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-white">
              <Thermometer className="h-3.5 w-3.5 text-[#FFCD4E]" />
              <span>Ext. {activeSky.extTemp}</span>
              <span className="text-white/40">→</span>
              <span className="text-[#02BE8A]">Int. {activeSky.intTemp}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-300">
              <Wind className="h-3 w-3 text-[#02BE8A]" />
              {activeSky.note}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["dawn", "noon", "night", "storm"] as const).map((skyKey) => {
                const cfg = TENT_SKY_THEMES[skyKey];
                const Icon = cfg.icon;
                const active = tentSky === skyKey;
                return (
                  <button
                    key={skyKey}
                    type="button"
                    onClick={() => {
                      setTentSky(skyKey);
                      setActiveHotspotId(null);
                      if (skyKey === "dawn") {
                        setStudioMode("hotspots");
                        setActiveIndex(0);
                        onSelectTerrain?.("summer-festival");
                      } else if (skyKey === "noon") {
                        setStudioMode("split");
                        setActiveIndex(Math.min(2, safeImages.length - 1));
                        onSelectTerrain?.("summer-festival");
                      } else if (skyKey === "night") {
                        setStudioMode("hotspots");
                        setActiveIndex(Math.min(2, safeImages.length - 1));
                        onSelectTerrain?.("summer-festival");
                      } else if (skyKey === "storm") {
                        setStudioMode("hotspots");
                        setActiveIndex(Math.min(7, safeImages.length - 1));
                        onSelectTerrain?.("mountain-storm");
                      }
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-all cursor-pointer",
                      active
                        ? "bg-[#02BE8A] text-[#001018] shadow-xs"
                        : "bg-white/10 text-white/85 hover:bg-white/20"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{cfg.label}</span>
                  </button>
                );
              })}
            </div>
            <span className="text-[10px] font-semibold text-[#02BE8A]">
              {tentSky === "storm"
                ? "✓ Pack Orage & haubans activé ci-dessous"
                : tentSky === "noon"
                  ? "✓ Rideau Fresh&Black & Pack Été activés"
                  : tentSky === "night"
                    ? "✓ Vue intérieur 99 % noir activée"
                    : "✓ Synchronisé avec la météo & panoplie"}
            </span>
          </div>
        </div>
      )}

      {/* Color Variant Swatches */}
      {colorVariants && colorVariants.length > 1 && (
        <div
          className={cn(
            "flex flex-wrap items-center gap-2.5 pt-0.5",
            isDark ? "text-slate-200" : "text-[#001018]"
          )}
        >
          <span className="text-xs font-bold uppercase tracking-wider text-[#687787]">
            Coloris :
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {colorVariants.map((variant) => {
              const isSelected = variant.modelId === selectedModelId;
              const isLightSwatch =
                variant.swatchHex.toLowerCase() === "#ffffff" ||
                variant.swatchHex.toLowerCase() === "#f5f4f5" ||
                variant.swatchHex.toLowerCase() === "#eceff2" ||
                variant.swatchHex.toLowerCase() === "#f8fafc" ||
                variant.swatchHex.toLowerCase() === "#f2f2f2";
              return (
                <button
                  key={variant.modelId}
                  type="button"
                  onClick={() => onSelectModel(variant.modelId)}
                  aria-pressed={isSelected}
                  className={cn(
                    "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                    isSelected
                      ? "border-[#3643BA] bg-[#E3E6FC] text-[#1E2567]"
                      : isDark
                        ? "border-[#344450] bg-[#142129] text-slate-200 hover:border-[#5261E0]"
                        : "border-[#D9DDE1] bg-white text-[#344450] hover:border-[#3643BA]"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-4 w-4 items-center justify-center rounded-full border",
                      isLightSwatch ? "border-[#687787]" : "border-black/15"
                    )}
                    style={{ backgroundColor: variant.swatchHex }}
                    aria-hidden="true"
                  >
                    {isSelected && (
                      <Check
                        className={cn(
                          "h-2.5 w-2.5 stroke-[3]",
                          isLightSwatch ? "text-[#3643BA]" : "text-white"
                        )}
                      />
                    )}
                  </span>
                  <span className="capitalize">{variant.colorName}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox Zoom Modal */}
      {zoomOpen && !isCurrentBroken && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Aperçu agrandi : ${productName}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#001018]/92 p-4 backdrop-blur-xs"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-5xl flex-col items-center bg-white p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex w-full items-center justify-between gap-4 border-b border-[#EFF1F3] pb-3">
              <div>
                <p className="text-sm font-bold text-[#001018]">{productName}</p>
                <p className="text-xs text-[#595959]">
                  {angleLabels[activeIndex] ?? `Vue ${activeIndex + 1}`} •{" "}
                  {activeIndex + 1} / {safeImages.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                aria-label="Fermer l'aperçu agrandi"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F4F5] text-[#001018] transition-colors hover:bg-[#3643BA] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex max-h-[72vh] w-full flex-1 items-center justify-center overflow-hidden bg-[#F5F4F5]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentUrl}
                alt={`${productName} — vue agrandie ${activeIndex + 1}`}
                className="max-h-[70vh] w-auto object-contain p-2"
              />
              {safeImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Photo précédente"
                    className="absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#001018] shadow-md transition-colors hover:bg-[#3643BA] hover:text-white cursor-pointer"
                  >
                    <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Photo suivante"
                    className="absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#001018] shadow-md transition-colors hover:bg-[#3643BA] hover:text-white cursor-pointer"
                  >
                    <ChevronRight className="h-6 w-6" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductGallery;
