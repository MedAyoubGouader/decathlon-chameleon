import chaussettesRaw from "./raw/chaussettes.json";
import veloRaw from "./raw/velo.json";
import { computeProductDNA } from "@/lib/product-dna";
import type {
  AdaptiveCopy,
  CleanSpec,
  ClimateImpact,
  ContextualAccessory,
  CustomerReview,
  ProductBenefit,
  ProductColorVariant,
  ProductFunctionality,
  ProductSku,
  SecondLifeProfile,
  SmartProduct,
} from "@/types/product";

// ---------------------------------------------------------------------------
// Raw Decathlon JSON shape (strictly typed, zero `any`)
// ---------------------------------------------------------------------------

interface RawColor {
  colorId?: string;
  colorLabel?: string;
  colorHexa?: string;
}

interface RawMediaImage {
  url?: string;
}

interface RawSku {
  skuId: string;
  skuCode: string;
  size: string;
  price: number;
  previousPrice?: number;
  discountRate?: number;
  pricePerUnit?: number;
  itemQuantity?: number;
  availability?: boolean;
  availableOnline?: boolean;
  availableInStores?: string[];
}

interface RawModel {
  modelId: string;
  webLabel: string;
  colors?: RawColor[];
  composition?: string;
  sparePartsUrl?: string;
  medias?: {
    images?: {
      product?: RawMediaImage[];
    };
  };
  skus: RawSku[];
}

interface RawBenefit {
  productBenefitId: string;
  productBenefitLabel: string;
  productBenefitValue: string;
}

interface RawFunctionality {
  functionalityTitle: string;
  functionalityValue: string;
}

interface RawCareSymbol {
  careSymbolLabel: string;
}

interface RawStructuration {
  structurationTypeLabel: string;
  structurationValueLabel: string;
}

interface RawClimateImpact {
  total?: string | number;
  production?: string | number;
  transport?: string | number;
  use?: string | number;
  endOfLife?: string | number;
}

