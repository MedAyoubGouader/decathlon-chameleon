import { computeProductDNA, type RawStructurationValue } from "@/lib/product-dna";
import type {
  AdaptiveCopy,
  ClimateImpact,
  ProductBenefit,
  ProductColorVariant,
  ProductFunctionality,
  ProductSku,
  SecondLifeProfile,
  SmartProduct,
} from "@/types/product";

/**
 * Schema compatible with Decathlon Digital's official product API JSON
 * (such as `chaussettes.json`, `velo.json`, or any future Decathlon catalog export).
 *
 * Adding a brand-new Decathlon product requires ZERO UI changes:
 * 1. Drop the JSON into `src/data/raw/<product>.json`
 * 2. Pass it to `ingestDecathlonProductJson(rawJson)` in `src/data/catalog.ts`
 * 3. The Product DNA engine automatically strips irrelevant fields, selects the
 *    right polymorphic layout, adapts copy, and exposes the product in the Header,
 *    Dynamic Gallery, Accessibility Audio, and Coach Sportif IA.
 */
export interface RawDecathlonJson {
  supermodelId?: string | number;
  webLabel: string;
  brandLabel?: string;
  brandLogoUrl?: string;
  natureLabel?: string;
  parentProductNatureLabel?: string;
  catchline?: string;
  designedFor?: string;
  communicationWeight?: string;
  guarantee?: string | number;
  labTests?: string;
  maintenanceAdv?: string;
  notice?: string;
  usageRestriction?: string;
  reviews?: {
    notation?: number;
    count?: number;
  };
  climateImpactKgCO2e?: {
    total?: string | number;
    production?: string | number;
    transport?: string | number;
    use?: string | number;
    endOfLife?: string | number;
  };
  careSymbols?: Array<{ careSymbolLabel?: string }>;
  productBenefits?: Array<{
    productBenefitId?: string | number;
    productBenefitLabel?: string;
    productBenefitValue?: string;
  }>;
  functionalities?: Array<{
    functionalityTitle?: string;
    functionalityValue?: string;
  }>;
  structurationValues?: RawStructurationValue[];
  models?: Array<{
    modelId?: string | number;
    webLabel?: string;
    composition?: string;
    sparePartsUrl?: string;
    colors?: Array<string | { label?: string; colorLabel?: string }>;
    medias?: {
      images?: {
        product?: Array<{ url?: string }>;
      };
    };
    skus?: Array<{
      skuId?: string;
      skuCode?: string;
      size?: string;
      sizeValueLabel?: string;
      price?: number;
      previousPrice?: number;
      discountRate?: number;
      pricePerUnit?: number;
      itemQuantity?: number;
      availableOnline?: boolean;
      availability?: boolean;
      availableInStores?: string[];
      weight?: { value?: number };
    }>;
  }>;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function colorNameToHex(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("noir")) return "#1A1D21";
  if (n.includes("blanc")) return "#F5F5F7";
  if (n.includes("beige") || n.includes("crème")) return "#DECDBB";
  if (n.includes("bleu")) return "#3643BA";
  if (n.includes("vert") || n.includes("kaki")) return "#2D6A4F";
  if (n.includes("rouge")) return "#D70321";
  if (n.includes("gris")) return "#687787";
  return "#3643BA";
}

function parseWeightFromText(text?: string): number | undefined {
  if (!text) return undefined;
  const m = text.match(/(\d+(?:[.,]\d+)?)\s*kg/i);
  return m ? Number(m[1].replace(",", ".")) : undefined;
}

function parseMaxLoadKg(text?: string): number | undefined {
  if (!text) return undefined;
  const m = text.match(/(\d{2,3})\s*kg/i);
  return m ? Number(m[1]) : undefined;
}

/**
 * Plug-and-play Decathlon product ingestion pipeline.
 * Converts ANY raw Decathlon product JSON into a complete `SmartProduct`
 * ready for polymorphic rendering, accessibility, and AI coaching.
 */
