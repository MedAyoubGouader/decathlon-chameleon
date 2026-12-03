"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Sparkles, ShieldCheck, Layers, Cpu } from "lucide-react";
import {
  DEFAULT_PRODUCT_SLUG,
  SMART_PRODUCTS,
} from "@/data/catalog";
import type {
  ExpertiseLevel,
  SmartProduct,
  TerrainPreset,
} from "@/types/product";
import type { CopilotUIAction } from "@/types/copilot";
import {
  DEFAULT_A11Y_STATE,
  type AccessibilityState,
} from "@/types/accessibility";
import { DecathlonHeader, type CartItem } from "./DecathlonHeader";
import { ProductDnaBanner } from "./ProductDnaBanner";
import { SocksQuickBuyView } from "./chameleon/SocksQuickBuyView";
import { BikeCockpitView } from "./chameleon/BikeCockpitView";
import { TentBasecampView } from "./chameleon/TentBasecampView";
import { SmartDynamicDescription } from "./chameleon/SmartDynamicDescription";
import { SecondLifeCard } from "./ecosystem/SecondLifeCard";
import { SmartReviewsSection } from "./ecosystem/SmartReviewsSection";
import { ChameleonAccessBar } from "./accessibility/ChameleonAccessBar";
import { MorphingCopilot } from "./copilot/MorphingCopilot";
import { playNaturalAudio, stopNaturalAudio } from "@/lib/natural-audio";

function getDefaultTerrain(product: SmartProduct): TerrainPreset {
  if (product.dna.archetype === "pro-tech-bike") return "gravel-dry";
  if (product.dna.archetype === "outdoor-basecamp") return "summer-festival";
  return "tennis-court";
}

function getDefaultSize(product: SmartProduct): string {
  const firstVariant = product.variants[0];
  if (!firstVariant || firstVariant.skus.length === 0) return "M";
  const inStock = firstVariant.skus.find((s) => s.availableOnline);
  return (inStock ?? firstVariant.skus[0]).sizeLabel;
}

const LEVEL_FR: Record<ExpertiseLevel, string> = {
  beginner: "Débutant",
  intermediate: "Intermédiaire",
  expert: "Expert",
};

