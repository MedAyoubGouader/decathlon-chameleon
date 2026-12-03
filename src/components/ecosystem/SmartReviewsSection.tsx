"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Star,
  ShieldCheck,
  ThumbsUp,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  BadgeCheck,
  Users,
  SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type {
  CustomerReview,
  ExpertiseLevel,
  SmartProduct,
} from "@/types/product";

export interface SmartReviewsSectionProps {
  product: SmartProduct;
  currentLevel: ExpertiseLevel;
  activeFilter: ExpertiseLevel | "all";
  onFilterChange: (f: ExpertiseLevel | "all") => void;
}

interface ReviewSynthesis {
  pros: string[];
  cons: string[];
  avgTrustScore: number;
  headline?: string;
}

const LEVEL_LABELS: Record<ExpertiseLevel | "all", string> = {
  all: "Tous",
  beginner: "Débutants",
  intermediate: "Intermédiaires",
  expert: "Experts",
};

const LEVEL_SINGULAR: Record<ExpertiseLevel, string> = {
  beginner: "Débutant",
  intermediate: "Intermédiaire",
  expert: "Expert",
};

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

function isCustomerReviewArray(value: unknown): value is CustomerReview[] {
  if (!Array.isArray(value)) return false;
  return value.every(
    (item) =>
      typeof item === "object" &&
      item !== null &&
      typeof (item as Record<string, unknown>).id === "string" &&
      typeof (item as Record<string, unknown>).author === "string" &&
      typeof (item as Record<string, unknown>).rating === "number"
  );
}

