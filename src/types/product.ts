export type ExpertiseLevel = "beginner" | "intermediate" | "expert";

export type ChameleonArchetype = "essential-textile" | "pro-tech-bike" | "outdoor-basecamp";

export type TerrainPreset =
  | "asphalt"
  | "gravel-dry"
  | "mud-rain"
  | "bikepacking"
  | "tennis-court"
  | "running-daily"
  | "summer-festival"
  | "mountain-storm";

export interface ProductColorVariant {
  modelId: string;
  label: string;
  colorName: string;
  swatchHex: string;
  images: string[];
  composition: string;
  sparePartsUrl?: string;
  skus: ProductSku[];
}

export interface ProductSku {
  skuId: string;
  skuCode: string;
  sizeLabel: string;
  price: number;
  previousPrice?: number;
  discountRate?: number;
  pricePerUnit?: number;
  itemQuantity?: number;
  availableOnline: boolean;
  availableInStores: string[];
  weightKg?: number;
}

export interface ProductBenefit {
  id: string;
  label: string;
  value: string;
  beginnerText?: string;
  expertText?: string;
}

export interface ProductFunctionality {
  title: string;
  value: string;
  hotspotId?: string;
}

export interface CleanSpec {
  label: string;
  value: string;
  category: "core" | "geometry" | "drivetrain" | "comfort" | "eco" | "care";
}

export interface ClimateImpact {
  totalKg: number;
  productionKg: number;
  transportKg: number;
  useKg: number;
  endOfLifeKg: number;
  ecoScore: "A" | "B" | "C" | "D";
  recycledPercent?: number;
}

export interface SecondLifeProfile {
  repairabilityScore: number; // out of 10
  warrantyHeadline: string;
  warrantyDetails: string;
  sparePartsAvailable: boolean;
  sparePartsUrl: string;
  buybackEstimates: {
    year1: number;
    year2: number;
    year3: number;
  };
  secondLifeStockCount: number;
  secondLifePrice: number;
  workshopEligible: boolean;
}

export interface ContextualAccessory {
  id: string;
  name: string;
  brand: string;
  price: number;
  packDiscountPercent: number;
  reason: string;
  terrains: TerrainPreset[];
  category: string;
  iconName: string;
  weightKg?: number;
}

export interface CustomerReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  verifiedBuyer: boolean;
  level: ExpertiseLevel;
  usageTag: string;
  title: string;
  body: string;
  helpfulCount: number;
  sizePurchased?: string;
  pros: string[];
  cons: string[];
  trustScore: number; // 0-100 AI authenticity indicator
}

export interface ProductDNA {
  archetype: ChameleonArchetype;
  complexityScore: number; // 0-100
  layoutModeLabel: string;
  layoutRationale: string;
  prunedNoiseCount: number; // e.g. 7 "non concerné" e-bike fields auto-filtered!
  prunedFieldsSample: string[];
  activeModules: string[];
  themeAccentHex: string;
  isDarkCockpit: boolean;
}

export interface AdaptiveCopy {
  beginner: {
    headline: string;
    summary: string;
    keyTakeaways: string[];
    honestAlert: string;
    audioNarrative: string;
  };
  intermediate: {
    headline: string;
    summary: string;
    keyTakeaways: string[];
    honestAlert: string;
    audioNarrative: string;
  };
  expert: {
    headline: string;
    summary: string;
    keyTakeaways: string[];
    honestAlert: string;
    audioNarrative: string;
  };
}

export interface SmartProduct {
  slug: string;
  supermodelId: string;
  sourceFile: "chaussettes.json" | "velo.json" | "quechua-enriched.json";
  isOfficialJson: boolean;
  name: string;
  brand: string;
  brandLogoUrl?: string;
  natureLabel: string;
  parentNature: string;
  catchline: string;
  designedFor: string;
  rating: number;
  reviewCount: number;
  price: number;
  previousPrice?: number;
  discountRate?: number;
  pricePerUnit?: number;
  itemQuantity?: number;
  weightLabel: string;
  maxLoadKg?: number;
  noticeUrl?: string;
  labTests: string;
  maintenanceAdvice: string;
  careSymbols: string[];
  variants: ProductColorVariant[];
  benefits: ProductBenefit[];
  functionalities: ProductFunctionality[];
  cleanSpecs: CleanSpec[];
  climateImpact: ClimateImpact;
  secondLife: SecondLifeProfile;
  accessories: ContextualAccessory[];
  reviews: CustomerReview[];
  dna: ProductDNA;
  adaptiveCopy: AdaptiveCopy;
}
