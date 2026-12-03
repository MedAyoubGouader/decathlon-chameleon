"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  X,
  ImageOff,
  Check,
} from "lucide-react";
import type { ProductColorVariant } from "@/types/product";
import { cn } from "@/lib/cn";

export interface ProductGalleryProps {
  images: string[];
  productName: string;
  badgeText?: string;
  isDark?: boolean;
  colorVariants?: ProductColorVariant[];
  selectedModelId: string;
  onSelectModel: (modelId: string) => void;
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
        isDark ? "bg-[#1A2A34] text-slate-300" : "bg-[#F5F4F5] text-[#595959]"
      )}
      role="img"
      aria-label={`Visuel studio indisponible pour ${productName}`}
    >
      <svg
        viewBox="0 0 220 140"
        className="mb-4 h-28 w-44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="10"
          y="10"
          width="200"
          height="120"
          stroke={isDark ? "#344450" : "#D9DDE1"}
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <path
          d="M42 104L82 62L114 92L142 68L178 104H42Z"
          fill={isDark ? "#243743" : "#E3E6FC"}
        />
        <circle cx="144" cy="46" r="12" fill="#3643BA" fillOpacity="0.85" />
        <path
          d="M28 112H192"
          stroke="#3643BA"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#3643BA]/10 px-3 py-1 text-xs font-semibold text-[#3643BA]">
        <ImageOff className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Visuel Decathlon Studio</span>
      </div>
      <p className="mt-2 max-w-xs text-xs font-medium opacity-80">
        {productName}
      </p>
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
}: ProductGalleryProps) {
  const safeImages = images.length > 0 ? images : [];
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isZoomOpen, setIsZoomOpen] = useState<boolean>(false);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveIndex(0);
  }, [selectedModelId, images]);

  const totalImages = safeImages.length;
  const boundedIndex =
    totalImages > 0 ? Math.min(activeIndex, totalImages - 1) : 0;
  const activeUrl = totalImages > 0 ? safeImages[boundedIndex] : undefined;
  const isMainBroken = !activeUrl || Boolean(failedUrls[activeUrl]);

  const handlePrev = useCallback(() => {
    if (totalImages <= 1) return;
    setActiveIndex((prev) => (prev - 1 + totalImages) % totalImages);
  }, [totalImages]);

  const handleNext = useCallback(() => {
    if (totalImages <= 1) return;
    setActiveIndex((prev) => (prev + 1) % totalImages);
  }, [totalImages]);

  const handleImageError = useCallback((url: string) => {
    setFailedUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  }, []);

  useEffect(() => {
    if (!isZoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsZoomOpen(false);
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isZoomOpen, handlePrev, handleNext]);

  const activeVariant = colorVariants?.find(
    (v) => v.modelId === selectedModelId
  );

  return (
    <div className="flex flex-col gap-3">
      {/* Main Vitamin Play Sharp Photo Stage */}
      <div
        className={cn(
          "hc-card group relative aspect-[4/3] w-full overflow-hidden rounded-none border",
          isDark
            ? "border-[#2B3D48] bg-[#1A2A34]"
            : "border-[#EFF1F3] bg-[#F5F4F5]"
        )}
      >
        {/* Top-left Pill Badge */}
        {badgeText && (
          <div className="pointer-events-none absolute top-3 left-3 z-20">
            <span
              className={cn(
                "inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold tracking-wide uppercase shadow-sm",
                badgeText.includes("-") || badgeText.includes("%")
                  ? "bg-[#D70321] text-white"
                  : isDark
                    ? "bg-[#3643BA] text-white"
                    : "bg-[#001018] text-white"
              )}
            >
              {badgeText}
            </span>
          </div>
        )}

        {/* Top-right Counter & Zoom Pill */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
          {totalImages > 0 && (
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-bold tabular-nums backdrop-blur-sm",
                isDark
                  ? "bg-[#142129]/85 text-white"
                  : "bg-white/90 text-[#001018] shadow-xs"
              )}
              aria-live="polite"
            >
              {boundedIndex + 1} / {totalImages}
            </span>
          )}
          {!isMainBroken && (
            <button
              type="button"
              onClick={() => setIsZoomOpen(true)}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                isDark
                  ? "bg-[#142129]/90 text-white hover:bg-[#3643BA]"
                  : "bg-white/95 text-[#001018] shadow-xs hover:bg-[#3643BA] hover:text-white"
              )}
              aria-label={`Agrandir la photo ${boundedIndex + 1} de ${productName}`}
            >
              <ZoomIn className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Main Image or SVG Fallback */}
        {isMainBroken ? (
          <StudioFallbackSvg productName={productName} isDark={isDark} />
        ) : (
          <button
            type="button"
            onClick={() => setIsZoomOpen(true)}
            className="relative flex h-full w-full cursor-zoom-in items-center justify-center p-4 sm:p-6"
            aria-label={`Ouvrir le zoom plein écran pour ${productName}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeUrl}
              alt={`${productName} — vue ${boundedIndex + 1} sur ${totalImages}`}
              onError={() => activeUrl && handleImageError(activeUrl)}
              className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </button>
        )}

        {/* Prev / Next Controls */}
        {totalImages > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className={cn(
                "absolute top-1/2 left-3 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border transition-all",
                isDark
                  ? "border-[#344450] bg-[#142129]/90 text-white hover:border-[#3643BA] hover:bg-[#3643BA]"
                  : "border-[#D9DDE1] bg-white/95 text-[#001018] shadow-sm hover:border-[#3643BA] hover:bg-[#3643BA] hover:text-white"
              )}
              aria-label="Image précédente"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className={cn(
                "absolute top-1/2 right-3 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border transition-all",
                isDark
                  ? "border-[#344450] bg-[#142129]/90 text-white hover:border-[#3643BA] hover:bg-[#3643BA]"
                  : "border-[#D9DDE1] bg-white/95 text-[#001018] shadow-sm hover:border-[#3643BA] hover:bg-[#3643BA] hover:text-white"
              )}
              aria-label="Image suivante"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip (Sharp Vitamin Play tiles) */}
      {totalImages > 1 && (
        <div
          className="flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Vignettes photos du produit"
        >
          {safeImages.map((imgUrl, idx) => {
            const isSelected = idx === boundedIndex;
            const thumbBroken = Boolean(failedUrls[imgUrl]);
            return (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`Afficher la photo ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "relative h-16 w-16 shrink-0 overflow-hidden rounded-none border-2 transition-all sm:h-18 sm:w-18",
                  isDark ? "bg-[#1A2A34]" : "bg-[#F5F4F5]",
                  isSelected
                    ? "border-[#3643BA] ring-2 ring-[#3643BA]/25"
                    : isDark
                      ? "border-[#2B3D48] opacity-70 hover:opacity-100"
                      : "border-transparent opacity-75 hover:border-[#D9DDE1] hover:opacity-100"
                )}
              >
                {thumbBroken ? (
                  <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-[#687787]">
                    #{idx + 1}
                  </div>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={imgUrl}
                    alt=""
                    onError={() => handleImageError(imgUrl)}
                    className="h-full w-full object-contain p-1"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Color Swatches Selector */}
      {colorVariants && colorVariants.length > 0 && (
        <div
          className={cn(
            "hc-card flex flex-wrap items-center justify-between gap-3 rounded-none border p-3",
            isDark
              ? "border-[#2B3D48] bg-[#142129] text-white"
              : "border-[#EFF1F3] bg-white text-[#001018]"
          )}
        >
          <div className="text-xs">
            <span
              className={cn(
                "font-semibold uppercase tracking-wider",
                isDark ? "text-slate-400" : "text-[#595959]"
              )}
            >
              Coloris :
            </span>{" "}
            <span className="font-bold">
              {activeVariant?.colorName ?? colorVariants[0].colorName}
            </span>
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="radiogroup"
            aria-label="Choix du coloris"
          >
            {colorVariants.map((variant) => {
              const isSelected = variant.modelId === selectedModelId;
              const isLightSwatch =
                variant.swatchHex.toLowerCase() === "#ffffff" ||
                variant.swatchHex.toLowerCase() === "#f5f4f5" ||
                variant.swatchHex.toLowerCase() === "#fafafa";
              return (
                <button
                  key={variant.modelId}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={`Coloris ${variant.colorName}`}
                  onClick={() => onSelectModel(variant.modelId)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-semibold transition-all",
                    isSelected
                      ? "border-[#3643BA] bg-[#E3E6FC] text-[#171C4F]"
                      : isDark
                        ? "border-[#344450] bg-[#1A2A34] text-slate-200 hover:border-slate-400"
                        : "border-[#D9DDE1] bg-[#F5F4F5] text-[#001018] hover:border-[#3643BA]"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-4 w-4 items-center justify-center rounded-full border",
                      isLightSwatch ? "border-[#687787]" : "border-black/15"
                    )}
                    style={{ backgroundColor: variant.swatchHex }}
                  >
                    {isSelected && (
                      <Check
                        className={cn(
                          "h-2.5 w-2.5",
                          isLightSwatch ? "text-[#001018]" : "text-white"
                        )}
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span>{variant.colorName}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {isZoomOpen && !isMainBroken && activeUrl && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#001018]/92 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Zoom haute définition — ${productName}`}
          onClick={() => setIsZoomOpen(false)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-5xl flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex w-full items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-[#3643BA] px-3 py-1 text-xs font-bold tabular-nums">
                  {boundedIndex + 1} / {totalImages}
                </span>
                <p className="truncate text-sm font-semibold">{productName}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-[#D70321]"
                aria-label="Fermer le zoom"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex h-[68vh] w-full items-center justify-center rounded-none bg-white p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeUrl}
                alt={`${productName} — agrandissement ${boundedIndex + 1}`}
                className="max-h-full max-w-full object-contain"
              />
              {totalImages > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="absolute top-1/2 left-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#001018]/80 text-white hover:bg-[#3643BA]"
                    aria-label="Photo précédente"
                  >
                    <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="absolute top-1/2 right-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#001018]/80 text-white hover:bg-[#3643BA]"
                    aria-label="Photo suivante"
                  >
                    <ChevronRight className="h-6 w-6" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {totalImages > 1 && (
              <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
                {safeImages.map((thumb, idx) => (
                  <button
                    key={`modal-thumb-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      "h-14 w-14 shrink-0 overflow-hidden rounded-none border-2 bg-white p-1",
                      idx === boundedIndex
                        ? "border-[#FFCD4E]"
                        : "border-transparent opacity-60 hover:opacity-100"
                    )}
                    aria-label={`Aller à la photo ${idx + 1}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumb}
                      alt=""
                      className="h-full w-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductGallery;
