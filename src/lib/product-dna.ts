import type {
  ChameleonArchetype,
  CleanSpec,
  ProductDNA,
} from "@/types/product";

export interface RawStructurationValue {
  structurationTypeLabel: string;
  structurationValueLabel: string;
}

export interface ProductDNAInput {
  parentNature: string;
  natureLabel: string;
  functionalitiesCount: number;
  benefitsCount: number;
  price: number;
  structurationValues: RawStructurationValue[];
}

export interface ProductDNAResult {
  dna: ProductDNA;
  cleanSpecs: CleanSpec[];
}

const NOISE_VALUE_PATTERNS: RegExp[] = [
  /^\s*$/,
  /^non\s*concern[ée]s?$/i,
  /sans\s+assistance/i,
  /^non\s*applicable$/i,
  /^n\/?a$/i,
  /^aucune?\s+donn[ée]e$/i,
];

function isNoisyValue(value: string): boolean {
  const normalized = value.trim();
  return NOISE_VALUE_PATTERNS.some((pattern) => pattern.test(normalized));
}

function capitalizeFirst(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function categorizeSpec(label: string, value: string): CleanSpec["category"] {
  const haystack = `${label} ${value}`.toLowerCase();

  if (
    /(vitesse|frein|disque|transmission|plateau|cassette|d[ée]railleur|p[ée]dalier|moteur)/.test(
      haystack
    )
  ) {
    return "drivetrain";
  }

  if (
    /(poids|taille de roue|cadre|suspension|charge maximale|dimension|hauteur|[ée]paisseur|tige|place|surface|volume|encombrement)/.test(
      haystack
    )
  ) {
    return "geometry";
  }

  if (
    /(niveau de pratique|intensit[ée]|irritation|bouclette|renforc|obscurit[ée]|imperm[ée]abilit[ée]|vent|fra[îi]cheur|respirabilit[ée]|confort|schmerber)/.test(
      haystack
    )
  ) {
    return "comfort";
  }

  if (
    /(carbone|co2|recycl[ée]|r[ée]parabilit[ée]|garantie|[ée]co|durabilit[ée])/.test(
      haystack
    )
  ) {
    return "eco";
  }

  if (
    /(lavage|entretien|s[ée]chage|stockage|conditionnement|mati[èe]re|style|option|montage)/.test(
      haystack
    )
  ) {
    return "care";
  }

  return "core";
}

function computePriceTierScore(price: number): number {
  if (price < 20) return 4;
  if (price < 80) return 12;
  if (price < 300) return 20;
  if (price < 800) return 26;
  return 30;
}

function computeNatureTechnicalScore(
  parentNature: string,
  natureLabel: string
): number {
  const combined = `${parentNature} ${natureLabel}`.toLowerCase();

  if (
    /(v[ée]lo|gravel|vtt|cycle|route|bicyclette|trottinette|ski|plong[ée]e)/.test(
      combined
    )
  ) {
    return 22;
  }

  if (
    /(tente|camping|bivouac|randonn[ée]e|sac [àa] dos|kayak|paddle|outdoor|abri)/.test(
      combined
    )
  ) {
    return 14;
  }

  if (
    /(habillement|textile|chaussette|tee-shirt|t-shirt|short|pantalon|maillot|v[êe]tement)/.test(
      combined
    )
  ) {
    return 4;
  }

  if (combined.includes("materiel") || combined.includes("matériel")) {
    return 15;
  }

  return 8;
}

function resolveArchetypeProfile(
  complexityScore: number,
  prunedNoiseCount: number
): Omit<ProductDNA, "complexityScore" | "prunedNoiseCount" | "prunedFieldsSample"> {
  if (complexityScore <= 35) {
    return {
      archetype: "essential-textile",
      layoutModeLabel: "Essentiel Express",
      layoutRationale:
        "Produit textile accessible à faible charge technique : l'interface privilégie l'achat rapide en lot, le choix de pointure intuitif, le coût à la paire et l'empreinte carbone vérifiée.",
      activeModules: [
        "quick-lot-selector",
        "color-swatch-gallery",
        "comfort-zones",
        "climate-footprint",
        "care-guide",
        "verified-reviews",
      ],
      themeAccentHex: "#3643BA",
      isDarkCockpit: false,
    };
  }

  if (complexityScore <= 68) {
    const noiseSuffix =
      prunedNoiseCount > 0
        ? ` (${prunedNoiseCount} champs hors-sujet masqués automatiquement)`
        : "";
    return {
      archetype: "outdoor-basecamp",
      layoutModeLabel: "Expédition & Bivouac",
      layoutRationale: `Équipement outdoor polyvalent à technicité modérée : la fiche met en avant la résistance météo, le confort thermique, l'encombrement plié et l'indice de réparabilité${noiseSuffix}.`,
      activeModules: [
        "weather-simulator",
        "camp-specs-matrix",
        "setup-timeline",
        "terrain-accessories",
        "second-life-loop",
        "verified-reviews",
      ],
      themeAccentHex: "#029E73",
      isDarkCockpit: false,
    };
  }

  const noiseSuffix =
    prunedNoiseCount > 0
      ? ` et filtrage automatique de ${prunedNoiseCount} champs parasites (ex. batterie/moteur VAE)`
      : "";
  return {
    archetype: "pro-tech-bike",
    layoutModeLabel: "Cockpit Performance",
    layoutRationale: `Matériel technique haute performance : l'interface bascule en mode cockpit d'ingénierie avec exploration interactive par hotspots, calculateur morphologie/poids${noiseSuffix}.`,
    activeModules: [
      "interactive-hotspots",
      "morphology-sizer",
      "terrain-telemetry",
      "payload-calculator",
      "noise-pruner-audit",
      "second-life-loop",
      "verified-reviews",
    ],
    themeAccentHex: "#142129",
    isDarkCockpit: true,
  };
}

export function computeProductDNA(raw: ProductDNAInput): ProductDNAResult {
  let prunedNoiseCount = 0;
  const prunedFieldsSample: string[] = [];

  // Deduplicate repeated structurationTypeLabels while preserving order
  const mergedSpecsMap = new Map<
    string,
    { label: string; values: string[]; category: CleanSpec["category"] }
  >();

  for (const entry of raw.structurationValues) {
    const rawLabel = (entry.structurationTypeLabel ?? "").trim();
    const rawValue = (entry.structurationValueLabel ?? "").trim();

    if (!rawLabel || isNoisyValue(rawValue)) {
      prunedNoiseCount += 1;
      if (prunedFieldsSample.length < 8) {
        const displayLabel = rawLabel || "champ vide";
        const displayValue = rawValue || "vide";
        prunedFieldsSample.push(`${displayLabel} : ${displayValue}`);
      }
      continue;
    }

    const key = rawLabel.toLowerCase();
    const existing = mergedSpecsMap.get(key);
    if (existing) {
      if (
        !existing.values.some(
          (v) => v.toLowerCase() === rawValue.toLowerCase()
        )
      ) {
        existing.values.push(rawValue);
      }
    } else {
      mergedSpecsMap.set(key, {
        label: capitalizeFirst(rawLabel),
        values: [rawValue],
        category: categorizeSpec(rawLabel, rawValue),
      });
    }
  }

  const cleanSpecs: CleanSpec[] = Array.from(mergedSpecsMap.values()).map(
    (item) => ({
      label: item.label,
      value: capitalizeFirst(item.values.join(", ")),
      category: item.category,
    })
  );

  const priceScore = computePriceTierScore(raw.price);
  const functionalitiesScore = Math.min(
    30,
    Math.round(raw.functionalitiesCount * 2)
  );
  const natureScore = computeNatureTechnicalScore(
    raw.parentNature,
    raw.natureLabel
  );
  const densityScore = Math.min(
    15,
    Math.round(cleanSpecs.length * 0.65 + raw.benefitsCount * 1.1)
  );

  const complexityScore = Math.max(
    0,
    Math.min(100, priceScore + functionalitiesScore + natureScore + densityScore)
  );

  const profile = resolveArchetypeProfile(complexityScore, prunedNoiseCount);
  const archetype: ChameleonArchetype = profile.archetype;

  const dna: ProductDNA = {
    archetype,
    complexityScore,
    layoutModeLabel: profile.layoutModeLabel,
    layoutRationale: profile.layoutRationale,
    prunedNoiseCount,
    prunedFieldsSample,
    activeModules: profile.activeModules,
    themeAccentHex: profile.themeAccentHex,
    isDarkCockpit: profile.isDarkCockpit,
  };

  return { dna, cleanSpecs };
}
