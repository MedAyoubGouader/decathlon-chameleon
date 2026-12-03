"use client";

import React, { useState } from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/cn";

export interface SectionHeaderProps {
  title: string;
  description: string;
  eyebrow?: string;
  dark?: boolean;
  rightSlot?: React.ReactNode;
  className?: string;
}

/**
 * Clean, descriptive section header with progressive disclosure:
 * Displays a bold descriptive title at rest, and smoothly reveals the concise
 * helper description when the user hovers (or focuses/clicks on touch screens).
 */
export function SectionHeader({
  title,
  description,
  eyebrow,
  dark = false,
  rightSlot,
  className,
}: SectionHeaderProps) {
  const [pinnedOpen, setPinnedOpen] = useState(false);

  return (
    <div
      tabIndex={0}
      onClick={() => setPinnedOpen((v) => !v)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setPinnedOpen((v) => !v);
        }
      }}
      className={cn(
        "group/sec cursor-default focus:outline-none",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          {eyebrow && (
            <span
              className={cn(
                "inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider",
                dark
                  ? "bg-white/10 text-[#FFCD4E]"
                  : "bg-[#E3E6FC] text-[#3643BA]"
              )}
            >
              {eyebrow}
            </span>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <h2
              className={cn(
                "font-display text-lg font-extrabold tracking-tight sm:text-xl",
                dark ? "text-white" : "text-[#001018]"
              )}
            >
              {title}
            </h2>
            <span
              aria-hidden="true"
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold transition-colors",
                dark
                  ? "bg-white/10 text-slate-300 group-hover/sec:bg-[#3643BA] group-hover/sec:text-white"
                  : "bg-[#F5F4F5] text-[#595959] group-hover/sec:bg-[#E3E6FC] group-hover/sec:text-[#3643BA]"
              )}
            >
              <Info className="h-3 w-3" />
              <span className="hidden sm:inline">Détails</span>
            </span>
          </div>
        </div>
        {rightSlot && (
          <div onClick={(e) => e.stopPropagation()}>{rightSlot}</div>
        )}
      </div>

      {/* Hover / Focus / Tap Smooth Reveal Description */}
      <div
        className={cn(
          "grid transition-all duration-300 ease-out",
          pinnedOpen
            ? "mt-2 grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0 group-hover/sec:mt-2 group-hover/sec:grid-rows-[1fr] group-hover/sec:opacity-100 group-focus-within/sec:mt-2 group-focus-within/sec:grid-rows-[1fr] group-focus-within/sec:opacity-100"
        )}
      >
        <div className="overflow-hidden">
          <p
            className={cn(
              "max-w-3xl border-l-2 pl-3 text-xs leading-relaxed font-medium sm:text-sm",
              dark
                ? "border-[#02BE8A] text-slate-300"
                : "border-[#3643BA] text-[#595959]"
            )}
          >
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

export default SectionHeader;
