import { SMART_PRODUCTS } from "@/data/catalog";
import type {
  ExpertiseLevel,
  SmartProduct,
  TerrainPreset,
} from "@/types/product";
import type {
  CopilotHistoryTurn,
  CopilotRequestPayload,
  CopilotUIAction,
  CopilotVerdictCard,
  ProductRedirectCard,
} from "@/types/copilot";

export interface ConversationalResult {
  reply: string;
  verdict?: CopilotVerdictCard;
  actions: CopilotUIAction[];
  redirects?: ProductRedirectCard[];
  followUps?: string[];
}

export interface ConversationMemory {
  heightCm?: number;
  riderWeightKg?: number;
  gearWeightKg?: number;
  footSize?: number;
  lastLevel?: ExpertiseLevel;
  lastTerrain?: TerrainPreset;
  turnCount: number;
}

function norm(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function toRedirectCard(p: SmartProduct): ProductRedirectCard {
  const tagline =
    p.dna.archetype === "pro-tech-bike"
      ? "Gravel alu / fourche carbone • SRAM Apex 1×12v"
      : p.dna.archetype === "outdoor-basecamp"
        ? "Montage 15 s • Fresh&Black 99 % obscurité"
        : "Lot de 3 paires coton bouclette • 4,76/5";
  return {
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    price: p.price,
    tagline,
    image: p.variants[0]?.images[0],
  };
}

/**
 * Extracts persisted user profile details (height, weight, shoe size, level)
 * across previous user messages in `history` so multi-turn follow-ups retain full context.
 */
export function extractConversationMemory(
  history: CopilotHistoryTurn[] = []
): ConversationMemory {
  const userTurns = history.filter((t) => t.role === "user");
  const memory: ConversationMemory = { turnCount: userTurns.length };

  for (const turn of userTurns) {
    const t = turn.content;
    const nt = norm(t);

    // Height: 1m78, 1.78m, 178 cm
    const mMatch = t.match(/\b1\s*(?:m|[.,])\s*(\d{1,2})\b/i);
    if (mMatch) {
      const f = mMatch[1];
      const h = 100 + (f.length === 1 ? Number(f) * 10 : Number(f));
      if (h >= 135 && h <= 215) memory.heightCm = h;
    } else {
      const cmMatch = t.match(/\b(1[4-9]\d|2[0-1]\d)\s*cm\b/i);
      if (cmMatch) memory.heightCm = Number(cmMatch[1]);
    }

    // Gear weight
    const gearMatch = nt.match(
      /(\d{1,2})\s*kg\s*(?:de\s*)?(?:sacoches?|bagages?|chargement|matos|bivouac)/i
    );
    if (gearMatch) memory.gearWeightKg = Number(gearMatch[1]);

    // Rider weight
    const cleaned = gearMatch ? nt.replace(gearMatch[0], " ") : nt;
    const kgMatch = cleaned.match(/\b(\d{2,3})\s*kg\b/i);
    if (kgMatch) {
      const w = Number(kgMatch[1]);
      if (w >= 38 && w <= 165) memory.riderWeightKg = w;
    }

    // Shoe size
    const shoeMatch = nt.match(/(?:pointure|chausse|taille|du)\s*(3[5-9]|4[0-6])\b/i);
    if (shoeMatch) memory.footSize = Number(shoeMatch[1]);

    // Level
    if (/\b(debutant|debute|commence|novice)\b/.test(nt)) {
      memory.lastLevel = "beginner";
    } else if (/\b(expert|competition|confirme|pro)\b/.test(nt)) {
      memory.lastLevel = "expert";
    } else if (/\b(intermediaire|regulier)\b/.test(nt)) {
      memory.lastLevel = "intermediate";
    }
  }

  return memory;
}

/**
 * Detects when the user asks to navigate/redirect to another Decathlon product
 * (explicit request or asking about another sport in our catalog).
 */
export function tryProductRedirect(
  currentProduct: SmartProduct,
  cleanMessage: string
): ConversationalResult | null {
  const n = norm(cleanMessage);

  // Don't hijack comparison queries — handle those in Decathlon knowledge
  const isCompare = /\b(compar|difference|versus|\bvs\b|catalogue|tous les produits|quels produits)\b/.test(
    n
  );
  if (isCompare) return null;

  const bikeProd = SMART_PRODUCTS.find((p) => p.dna.archetype === "pro-tech-bike");
  const socksProd = SMART_PRODUCTS.find((p) => p.dna.archetype === "essential-textile");
  const tentProd = SMART_PRODUCTS.find((p) => p.dna.archetype === "outdoor-basecamp");

  const asksBike = /\b(velo|gravel|van\s*rysel|cyclisme|bicyclette|pedaler)\b/.test(n);
  const asksSocks = /\b(chaussette|chaussettes|tennis|badminton|padel|artengo|rs\s*100)\b/.test(n);
  const asksTent = /\b(tente|quechua|camping|bivouac|festival|fresh\s*&?\s*black|2\s*seconds|camper|dormir\s+dehors)\b/.test(
    n
  );

  let target: SmartProduct | undefined;
  if (asksTent && currentProduct.dna.archetype !== "outdoor-basecamp") {
    target = tentProd;
  } else if (asksSocks && currentProduct.dna.archetype !== "essential-textile") {
    target = socksProd;
  } else if (asksBike && currentProduct.dna.archetype !== "pro-tech-bike") {
    target = bikeProd;
  }

  if (!target) return null;

  const actions: CopilotUIAction[] = [
    {
      type: "SWITCH_PRODUCT",
      value: target.slug,
      label: `Redirection vers ${target.brand} — ${target.natureLabel}`,
    },
  ];

  const followUps =
    target.dna.archetype === "outdoor-basecamp"
      ? [
          "Est-ce qu'elle tient sous un orage et vent fort ?",
          "Combien de secondes pour la monter et la replier ?",
          "Quel est le prix en Seconde Vie ?",
        ]
      : target.dna.archetype === "essential-textile"
        ? [
            "Je chausse du 42, combien de lots me conseilles-tu ?",
            "Quel est l'impact carbone exact de ces chaussettes ?",
            "Sont-elles adaptées à un marathon ?",
          ]
        : [
            "Je fais 1m78 et 76 kg, quelle taille de cadre choisir ?",
            "Est-ce adapté au bikepacking sous la pluie ?",
            "Quels sont les services Atelier Decathlon inclus ?",
          ];

  return {
    reply: `Avec plaisir ! Je vous redirige immédiatement vers la fiche **${target.name}** (${target.brand}) à **${target.price.toFixed(2).replace(".", ",")} €** — son interface complète vient de se métamorphoser en mode **${target.dna.layoutModeLabel}**.\n\nJe conserve tout le fil de notre conversation : posez-moi vos questions sur la taille, l'usage terrain, les avis ou la disponibilité en magasin !`,
    actions,
    redirects: [toRedirectCard(target)],
    followUps,
  };
}

/**
 * Handles Decathlon.fr store knowledge, policies, catalog discovery, greetings,
 * price/financing, delivery/Click&Collect, returns 365j, Atelier, colors, reviews, and comparisons.
 */
export function tryDecathlonStoreIntent(
  product: SmartProduct,
  req: CopilotRequestPayload,
  cleanMessage: string,
  memory: ConversationMemory
): ConversationalResult | null {
  const n = norm(cleanMessage);
  const actions: CopilotUIAction[] = [];

  // 1. Greetings / Help / Catalog Discovery
  const isGreetingOnly =
    /^(bonjour|bonsoir|salut|coucou|hello|hey|hi|yo|salam)\b/.test(n) &&
    n.length < 48;
  const asksCatalog =
    /\b(quels?\s+produits?|catalogue|liste\s+des\s+produits|tu\s+proposes?\s+quoi|que\s+peux[- ]tu|comment\s+tu\s+marches?|aide[- ]moi|redirig|autre\s+produit)\b/.test(
      n
    );

  if (isGreetingOnly || asksCatalog) {
    const others = SMART_PRODUCTS.filter((p) => p.slug !== product.slug);
    return {
      reply: `Bonjour ! Je suis votre **Coach Sportif IA Decathlon**. Vous consultez actuellement **${product.name}** (**${product.price.toFixed(2).replace(".", ",")} €**).\n\nJe peux adapter cette fiche à votre niveau, calculer votre taille exacte, répondre à vos questions sur les **services Decathlon** (livraison, retrait 1h, retours 365 jours, Ateliers, Seconde Vie) ou vous **rediriger en 1 clic** vers un autre produit ci-dessous !`,
      actions,
      redirects: [toRedirectCard(product), ...others.map(toRedirectCard)],
      followUps: [
        "Quels sont les délais de livraison et le retrait 1h ?",
        "Comment marchent les retours 365 jours et garanties ?",
        "Montre-moi la tente Quechua Fresh&Black",
      ],
    };
  }

  // 2. Thanks / Polite closing
  if (/^(merci|super|top|parfait|genial|cool|ok|d'accord|compris)\b/.test(n) && n.length < 40) {
    const memoryNote =
      memory.heightCm || memory.riderWeightKg
        ? ` (je garde bien en mémoire votre profil${memory.heightCm ? ` ${memory.heightCm} cm` : ""}${memory.riderWeightKg ? ` / ${memory.riderWeightKg} kg` : ""})`
        : "";
    return {
      reply: `Avec plaisir ! Je reste disponible${memoryNote}. Souhaitez-vous vérifier la disponibilité en magasin, explorer la **Seconde Vie** ou basculer vers un autre équipement Decathlon ?`,
      actions,
      followUps: [
        "Est-ce disponible en magasin aujourd'hui ?",
        "Voir l'estimation Seconde Vie & garantie",
        "Comparer nos produits Decathlon",
      ],
    };
  }

  // 3. Product Comparison
  if (/\b(compar|difference|versus|\bvs\b)\b/.test(n)) {
    return {
      reply: `Voici un aperçu rapide de nos **3 univers Decathlon** disponibles ici — cliquez sur une carte pour basculer instantanément :\n• **Vélo Gravel Van Rysel (1 149,99 €)** : vélo gravel polyvalent cadre alu + fourche carbone, SRAM Apex 1×12v, garantie cadre à vie.\n• **Tente Quechua 2 Seconds Easy Fresh&Black (119,99 €)** : montage chrono 15 s, 99 % d'obscurité, vent 50 km/h.\n• **Chaussettes RS 100 Lot de 3 (3,99 €)** : confort coton bouclette, 4,76/5 sur 6 927 avis, ACV 1,45 kg CO2e.`,
      actions,
      redirects: SMART_PRODUCTS.map(toRedirectCard),
      followUps: [
        "Redirige-moi vers le Gravel Van Rysel",
        "Redirige-moi vers la Tente Quechua 2s",
        "Redirige-moi vers les Chaussettes RS 100",
      ],
    };
  }

  // 4. Delivery / Click & Collect 1h / Store Availability
  if (
    /\b(livraison|livrer|retrait|click|collect|magasin|boutique|stock|disponib|delai|quand|recevoir)\b/.test(
      n
    )
  ) {
    const activeVariant = product.variants[0];
    const storeCount = activeVariant?.skus.reduce(
      (max, sku) => Math.max(max, sku.availableInStores.length),
      0
    );
    const inStockSizes = activeVariant?.skus
      .filter((s) => s.availableOnline)
      .map((s) => s.sizeLabel);

    return {
      reply: `Chez **Decathlon**, vous avez 3 options rapides pour **${product.name}** :\n• **Retrait 1h gratuit en magasin (Click & Collect)** : disponible dans **${storeCount > 0 ? `${storeCount}+` : "de nombreux"} magasins Decathlon** en France.\n• **Livraison domicile / point relais** : 2 à 4 jours ouvrés${product.dna.archetype === "pro-tech-bike" ? " (pour les vélos, livraison montée à 90 % ou montage complet offert en Atelier magasin)" : ""}.\n• **Tailles en stock web** : ${inStockSizes && inStockSizes.length > 0 ? inStockSizes.join(", ") : "vérifiez le retrait magasin ou la Seconde Vie"}.`,
      actions,
      followUps: [
        "Quelle est la politique de retour Decathlon ?",
        "Peut-on payer en plusieurs fois sans frais ?",
        "Quels services Atelier sont inclus ?",
      ],
    };
  }

  // 5. Returns 365 days / Financing 3x 4x / Price / Promo
  if (
    /\b(retour|echang|rembours|365|paiement|payer|4x|3x|plusieurs\s+fois|sans\s+frais|financement|prix|combien|coute|promo|reduction|solde)\b/.test(
      n
    )
  ) {
    const promoText =
      product.previousPrice && product.discountRate
        ? ` (en promotion **-${product.discountRate} %** au lieu de ${product.previousPrice.toFixed(2).replace(".", ",")} € !)`
        : "";
    const fourX = (product.price / 4).toFixed(2).replace(".", ",");

    return {
      reply: `Voici les infos **prix & garanties Decathlon** pour **${product.name}** :\n• **Prix actuel** : **${product.price.toFixed(2).replace(".", ",")} €**${promoText}.\n• **Financement** : ${product.price >= 90 ? `éligible au **paiement 3× ou 4× sans frais** (soit **4× ${fourX} €**)` : "achat direct ou cumulable en lot économique jusqu'à -15 %"}.\n• **Retours gratuits 365 jours** : avec votre compte Decathlon, vous avez **1 an complet** pour échanger ou être remboursé en magasin ou en ligne.\n• **Offre Panoplie** : **-15 %** sur les accessoires compatibles ajoutés avec votre équipement.`,
      actions,
      followUps: [
        "Voir l'offre Seconde Vie pour payer moins cher",
        "Quels accessoires vont le mieux avec ce produit ?",
        "Est-ce disponible en retrait 1h ?",
      ],
    };
  }

  // 6. Decathlon Atelier / Warranty / Repairability / Second Life / Recycling
  if (
    /\b(atelier|repar|revision|garantie|pieces?\s+detachees?|seconde\s+vie|occasion|reprise|rachat|recyclage)\b/.test(
      n
    )
  ) {
    actions.push({
      type: "OPEN_SECOND_LIFE",
      value: true,
      label: "Ouvrir l'espace Seconde Vie & Ateliers",
    });

    const sl = product.secondLife;
    const isHygiene = sl.secondLifeStockCount === 0 || sl.secondLifePrice === 0;

    return {
      reply: `L'écosystème circulaire **Decathlon** pour **${product.name}** :\n• **Garantie** : **${sl.warrantyHeadline}**.\n• **Réparabilité** : **${sl.repairabilityScore.toFixed(1)}/10**${sl.workshopEligible ? " avec prise en charge dans tous les **Ateliers Decathlon** (dont la **révision de sécurité offerte sous 6 mois** pour les vélos !)" : ""}.\n• **Seconde Vie** : ${
        isHygiene
          ? "article textile d'hygiène non revendu d'occasion, mais **100 % collecté et recyclé** dans les bornes Decathlon en magasin."
          : `**${sl.secondLifeStockCount} modèles reconditionnés** en stock dès **${sl.secondLifePrice} €** (garantis 2 ans) et reprise estimée jusqu'à **${sl.buybackEstimates.year1} €** après 1 an !`
      }`,
      actions,
      followUps: [
        "Quels sont les avis des clients vérifiés ?",
        "Est-ce disponible en retrait 1h magasin ?",
        "Voir un autre produit Decathlon",
      ],
    };
  }

  // 7. Colors / Variants
  if (/\b(couleur|coloris|teinte|beige|noir|blanc|bleu|vert)\b/.test(n)) {
    const colorList = product.variants
      .map((v) => `**${v.colorName}** (${v.skus[0]?.price.toFixed(2).replace(".", ",")} €)`)
      .join(", ");
    return {
      reply: `**${product.name}** est disponible en **${product.variants.length} ${product.variants.length > 1 ? "coloris" : "coloris"}** : ${colorList}. Vous pouvez cliquer directement sur les pastilles couleur sous la galerie interactive pour voir le rendu instantanément !`,
      actions,
      followUps: [
        "Quelles tailles sont disponibles ?",
        "Montre-moi les avis clients",
        "Quels accessoires recommandes-tu ?",
      ],
    };
  }

  // 8. Customer Reviews summary
  if (/\b(avis|note|etoiles?|commentaires?|retours?\s+clients?|fiable)\b/.test(n)) {
    actions.push({
      type: "FILTER_REVIEWS",
      value: req.currentLevel,
      label: `Afficher les avis (${req.currentLevel === "beginner" ? "Débutant" : req.currentLevel === "expert" ? "Expert" : "Intermédiaire"})`,
    });
    const topReview = product.reviews[0];
    return {
      reply: `**${product.name}** obtient une note vérifiée de **${product.rating.toFixed(2)}/5** sur **${product.reviewCount.toLocaleString("fr-FR")} avis clients Decathlon**.\n\nCe qui ressort le plus : *« ${topReview?.title ?? "Excellent rapport qualité/prix"} »*. Je viens de filtrer la section **Avis IA** sur votre profil pour que vous voyiez en priorité les retours les plus pertinents !`,
      actions,
      followUps: [
        "Quels sont les points de vigilance honnêtes ?",
        "Quelle taille me conseilles-tu ?",
        "Voir l'offre Seconde Vie",
      ],
    };
  }

  // 9. Carbon footprint / Ecology
  if (/\b(carbone|co2|ecolo|environnement|impact|recycle|durable)\b/.test(n)) {
    const ci = product.climateImpact;
    return {
      reply: `Côté éco-conception, **${product.name}** affiche un **Éco-Score ${ci.ecoScore}** :\n• **Empreinte totale** : **${ci.totalKg.toFixed(2).replace(".", ",")} kg CO₂e**\n• **Répartition** : fabrication ${ci.productionKg.toFixed(2).replace(".", ",")} kg · transport ${ci.transportKg.toFixed(2).replace(".", ",")} kg · usage ${ci.useKg.toFixed(2).replace(".", ",")} kg${ci.recycledPercent ? `\n• **Matières recyclées** : **${ci.recycledPercent} %** intégrées à la conception` : ""}`,
      actions: [
        {
          type: "OPEN_SECOND_LIFE",
          value: true,
          label: "Voir l'indice de réparabilité & Seconde Vie",
        },
      ],
      followUps: [
        "Comment prolonger la durée de vie de ce produit ?",
        "Existe-t-il en Seconde Vie ?",
      ],
    };
  }

  // 10. Weight, Dimensions & Portability
  if (
    /\b(poids|pese|lourd|leger|dimension|encombrement|coffre|mesure|housse|volume|combien\s+pese)\b/.test(
      n
    ) &&
    !/\b(\d{2,3})\s*kg\b/.test(n)
  ) {
    if (product.dna.archetype === "pro-tech-bike") {
      return {
        reply: `Voici les **poids exacts vérifiés en atelier** pour le **${product.name}** :\n• **XS** : 10,50 kg · **S** : 10,70 kg · **M** : 10,88 kg\n• **L** : 10,95 kg · **XL** : 10,98 kg · **XXL** : 11,15 kg\n• **Charge maximale certifiée** : **${product.maxLoadKg ?? 110} kg** (cycliste + vélo + sacoches)`,
        actions: [],
        followUps: [
          "Je fais 1m78 et 76 kg, quelle taille choisir ?",
          "Quels accessoires bikepacking ajouter ?",
        ],
      };
    }
    if (product.dna.archetype === "outdoor-basecamp") {
      return {
        reply: `Voici les **dimensions et le poids** de la **${product.name}** :\n• **Poids total** : **4,7 kg** (format camping voiture, van ou festival)\n• **Housse compacte** : **59 × 20 × 20 cm** (23,6 L — bien plus facile à ranger qu'un grand disque !)\n• **Chambre intérieure** : **205 × 145 cm**, hauteur max **110 cm** (confortable pour 2 matelas)`,
        actions: [],
        followUps: [
          "Comment la monter et la replier en 15 secondes ?",
          "Quels accessoires camping conseilles-tu ?",
        ],
      };
    }
    return {
      reply: `Le lot de 3 paires **${product.name}** pèse **${product.weightLabel}** (tige mi-mollet fine, 79 % coton). Ultra-léger à glisser dans un sac de sport !`,
      actions: [],
      followUps: [
        "Comment les laver sans les abîmer ?",
        "Quelles pointures sont disponibles ?",
      ],
    };
  }

  // 11. Maintenance, Washing, Assembly & Official Manual
  if (
    /\b(laver|lavage|entretien|entretenir|nettoyer|monter|montage|replier|pliage|plier|notice|mode\s+d[' ]emploi|comment\s+installer)\b/.test(
      n
    )
  ) {
    const extraTip =
      product.dna.archetype === "outdoor-basecamp"
        ? "\n• **Montage 2 Seconds Easy** : posez au sol, tirez les 2 cordelettes latérales (15 s). Pour replier, appuyez simplement sur les 2 boutons poussoirs !"
        : product.dna.archetype === "pro-tech-bike"
          ? "\n• **Astuce Atelier** : évitez le nettoyeur haute pression sur les roulements et profitez de votre **révision de sécurité offerte sous 6 mois** en Atelier Decathlon."
          : "\n• **Astuce textile** : effectuez un premier lavage à 40 °C avant la première utilisation pour fixer la fibre coton.";

    return {
      reply: `Voici les **conseils officiels Decathlon** pour **${product.name}** :\n• **Entretien** : ${product.maintenanceAdvice}${extraTip}${product.noticeUrl ? "\n• **Notice complète** : accessible directement dans le bloc Atelier de cette fiche." : ""}`,
      actions: [],
      followUps: [
        "Quelle est la garantie sur ce produit ?",
        "Quels sont les avis des clients ?",
      ],
    };
  }

  // 12. Contextual Accessories / Panoplie -15%
  if (
    /\b(accessoire|accessoires|panoplie|completer|acheter\s+avec|indispensable|pedale|pedales|casque|sacoche|matelas|lampe|duvet)\b/.test(
      n
    )
  ) {
    const topAcc = product.accessories.slice(0, 3);
    const listLines = topAcc
      .map((a) => {
        const promoPrice = (a.price * (1 - a.packDiscountPercent / 100))
          .toFixed(2)
          .replace(".", ",");
        return `• **${a.name}** (${a.brand}) : **${promoPrice} €** en pack (-${a.packDiscountPercent} %) — ${a.reason}`;
      })
      .join("\n");

    return {
      reply: `Voici les **accessoires les plus utiles** avec **${product.name}** (avec **-15 % en offre Panoplie**) :\n${listLines}\n\nVous pouvez les cocher directement dans le bloc **Panoplie** sur la fiche pour calculer votre total remisé !`,
      actions: [],
      followUps: [
        "Peut-on payer en plusieurs fois sans frais ?",
        "Est-ce disponible en retrait 1h magasin ?",
      ],
    };
  }

  // 13. Memory / Profile Recap
  if (/\b(tu\s+te\s+souviens|mon\s+profil|recap|resume\s+mon|qu[' ]as[- ]tu\s+retenu)\b/.test(n)) {
    const items: string[] = [
      `• **Produit consulté** : **${product.name}**`,
      `• **Niveau d'affichage** : **${req.currentLevel === "beginner" ? "Débutant" : req.currentLevel === "expert" ? "Expert" : "Intermédiaire"}**`,
    ];
    if (memory.heightCm) items.push(`• **Votre taille mémorisée** : **${memory.heightCm} cm**`);
    if (memory.riderWeightKg) items.push(`• **Votre poids mémorisé** : **${memory.riderWeightKg} kg**`);
    if (memory.gearWeightKg) items.push(`• **Bagages / chargement** : **${memory.gearWeightKg} kg**`);
    if (memory.footSize) items.push(`• **Pointure mémorisée** : **${memory.footSize}**`);
    if (req.selectedSize) items.push(`• **Taille active sur la fiche** : **${req.selectedSize}**`);

    return {
      reply: `Bien sûr, voici le **récapitulatif de votre contexte** que je garde en mémoire :\n${items.join("\n")}\n\nSi vous changez de produit ou précisez un détail (ex. budget, météo, terrain), je continue sur cette base !`,
      actions: [],
      followUps: getDefaultFollowUps(product),
    };
  }

  return null;
}

export function getDefaultFollowUps(product: SmartProduct): string[] {
  if (product.dna.archetype === "pro-tech-bike") {
    return [
      "Et avec 12 kg de sacoches en plus ?",
      "Quels sont les services Atelier et retours 365j ?",
      "Montre-moi la tente Quechua pour le bivouac",
    ];
  }
  if (product.dna.archetype === "outdoor-basecamp") {
    return [
      "Quelles sont les conditions de livraison & retrait 1h ?",
      "Combien vaut-elle en reprise Seconde Vie ?",
      "Montre-moi le vélo Gravel Van Rysel",
    ];
  }
  return [
    "Quelles couleurs et pointures sont dispo ?",
    "Quel est l'impact carbone exact ?",
    "Montre-moi la tente Quechua 2s",
  ];
}