export function ingestDecathlonProductJson(
  raw: RawDecathlonJson,
  overrides: Partial<SmartProduct> = {}
): SmartProduct {
  const name = raw.webLabel || "Produit Decathlon";
  const brand = raw.brandLabel || "DECATHLON";
  const natureLabel = raw.natureLabel || "équipement sportif";
  const parentNature = raw.parentProductNatureLabel || "MATERIEL";

  const variants: ProductColorVariant[] = (raw.models ?? []).map((m, idx) => {
    const firstColor = m.colors?.[0];
    const colorName =
      typeof firstColor === "string"
        ? firstColor
        : firstColor?.label || firstColor?.colorLabel || `coloris ${idx + 1}`;

    const images = (m.medias?.images?.product ?? [])
      .map((img) => img.url)
      .filter((u): u is string => Boolean(u));

    const skus: ProductSku[] = (m.skus ?? []).map((s, sIdx) => ({
      skuId: s.skuId || `${m.modelId ?? idx}-sku-${sIdx}`,
      skuCode: s.skuCode || String(sIdx + 1),
      sizeLabel: s.sizeValueLabel || s.size || "Unique",
      price: typeof s.price === "number" ? s.price : 0,
      previousPrice: s.previousPrice,
      discountRate: s.discountRate,
      pricePerUnit: s.pricePerUnit,
      itemQuantity: s.itemQuantity,
      availableOnline: Boolean(s.availableOnline ?? s.availability ?? true),
      availableInStores: Array.isArray(s.availableInStores)
        ? s.availableInStores
        : [],
      weightKg: s.weight?.value,
    }));

    return {
      modelId: String(m.modelId ?? idx + 1),
      label: m.webLabel || name,
      colorName,
      swatchHex: colorNameToHex(colorName),
      images,
      composition: m.composition || "Composition disponible sur l'étiquette produit.",
      sparePartsUrl: m.sparePartsUrl
        ? `https://www.decathlon.fr/${m.sparePartsUrl.replace(/^\/+/, "")}`
        : undefined,
      skus,
    };
  });

  const primarySku = variants[0]?.skus[0];
  const price = primarySku?.price ?? 0;

  const benefits: ProductBenefit[] = (raw.productBenefits ?? []).map((b, i) => ({
    id: String(b.productBenefitId ?? `b-${i}`),
    label: b.productBenefitLabel || "Atout produit",
    value: b.productBenefitValue || "",
  }));

  const functionalities: ProductFunctionality[] = (raw.functionalities ?? []).map(
    (f) => ({
      title: f.functionalityTitle || "Conception",
      value: f.functionalityValue || "",
    })
  );

  const { dna, cleanSpecs } = computeProductDNA({
    parentNature,
    natureLabel,
    functionalitiesCount: functionalities.length,
    benefitsCount: benefits.length,
    price,
    structurationValues: raw.structurationValues ?? [],
  });

  const rawCo2 = raw.climateImpactKgCO2e;
  const totalCo2 = Number(rawCo2?.total ?? (price > 200 ? 45 : 6.5));
  const climateImpact: ClimateImpact = {
    totalKg: totalCo2,
    productionKg: Number(rawCo2?.production ?? (totalCo2 * 0.72).toFixed(2)),
    transportKg: Number(rawCo2?.transport ?? (totalCo2 * 0.1).toFixed(2)),
    useKg: Number(rawCo2?.use ?? (totalCo2 * 0.12).toFixed(2)),
    endOfLifeKg: Number(rawCo2?.endOfLife ?? (totalCo2 * 0.06).toFixed(2)),
    ecoScore: totalCo2 < 5 ? "A" : totalCo2 < 30 ? "B" : "C",
  };

  const isTextile = dna.archetype === "essential-textile";
  const secondLife: SecondLifeProfile = {
    repairabilityScore: isTextile ? 7.5 : 8.6,
    warrantyHeadline:
      typeof raw.guarantee === "string" && raw.guarantee.length > 4
        ? raw.guarantee.split("\n")[1] || `Garantie ${raw.guarantee} ans`
        : "Garantie 2 ans Decathlon",
    warrantyDetails:
      typeof raw.guarantee === "string"
        ? raw.guarantee
        : "Garantie commerciale Decathlon 2 ans et accès aux ateliers.",
    sparePartsAvailable: !isTextile,
    sparePartsUrl:
      variants[0]?.sparePartsUrl || "https://support.decathlon.fr/",
    buybackEstimates: isTextile
      ? { year1: 0, year2: 0, year3: 0 }
      : {
          year1: Math.round(price * 0.6),
          year2: Math.round(price * 0.45),
          year3: Math.round(price * 0.32),
        },
    secondLifeStockCount: isTextile ? 0 : 6,
    secondLifePrice: isTextile ? 0 : Math.round(price * 0.74),
    workshopEligible: !isTextile,
  };

  const summaryBase =
    raw.catchline?.trim() ||
    raw.designedFor?.trim() ||
    `${name} conçu par ${brand} pour votre pratique sportive.`;

  const top3 = benefits
    .slice(0, 3)
    .map((b) => `${b.label} : ${b.value}`)
    .filter(Boolean);

  const adaptiveCopy: AdaptiveCopy = {
    beginner: {
      headline: `${name} — simple, fiable et prêt à l'emploi`,
      summary: summaryBase,
      keyTakeaways:
        top3.length > 0
          ? top3
          : [`Conçu par ${brand}`, `Noté ${raw.reviews?.notation ?? 4.6}/5`],
      honestAlert:
        raw.usageRestriction ||
        "Pensez à vérifier la taille adaptée à votre morphologie avant votre première sortie.",
      audioNarrative: `Découvrez ${name} de ${brand}, proposé à ${price} euros. ${summaryBase}`,
    },
    intermediate: {
      headline: `${brand} ${natureLabel} — équilibre confort & performance`,
      summary: summaryBase,
      keyTakeaways: top3.length > 0 ? top3 : [`${brand} • ${natureLabel}`],
      honestAlert:
        raw.usageRestriction ||
        "Entretenez régulièrement votre équipement pour prolonger sa durée de vie.",
      audioNarrative: `${name} de ${brand}, à ${price} euros. ${summaryBase}`,
    },
    expert: {
      headline: `${name} — fiche technique complète (${cleanSpecs.length} specs)`,
      summary: `${summaryBase} Poids communiqué : ${raw.communicationWeight ?? "N/C"}.`,
      keyTakeaways: top3.length > 0 ? top3 : [`${cleanSpecs.length} specs vérifiées`],
      honestAlert:
        raw.usageRestriction ||
        "Vérifiez la compatibilité de vos accessoires avant usage intensif.",
      audioNarrative: `Fiche technique ${name} de ${brand}. ${summaryBase}`,
    },
  };

  const baseProduct: SmartProduct = {
    slug: slugify(`${brand}-${name}`).slice(0, 64),
    supermodelId: String(raw.supermodelId ?? Date.now()),
    sourceFile: "quechua-enriched.json",
    isOfficialJson: true,
    name,
    brand,
    brandLogoUrl: raw.brandLogoUrl,
    natureLabel,
    parentNature,
    catchline: raw.catchline || summaryBase,
    designedFor: raw.designedFor || summaryBase,
    rating: raw.reviews?.notation ?? 4.6,
    reviewCount: raw.reviews?.count ?? 0,
    price,
    previousPrice: primarySku?.previousPrice,
    discountRate: primarySku?.discountRate,
    pricePerUnit: primarySku?.pricePerUnit,
    itemQuantity: primarySku?.itemQuantity,
    weightLabel:
      raw.communicationWeight ||
      (parseWeightFromText(raw.communicationWeight)
        ? `${parseWeightFromText(raw.communicationWeight)} kg`
        : "N/C"),
    maxLoadKg: parseMaxLoadKg(raw.usageRestriction),
    noticeUrl: raw.notice,
    labTests:
      raw.labTests ||
      "Testé en laboratoire et sur le terrain par nos ingénieurs Decathlon.",
    maintenanceAdvice:
      raw.maintenanceAdv ||
      "Suivez les conseils d'entretien pour préserver les performances du produit.",
    careSymbols: (raw.careSymbols ?? [])
      .map((c) => c.careSymbolLabel)
      .filter((v): v is string => Boolean(v)),
    variants,
    benefits,
    functionalities,
    cleanSpecs,
    climateImpact,
    secondLife,
    accessories: [],
    reviews: [],
    dna,
    adaptiveCopy,
  };

  return { ...baseProduct, ...overrides };
}