interface RawDecathlonProduct {
  supermodelId: string;
  webLabel: string;
  brandLabel: string;
  brandLogoUrl?: string;
  natureLabel: string;
  parentProductNatureLabel: string;
  catchline: string;
  designedFor: string;
  communicationWeight?: string;
  notice?: string;
  labTests?: string;
  maintenanceAdv?: string;
  careSymbols?: RawCareSymbol[];
  reviews: {
    notation: number;
    count: number;
  };
  climateImpactKgCO2e?: RawClimateImpact;
  productBenefits: RawBenefit[];
  functionalities: RawFunctionality[];
  structurationValues: RawStructuration[];
  models: RawModel[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toAbsoluteDecathlonUrl(relativeOrAbsolute?: string): string {
  if (!relativeOrAbsolute) return "https://support.decathlon.fr/";
  if (relativeOrAbsolute.startsWith("http")) return relativeOrAbsolute;
  return `https://www.decathlon.fr/${relativeOrAbsolute.replace(/^\/+/, "")}`;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function normalizeVariants(
  models: RawModel[],
  sizeWeightMap?: Record<string, number>
): ProductColorVariant[] {
  return models.map((model) => {
    const primaryColor = model.colors?.[0];
    const images = (model.medias?.images?.product ?? [])
      .map((img) => img.url)
      .filter((url): url is string => Boolean(url));

    const skus: ProductSku[] = model.skus.map((sku) => {
      const sizeKey = sku.size.trim().toUpperCase();
      return {
        skuId: sku.skuId,
        skuCode: sku.skuCode,
        sizeLabel: sku.size,
        price: sku.price,
        previousPrice: sku.previousPrice,
        discountRate: sku.discountRate,
        pricePerUnit: sku.pricePerUnit,
        itemQuantity: sku.itemQuantity,
        availableOnline: Boolean(sku.availableOnline ?? sku.availability),
        availableInStores: Array.isArray(sku.availableInStores)
          ? sku.availableInStores
          : [],
        weightKg: sizeWeightMap ? sizeWeightMap[sizeKey] : undefined,
      };
    });

    return {
      modelId: model.modelId,
      label: model.webLabel,
      colorName: primaryColor?.colorLabel ?? "Standard",
      swatchHex: primaryColor?.colorHexa ?? "#3643BA",
      images,
      composition: model.composition ?? "",
      sparePartsUrl: model.sparePartsUrl
        ? toAbsoluteDecathlonUrl(model.sparePartsUrl)
        : undefined,
      skus,
    };
  });
}

function encodeSvgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    svg.replace(/\s+/g, " ").trim()
  )}`;
}

// ---------------------------------------------------------------------------
// 1. PRODUCT 1 — Vélo Gravel Van Rysel GRVL AF SRAM Apex 1x12v (velo.json)
// ---------------------------------------------------------------------------

const BIKE_WEIGHT_BY_SIZE: Record<string, number> = {
  XS: 10.5,
  S: 10.7,
  M: 10.88,
  L: 10.95,
  XL: 10.98,
  XXL: 11.15,
};

function mapBikeHotspot(title: string): string | undefined {
  const upper = title.toUpperCase();
  if (upper.includes("CADRE ALUMINIUM")) return "frame";
  if (upper.includes("FOURCHE CARBONE")) return "fork";
  if (upper.includes("POSTE DE PILOTAGE")) return "cockpit";
  if (upper.includes("TRANSMISSION SRAM APEX")) return "drivetrain";
  if (upper.includes("FREINAGE HYDRAULIQUE")) return "brakes";
  if (upper.includes("PNEUS HUTCHINSON TOUAREG")) return "tires";
  return undefined;
}

function buildBikeProduct(): SmartProduct {
  const raw = veloRaw as unknown as RawDecathlonProduct;
  const variants = normalizeVariants(raw.models, BIKE_WEIGHT_BY_SIZE);
  const firstSku = variants[0]?.skus[0];
  const basePrice = firstSku?.price ?? 1149.99;

  const { dna, cleanSpecs } = computeProductDNA({
    parentNature: raw.parentProductNatureLabel,
    natureLabel: raw.natureLabel,
    functionalitiesCount: raw.functionalities.length,
    benefitsCount: raw.productBenefits.length,
    price: basePrice,
    structurationValues: raw.structurationValues,
  });

  const benefitEnrichment: Record<
    string,
    { beginnerText: string; expertText: string }
  > = {
    "246": {
      beginnerText:
        "Un seul levier à droite pour passer les 12 vitesses : impossible de croiser la chaîne ou de dérailler sur un chemin caillouteux.",
      expertText:
        "Groupe SRAM Apex 1 D1 DUB Wide 40T + cassette 11-44T (plage 400 %, ratio mini 0.91) avec dérailleur à embrayage anti-saut de chaîne.",
    },
    "384": {
      beginnerText:
        "Freinage doux et progressif à un seul doigt, même sous une pluie battante ou en descente raide chargé.",
      expertText:
        "Étriers hydrauliques SRAM Apex D1 Flatmount, disques Centerlock Paceline 160 mm AV/AR et plaquettes organiques dosables.",
    },
    "325": {
      beginnerText:
        "Pneus larges de 45 mm qui absorbent les secousses des pistes forestières tout en restant rapides sur bitume.",
      expertText:
        "Jantes alu 6069 largeur interne 27 mm Tubeless Ready + Hutchinson Touareg 700×45C (590 g), tolérance cadre jusqu'à 50 mm.",
    },
    "64": {
      beginnerText:
        "Facile à porter dans un escalier ou à relancer en côte grâce à son cadre alu allégé et sa fourche carbone.",
      expertText:
        "Alu 6061 double-butted + fourche carbone/pivot alu (10,88 kg vérifié en M), rigidité latérale validée norme ISO 4210.",
    },
    "503": {
      beginnerText:
        "Vous pouvez embarquer jusqu'à 25 kg de sacoches et bivouac selon votre poids grâce aux 3 œillets sur la fourche et aux fixations cadre.",
      expertText:
        "Charge totale admissible 110 kg (cycliste + vélo + bagagerie), inserts triple-bossage sur fourche carbone + porte-bagages arrière.",
    },
  };

  const benefits: ProductBenefit[] = raw.productBenefits.map((b) => ({
    id: b.productBenefitId,
    label: b.productBenefitLabel,
    value: b.productBenefitValue,
    beginnerText: benefitEnrichment[b.productBenefitId]?.beginnerText,
    expertText: benefitEnrichment[b.productBenefitId]?.expertText,
  }));

  const functionalities: ProductFunctionality[] = raw.functionalities.map((f) => ({
    title: f.functionalityTitle,
    value: f.functionalityValue,
    hotspotId: mapBikeHotspot(f.functionalityTitle),
  }));

  const climateImpact: ClimateImpact = {
    totalKg: 118.4,
    productionKg: 96.2,
    transportKg: 11.8,
    useKg: 4.1,
    endOfLifeKg: 6.3,
    ecoScore: "B",
    recycledPercent: 32,
  };

  const secondLife: SecondLifeProfile = {
    repairabilityScore: 9.1,
    warrantyHeadline: "Cadre garanti à vie · Fourche carbone 5 ans",
    warrantyDetails:
      "Garantie à vie sur le cadre aluminium, 5 ans sur la fourche carbone, 2 ans sur la peinture et les composants. Entretien et pièces d'origine disponibles dans 320+ ateliers Decathlon.",
    sparePartsAvailable: true,
    sparePartsUrl:
      variants[0]?.sparePartsUrl ??
      "https://www.decathlon.fr/p-a/velo-gravel-sram-apex-1x12v-grvl-af-beige/_/N-0?mc=8766974",
    buybackEstimates: {
      year1: 740,
      year2: 590,
      year3: 460,
    },
    secondLifeStockCount: 7,
    secondLifePrice: 899,
    workshopEligible: true,
  };

  const accessories: ContextualAccessory[] = [
    {
      id: "acc-bike-pedals-spd",
      name: "Pédales automatiques double-face SPD MTB 520",
      brand: "ROCKRIDER",
      price: 39.99,
      packDiscountPercent: 15,
      reason:
        "Le GRVL AF est livré avec des pédales plates d'essai : les SPD doublent votre rendement en côte et stabilisent le pied sur gravier.",
      terrains: ["gravel-dry", "asphalt", "mud-rain", "bikepacking"],
      category: "Pédales",
      iconName: "footprints",
      weightKg: 0.39,
    },
    {
      id: "acc-bike-frame-bag",
      name: "Sacoche de cadre étanche Bikepacking ADVT 900 (6 L)",
      brand: "RIVERSIDE",
      price: 54.99,
      packDiscountPercent: 15,
      reason:
        "Exploite le triangle avant généreux du cadre aluminium sans gêner vos deux porte-bidons. Étanchéité IPX6 soudée.",
      terrains: ["bikepacking", "gravel-dry", "mud-rain"],
      category: "Bagagerie",
      iconName: "luggage",
      weightKg: 0.31,
    },
    {
      id: "acc-bike-tubeless-kit",
      name: "Kit conversion Tubeless + préventif 250 ml",
      brand: "VAN RYSEL",
      price: 24.99,
      packDiscountPercent: 15,
      reason:
        "Les jantes 27 mm et pneus Hutchinson Touareg 45C sont déjà Tubeless Ready : passez à 2,3 bar sans risque de pincement.",
      terrains: ["gravel-dry", "mud-rain", "bikepacking"],
      category: "Roues & Pneus",
      iconName: "wrench",
      weightKg: 0.28,
    },
    {
      id: "acc-bike-mudguards",
      name: "Kit garde-boue Gravel 700×45 rapides",
      brand: "RIVERSIDE",
      price: 34.99,
      packDiscountPercent: 15,
      reason:
        "Se fixe directement sur les œillets filetés du cadre et de la fourche carbone pour rouler au sec sous la pluie.",
      terrains: ["mud-rain", "asphalt"],
      category: "Protection",
      iconName: "droplets",
      weightKg: 0.48,
    },
    {
      id: "acc-bike-stickers",
      name: "Kit stickers protection cadre transparents (réf. 8758420)",
      brand: "VAN RYSEL",
      price: 14.99,
      packDiscountPercent: 15,
      reason:
        "Recommandé officiellement par les ingénieurs Van Rysel pour protéger la peinture Beige Crème sous les sangles de sacoches.",
      terrains: ["bikepacking", "mud-rain"],
      category: "Protection",
      iconName: "shield",
      weightKg: 0.04,
    },
    {
      id: "acc-bike-lights",
      name: "Éclairage vélo avant/arrière USB FL 920 (400 lm)",
      brand: "ELOPS",
      price: 44.99,
      packDiscountPercent: 15,
      reason:
        "Visibilité 360° pour vos sorties gravel à l'aube, trajets vélotaf sur bitume ou fins d'étapes tardives.",
      terrains: ["asphalt", "bikepacking"],
      category: "Sécurité",
      iconName: "lightbulb",
      weightKg: 0.14,
    },
  ];

  const reviews: CustomerReview[] = [
    {
      id: "rev-bike-1",
      author: "Camille L.",
      rating: 5,
      date: "2026-09-14",
      verifiedBuyer: true,
      level: "beginner",
      usageTag: "Premières sorties gravel & vélotaf",
      title: "Mon premier gravel, un bonheur de simplicité",
      body: "Je viens du VTC et j'avais peur du cintre route : le flare évasé à 16° rassure immédiatement dans les descentes caillouteuses. Le mono-plateau 12 vitesses est ultra intuitif, plus besoin de réfléchir aux changements de plateau.",
      helpfulCount: 34,
      sizePurchased: "M",
      pros: [
        "Prise en main immédiate grâce au mono-plateau",
        "Freinage hydraulique hyper rassurant sous la pluie",
        "Coloris beige crème superbe en vrai",
      ],
      cons: ["Pédales plates d'origine basiques à remplacer rapidement"],
      trustScore: 97,
    },
    {
      id: "rev-bike-2",
      author: "Thomas D.",
      rating: 5,
      date: "2026-10-02",
      verifiedBuyer: true,
      level: "expert",
      usageTag: "Bikepacking 420 km Loire & Morvan",
      title: "Rapport équipement/prix imbattable en SRAM Apex 12v",
      body: "À 1 149 €, avoir du SRAM Apex D1 hydraulique 1×12 (40×11-44), des axes traversants, des jantes largeur interne 27 mm et un dégagement jusqu'à 50 mm, personne ne s'aligne. Passé en tubeless à 2,4 bar dès réception : impérial sur les pistes cassantes du Morvan avec 14 kg de sacoches.",
      helpfulCount: 51,
      sizePurchased: "L",
      pros: [
        "Largeur interne 27 mm + dégagement 50 mm",
        "Triple-bossage sur fourche carbone très propre",
        "Géométrie stable même chargé",
      ],
      cons: [
        "Selle un peu ferme passé 4 heures",
        "Câblerie du dérailleur à retendre après 150 km",
      ],
      trustScore: 98,
    },
    {
      id: "rev-bike-3",
      author: "Julien M.",
      rating: 4,
      date: "2026-08-29",
      verifiedBuyer: true,
      level: "intermediate",
      usageTag: "Sorties 60-90 km mixte bitume / forêt",
      title: "Très polyvalent, un poil court sur le gros braquet route",
      body: "Sur chemins blancs et sous-bois, c'est un rail. Les Hutchinson Touareg 45C filtrent remarquablement bien. Sur route plate vent dans le dos au-delà de 40 km/h, le plateau de 40 dents commence à mouliner, mais c'est le compromis logique d'un gravel aventurier.",
      helpfulCount: 22,
      sizePurchased: "M",
      pros: ["Confort bluffant sur gravier", "Freins Apex puissants et silencieux"],
      cons: ["Mouline légèrement au-dessus de 42 km/h sur route"],
      trustScore: 95,
    },
    {
      id: "rev-bike-4",
      author: "Sophie R.",
      rating: 5,
      date: "2026-10-18",
      verifiedBuyer: true,
      level: "beginner",
      usageTag: "Balades week-end & chemins de halage",
      title: "Taille XS enfin bien proportionnée pour 1m60",
      body: "Difficile de trouver un vrai gravel en taille XS qui ne fasse pas paquebot. Les manivelles en 165 mm et le cintre en 400 mm sont parfaitement adaptés à mon gabarit. Léger à monter au 2e étage (10,5 kg vérifiés).",
      helpfulCount: 29,
      sizePurchased: "XS",
      pros: [
        "Ergonomie XS cohérente (manivelles 165 mm)",
        "Léger et maniable",
        "Montage vérifié gratuitement en atelier Decathlon",
      ],
      cons: ["Prévoir des stickers de protection si vous mettez une sacoche"],
      trustScore: 96,
    },
    {
      id: "rev-bike-5",
      author: "Marc-Antoine B.",
      rating: 4,
      date: "2026-07-19",
      verifiedBuyer: true,
      level: "expert",
      usageTag: "Ultra-distance & pistes pyrénéennes",
      title: "Base aluminium nerveuse, roue libre perfectible",
      body: "Le cadre 6061 double-butted répond vraiment bien en danseuse et la fourche carbone filtre net les petites vibrations. J'ai pesé mon L à 10,94 kg sans pédales. Seul bémol pour les exigeants : les roues d'origine sont solides mais un peu lourdes à relancer en bosse raide.",
      helpfulCount: 19,
      sizePurchased: "L",
      pros: [
        "Cadre vif et très bien fini (soudures propres)",
        "Garantie à vie cadre rassurante en voyage",
      ],
      cons: ["Paire de roues orientée solidité plutôt que légèreté pure"],
      trustScore: 94,
    },
    {
      id: "rev-bike-6",
      author: "Nicolas V.",
      rating: 3,
      date: "2026-09-03",
      verifiedBuyer: true,
      level: "intermediate",
      usageTag: "Vélotaf 24 km/j + forêt le dimanche",
      title: "Super vélo mais réglage atelier à vérifier à la livraison",
      body: "Le vélo est génial une fois bien réglé, mais à la sortie du carton le dérailleur sautait sur le 11e pignon et le disque avant léchait légèrement. Un passage de 15 minutes à l'atelier Decathlon (gratuit) a tout résolu. Depuis, 600 km sans aucun souci.",
      helpfulCount: 41,
      sizePurchased: "XL",
      pros: ["SAV atelier rapide et gratuit", "Très stable dans la boue"],
      cons: ["Réglage initial en sortie de carton perfectible"],
      trustScore: 93,
    },
    {
      id: "rev-bike-7",
      author: "Élodie P.",
      rating: 5,
      date: "2026-10-25",
      verifiedBuyer: true,
      level: "intermediate",
      usageTag: "Rando gravel 2 jours en Bretagne",
      title: "Confort royal sur les chemins côtiers",
      body: "Passée d'un vélo de route alu au GRVL AF : quel changement sur les routes dégradées et chemins de terre ! Les pneus en 45 mm gomment tout, et les 12 vitesses passent les raidillons bretons avec 8 kg de sacoches sans mettre pied à terre.",
      helpfulCount: 16,
      sizePurchased: "S",
      pros: ["Démultiplication 40×44 idéale en côte chargée", "Confort général"],
      cons: ["Attention à la pression : trop gonflé on perd le confort"],
      trustScore: 92,
    },
    {
      id: "rev-bike-8",
      author: "Bastien G.",
      rating: 5,
      date: "2026-11-04",
      verifiedBuyer: true,
      level: "expert",
      usageTag: "Gravel engagé & hiver boueux",
      title: "Dégagement boue remarquable et freins irréprochables",
      body: "Testé dans 20 km de boue collante en forêt de Rambouillet : aucun bourrage grâce à l'espace autour des 45 mm. Les disques Paceline 160 mm gardent du mordant même trempés. Excellent mulet d'hiver ou vélo principal d'aventure.",
      helpfulCount: 14,
      sizePurchased: "M",
      pros: ["Dégagement boue généreux", "Freinage hydraulique constant"],
      cons: ["Peinture mate qui marque vite si on ne protège pas les frottements"],
      trustScore: 95,
    },
    {
      id: "rev-bike-9",
      author: "Lucas H.",
      rating: 4,
      date: "2026-06-11",
      verifiedBuyer: true,
      level: "beginner",
      usageTag: "Reprise du sport & balades canal",
      title: "Un vélo qui donne envie d'explorer partout",
      body: "Je cherchais un vélo unique pour la piste cyclable, les chemins de terre et partir un week-end. Je mesure 1m91 et le XXL tombe pile poil. Pensez juste à prendre un porte-bidon et des pédales correctes en même temps.",
      helpfulCount: 11,
      sizePurchased: "XXL",
      pros: ["Disponible jusqu'en XXL", "Polyvalence route / chemin"],
      cons: ["Livré sans porte-bidon ni garde-boue"],
      trustScore: 89,
    },
  ];

  const adaptiveCopy: AdaptiveCopy = {
    beginner: {
      headline: "Votre premier vrai gravel, simple et rassurant partout",
      summary:
        "Pensé pour quitter le bitume sans appréhension : une seule manette de vitesses (impossible de se tromper), des freins hydrauliques puissants sous la pluie et des pneus larges ultra-confortables qui absorbent les cailloux.",
      keyTakeaways: [
        "12 vitesses sur un seul levier : changement fluide sans jamais dérailler",
        "Freins à disque hydrauliques : freinage progressif et sûr par tous les temps",
        "Prêt pour vos week-ends aventure : fixations sacoches sur le cadre et la fourche",
      ],
      honestAlert:
        "À savoir avant de partir : le vélo est livré avec des pédales plates d'essai (pensez aux pédales SPD si vous progressez) et nécessite un petit contrôle gratuit de tension de câble en atelier après vos 100 premiers km.",
      audioNarrative:
        "Voici le vélo gravel Van Rysel G R V L A F, proposé à 1 149 euros 99 au lieu de 1 349 euros 99. Pour débuter le gravel en toute confiance, il combine une transmission mono-plateau 12 vitesses très intuitive, des freins à disque hydrauliques rassurants même sous la pluie, et des pneus larges de 45 millimètres confortables sur les chemins. Son poids est de 10 kilos 88 en taille M, avec un cadre aluminium garanti à vie. Point d'attention honnête : il est livré avec des pédales plates basiques et un contrôle rapide du dérailleur après 100 kilomètres est conseillé.",
    },
    intermediate: {
      headline: "L'équilibre parfait entre rendement route et liberté bikepacking",
      summary:
        "Avec son cadre aluminium 6061 double-butted, sa fourche carbone à 3 œillets et son groupe SRAM Apex 1×12v (40×11-44), le GRVL AF enchaîne sorties sportives de 80 km et voyages itinérants jusqu'à 110 kg de charge totale.",
      keyTakeaways: [
        "Pneus Hutchinson Touareg 700×45C Tubeless Ready : confort et grip sur pistes mixtes",
        "10,88 kg en taille M avec fourche carbone qui filtre les vibrations frontales",
        "Capacité 110 kg (cycliste + bagagerie) et 6 tailles du XS au XXL",
      ],
      honestAlert:
        "Transparence terrain : le plateau de 40 dents privilégie l'aisance en côte et sur gravier (au-delà de 42 km/h sur route plate, la cadence devient élevée). Protégez la peinture mate avec des stickers avant de sangler des sacoches.",
      audioNarrative:
        "Le Van Rysel G R V L A F est un gravel polyvalent de 10 kilos 88 en taille M, équipé en SRAM Apex 1 par 12 vitesses avec cassette 11-44 et freins hydrauliques en disques de 160 millimètres. Ses roues aluminium Tubeless Ready chaussées en Hutchinson Touareg 45 millimètres acceptent jusqu'à 110 kilos de charge totale avec bagagerie. Note honnête : son développement 40 par 11 privilégie les côtes et les pistes plutôt que les sprints à plus de 42 kilomètres heure sur bitume.",
    },
    expert: {
      headline: "Châssis alu 6061 ISO 4210 · SRAM Apex D1 1×12 · Dégagement 50 mm",
      summary:
        "Plateforme gravel moderne sans compromis sur les standards : axes traversants 12×100 / 12×142, étriers Flatmount Paceline 160 mm, jantes 6069 largeur interne 27 mm Tubeless Ready et cintre flare 16° adapté par taille.",
      keyTakeaways: [
        "Ratio 40T / 11-44T (plage 400 %, mini 0,91) · pédalier SRAM Apex D1 DUB Wide",
        "Jantes 27 mm interne + clearance cadre 50 mm : idéal passage tubeless 2,2–2,5 bar",
        "8 champs VAE parasites (« non concerné ») automatiquement purgés de la fiche technique",
      ],
      honestAlert:
        "Analyse atelier : les roues alu d'origine (28 rayons) privilégient la fiabilité en bikepacking chargé au détriment de l'inertie en relance ; un passage en tubeless dès J1 fait gagner ~220 g en périphérie et transforme le grip.",
      audioNarrative:
        "Fiche ingénierie du Van Rysel G R V L A F. Cadre aluminium 6061 double épaisseur validé norme ISO 4210, fourche carbone à pivot alu et triple bossage, groupe mécanique SRAM Apex D1 1 par 12 en 40 par 11-44 avec freinage hydraulique Flatmount 160 millimètres. Jantes largeur interne 27 millimètres Tubeless Ready et dégagement jusqu'à 50 millimètres. Poids mesuré de 10 kilos 50 en XS à 11 kilos 15 en XXL. Conseil expert : convertissez immédiatement les Touareg 45C en tubeless pour abaisser la pression vers 2,3 bar.",
    },
  };

  return {
    slug: "velo-gravel-van-rysel-grvl-af",
    supermodelId: raw.supermodelId,
    sourceFile: "velo.json",
    isOfficialJson: true,
    name: raw.webLabel,
    brand: raw.brandLabel,
    brandLogoUrl: raw.brandLogoUrl,
    natureLabel: raw.natureLabel,
    parentNature: raw.parentProductNatureLabel,
    catchline: raw.catchline,
    designedFor: raw.designedFor,
    rating: raw.reviews.notation,
    reviewCount: raw.reviews.count,
    price: basePrice,
    previousPrice: firstSku?.previousPrice ?? 1349.99,
    discountRate: firstSku?.discountRate ?? 14,
    weightLabel: "10,88 kg (taille M)",
    maxLoadKg: 110,
    noticeUrl: raw.notice,
    labTests: raw.labTests ?? "",
    maintenanceAdvice: raw.maintenanceAdv ?? "",
    careSymbols: (raw.careSymbols ?? []).map((c) => c.careSymbolLabel),
    variants,
    benefits,
    functionalities,
    cleanSpecs,
    climateImpact,
    secondLife,
    accessories,
    reviews,
    dna,
    adaptiveCopy,
  };
}

// ---------------------------------------------------------------------------
// 2. PRODUCT 2 — Chaussettes de sport hautes RS 100 (chaussettes.json)
// ---------------------------------------------------------------------------

function buildSocksProduct(): SmartProduct {
  const raw = chaussettesRaw as unknown as RawDecathlonProduct;
  const allVariants = normalizeVariants(raw.models);

  // Order available current collection models first (8795952 blanc ultra, 8795951 noir fumé)
  // while keeping all 4 real JSON models intact (including 8488911 blanc 3.79 € & 962376 noir 3 €)
  const preferredOrder = ["8795952", "8795951", "8488911", "962376"];
  const variants = [...allVariants].sort((a, b) => {
    const idxA = preferredOrder.indexOf(a.modelId);
    const idxB = preferredOrder.indexOf(b.modelId);
    return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
  });

  const primarySku = variants[0]?.skus[0];
  const basePrice = primarySku?.price ?? 3.99;

  const { dna, cleanSpecs } = computeProductDNA({
    parentNature: raw.parentProductNatureLabel,
    natureLabel: raw.natureLabel,
    functionalitiesCount: raw.functionalities.length,
    benefitsCount: raw.productBenefits.length,
    price: basePrice,
    structurationValues: raw.structurationValues,
  });

  const benefitEnrichment: Record<
    string,
    { beginnerText: string; expertText: string }
  > = {
    "118": {
      beginnerText:
        "Ne se troue pas au bout de trois matchs : talon et pointe sont doublés pour encaisser vos appuis.",
      expertText:
        "Renforts polyamide (2 %) + tricotage haute densité talon/pointe testé en laboratoire d'abrasion et lavages répétés.",
    },
    "67": {
      beginnerText:
        "Semelle moelleuse en coton bouclette sous le pied pour éviter les ampoules dès la première séance.",
      expertText:
        "79 % coton peigné avec zones bouclettes ciblées (talon, voûte plantaire, orteils) pour amortir les micro-cisaillements.",
    },
    "286": {
      beginnerText:
        "Ne glisse pas dans la chaussure grâce à sa tige haute élastique qui reste bien en place.",
      expertText:
        "Tricotage anatomique mi-mollet avec 1 % élasthanne + 18 % polyester assurant la tenue dimensionnelle après lavage 40 °C.",
    },
  };

  const benefits: ProductBenefit[] = raw.productBenefits.map((b) => ({
    id: b.productBenefitId,
    label: b.productBenefitLabel,
    value: b.productBenefitValue,
    beginnerText: benefitEnrichment[b.productBenefitId]?.beginnerText,
    expertText: benefitEnrichment[b.productBenefitId]?.expertText,
  }));

  const functionalities: ProductFunctionality[] = raw.functionalities.map((f) => ({
    title: f.functionalityTitle,
    value: f.functionalityValue,
    hotspotId: "bouclette",
  }));

  const rawClimate = raw.climateImpactKgCO2e;
  const totalKg = round2(Number(rawClimate?.total ?? 1.45));
  const transportKg = round2(Number(rawClimate?.transport ?? 0.04));
  const useKg = round2(Number(rawClimate?.use ?? 0.44));
  const endOfLifeKg = round2(Number(rawClimate?.endOfLife ?? 0.01));
  const rawProd = Number(rawClimate?.production ?? 0);
  const productionKg =
    rawProd > 0
      ? round2(rawProd)
      : Math.max(0, round2(totalKg - transportKg - useKg - endOfLifeKg));

  const climateImpact: ClimateImpact = {
    totalKg,
    productionKg,
    transportKg,
    useKg,
    endOfLifeKg,
    ecoScore: "A",
    recycledPercent: 18,
  };

  const secondLife: SecondLifeProfile = {
    repairabilityScore: 6.4,
    warrantyHeadline: "Garantie 2 ans · Recyclage textile gratuit en magasin",
    warrantyDetails:
      "Pour des raisons d'hygiène, les chaussettes ne sont pas revendues en Seconde Vie, mais chaque magasin Decathlon collecte vos textiles usagés pour les transformer en isolants ou nouvelles fibres. Échange 365 jours si non portées.",
    sparePartsAvailable: false,
    sparePartsUrl:
      variants[0]?.sparePartsUrl ??
      "https://www.decathlon.fr/p-a/chaussettes-de-sport-hautes-rs-100/_/N-0?mc=8795952",
    buybackEstimates: {
      year1: 0,
      year2: 0,
      year3: 0,
    },
    secondLifeStockCount: 0,
    secondLifePrice: 0,
    workshopEligible: false,
  };

  const accessories: ContextualAccessory[] = [
    {
      id: "acc-socks-balls",
      name: "Tube de 3 balles de tennis TB 160",
      brand: "ARTENGO",
      price: 4.99,
      packDiscountPercent: 15,
      reason:
        "Le duo malin pour reprendre le tennis en club sans exploser votre budget : 3 balles + 3 paires de chaussettes.",
      terrains: ["tennis-court"],
      category: "Tennis",
      iconName: "circle-dot",
      weightKg: 0.18,
    },
    {
      id: "acc-socks-wristbands",
      name: "Lot de 2 poignets éponge tennis TP 100",
      brand: "ARTENGO",
      price: 3.99,
      packDiscountPercent: 15,
      reason:
        "Même mélange coton absorbant que les RS 100 pour garder le grip sec pendant les échanges intenses.",
      terrains: ["tennis-court", "running-daily"],
      category: "Accessoires",
      iconName: "sparkles",
      weightKg: 0.05,
    },
    {
      id: "acc-socks-shoes",
      name: "Chaussures de tennis multi-surfaces TS 160",
      brand: "ARTENGO",
      price: 29.99,
      packDiscountPercent: 15,
      reason:
        "Conçues avec le même cahier des charges débutant/loisir pour un maintien latéral homogène avec les RS 100.",
      terrains: ["tennis-court", "asphalt"],
      category: "Chaussures",
      iconName: "footprints",
      weightKg: 0.68,
    },
    {
      id: "acc-socks-bag",
      name: "Sac de sport pliable 20 L Essential",
      brand: "KIPSTA",
      price: 6.99,
      packDiscountPercent: 15,
      reason:
        "Idéal pour emporter une paire de rechange propre, vos baskets et votre gourde à la salle ou sur le court.",
      terrains: ["running-daily", "tennis-court", "asphalt"],
      category: "Bagagerie",
      iconName: "shopping-bag",
      weightKg: 0.19,
    },
  ];

  const reviews: CustomerReview[] = [
    {
      id: "rev-socks-1",
      author: "Antoine G.",
      rating: 5,
      date: "2026-10-12",
      verifiedBuyer: true,
      level: "beginner",
      usageTag: "Tennis loisir 1×/semaine",
      title: "Imbattables à 1,33 € la paire",
      body: "J'ai pris 3 lots en blanc ultra pour mes cours de tennis du jeudi. La bouclette sous la plante du pied est vraiment douce, elles tiennent bien au mollet et n'ont pas bougé après une dizaine de lavages à 40 °C.",
      helpfulCount: 48,
      sizePurchased: "39/42",
      pros: ["Confort coton immédiat", "Rapport qualité/prix imbattable"],
      cons: ["Légères peluches au tout premier lavage (laver avant port)"],
      trustScore: 97,
    },
    {
      id: "rev-socks-2",
      author: "Marine T.",
      rating: 5,
      date: "2026-09-27",
      verifiedBuyer: true,
      level: "intermediate",
      usageTag: "Fitness, badminton & quotidien",
      title: "Mes basiques depuis 4 ans",
      body: "Je les achète par lots en noir fumé et en blanc. Elles passent aussi bien à la salle de sport qu'avec des baskets de ville. Le talon renforcé tient vraiment plus longtemps que les chaussettes de grande surface.",
      helpfulCount: 35,
      sizePurchased: "35/38",
      pros: [
        "Polyvalentes sport & quotidien",
        "Disponibles partout en magasin",
        "Bonne tenue de l'élastique",
      ],
      cons: ["Un peu chaudes en plein été par 35 °C"],
      trustScore: 96,
    },
    {
      id: "rev-socks-3",
      author: "Kévin P.",
      rating: 4,
      date: "2026-08-19",
      verifiedBuyer: true,
      level: "expert",
      usageTag: "Running 15 km & tennis intensif",
      title: "Top pour le tennis loisir, trop humides sur semi-marathon",
      body: "Soyons clairs : à 3,99 € les 3 paires, pour 1 h de tennis ou de muscu c'est 5/5. En revanche, avec 79 % de coton, si vous partez courir plus de 10 km sous la chaleur, elles gardent la transpiration et finissent par frotter. Pour le long, prenez du synthétique Run500.",
      helpfulCount: 64,
      sizePurchased: "43/46",
      pros: ["Parfaites pour le renforcement et le tennis loisir", "Prix mini"],
      cons: ["Le coton retient l'humidité sur effort intense > 1 h"],
      trustScore: 98,
    },
    {
      id: "rev-socks-4",
      author: "Clara B.",
      rating: 5,
      date: "2026-10-05",
      verifiedBuyer: true,
      level: "beginner",
      usageTag: "EPS collège & sport loisir",
      title: "Validées pour toute la famille",
      body: "Trois lots achetés pour la rentrée sportive. Elles ne glissent pas dans les baskets et la pointure 35/38 taille juste. L'empreinte carbone affichée à 1,45 kg est un vrai plus pour choisir.",
      helpfulCount: 19,
      sizePurchased: "35/38",
      pros: ["Taille fidèle", "Ne descendent pas dans la chaussure"],
      cons: ["Le coloris noir classique à 3 € était épuisé, pris noir fumé"],
      trustScore: 94,
    },
    {
      id: "rev-socks-5",
      author: "Mehdi K.",
      rating: 5,
      date: "2026-07-30",
      verifiedBuyer: true,
      level: "intermediate",
      usageTag: "Padel & tennis 2×/semaine",
      title: "Zéro ampoule même en reprise",
      body: "Reprise du padel après 6 mois d'arrêt : la bouclette sous l'avant-pied protège bien sur les freinages brusques. À ce prix-là, j'en laisse toujours un lot neuf dans mon sac de sport.",
      helpfulCount: 27,
      sizePurchased: "43/46",
      pros: ["Amorti bouclette appréciable", "Séchage assez rapide"],
      cons: ["Tige un peu haute si vous préférez les socquettes invisibles"],
      trustScore: 95,
    },
    {
      id: "rev-socks-6",
      author: "Valérie D.",
      rating: 4,
      date: "2026-09-11",
      verifiedBuyer: true,
      level: "beginner",
      usageTag: "Marche active & quotidien",
      title: "Confortables mais pensez au premier lavage",
      body: "Très agréables à porter dès le matin. Comme indiqué sur la notice, lavez-les bien avant la première utilisation sinon elles laissent un peu de duvet sur les pieds. Après le premier lavage, parfait !",
      helpfulCount: 23,
      sizePurchased: "39/42",
      pros: ["Très douces", "Pas de couture agressive aux orteils"],
      cons: ["Duvet avant le premier lavage"],
      trustScore: 91,
    },
    {
      id: "rev-socks-7",
      author: "Romain S.",
      rating: 5,
      date: "2026-10-21",
      verifiedBuyer: true,
      level: "expert",
      usageTag: "Musculation & cross-training",
      title: "La référence économique pour la salle",
      body: "Tige mi-mollet idéale pour protéger les tibias au soulevé de terre sans payer 15 € la paire. Les renforts talon/pointe tiennent bien dans des chaussures rigides d'haltérophilie.",
      helpfulCount: 18,
      sizePurchased: "43/46",
      pros: ["Hauteur mi-mollet protectrice", "Excellente durabilité"],
      cons: ["Compression légère seulement (pas une chaussette de contention)"],
      trustScore: 93,
    },
    {
      id: "rev-socks-8",
      author: "Inès L.",
      rating: 4,
      date: "2026-11-01",
      verifiedBuyer: true,
      level: "intermediate",
      usageTag: "Running 5 km & tennis",
      title: "Très bien jusqu'à 45 minutes d'effort",
      body: "Pour mes petits footings de 5 km et mes matchs amicaux, elles font largement le travail. Le blanc ultra reste lumineux si on ne mélange pas avec des couleurs sombres.",
      helpfulCount: 12,
      sizePurchased: "35/38",
      pros: ["Bon maintien de la voûte", "Blanc lumineux"],
      cons: ["Se rétrécit très légèrement au sèche-linge fort"],
      trustScore: 90,
    },
  ];

  const adaptiveCopy: AdaptiveCopy = {
    beginner: {
      headline: "Le lot de 3 paires doux et solide à 1,33 € la paire",
      summary:
        "Pas besoin de vous compliquer la vie : 79 % coton doux, semelle moelleuse en bouclette sous le pied et talon renforcé. La chaussette fiable pour démarrer le tennis, la salle ou le sport du week-end.",
      keyTakeaways: [
        "Lot de 3 paires économiques : 3,99 € (soit 1,33 € la paire)",
        "Semelle bouclette sous le talon et les orteils contre les ampoules",
        "Empreinte carbone vérifiée : seulement 1,45 kg CO2e (Score A)",
      ],
      honestAlert:
        "Bon à savoir : étant majoritairement en coton (79 %), ces chaussettes sont parfaites pour le sport loisir et le quotidien, mais gardent l'humidité sur un marathon ou une sortie intense de plus d'une heure.",
      audioNarrative:
        "Voici les chaussettes de sport hautes R S 100 vendues en lot de 3 paires à 3 euros 99, soit 1 euro 33 la paire, notées 4 virgule 76 sur 5 sur près de 7 000 avis. Composées à 79 pour cent de coton avec une semelle bouclette moelleuse sous le talon et les orteils, elles limitent les irritations pour le tennis loisir, la salle et le quotidien. Empreinte carbone vérifiée de 1 kilo 45 de C O 2. Conseil honnête : pour une course intense de plus d'une heure, privilégiez plutôt une chaussette synthétique respirante.",
    },
    intermediate: {
      headline: "Basique sportif fiable · Renforts zones d'usure · 4,76/5 (6 927 avis)",
      summary:
        "Le meilleur rapport confort/prix du vestiaire Decathlon : tricotage mi-mollet qui ne glisse pas, renforts polyamide talon/pointe et séchage tambour 60 °C autorisé. Disponible en 264+ magasins.",
      keyTakeaways: [
        "79 % coton + 18 % polyester + 2 % polyamide + 1 % élasthanne",
        "Renforts bouclettes ciblés sur les 3 zones d'appui (talon, plante, orteils)",
        "Lavage 40 °C (pensez au premier lavage avant port pour fixer la fibre)",
      ],
      honestAlert:
        "Conseil honnête : pour les matchs intensifs par forte chaleur ou le running > 10 km, le coton absorbe la sueur sans l'évacuer vite — orientez-vous vers les modèles synthétiques RS 500 ou Run 500.",
      audioNarrative:
        "Chaussettes hautes R S 100 en lot de 3 paires, notées 4 virgule 76 sur 5. Leur tricotage mi-mollet en coton bouclette avec renforts talon et pointe assure un confort durable pour vos séances régulières de tennis, fitness ou sport en salle. Pensez à effectuer un premier lavage délicat avant utilisation, et choisissez un modèle synthétique si vous courez plus de 10 kilomètres.",
    },
    expert: {
      headline: "Tricotage bouclette 79 % coton · ACV 1,45 kg CO2e · Usage intensité faible",
      summary:
        "Spécifications transparentes : chaussette mi-mollet fine à zones bouclettes plantaires conçue pour l'intensité faible à modérée. Validée en laboratoire sur la résistance à l'abrasion, aux UV et aux cycles de lavages répétés.",
      keyTakeaways: [
        "ACV complète : 1,45 kg CO2e (0,96 prod · 0,44 usage · 0,04 transport · 0,01 fin de vie)",
        "Poids unitaire communiqué : 112 g le lot de 3 paires · 4 coloris référencés",
        "Idéal échauffement, renforcement musculaire et récupération hors effort sudoral extrême",
      ],
      honestAlert:
        "Limite technique assumée : la forte hydrophilie du coton (79 %) augmente le risque de macération et d'échauffement plantaire sur efforts aérobies prolongés (> 60 min). Non recommandée pour marathon ou trail.",
      audioNarrative:
        "Analyse technique des chaussettes R S 100. Composition 79 pour cent coton, 18 pour cent polyester, 2 pour cent polyamide et 1 pour cent élasthanne, poids de 112 grammes pour le lot de 3 paires. Bilan carbone vérifié de 1 virgule 45 kilo de C O 2 équivalent. Excellente durabilité mécanique sur intensité faible à modérée, mais rétention d'humidité inhérente au coton à éviter sur marathon ou trail long.",
    },
  };

  return {
    slug: "chaussettes-sport-rs-100",
    supermodelId: raw.supermodelId,
    sourceFile: "chaussettes.json",
    isOfficialJson: true,
    name: "Chaussettes de sport hautes RS 100 (Lot de 3)",
    brand: raw.brandLabel,
    brandLogoUrl: raw.brandLogoUrl,
    natureLabel: raw.natureLabel,
    parentNature: raw.parentProductNatureLabel,
    catchline: raw.catchline,
    designedFor: raw.designedFor,
    rating: raw.reviews.notation,
    reviewCount: raw.reviews.count,
    price: basePrice,
    pricePerUnit: primarySku?.pricePerUnit ?? 1.33,
    itemQuantity: primarySku?.itemQuantity ?? 3,
    weightLabel: raw.communicationWeight ?? "0,112 kg (lot de 3)",
    labTests: raw.labTests ?? "",
    maintenanceAdvice: raw.maintenanceAdv ?? "",
    careSymbols: (raw.careSymbols ?? []).map((c) => c.careSymbolLabel),
    variants,
    benefits,
    functionalities,
    cleanSpecs,
    climateImpact,
    secondLife,
    accessories,
    reviews,
    dna,
    adaptiveCopy,
  };
}

// ---------------------------------------------------------------------------
// 3. PRODUCT 3 — Tente Quechua 2 Seconds Easy Fresh&Black 2P (Enriched)
// ---------------------------------------------------------------------------

function makeTentSvgExterior(
  shellColor: string,
  trimColor: string,
  badgeText: string
): string {
  return encodeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#EEF3F6"/>
          <stop offset="100%" stop-color="#DCE7EC"/>
        </linearGradient>
        <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#D7E2DC"/>
          <stop offset="100%" stop-color="#C0D1C8"/>
        </linearGradient>
      </defs>
      <rect width="800" height="560" fill="url(#sky)"/>
      <path d="M0 370 L180 230 L340 330 L520 200 L720 340 L800 280 L800 560 L0 560 Z" fill="#CBD8DF" opacity="0.55"/>
      <rect y="395" width="800" height="165" fill="url(#ground)"/>
      <ellipse cx="400" cy="432" rx="255" ry="26" fill="#001018" opacity="0.14"/>
      <!-- Tent main dome -->
      <path d="M170 422 C195 250, 290 190, 400 186 C510 190, 605 250, 630 422 Z" fill="${shellColor}" stroke="#142129" stroke-width="4"/>
      <!-- Outer flysheet panel -->
      <path d="M235 422 C255 275, 325 210, 400 186 C475 210, 545 275, 565 422 Z" fill="${trimColor}" opacity="0.18"/>
      <!-- Center Easy hub -->
      <circle cx="400" cy="188" r="14" fill="#142129"/>
      <circle cx="400" cy="188" r="6" fill="#02BE8A"/>
      <!-- Front dark Fresh&Black doorway -->
      <path d="M318 422 C328 310, 360 266, 400 266 C440 266, 472 310, 482 422 Z" fill="#142129"/>
      <path d="M342 422 C350 335, 372 300, 400 300 C428 300, 450 335, 458 422 Z" fill="#0A1217"/>
      <!-- Tension poles -->
      <path d="M170 422 Q400 140 630 422" fill="none" stroke="${trimColor}" stroke-width="5" stroke-dasharray="10 6"/>
      <!-- Guy lines -->
      <line x1="215" y1="312" x2="112" y2="424" stroke="#3643BA" stroke-width="2.5" stroke-dasharray="5 5"/>
      <line x1="585" y1="312" x2="688" y2="424" stroke="#3643BA" stroke-width="2.5" stroke-dasharray="5 5"/>
      <rect x="106" y="420" width="12" height="6" fill="#142129"/>
      <rect x="682" y="420" width="12" height="6" fill="#142129"/>
      <!-- Dimension callouts -->
      <line x1="170" y1="472" x2="630" y2="472" stroke="#142129" stroke-width="2"/>
      <rect x="330" y="458" width="140" height="28" rx="14" fill="#142129"/>
      <text x="400" y="477" font-family="Arial, sans-serif" font-size="13" font-weight="700" fill="#FFFFFF" text-anchor="middle">205 × 145 cm · 2P</text>
      <!-- Top badge -->
      <rect x="36" y="34" width="278" height="40" rx="20" fill="#142129"/>
      <text x="175" y="59" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF" text-anchor="middle">QUECHUA · ${badgeText}</text>
      <rect x="572" y="34" width="192" height="40" rx="20" fill="#029E73"/>
      <text x="668" y="59" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF" text-anchor="middle">99 % OBSCURITÉ</text>
    </svg>
  `);
}