export function ChameleonExperience() {
  const [activeSlug, setActiveSlug] = useState<string>(DEFAULT_PRODUCT_SLUG);
  const product = useMemo(
    () =>
      SMART_PRODUCTS.find((p) => p.slug === activeSlug) ?? SMART_PRODUCTS[0],
    [activeSlug]
  );

  const [level, setLevel] = useState<ExpertiseLevel>("beginner");
  const [selectedModelId, setSelectedModelId] = useState<string>(
    () => product.variants[0]?.modelId ?? ""
  );
  const [selectedSize, setSelectedSize] = useState<string>(() =>
    getDefaultSize(product)
  );
  const [terrain, setTerrain] = useState<TerrainPreset>(() =>
    getDefaultTerrain(product)
  );
  const [highlightedHotspot, setHighlightedHotspot] = useState<string | null>(
    null
  );
  const [lotMultiplier, setLotMultiplier] = useState<number>(1);
  const [reviewFilter, setReviewFilter] = useState<ExpertiseLevel | "all">(
    "all"
  );
  const [a11y, setA11y] = useState<AccessibilityState>(DEFAULT_A11Y_STATE);
  const [copilotOpen, setCopilotOpen] = useState<boolean>(false);
  const [secondLifeHighlighted, setSecondLifeHighlighted] =
    useState<boolean>(false);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [toast, setToast] = useState<{
    kind: "cart" | "morph";
    text: string;
  } | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((kind: "cart" | "morph", text: string) => {
    setToast({ kind, text });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 4800);
  }, []);

  // Reset product-specific interactive state smoothly on switch
  const handleSelectProduct = useCallback((nextSlug: string) => {
    const nextProd = SMART_PRODUCTS.find((p) => p.slug === nextSlug);
    if (!nextProd) return;
    setActiveSlug(nextSlug);
    setSelectedModelId(nextProd.variants[0]?.modelId ?? "");
    setSelectedSize(getDefaultSize(nextProd));
    setTerrain(getDefaultTerrain(nextProd));
    setHighlightedHotspot(null);
    setLotMultiplier(1);
    setReviewFilter("all");
    setSecondLifeHighlighted(false);
    if (typeof window !== "undefined") {
      stopNaturalAudio();
      setA11y((prev) =>
        prev.audioPlaying ? { ...prev, audioPlaying: false } : prev
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  // Keep HTML accessibility classes synchronized
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("a11y-dyslexia", a11y.dyslexiaFont);
    root.classList.toggle("a11y-large-text", a11y.largeText);
    root.classList.toggle("a11y-high-contrast", a11y.highContrast);
    root.classList.toggle("a11y-reduced-motion", a11y.reducedMotion);
  }, [a11y]);

  const activeAudioScript = product.adaptiveCopy[level].audioNarrative;

  // Toggle natural studio French voice audio from header banner
  const handleToggleAudio = useCallback(() => {
    if (a11y.audioPlaying) {
      stopNaturalAudio();
      setA11y((prev) => ({ ...prev, audioPlaying: false }));
      return;
    }

    setA11y((prev) => ({ ...prev, audioPlaying: true }));
    void playNaturalAudio(activeAudioScript, {
      onEnd: () => setA11y((prev) => ({ ...prev, audioPlaying: false })),
      onError: () => {
        setA11y((prev) => ({ ...prev, audioPlaying: false }));
        showToast("morph", "Lecture audio temporairement indisponible.");
      },
    });
  }, [a11y.audioPlaying, activeAudioScript, showToast]);

  const handleOpenSecondLife = useCallback(() => {
    setSecondLifeHighlighted(true);
    setA11y((prev) => (prev.zenMode ? { ...prev, zenMode: false } : prev));
    setTimeout(() => {
      document
        .getElementById("second-life-section")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 80);
  }, []);

  const handleAddToCart = useCallback(
    (summary: string, total: number) => {
      const cleanPrice = Number(total.toFixed(2));
      setCartItems((prev) => [
        ...prev,
        {
          id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          summary,
          price: cleanPrice,
        },
      ]);
      showToast(
        "cart",
        `${summary} ajouté au panier (${cleanPrice.toFixed(2).replace(".", ",")} €)`
      );
    },
    [showToast]
  );

  const handleRemoveCartItem = useCallback((id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  // Execute Action-Driven UI Morphing commands emitted by the AI Co-Pilot!
  const handleExecuteCopilotActions = useCallback(
    (actions: CopilotUIAction[]) => {
      if (!actions || actions.length === 0) return;

      const appliedLabels: string[] = [];

      for (const action of actions) {
        switch (action.type) {
          case "SWITCH_PRODUCT": {
            if (typeof action.value === "string") {
              handleSelectProduct(action.value);
              appliedLabels.push(action.label);
            }
            break;
          }
          case "SET_EXPERTISE": {
            if (
              action.value === "beginner" ||
              action.value === "intermediate" ||
              action.value === "expert"
            ) {
              setLevel(action.value);
              appliedLabels.push(action.label);
            }
            break;
          }
          case "SELECT_SIZE": {
            if (typeof action.value === "string") {
              setSelectedSize(action.value);
              appliedLabels.push(action.label);
            }
            break;
          }
          case "SET_TERRAIN": {
            if (typeof action.value === "string") {
              setTerrain(action.value as TerrainPreset);
              appliedLabels.push(action.label);
            }
            break;
          }
          case "HIGHLIGHT_HOTSPOT": {
            if (typeof action.value === "string") {
              setHighlightedHotspot(action.value);
              appliedLabels.push(action.label);
            }
            break;
          }
          case "SET_LOT_QUANTITY": {
            if (typeof action.value === "number") {
              const clamped = Math.max(1, Math.min(3, Math.round(action.value)));
              setLotMultiplier(clamped);
              appliedLabels.push(action.label);
            }
            break;
          }
          case "TOGGLE_ZEN_MODE": {
            setA11y((prev) => ({ ...prev, zenMode: Boolean(action.value) }));
            appliedLabels.push(action.label);
            break;
          }
          case "OPEN_SECOND_LIFE": {
            handleOpenSecondLife();
            appliedLabels.push(action.label);
            break;
          }
          case "FILTER_REVIEWS": {
            if (
              action.value === "all" ||
              action.value === "beginner" ||
              action.value === "intermediate" ||
              action.value === "expert"
            ) {
              setReviewFilter(action.value);
              appliedLabels.push(action.label);
              setTimeout(() => {
                document
                  .getElementById("reviews-section")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }, 120);
            }
            break;
          }
        }
      }

      if (appliedLabels.length > 0) {
        showToast(
          "morph",
          `Fiche adaptée en direct : ${appliedLabels.slice(0, 3).join(" · ")}`
        );
      }
    },
    [handleOpenSecondLife, handleSelectProduct, showToast]
  );

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <DecathlonHeader
        products={SMART_PRODUCTS}
        activeSlug={product.slug}
        onSelectProduct={handleSelectProduct}
        cartItems={cartItems}
        onRemoveCartItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
        onOpenCopilot={() => setCopilotOpen(true)}
        zenMode={a11y.zenMode}
      />

      <ProductDnaBanner
        product={product}
        level={level}
        onChangeLevel={setLevel}
        zenMode={a11y.zenMode}
        audioPlaying={a11y.audioPlaying}
        onToggleAudio={handleToggleAudio}
      />

      {/* Live Toast Feedback for Cart & AI Morphing */}
      <div
        aria-live="polite"
        className={`pointer-events-none fixed top-20 z-[70] px-4 transition-all ${
          copilotOpen
            ? "left-6 right-auto max-w-[calc(100vw-480px)]"
            : "left-1/2 -translate-x-1/2"
        }`}
      >
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={a11y.reducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={a11y.reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
              className="pointer-events-auto flex items-center gap-2.5 rounded-full bg-[#001018] px-5 py-2.5 text-xs font-bold text-white shadow-xl ring-2 ring-[#3643BA]/40"
            >
              {toast.kind === "cart" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#02BE8A]" />
              ) : (
                <Sparkles className="h-4 w-4 shrink-0 text-[#FFCD4E]" />
              )}
              <span>{toast.text}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Polymorphic Chameleon Stage */}
      <main id="main-product-content" className="flex-1 overflow-x-clip">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={product.slug}
            initial={a11y.reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={a11y.reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {product.dna.archetype === "essential-textile" && (
              <SocksQuickBuyView
                product={product}
                level={level}
                a11y={a11y}
                selectedModelId={selectedModelId}
                onSelectModel={setSelectedModelId}
                selectedSize={selectedSize}
                onSelectSize={setSelectedSize}
                lotMultiplier={lotMultiplier}
                onSetLotMultiplier={setLotMultiplier}
                onAddToCart={handleAddToCart}
              />
            )}

            {product.dna.archetype === "pro-tech-bike" && (
              <BikeCockpitView
                product={product}
                level={level}
                a11y={a11y}
                selectedModelId={selectedModelId}
                onSelectModel={setSelectedModelId}
                selectedSize={selectedSize}
                onSelectSize={setSelectedSize}
                terrain={terrain}
                onSelectTerrain={setTerrain}
                highlightedHotspot={highlightedHotspot}
                onHighlightHotspot={setHighlightedHotspot}
                onAddToCart={handleAddToCart}
                onOpenSecondLife={handleOpenSecondLife}
              />
            )}

            {product.dna.archetype === "outdoor-basecamp" && (
              <TentBasecampView
                product={product}
                level={level}
                a11y={a11y}
                selectedModelId={selectedModelId}
                onSelectModel={setSelectedModelId}
                terrain={terrain}
                onSelectTerrain={setTerrain}
                onAddToCart={handleAddToCart}
                onOpenSecondLife={handleOpenSecondLife}
              />
            )}
          </motion.div>
        </AnimatePresence>
        </div>

        {/* Dynamic Interactive Description, Ecosystem & AI Reviews Sections */}
        {!a11y.zenMode && (
          <div className="mx-auto max-w-7xl space-y-10 px-4 pb-12 sm:px-6">
            <SmartDynamicDescription
              product={product}
              level={level}
              reducedMotion={a11y.reducedMotion}
              zenMode={a11y.zenMode}
            />

            <div id="second-life-section">
              <SecondLifeCard
                product={product}
                highlighted={secondLifeHighlighted}
              />
            </div>

            <div id="reviews-section">
              <SmartReviewsSection
                product={product}
                currentLevel={level}
                activeFilter={reviewFilter}
                onFilterChange={setReviewFilter}
              />
            </div>
          </div>
        )}
      </main>

      {/* Clean Decathlon Digital Footer */}
      <footer className="border-t border-[#D9DDE1] bg-[#142129] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-[family-name:var(--font-jakarta)] text-base font-extrabold tracking-tight">
              DECATHLON <span className="text-[#FFCD4E]">•</span> Le sport,
              adapté à chacun
            </p>
            <p className="mt-1 text-xs text-[#D9DDE1]">
              Faire bouger les gens grâce aux merveilles du sport • Retrait 1h
              en magasin &amp; Ateliers certifiés
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1">
              <Layers className="h-3.5 w-3.5 text-[#FFCD4E]" />
              Fiche adaptative
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1">
              <Cpu className="h-3.5 w-3.5 text-[#02BE8A]" />
              Coach Sportif IA
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#5261E0]" />
              Accessibilité WCAG AAA &amp; Sécurité
            </span>
          </div>
        </div>
      </footer>

      {/* Floating WCAG AAA Accessibility Bar */}
      <ChameleonAccessBar
        a11y={a11y}
        onChange={setA11y}
        audioScript={activeAudioScript}
        productName={product.name}
        levelLabel={LEVEL_FR[level]}
      />

      {/* Action-Driven Morphing AI Co-Pilot */}
      <MorphingCopilot
        product={product}
        currentLevel={level}
        currentTerrain={terrain}
        selectedSize={selectedSize}
        isOpen={copilotOpen}
        onToggleOpen={() => setCopilotOpen((o) => !o)}
        onExecuteActions={handleExecuteCopilotActions}
      />
    </div>
  );
}
