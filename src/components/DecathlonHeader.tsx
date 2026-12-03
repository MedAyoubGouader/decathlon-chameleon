"use client";

import React, { useState } from "react";
import {
  Sparkles,
  ShoppingBag,
  Bike,
  Footprints,
  Tent,
  Trash2,
  X,
  CheckCircle2,
} from "lucide-react";
import type { SmartProduct } from "@/types/product";
import { cn } from "@/lib/cn";
import { DecathlonLogo } from "@/components/ui/DecathlonLogo";

export interface CartItem {
  id: string;
  summary: string;
  price: number;
}

interface DecathlonHeaderProps {
  products: SmartProduct[];
  activeSlug: string;
  onSelectProduct: (slug: string) => void;
  cartItems: CartItem[];
  onRemoveCartItem: (id: string) => void;
  onClearCart: () => void;
  onOpenCopilot: () => void;
  zenMode: boolean;
}

function getArchetypeIcon(archetype: SmartProduct["dna"]["archetype"]) {
  if (archetype === "pro-tech-bike") return Bike;
  if (archetype === "outdoor-basecamp") return Tent;
  return Footprints;
}

function getProductShortLabel(p: SmartProduct): string {
  if (p.slug === "velo-gravel-van-rysel-grvl-af") return "Gravel Van Rysel";
  if (p.slug === "chaussettes-sport-rs-100") return "Chaussettes RS 100";
  if (p.slug === "tente-quechua-2-seconds-easy-fresh-black")
    return "Tente Quechua 2s";
  const compact = `${p.brand} ${p.natureLabel}`.trim();
  return compact.length > 24 ? `${compact.slice(0, 22)}…` : compact;
}