function makeTentSvgCutaway(accentColor: string): string {
  return encodeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560">
      <rect width="800" height="560" fill="#142129"/>
      <!-- Sun rays bounced off -->
      <circle cx="670" cy="100" r="44" fill="#FFCD4E"/>
      <line x1="612" y1="138" x2="495" y2="210" stroke="#FFCD4E" stroke-width="4" stroke-dasharray="8 6"/>
      <line x1="590" y1="108" x2="470" y2="178" stroke="#FFCD4E" stroke-width="4" stroke-dasharray="8 6"/>
      <text x="665" y="176" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFCD4E" text-anchor="middle">UPF 50+ · -17 °C ressenti</text>
      <!-- Multi-layer dome schematic -->
      <path d="M130 430 C165 215, 280 150, 400 150 C520 150, 635 215, 670 430 Z" fill="#ECEFF2" stroke="#FFFFFF" stroke-width="4"/>
      <path d="M155 430 C188 235, 290 175, 400 175 C510 175, 612 235, 645 430 Z" fill="#0B1318" stroke="${accentColor}" stroke-width="4"/>
      <!-- Sleeping pads inside -->
      <rect x="235" y="385" width="150" height="32" rx="6" fill="${accentColor}" opacity="0.9"/>
      <rect x="415" y="385" width="150" height="32" rx="6" fill="${accentColor}" opacity="0.9"/>
      <text x="400" y="315" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#FFFFFF" text-anchor="middle">TECHNOLOGIE FRESH &amp; BLACK</text>
      <text x="400" y="346" font-family="Arial, sans-serif" font-size="14" fill="#B8C7D1" text-anchor="middle">99 % d'obscurité même en plein jour · Ventilation haute &amp; basse</text>
      <!-- Bottom metric pills -->
      <rect x="88" y="468" width="190" height="44" rx="22" fill="#1F323E"/>
      <text x="183" y="495" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#02BE8A" text-anchor="middle">VENT 50 KM/H (F6)</text>
      <rect x="305" y="468" width="190" height="44" rx="22" fill="#1F323E"/>
      <text x="400" y="495" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF" text-anchor="middle">2000 MM SCHMERBER</text>
      <rect x="522" y="468" width="190" height="44" rx="22" fill="#1F323E"/>
      <text x="617" y="495" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFCD4E" text-anchor="middle">MONTAGE EASY 15 s</text>
    </svg>
  `);
}

function makeTentSvgPack(bagColor: string): string {
  return encodeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560">
      <rect width="800" height="560" fill="#F5F4F5"/>
      <rect x="40" y="40" width="720" height="480" fill="#FFFFFF" stroke="#E0E4E8" stroke-width="2"/>
      <!-- Compact rectangular bag -->
      <rect x="190" y="185" width="420" height="175" rx="26" fill="${bagColor}" stroke="#142129" stroke-width="4"/>
      <rect x="260" y="185" width="28" height="175" fill="#142129"/>
      <rect x="512" y="185" width="28" height="175" fill="#142129"/>
      <path d="M350 185 C350 142, 450 142, 450 185" fill="none" stroke="#142129" stroke-width="9" stroke-linecap="round"/>
      <text x="400" y="280" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#FFFFFF" text-anchor="middle">2 SECONDS EASY</text>
      <!-- Dimensions -->
      <line x1="190" y1="402" x2="610" y2="402" stroke="#3643BA" stroke-width="3"/>
      <text x="400" y="432" font-family="Arial, sans-serif" font-size="16" font-weight="700" fill="#001018" text-anchor="middle">Housse compacte : 59 × 20 × 20 cm · 23,6 L · 4,7 kg</text>
      <text x="400" y="468" font-family="Arial, sans-serif" font-size="14" fill="#4A5568" text-anchor="middle">Fini le grand disque difficile à ranger dans un coffre : format sac cylindrique compact</text>
    </svg>
  `);
}