function computeLocalSynthesis(
  reviews: CustomerReview[],
  fallbackReviews: CustomerReview[]
): ReviewSynthesis {
  const source = reviews.length > 0 ? reviews : fallbackReviews;

  const prosCounter = new Map<string, number>();
  const consCounter = new Map<string, number>();

  for (const r of source) {
    for (const p of r.pros) {
      prosCounter.set(p, (prosCounter.get(p) ?? 0) + 1);
    }
    for (const c of r.cons) {
      consCounter.set(c, (consCounter.get(c) ?? 0) + 1);
    }
  }

  const topPros = Array.from(prosCounter.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([label]) => label);

  const topCons = Array.from(consCounter.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([label]) => label);

  const avgTrustScore =
    source.length > 0
      ? Math.round(
          source.reduce((sum, r) => sum + r.trustScore, 0) / source.length
        )
      : 97;

  return {
    pros: topPros,
    cons: topCons,
    avgTrustScore,
  };
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`Note ${rating} sur 5`}
    >
      {[1, 2, 3, 4, 5].map((idx) => (
        <Star
          key={idx}
          className={cn(
            "h-4 w-4",
            idx <= Math.round(rating)
              ? "fill-[#FFCD4E] text-[#E5A500]"
              : "fill-[#EFF1F3] text-[#D9DDE1]"
          )}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function SmartReviewsSection({
  product,
  currentLevel,
  activeFilter,
  onFilterChange,
}: SmartReviewsSectionProps) {
  const [selectedUsageTag, setSelectedUsageTag] = useState<string>("all");
  const [helpfulVotes, setHelpfulVotes] = useState<Record<string, boolean>>({});
  const [apiReviews, setApiReviews] = useState<CustomerReview[] | null>(null);
  const [apiSynthesis, setApiSynthesis] = useState<ReviewSynthesis | null>(
    null
  );
  const [isRefining, setIsRefining] = useState(false);

  // Reset usage tag & API overrides when switching product
  useEffect(() => {
    setSelectedUsageTag("all");
    setApiReviews(null);
    setApiSynthesis(null);
  }, [product.slug]);

  // Refine asynchronously via /api/reviews while keeping instant local render
  useEffect(() => {
    const controller = new AbortController();

    async function fetchRefinedReviews() {
      setIsRefining(true);
      try {
        const response = await fetch("/api/reviews", {
          method: "POST",
          signal: controller.signal,
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            productSlug: product.slug,
            filterLevel: activeFilter,
          }),
        });
        if (!response.ok) return;

        const data: unknown = await response.json();
        if (typeof data !== "object" || data === null) return;
        const obj = data as Record<string, unknown>;

        if (isCustomerReviewArray(obj.reviews) && obj.reviews.length > 0) {
          setApiReviews(obj.reviews);
        }

        const extractLabels = (candidate: unknown): string[] => {
          if (isStringArray(candidate)) return candidate;
          if (Array.isArray(candidate)) {
            return candidate
              .map((item) =>
                typeof item === "object" &&
                item !== null &&
                typeof (item as Record<string, unknown>).label === "string"
                  ? ((item as Record<string, unknown>).label as string)
                  : null
              )
              .filter((v): v is string => v !== null);
          }
          return [];
        };

        const prosList = extractLabels(obj.pros);
        const consList = extractLabels(obj.cons);
        const trustCandidate = obj.averageTrustScore;
        const headlineCandidate =
          typeof obj.aiTakeaway === "string" ? obj.aiTakeaway : undefined;

        if (prosList.length > 0 || consList.length > 0 || headlineCandidate) {
          const fallback = computeLocalSynthesis(
            product.reviews,
            product.reviews
          );
          setApiSynthesis({
            pros: prosList.length > 0 ? prosList : fallback.pros,
            cons: consList.length > 0 ? consList : fallback.cons,
            avgTrustScore:
              typeof trustCandidate === "number" &&
              Number.isFinite(trustCandidate)
                ? Math.round(trustCandidate)
                : fallback.avgTrustScore,
            headline: headlineCandidate,
          });
        }
      } catch {
        // Silent graceful fallback to instant local clustering
      } finally {
        if (!controller.signal.aborted) {
          setIsRefining(false);
        }
      }
    }

    void fetchRefinedReviews();
    return () => controller.abort();
  }, [product.slug, product.reviews, activeFilter]);

  const baseReviews = product.reviews;

  const levelCounts = useMemo(() => {
    const counts: Record<ExpertiseLevel | "all", number> = {
      all: baseReviews.length,
      beginner: 0,
      intermediate: 0,
      expert: 0,
    };
    for (const r of baseReviews) {
      counts[r.level] += 1;
    }
    return counts;
  }, [baseReviews]);

  // Reviews matching active profile cluster
  const clusterReviews = useMemo(() => {
    const source =
      apiReviews && activeFilter !== "all" ? apiReviews : baseReviews;
    if (activeFilter === "all") return source;
    return source.filter((r) => r.level === activeFilter);
  }, [apiReviews, baseReviews, activeFilter]);

  // Available usage tags in current cluster
  const usageTags = useMemo(() => {
    const set = new Set<string>();
    for (const r of clusterReviews) {
      if (r.usageTag.trim()) set.add(r.usageTag.trim());
    }
    return Array.from(set);
  }, [clusterReviews]);

  // Reset usage tag if it no longer exists in the active cluster
  useEffect(() => {
    if (selectedUsageTag !== "all" && !usageTags.includes(selectedUsageTag)) {
      setSelectedUsageTag("all");
    }
  }, [selectedUsageTag, usageTags]);

  const displayedReviews = useMemo(() => {
    if (selectedUsageTag === "all") return clusterReviews;
    return clusterReviews.filter((r) => r.usageTag === selectedUsageTag);
  }, [clusterReviews, selectedUsageTag]);

  // Synthesis computed for the active cluster (or current user's profile when viewing "all")
  const localSynthesis = useMemo(() => {
    const profileSubset =
      activeFilter === "all"
        ? baseReviews.filter((r) => r.level === currentLevel)
        : clusterReviews;
    return computeLocalSynthesis(profileSubset, baseReviews);
  }, [activeFilter, baseReviews, clusterReviews, currentLevel]);

  const synthesis = apiSynthesis ?? localSynthesis;

  const toggleHelpful = (reviewId: string) => {
    setHelpfulVotes((prev) => ({
      ...prev,
      [reviewId]: !prev[reviewId],
    }));
  };

  const targetProfileLabel =
    activeFilter === "all"
      ? LEVEL_LABELS[currentLevel].toLowerCase()
      : LEVEL_LABELS[activeFilter].toLowerCase();

  return (
    <section
      id="smart-reviews-section"
      aria-labelledby="smart-reviews-heading"
      className="hc-card border border-[#D9DDE1] bg-white"
    >
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFF1F3] px-5 py-5 sm:px-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3E6FC] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#3643BA]">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Avis Clients Intelligents
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F9F3] px-3 py-1 text-xs font-bold text-[#006F43]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {synthesis.avgTrustScore}% avis authentiques vérifiés
            </span>
          </div>
          <h2
            id="smart-reviews-heading"
            className="font-display text-xl font-extrabold tracking-tight text-[#001018] sm:text-2xl"
          >
            Retours terrain filtrés par profil sportif
          </h2>
        </div>

        {/* Global Score Pill */}
        <div className="flex items-center gap-3 bg-[#F5F4F5] px-4 py-2.5">
          <div className="text-right">
            <p className="font-display text-2xl font-extrabold leading-none text-[#001018]">
              {product.rating.toFixed(1)}
              <span className="text-sm font-semibold text-[#595959]">/5</span>
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-[#595959]">
              {product.reviewCount} avis vérifiés
            </p>
          </div>
          <StarRating rating={product.rating} />
        </div>
      </div>

      {/* IA Synthèse des Avis Banner */}
      <div className="border-b border-[#EFF1F3] bg-[#F5F4F5] px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#3643BA] text-white">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-[#001018]">
                IA Synthèse des Avis — Profils {targetProfileLabel}
              </h3>
              <p className="text-xs text-[#595959]">
                {synthesis.headline ??
                  "Analyse automatique des retours d'athlètes partageant votre niveau et vos terrains."}
              </p>
            </div>
          </div>

          {isRefining && (
            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#3643BA]">
              Affinage IA en cours...
            </span>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Pros */}
          <div className="border-l-4 border-[#02BE8A] bg-white p-4">
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#006F43]">
              <CheckCircle2 className="h-4 w-4 text-[#02BE8A]" aria-hidden="true" />
              Ce que les profils comme vous adorent
            </p>
            <ul className="mt-2.5 space-y-2">
              {synthesis.pros.length > 0 ? (
                synthesis.pros.map((pro) => (
                  <li
                    key={pro}
                    className="flex items-start gap-2 text-xs font-medium text-[#001018]"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#02BE8A]" />
                    <span>{pro}</span>
                  </li>
                ))
              ) : (
                <li className="text-xs text-[#595959]">
                  Confort et rapport qualité-prix régulièrement salués.
                </li>
              )}
            </ul>
          </div>

          {/* Cons */}
          <div className="border-l-4 border-[#D70321] bg-white p-4">
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#AB0009]">
              <AlertTriangle
                className="h-4 w-4 text-[#D70321]"
                aria-hidden="true"
              />
              Points de vigilance honnêtes
            </p>
            <ul className="mt-2.5 space-y-2">
              {synthesis.cons.length > 0 ? (
                synthesis.cons.map((con) => (
                  <li
                    key={con}
                    className="flex items-start gap-2 text-xs font-medium text-[#001018]"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D70321]" />
                    <span>{con}</span>
                  </li>
                ))
              ) : (
                <li className="text-xs text-[#595959]">
                  Aucun défaut majeur récurrent signalé sur ce segment.
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Filters: Expertise Clusters + Usage Tag Pills */}
      <div className="space-y-3 border-b border-[#EFF1F3] px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filtrer les avis par niveau d'expertise">
          {(["all", "beginner", "intermediate", "expert"] as const).map(
            (level) => {
              const active = activeFilter === level;
              const isUserProfile = level === currentLevel;
              return (
                <button
                  key={level}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onFilterChange(level)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all",
                    active
                      ? "border-[#3643BA] bg-[#3643BA] text-white shadow-sm"
                      : "border-[#D9DDE1] bg-white text-[#001018] hover:border-[#3643BA] hover:bg-[#F5F4F5]"
                  )}
                >
                  <span>{LEVEL_LABELS[level]}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px]",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#F5F4F5] text-[#595959]"
                    )}
                  >
                    {levelCounts[level]}
                  </span>
                  {isUserProfile && (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide",
                        active
                          ? "bg-[#FFCD4E] text-[#001018]"
                          : "bg-[#E3E6FC] text-[#3643BA]"
                      )}
                    >
                      Votre profil
                    </span>
                  )}
                </button>
              );
            }
          )}
        </div>

        {/* Usage Tag Pills */}
        {usageTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#595959]">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Usage :
            </span>
            <button
              type="button"
              onClick={() => setSelectedUsageTag("all")}
              aria-pressed={selectedUsageTag === "all"}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                selectedUsageTag === "all"
                  ? "bg-[#001018] text-white"
                  : "bg-[#F5F4F5] text-[#344450] hover:bg-[#E3E6FC] hover:text-[#3643BA]"
              )}
            >
              Tous les usages
            </button>
            {usageTags.map((tag) => {
              const active = selectedUsageTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedUsageTag(tag)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                    active
                      ? "bg-[#001018] text-white"
                      : "bg-[#F5F4F5] text-[#344450] hover:bg-[#E3E6FC] hover:text-[#3643BA]"
                  )}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Review Cards Grid */}
      <div className="p-5 sm:p-6">
        {displayedReviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 bg-[#F5F4F5] px-6 py-10 text-center">
            <p className="text-sm font-bold text-[#001018]">
              Aucun avis pour cette combinaison de filtres.
            </p>
            <p className="text-xs text-[#595959]">
              Affichez tous les profils pour découvrir l&apos;ensemble des
              retours vérifiés.
            </p>
            <button
              type="button"
              onClick={() => {
                onFilterChange("all");
                setSelectedUsageTag("all");
              }}
              className="rounded-full bg-[#3643BA] px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#313DAA]"
            >
              Voir tous les avis
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {displayedReviews.map((review) => {
              const votedHelpful = Boolean(helpfulVotes[review.id]);
              const displayHelpful =
                review.helpfulCount + (votedHelpful ? 1 : 0);
              const matchesUserProfile = review.level === currentLevel;

              return (
                <article
                  key={review.id}
                  className={cn(
                    "hc-card flex flex-col justify-between border bg-white p-5 transition-colors",
                    matchesUserProfile
                      ? "border-[#3643BA]/40"
                      : "border-[#D9DDE1]"
                  )}
                >
                  <div>
                    {/* Meta Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <StarRating rating={review.rating} />
                        <span className="text-xs font-bold text-[#001018]">
                          {review.rating.toFixed(1)}
                        </span>
                      </div>

                      {/* Trust Score Pill */}
                      <span
                        title="Score d'authenticité calculé par analyse sémantique & vérification d'achat"
                        className="inline-flex items-center gap-1 rounded-full bg-[#E6F9F3] px-2.5 py-0.5 text-[11px] font-bold text-[#006F43]"
                      >
                        <ShieldCheck
                          className="h-3 w-3"
                          aria-hidden="true"
                        />
                        Fiabilité IA {review.trustScore}%
                      </span>
                    </div>

                    {/* Badges Row */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[#E3E6FC] px-2.5 py-0.5 text-[11px] font-bold text-[#3643BA]">
                        {LEVEL_SINGULAR[review.level]}
                      </span>
                      <span className="rounded-full bg-[#F5F4F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#344450]">
                        {review.usageTag}
                      </span>
                      {review.sizePurchased && (
                        <span className="rounded-full border border-[#D9DDE1] px-2.5 py-0.5 text-[11px] font-medium text-[#595959]">
                          Taille : {review.sizePurchased}
                        </span>
                      )}
                      {matchesUserProfile && (
                        <span className="rounded-full bg-[#FFCD4E] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#001018]">
                          Profil similaire
                        </span>
                      )}
                    </div>

                    {/* Title & Body */}
                    <h4 className="mt-3 text-sm font-extrabold text-[#001018]">
                      {review.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#344450]">
                      {review.body}
                    </p>

                    {/* Mini Pros & Cons Chips */}
                    {(review.pros.length > 0 || review.cons.length > 0) && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {review.pros.map((pro) => (
                          <span
                            key={`p-${review.id}-${pro}`}
                            className="inline-flex items-center gap-1 rounded-full bg-[#E6F9F3]/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#006F43]"
                          >
                            + {pro}
                          </span>
                        ))}
                        {review.cons.map((con) => (
                          <span
                            key={`c-${review.id}-${con}`}
                            className="inline-flex items-center gap-1 rounded-full bg-[#FDECEF] px-2.5 py-0.5 text-[11px] font-semibold text-[#AB0009]"
                          >
                            - {con}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer: Author + Verified + Helpful */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFF1F3] pt-3">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-[#001018]">
                        {review.author}
                      </span>
                      <span className="text-[#687787]">• {review.date}</span>
                      {review.verifiedBuyer && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#006F43]">
                          <BadgeCheck
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Achat vérifié
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleHelpful(review.id)}
                      aria-pressed={votedHelpful}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                        votedHelpful
                          ? "border-[#3643BA] bg-[#E3E6FC] text-[#3643BA]"
                          : "border-[#D9DDE1] bg-white text-[#595959] hover:border-[#3643BA] hover:text-[#3643BA]"
                      )}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Utile ({displayHelpful})</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default SmartReviewsSection;