export function DecathlonHeader({
  products,
  activeSlug,
  onSelectProduct,
  cartItems,
  onRemoveCartItem,
  onClearCart,
  onOpenCopilot,
}: DecathlonHeaderProps) {
  const [cartOpen, setCartOpen] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);

  const cartCount = cartItems.length;
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price, 0);

  return (
    <header className="sticky top-0 z-40 border-b border-[#D9DDE1] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Official Decathlon L'Orbit + Wordmark Logo */}
        <div className="flex shrink-0 flex-col justify-center">
          <DecathlonLogo
            color="#3643BA"
            height={22}
            className="h-5 w-auto shrink-0 sm:h-6"
          />
        </div>

        {/* Center: Clean Segmented Product Switcher */}
        <nav
          aria-label="Explorer nos produits"
          className="hidden items-center gap-1 rounded-full bg-[#F5F4F5] p-1 md:flex"
        >
          {products.map((p) => {
            const Icon = getArchetypeIcon(p.dna.archetype);
            const isActive = p.slug === activeSlug;
            const shortLabel = getProductShortLabel(p);
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => onSelectProduct(p.slug)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer",
                  isActive
                    ? "bg-[#3643BA] text-white shadow-xs"
                    : "text-[#1A2A34] hover:bg-white hover:text-[#3643BA]"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{shortLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions: Coach IA & Interactive Mini-Cart */}
        <div className="relative flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenCopilot}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#3643BA] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#313DAA] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FFCD4E]" />
            <span className="hidden sm:inline">Coach Sportif IA</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setCartOpen((o) => !o);
              setOrderConfirmed(false);
            }}
            aria-expanded={cartOpen}
            aria-label={`Ouvrir le panier : ${cartCount} articles pour ${cartTotal.toFixed(2)} euros`}
            className="inline-flex items-center gap-2 rounded-full border border-[#D9DDE1] bg-white px-3.5 py-2 text-xs font-bold text-[#001018] transition-colors hover:border-[#3643BA] cursor-pointer"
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
              {cartTotal > 0
                ? `${cartTotal.toFixed(2).replace(".", ",")} €`
                : "Panier"}
            </span>
          </button>

          {/* Interactive Mini-Panier Popover */}
          {cartOpen && (
            <div
              role="dialog"
              aria-label="Votre panier Decathlon"
              className="absolute top-12 right-0 z-50 w-[340px] max-w-[92vw] border-2 border-[#001018] bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#EFF1F3] bg-[#001018] px-4 py-3 text-white">
                <span className="text-xs font-extrabold uppercase tracking-wider">
                  Votre Panier ({cartCount})
                </span>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Fermer le panier"
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 hover:bg-white/25 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto p-4">
                {orderConfirmed ? (
                  <div className="space-y-2 py-4 text-center">
                    <CheckCircle2 className="mx-auto h-8 w-8 text-[#02BE8A]" />
                    <p className="text-sm font-extrabold text-[#001018]">
                      Réservation Click &amp; Collect prête !
                    </p>
                    <p className="text-xs text-[#595959]">
                      Retrait gratuit en 1h dans votre magasin Decathlon ou
                      livraison suivie offerte dès 60 €.
                    </p>
                  </div>
                ) : cartItems.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#595959]">
                    Votre panier est vide. Ajoutez un équipement ou une panoplie
                    -15 % depuis la fiche !
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {cartItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start justify-between gap-2 border-b border-[#EFF1F3] pb-2.5 text-xs"
                      >
                        <span className="font-semibold text-[#001018]">
                          {item.summary}
                        </span>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="font-extrabold text-[#3643BA] tabular-nums">
                            {item.price.toFixed(2).replace(".", ",")} €
                          </span>
                          <button
                            type="button"
                            onClick={() => onRemoveCartItem(item.id)}
                            aria-label={`Retirer ${item.summary}`}
                            className="text-[#687787] hover:text-[#D70321] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {cartItems.length > 0 && !orderConfirmed && (
                <div className="space-y-2.5 border-t border-[#EFF1F3] bg-[#F7F8F9] p-4">
                  <div className="flex items-center justify-between text-sm font-extrabold text-[#001018]">
                    <span>Total TTC</span>
                    <span className="tabular-nums">
                      {cartTotal.toFixed(2).replace(".", ",")} €
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOrderConfirmed(true);
                        onClearCart();
                      }}
                      className="flex-1 rounded-full bg-[#3643BA] px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-[#313DAA] cursor-pointer"
                    >
                      Valider le retrait 1h
                    </button>
                    <button
                      type="button"
                      onClick={onClearCart}
                      className="rounded-full border border-[#D9DDE1] bg-white px-3 py-2 text-xs font-bold text-[#595959] hover:border-[#D70321] hover:text-[#D70321] cursor-pointer"
                    >
                      Vider
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Product Switcher Strip — all 3 products visible cleanly with zero scrollbar */}
      <nav
        aria-label="Explorer nos produits sur mobile"
        className="grid grid-cols-3 gap-1.5 border-t border-[#EFF1F3] bg-[#F7F8F9] px-3 py-2 md:hidden"
      >
        {products.map((p) => {
          const Icon = getArchetypeIcon(p.dna.archetype);
          const isActive = p.slug === activeSlug;
          const mobileLabel =
            p.slug === "velo-gravel-van-rysel-grvl-af"
              ? "Gravel"
              : p.slug === "chaussettes-sport-rs-100"
                ? "Chaussettes"
                : p.slug === "tente-quechua-2-seconds-easy-fresh-black"
                  ? "Tente 2s"
                  : getProductShortLabel(p);
          return (
            <button
              key={p.slug}
              type="button"
              onClick={() => onSelectProduct(p.slug)}
              className={cn(
                "inline-flex min-w-0 items-center justify-center gap-1 rounded-full px-2 py-1.5 text-[11px] font-bold transition-all cursor-pointer",
                isActive
                  ? "bg-[#3643BA] text-white shadow-xs"
                  : "bg-white text-[#1A2A34] border border-[#D9DDE1]"
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