function buildTentProduct(): SmartProduct {
  const rawStructuration = [
    {
      structurationTypeLabel: "nombre de places",
      structurationValueLabel: "2 personnes",
    },
    {
      structurationTypeLabel: "type de montage",
      structurationValueLabel: "système Easy breveté (15 secondes)",
    },
    {
      structurationTypeLabel: "obscurité intérieure",
      structurationValueLabel: "99 % Fresh&Black",
    },
    {
      structurationTypeLabel: "imperméabilité",
      structurationValueLabel: "2000 mm Schmerber (toit) / 5000 mm (sol)",
    },
    {
      structurationTypeLabel: "résistance au vent",
      structurationValueLabel: "50 km/h (Force 6 en soufflerie)",
    },
    {
      structurationTypeLabel: "dimensions chambre",
      structurationValueLabel: "205 × 145 cm · hauteur 110 cm",
    },
    {
      structurationTypeLabel: "poids",
      structurationValueLabel: "4,7 kg",
    },
    {
      structurationTypeLabel: "encombrement housse",
      structurationValueLabel: "59 × 20 × 20 cm (23,6 L)",
    },
    {
      structurationTypeLabel: "indice de réparabilité",
      structurationValueLabel: "8,9 / 10 (pièces dispo 10 ans)",
    },
    // Realistic noisy fields to demonstrate transparent DNA pruning
    {
      structurationTypeLabel: "compatibilité poêle à bois",
      structurationValueLabel: "non concerné",
    },
    {
      structurationTypeLabel: "alimentation électrique intégrée",
      structurationValueLabel: "non concerné",
    },
  ];

  const benefits: ProductBenefit[] = [
    {
      id: "tent-b1",
      label: "facilité de montage / démontage",
      value:
        "Structure autoportante avec système Easy breveté : tirez 2 cordelettes pour monter, appuyez sur 2 boutons pour replier en 15 secondes.",
      beginnerText:
        "Oubliez la galère du pliage en 8 : on tire, c'est monté ; on appuie sur les 2 boutons, c'est replié.",
      expertText:
        "Mécanisme parapluie à double verrouillage + structure autoportante déplaçable avant sardinnage.",
    },
    {
      id: "tent-b2",
      label: "obscurité & fraîcheur Fresh&Black",
      value:
        "Tissu extérieur breveté bloquant 99 % de la lumière même en plein jour et réduisant la chaleur ressentie jusqu'à -17 °C au soleil.",
      beginnerText:
        "Faites la grasse matinée en festival ou au camping sans vous réveiller en sueur à 7 h du matin.",
      expertText:
        "Enduction TiO2 réfléchissante UPF 50+ + couche intérieure noire opaque avec aérations mécaniques hautes/basses.",
    },
    {
      id: "tent-b3",
      label: "imperméabilité & tenue au vent",
      value:
        "Testée sous douche tropicale 200 L/m²/h (2000 mm toit / 5000 mm tapis de sol) et en soufflerie jusqu'à 50 km/h (Force 6).",
      beginnerText:
        "Reste parfaitement sèche sous un gros orage d'été et ne s'envole pas quand le vent se lève.",
      expertText:
        "Colonne d'eau 2000 mm Schmerber (coutures thermocollées) + tapis polyéthylène 120 g/m² 5000 mm validé 50 km/h.",
    },
    {
      id: "tent-b4",
      label: "éco-conception & réparabilité 8,9/10",
      value:
        "Double-toit, arceaux et boutons Easy disponibles à l'unité en atelier Decathlon pendant 10 ans.",
      beginnerText:
        "Un arceau cassé ? On le remplace pour quelques euros au lieu de jeter toute la tente.",
      expertText:
        "Score réparabilité 8,9/10 · teinture Bi-Ton réduisant de 40 % la consommation d'eau en production.",
    },
  ];

  const functionalities: ProductFunctionality[] = [
    {
      title: "SYSTÈME EASY BREVETÉ (MONTAGE & PLIAGE 15 SECONDES)",
      value:
        "Développée au Quechua Mountain Store au pied du Mont-Blanc, la 2 Seconds Easy supprime le pliage circulaire. Dépliez les bras, tirez simultanément les deux cordelettes latérales jusqu'au clic, plantez 4 sardines : votre abri est prêt. Au départ, pressez simplement les deux boutons rouges pour libérer la structure.",
      hotspotId: "setup",
    },
    {
      title: "TECHNOLOGIE FRESH&BLACK : 99 % D'OBSCURITÉ GARANTIE",
      value:
        "Grâce à son double-toit enduit réfléchissant (UPF 50+) couplé à une chambre intérieure noire haute opacité, la lumière du lever du soleil est bloquée à 99 %. En plein été, la température intérieure reste nettement plus fraîche pour dormir sereinement jusqu'à 10 h.",
      hotspotId: "freshblack",
    },
    {
      title: "RÉSISTANCE AU VENT 50 KM/H (FORCE 6)",
      value:
        "Toutes nos tentes Quechua sont validées en soufflerie sur plateau tournant afin d'exposer chaque face au vent. Correctement montée avec tous ses haubans tendus, la 2 Seconds Easy reste habitable avec des rafales mesurées à 50 km/h au sol.",
      hotspotId: "wind",
    },
    {
      title: "IMPERMÉABILITÉ 2000 MM SCHMERBER & TEST DOUCHE TROPICALE",
      value:
        "Double-toit polyester enduit polyuréthane > 2000 mm Schmerber, coutures 100 % étanchées par bandes thermocollées et tapis de sol > 5000 mm. Validée 3 heures sous 200 litres d'eau par m² et par heure.",
      hotspotId: "waterproof",
    },
    {
      title: "VENTILATION ANTI-CONDENSATION & 2 PORTES LATÉRALES",
      value:
        "Accès indépendant de chaque côté grâce aux deux portes zippées avec moustiquaires et deux absides pour ranger vos chaussures au sec. Les trappes basses et la cheminée haute créent un flux d'air naturel qui limite la condensation nocturne.",
      hotspotId: "ventilation",
    },
    {
      title: "HOUSSE COMPACTE 59 × 20 × 20 CM & RÉPARABILITÉ 8,9/10",
      value:
        "Contrairement au disque plat de 65 cm des 2 Seconds classiques, cette version Easy se glisse dans une housse cylindrique de 59 × 20 × 20 cm (23,6 L, 4,7 kg) facile à loger dans un petit coffre ou un van. Toutes les pièces détachées sont stockées 10 ans.",
      hotspotId: "pack",
    },
  ];

  const { dna, cleanSpecs } = computeProductDNA({
    parentNature: "MATERIEL",
    natureLabel: "tente de camping",
    functionalitiesCount: functionalities.length,
    benefitsCount: benefits.length,
    price: 119.99,
    structurationValues: rawStructuration,
  });

  const variants: ProductColorVariant[] = [
    {
      modelId: "8553541",
      label: "Tente 2 Seconds Easy Fresh&Black 2P - Blanc Glacier / Carbone",
      colorName: "blanc glacier",
      swatchHex: "#ECEFF2",
      images: [
        "https://contents.mediadecathlon.com/p2068556/k$f569c1ff82740edf2218ed3e0878c34e/picture.jpg?format=auto&f=1200x0",
        "https://contents.mediadecathlon.com/p1812960/k$c7db9f1a7b3719f716073e598e9e515d/picture.jpg?format=auto&f=1200x0",
        "https://contents.mediadecathlon.com/p1812963/k$ea0411d8c9eead4d5571b80859287c35/picture.jpg?format=auto&f=1200x0",
        "https://contents.mediadecathlon.com/p2579590/k$3a45835c60d271eed886b117a8a4c318/picture.jpg?format=auto&f=1200x0",
        "https://contents.mediadecathlon.com/p2068558/k$f3c83d41200cd0f7aa676beb04014d76/picture.jpg?format=auto&f=1200x0",
        "https://contents.mediadecathlon.com/p1812962/k$addddd2113b179b2cebe75eed430cd79/picture.jpg?format=auto&f=1200x0",
        "https://contents.mediadecathlon.com/p1812952/k$837dcac42b0321d2a55d495437a2b207/picture.jpg?format=auto&f=1200x0",
        "https://contents.mediadecathlon.com/p1833002/k$1079450736785d400fe525f68484cea3/picture.jpg?format=auto&f=1200x0",
      ],
      composition:
        "Double-toit : 100 % Polyester enduit PU · Chambre : 100 % Polyester · Tapis de sol : 100 % Polyéthylène · Arceaux : 100 % Fibre de verre",
      sparePartsUrl:
        "https://support.decathlon.fr/tente-2-seconds-easy-fresh-black-2-places",
      skus: [
        {
          skuId: "quechua-2se-2p-glacier",
          skuCode: "2945201",
          sizeLabel: "2 personnes (205×145 cm)",
          price: 119.99,
          previousPrice: 139.99,
          discountRate: 14,
          availableOnline: true,
          availableInStores: [
            "00081",
            "00288",
            "00129",
            "00167",
            "00353",
            "00498",
            "00072",
            "00118",
            "00253",
            "00096",
            "00412",
            "00509",
          ],
          weightKg: 4.7,
        },
      ],
    },
    {
      modelId: "8789112",
      label: "Tente 2 Seconds Easy Fresh&Black 2P - Bleu Canard / Camp",
      colorName: "bleu canard",
      swatchHex: "#1E5E6E",
      images: [
        "https://contents.mediadecathlon.com/p1833002/k$1079450736785d400fe525f68484cea3/picture.jpg?format=auto&f=1200x0",
        "https://contents.mediadecathlon.com/p1812960/k$c7db9f1a7b3719f716073e598e9e515d/picture.jpg?format=auto&f=1200x0",
        "https://contents.mediadecathlon.com/p1812963/k$ea0411d8c9eead4d5571b80859287c35/picture.jpg?format=auto&f=1200x0",
        "https://contents.mediadecathlon.com/p2579590/k$3a45835c60d271eed886b117a8a4c318/picture.jpg?format=auto&f=1200x0",
        "https://contents.mediadecathlon.com/p1812962/k$addddd2113b179b2cebe75eed430cd79/picture.jpg?format=auto&f=1200x0",
        "https://contents.mediadecathlon.com/p2068556/k$f569c1ff82740edf2218ed3e0878c34e/picture.jpg?format=auto&f=1200x0",
      ],
      composition:
        "Double-toit : 100 % Polyester Bi-Ton (28 % recyclé) · Chambre : 100 % Polyester · Tapis de sol : 100 % Polyéthylène · Arceaux : Fibre de verre",
      sparePartsUrl:
        "https://support.decathlon.fr/tente-2-seconds-easy-fresh-black-2-places",
      skus: [
        {
          skuId: "quechua-2se-2p-sauge",
          skuCode: "4792114",
          sizeLabel: "2 personnes (205×145 cm)",
          price: 124.99,
          previousPrice: 139.99,
          discountRate: 11,
          availableOnline: true,
          availableInStores: ["00081", "00129", "00253", "00353", "00498"],
          weightKg: 4.7,
        },
      ],
    },
  ];

  const climateImpact: ClimateImpact = {
    totalKg: 24.6,
    productionKg: 19.8,
    transportKg: 2.9,
    useKg: 0.4,
    endOfLifeKg: 1.5,
    ecoScore: "B",
    recycledPercent: 28,
  };

  const secondLife: SecondLifeProfile = {
    repairabilityScore: 8.9,
    warrantyHeadline: "Garantie 3 ans · Pièces détachées garanties 10 ans",
    warrantyDetails:
      "Chaque composant clé (arceau fibre de verre, bloc bouton Easy, double-toit Fresh&Black, housse) est remplaçable à l'unité en atelier Decathlon. Reprise Seconde Vie cash ou bon d'achat jusqu'à 3 ans.",
    sparePartsAvailable: true,
    sparePartsUrl:
      "https://support.decathlon.fr/tente-2-seconds-easy-fresh-black-2-places",
    buybackEstimates: {
      year1: 72,
      year2: 56,
      year3: 42,
    },
    secondLifeStockCount: 14,
    secondLifePrice: 85,
    workshopEligible: true,
  };

  const accessories: ContextualAccessory[] = [
    {
      id: "acc-tent-mattress",
      name: "Matelas gonflable Air Basic 140 cm (2 personnes)",
      brand: "QUECHUA",
      price: 24.99,
      packDiscountPercent: 15,
      reason:
        "Dimensionné exactement aux 145 cm de largeur de la chambre : zéro espace perdu et confort velours.",
      terrains: ["summer-festival", "mountain-storm"],
      category: "Couchage",
      iconName: "bed-double",
      weightKg: 3.1,
    },
    {
      id: "acc-tent-sleeping-bag",
      name: "Sac de couchage Arpenaz 10 °C coton",
      brand: "QUECHUA",
      price: 29.99,
      packDiscountPercent: 15,
      reason:
        "Jumelable en version duo et parfait pour les nuits d'été fraîches en montagne ou en bord d'océan.",
      terrains: ["summer-festival", "mountain-storm", "bikepacking"],
      category: "Couchage",
      iconName: "moon",
      weightKg: 1.35,
    },
    {
      id: "acc-tent-lamp",
      name: "Lampe de camping rechargeable BL 100 (100 lm)",
      brand: "QUECHUA",
      price: 12.99,
      packDiscountPercent: 15,
      reason:
        "Indispensable à l'intérieur du tissu Fresh&Black 99 % noir : se suspend directement au crochet central.",
      terrains: ["summer-festival", "mountain-storm", "bikepacking"],
      category: "Éclairage",
      iconName: "lightbulb",
      weightKg: 0.24,
    },
    {
      id: "acc-tent-pegs",
      name: "Lot de 6 sardines renforcées sol dur/rocheux + maillet",
      brand: "QUECHUA",
      price: 14.99,
      packDiscountPercent: 15,
      reason:
        "Remplace les sardines standard sur sols caillouteux ou venteux pour garantir la tenue 50 km/h.",
      terrains: ["mountain-storm"],
      category: "Ancrage",
      iconName: "hammer",
      weightKg: 0.52,
    },
    {
      id: "acc-tent-footprint",
      name: "Tapis de sol protecteur 2 × 2,5 m",
      brand: "QUECHUA",
      price: 11.99,
      packDiscountPercent: 15,
      reason:
        "Prolonge la durée de vie du tapis de sol sur graviers ou terrains humides et facilite le nettoyage au départ.",
      terrains: ["mountain-storm", "summer-festival"],
      category: "Protection",
      iconName: "shield",
      weightKg: 0.45,
    },
  ];

  const reviews: CustomerReview[] = [
    {
      id: "rev-tent-1",
      author: "Léa & Hugo M.",
      rating: 5,
      date: "2026-08-14",
      verifiedBuyer: true,
      level: "beginner",
      usageTag: "Festival d'été 4 jours (34 °C)",
      title: "Le Fresh&Black nous a sauvé nos matinées !",
      body: "On arrivait à dormir jusqu'à 10 h 30 alors que nos amis dans des tentes classiques sortaient en nage à 7 h 30. Et surtout : zéro stress le dimanche matin pour replier, on appuie sur les deux boutons et c'est dans le sac en 30 secondes.",
      helpfulCount: 73,
      sizePurchased: "2 personnes",
      pros: [
        "Vraie obscurité totale en plein midi",
        "Pliage enfantin sans coup de main complexe",
        "Deux portes pratiques à deux",
      ],
      cons: ["Prévoir une petite lampe même à 15 h pour retrouver ses affaires !"],
      trustScore: 98,
    },
    {
      id: "rev-tent-2",
      author: "Yannick F.",
      rating: 5,
      date: "2026-09-08",
      verifiedBuyer: true,
      level: "intermediate",
      usageTag: "Road-trip Bretagne & orage côtier",
      title: "Testée sous un vrai grain breton : pas une goutte",
      body: "Rafales à 45 km/h et 4 heures de pluie continue près de Crozon : en tendant bien les haubans, la tente n'a pas bronché et l'intérieur est resté sec. Le format de housse rectangulaire est tellement plus pratique dans un coffre de Clio que l'ancien disque.",
      helpfulCount: 52,
      sizePurchased: "2 personnes",
      pros: [
        "Étanchéité irréprochable sous gros orage",
        "Housse 59 cm hyper facile à caser en voiture",
      ],
      cons: ["Les sardines d'origine plient un peu sur sol très caillouteux"],
      trustScore: 97,
    },
    {
      id: "rev-tent-3",
      author: "Claire V.",
      rating: 4,
      date: "2026-07-22",
      verifiedBuyer: true,
      level: "expert",
      usageTag: "Camping itinérant voiture & bivouac vallée",
      title: "Excellente en camp de base, trop lourde pour le trek",
      body: "Pour du camping voiture, van ou week-end lac, c'est probablement la meilleure tente du marché à 120 €. En revanche, ne vous trompez pas d'usage : à 4,7 kg, elle n'est pas faite pour la rando itinérante en sac à dos (prenez une MT900 pour ça). Top réparabilité : j'ai remplacé un capuchon de bouton en 5 min à l'atelier.",
      helpfulCount: 61,
      sizePurchased: "2 personnes",
      pros: [
        "Rapidité de montage inégalée",
        "Pièces détachées disponibles facilement",
        "Ventilation nettement améliorée vs ancienne 2 Seconds",
      ],
      cons: ["4,7 kg : strictement réservée au camping motorisé ou court portage"],
      trustScore: 98,
    },
    {
      id: "rev-tent-4",
      author: "Sébastien C.",
      rating: 5,
      date: "2026-08-03",
      verifiedBuyer: true,
      level: "beginner",
      usageTag: "Premier camping en couple",
      title: "Montée à la frontale sous la bruine en 1 minute",
      body: "Arrivés tard au camping en Ardèche : on a sorti la tente, tiré les deux cordelettes et on était à l'abri avant même d'être mouillés. Le matelas 140 cm rentre pile dedans et les deux petites absides suffisent pour nos chaussures.",
      helpfulCount: 39,
      sizePurchased: "2 personnes",
      pros: ["Montage instantané même de nuit", "Chambre spacieuse pour un matelas 140"],
      cons: ["Un peu juste si vous voulez rentrer deux gros sacs de 70 L à l'intérieur"],
      trustScore: 95,
    },
    {
      id: "rev-tent-5",
      author: "Nadia K.",
      rating: 4,
      date: "2026-09-19",
      verifiedBuyer: true,
      level: "intermediate",
      usageTag: "Week-ends nature avec enfant",
      title: "Très fraîche l'après-midi pour la sieste",
      body: "Indispensable pour faire dormir notre petit de 4 ans à l'ombre pendant les vacances. L'obscurité est vraiment bluffante. Pensez juste à ouvrir les deux aérations latérales la nuit pour éviter un peu de buée au réveil.",
      helpfulCount: 28,
      sizePurchased: "2 personnes",
      pros: ["Parfaite pour la sieste au frais", "Tissu épais rassurant"],
      cons: ["Condensation si on oublie d'ouvrir les trappes de ventilation"],
      trustScore: 94,
    },
    {
      id: "rev-tent-6",
      author: "Olivier T.",
      rating: 5,
      date: "2026-06-28",
      verifiedBuyer: true,
      level: "expert",
      usageTag: "Camp de base escalade & VTT",
      title: "Mécanisme Easy très robuste après 25 nuits",
      body: "J'étais sceptique sur la fiabilité des boutons poussoirs dans le temps : après 25 montages/démontages en une saison (sable, pluie, poussière), tout coulisse encore parfaitement. Un coup de brosse sèche sur les moyeux avant de ranger et c'est reparti.",
      helpfulCount: 31,
      sizePurchased: "2 personnes",
      pros: ["Mécanisme fiable dans la durée", "Tenue au vent sérieuse"],
      cons: ["Bien laisser sécher le double-toit avant stockage prolongé"],
      trustScore: 96,
    },
    {
      id: "rev-tent-7",
      author: "Amélie D.",
      rating: 5,
      date: "2026-08-29",
      verifiedBuyer: true,
      level: "beginner",
      usageTag: "Festival & bord de lac",
      title: "Fini le sketch du pliage sur le parking !",
      body: "J'avais l'ancienne tente pop-up que je n'arrivais jamais à replier seule. Là, j'ai réussi du premier coup grâce au schéma cousu dans la housse. Gros plus pour le coloris Vert Sauge discret en nature.",
      helpfulCount: 24,
      sizePurchased: "2 personnes",
      pros: ["Pliage accessible à une seule personne", "Housse large pas frustrante"],
      cons: ["Poids de 4,7 kg un peu lourd sur 1 km de marche jusqu'au festival"],
      trustScore: 93,
    },
    {
      id: "rev-tent-8",
      author: "Guillaume R.",
      rating: 4,
      date: "2026-10-04",
      verifiedBuyer: true,
      level: "intermediate",
      usageTag: "Bivouac 1 600 m Pyrénées (près du col)",
      title: "Bonne surprise en fraîcheur automnale",
      body: "Nuit à 6 °C au-dessus de Luz : la double paroi coupe très bien les courants d'air et le tapis de sol 5000 mm isole bien de l'herbe trempée. Pour un bivouac proche de la voiture, c'est royal.",
      helpfulCount: 17,
      sizePurchased: "2 personnes",
      pros: ["Bonne isolation vent/sol humide", "Double porte très ergonomique"],
      cons: ["Volume trop encombrant pour un sac de randonnée"],
      trustScore: 92,
    },
  ];

  const adaptiveCopy: AdaptiveCopy = {
    beginner: {
      headline: "Montée et repliée en 15 secondes · Dormez au noir jusqu'à 10 h",
      summary:
        "Zéro stress d'installation et fini le pliage impossible : tirez 2 cordelettes pour monter, appuyez sur 2 boutons pour ranger. Le tissu breveté Fresh&Black bloque 99 % de la lumière et garde la fraîcheur au soleil.",
      keyTakeaways: [
        "Montage et pliage Easy en 15 secondes chrono, même seul et la nuit",
        "Fresh&Black 99 % obscurité : dormez enfin après le lever du soleil",
        "Housse compacte 59 cm : rentre facilement dans n'importe quel coffre",
      ],
      honestAlert:
        "À savoir avant de partir : à 4,7 kg, cette tente est reine en camping voiture, van ou festival, mais trop lourde pour une randonnée itinérante de plusieurs jours en sac à dos (préférez la gamme Trek MT900). Pensez aussi à une petite lampe même en journée !",
      audioNarrative:
        "Voici la tente Quechua 2 Seconds Easy Fresh and Black pour 2 personnes, à 119 euros 99 au lieu de 139 euros 99, notée 4 virgule 7 sur 5 sur 1 842 avis. Son système breveté Easy se monte et se replie en 15 secondes sans aucun pliage complexe. Son tissu Fresh and Black garantit 99 pour cent d'obscurité même en plein jour, avec une imperméabilité de 2 000 millimètres et une tenue au vent jusqu'à 50 kilomètres heure. Point d'attention honnête : avec ses 4 kilos 7, elle est idéale pour le camping en voiture ou en festival, mais trop lourde pour le trekking en sac à dos.",
    },
    intermediate: {
      headline: "Camp de base 3 saisons · 50 km/h · 2000 mm · Réparabilité 8,9/10",
      summary:
        "Pensée pour enchaîner festivals, week-ends côtiers et road-trips sans compromis : 2 portes avec moustiquaires, 2 absides chaussures, ventilation traversante anti-condensation et pièces détachées garanties 10 ans.",
      keyTakeaways: [
        "Chambre 205 × 145 cm (compatible matelas 140 cm) + 2 accès indépendants",
        "Validée en soufflerie 50 km/h (Force 6) et douche tropicale 200 L/m²/h",
        "Indice de réparabilité 8,9/10 et reprise Seconde Vie jusqu'à 72 €",
      ],
      honestAlert:
        "Conseil terrain : les sardines d'origine sont parfaites en prairie mais privilégiez un kit renforcé sur sol rocailleux. Ouvrez toujours les deux trappes basses la nuit pour éviter la condensation.",
      audioNarrative:
        "Tente Quechua 2 Seconds Easy Fresh and Black 2 places. Chambre de 205 par 145 centimètres avec deux portes latérales, étanchéité 2 000 millimètres sur le toit et 5 000 millimètres au sol, tenue au vent 50 kilomètres heure et indice de réparabilité de 8 virgule 9 sur 10. Housse compacte de 59 par 20 par 20 centimètres pour 4 kilos 7. Conseil terrain : ouvrez les aérations basses la nuit et prévoyez des sardines sol dur en montagne.",
    },
    expert: {
      headline: "Autoportante Easy · UPF 50+ TiO2 · 2000/5000 mm · ACV 24,6 kg CO2e",
      summary:
        "Architecture parapluie à double verrouillage mécanique, enduction réfléchissante Fresh&Black (99 % opacité mesurée) et teinture Bi-Ton. Conçue pour un usage camp de base intensif avec maintenance intégrale en atelier.",
      keyTakeaways: [
        "Colonne d'eau 2000 mm (double-toit PU) / 5000 mm (PE 120 g/m²) · Force 6 validée",
        "Encombrement cylindrique 23,6 L (59×20×20 cm) · 4,7 kg · garantie 3 ans",
        "Réparabilité 8,9/10 (moyeux, arceaux fibre de verre, double-toit stockés 10 ans)",
      ],
      honestAlert:
        "Limite d'usage : ratio poids/place de 2,35 kg/pers inadapté au bivouac itinérant léger ; réservez-la au camp de base motorisé, vanlife ou festival où la vitesse de déploiement et l'isolation thermique font la différence.",
      audioNarrative:
        "Fiche technique Quechua 2 Seconds Easy Fresh and Black. Structure autoportante à mécanisme parapluie, double-toit polyester enduit PU 2 000 millimètres Schmerber UPF 50 plus, tapis de sol 5 000 millimètres et validation soufflerie Force 6 à 50 kilomètres heure. Bilan carbone de 24 virgule 6 kilos de C O 2 et réparabilité de 8 virgule 9 sur 10. Poids de 4 kilos 7 dédié au camp de base motorisé.",
    },
  };

  return {
    slug: "tente-quechua-2-seconds-easy-fresh-black",
    supermodelId: "308355",
    sourceFile: "quechua-enriched.json",
    isOfficialJson: false,
    name: "Tente de camping 2 Seconds Easy Fresh&Black - 2 personnes",
    brand: "QUECHUA",
    natureLabel: "tente de camping",
    parentNature: "MATERIEL",
    catchline:
      "Dormez au noir et au frais, montez et repliez votre tente en 15 secondes chrono grâce au système breveté Easy et au tissu Fresh&Black.",
    designedFor:
      "2 campeurs recherchant une tente autoportante ultra-rapide à monter et replier, fraîche et 99 % obscure pour dormir sereinement en été.",
    rating: 4.7,
    reviewCount: 1842,
    price: 119.99,
    previousPrice: 139.99,
    discountRate: 14,
    weightLabel: "4,7 kg (housse 59 × 20 × 20 cm)",
    noticeUrl:
      "https://support.decathlon.fr/tente-2-seconds-easy-fresh-black-2-places",
    labTests:
      "Validée au Quechua Mountain Store (Pays du Mont-Blanc) : test douche tropicale 200 L/m²/h pendant 3 h, test soufflerie plateau tournant 50 km/h (Force 6) et mesure spectrophotométrique d'opacité 99 % Fresh&Black.",
    maintenanceAdvice:
      "Nettoyez à l'eau savonneuse et rincez au tuyau (pas de jet haute pression). Laissez impérativement sécher complètement à l'air libre, y compris sous le tapis de sol, avant rangement au sec pour éviter toute odeur ou moisissure.",
    careSymbols: [
      "Lavage à la main à l'eau tiède savonneuse.",
      "Ne pas passer en machine ni au sèche-linge.",
      "Séchage complet à l'air libre impératif avant stockage.",
      "Ne pas repasser ni nettoyer à sec.",
    ],
    variants,
    benefits,
    functionalities,
    cleanSpecs,
    climateImpact,
    secondLife,
    accessories,
    reviews,
    dna,
    adaptiveCopy,
  };
}

// ---------------------------------------------------------------------------
// Public Catalog Exports
// ---------------------------------------------------------------------------

export const DEFAULT_PRODUCT_SLUG = "velo-gravel-van-rysel-grvl-af";

export const SMART_PRODUCTS: SmartProduct[] = [
  buildBikeProduct(),
  buildSocksProduct(),
  buildTentProduct(),
];

export function getProductBySlug(slug: string): SmartProduct | undefined {
  return SMART_PRODUCTS.find((product) => product.slug === slug);
}

export type { CleanSpec };
