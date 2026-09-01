export type Mode = "gel" | "drink" | "hydration";
export type Unit = "ml" | "oz";
export type RatioPreset = "modern" | "classic" | "equal" | "sucrose" | "custom";
export type GelStyle = "simple" | "pectin" | "hydrogel";
export type SodiumPreset = "none" | "light" | "moderate" | "heavy" | "custom";
export type SodiumBasis = "container" | "liter";
export type SodiumSource = "citrate" | "salt";
export type FlavorPreset =
  | "none"
  | "lime"
  | "lemonGinger"
  | "mocha"
  | "berryLemon"
  | "orange"
  | "cola"
  | "bouillon"
  | "custom";

export const OZ_TO_ML = 29.5735;

export const modeDetails: Record<
  Mode,
  {
    label: string;
    description: string;
    heading: string;
    summary: string;
    subheading: string;
    recipeSubheading: string;
    volumeLabel: string;
    carbLabel: string;
    sodiumBasis: SodiumBasis;
    volumeMl: number;
    carbs: number;
  }
> = {
  gel: {
    label: "Gel Flask",
    description: "Concentrated carbs",
    heading: "Build The Flask",
    summary:
      "Size a concentrated carbohydrate gel to your flask, ratio, sodium choice, flavor, and texture.",
    subheading: "A compact gel recipe for soft flasks and concentrated fueling.",
    recipeSubheading: "Weigh ingredients, dissolve with warm water, cool, and flask.",
    volumeLabel: "Flask volume",
    carbLabel: "Target carbs per flask",
    sodiumBasis: "container",
    volumeMl: 150,
    carbs: 90,
  },
  drink: {
    label: "Drink Bottle",
    description: "Carbs + sodium",
    heading: "Build The Bottle",
    summary:
      "Create a fuel bottle with carbohydrate and sodium targets matched to bottle volume.",
    subheading: "A drinkable mix for bottles used during endurance sessions.",
    recipeSubheading: "Add powders to the bottle, top with water, shake, and chill if useful.",
    volumeLabel: "Bottle volume",
    carbLabel: "Target carbs per bottle",
    sodiumBasis: "liter",
    volumeMl: 750,
    carbs: 60,
  },
  hydration: {
    label: "Hydration Only",
    description: "No-carb electrolyte bottle",
    heading: "Build Hydration",
    summary:
      "Create a no-carb electrolyte bottle using sodium concentration and container volume.",
    subheading: "A no-carb bottle for hydration-focused endurance use.",
    recipeSubheading: "Add sodium source, top with water, shake until dissolved.",
    volumeLabel: "Bottle volume",
    carbLabel: "Target carbs",
    sodiumBasis: "liter",
    volumeMl: 750,
    carbs: 0,
  },
};

export const ratioDetails: Record<
  RatioPreset,
  { label: string; short: string; note: string }
> = {
  modern: {
    label: "Modern high-carb",
    short: "1:0.8 glucose:fructose",
    note: "About 56% maltodextrin and 44% fructose. Best fit for trained guts and higher hourly carb targets.",
  },
  classic: {
    label: "Classic",
    short: "2:1 maltodextrin:fructose",
    note: "About 67% maltodextrin and 33% fructose. A conservative older DIY gel pattern.",
  },
  equal: {
    label: "Equal split",
    short: "1:1 maltodextrin:fructose",
    note: "Simple, but sweeter and often harder to tolerate at very high intakes.",
  },
  sucrose: {
    label: "Pantry mode",
    short: "table sugar only",
    note: "Sucrose is effectively half glucose and half fructose after digestion. Cheap, sweet, and less ideal for very concentrated mixes.",
  },
  custom: {
    label: "Custom",
    short: "your ratio",
    note: "Set maltodextrin and fructose parts directly.",
  },
};

export const flavorPresets: Record<
  FlavorPreset,
  { label: string; fluidMl: number; carbs: number; note: string }
> = {
  none: {
    label: "None",
    fluidMl: 0,
    carbs: 0,
    note: "No flavor add-in selected.",
  },
  lime: {
    label: "Lime Citrus",
    fluidMl: 15,
    carbs: 1,
    note: "Lime juice or lime powder plus citric acid. Good for gels and bottles.",
  },
  lemonGinger: {
    label: "Lemon Ginger",
    fluidMl: 15,
    carbs: 1,
    note: "Lemon plus ginger for a sharper palate reset during longer efforts.",
  },
  mocha: {
    label: "Mocha Coffee",
    fluidMl: 60,
    carbs: 0,
    note: "Coffee or espresso plus cocoa. Count caffeine separately if using strong coffee.",
  },
  berryLemon: {
    label: "Berry Lemon",
    fluidMl: 15,
    carbs: 8,
    note: "Jam, berry syrup, or berry powder with lemon. Caloric versions reduce added carb powder.",
  },
  orange: {
    label: "Orange Citrus",
    fluidMl: 30,
    carbs: 3,
    note: "Orange juice or orange flavor with citric acid. Bright but more liquid than powder flavoring.",
  },
  cola: {
    label: "Cola",
    fluidMl: 0,
    carbs: 0,
    note: "Cola flavoring is useful for variety. Add caffeine separately if needed.",
  },
  bouillon: {
    label: "Savory Bouillon",
    fluidMl: 0,
    carbs: 0,
    note: "A savory option for long bottle-based efforts. Best in drink or hydration modes.",
  },
  custom: {
    label: "Custom",
    fluidMl: 0,
    carbs: 0,
    note: "Enter the liquid volume and carbohydrate contribution for your flavor add-in.",
  },
};

export const sodiumPerContainerPresets: Record<SodiumPreset, number> = {
  none: 0,
  light: 200,
  moderate: 400,
  heavy: 800,
  custom: 400,
};

export const sodiumPerLiterPresets: Record<SodiumPreset, number> = {
  none: 0,
  light: 300,
  moderate: 600,
  heavy: 900,
  custom: 600,
};

export type RecipeInput = {
  mode: Mode;
  unit: Unit;
  volume: number;
  totalCarbs: number;
  ratioPreset: RatioPreset;
  mdParts: number;
  fructoseParts: number;
  gelStyle: GelStyle;
  sodiumBasis: SodiumBasis;
  sodiumPreset: SodiumPreset;
  customSodium: number;
  sodiumSource: SodiumSource;
  flavorPreset: FlavorPreset;
  customFlavorFluidMl: number;
  customFlavorCarbs: number;
  caffeineEnabled: boolean;
  caffeineMg: number;
};

export type RecipeResult = ReturnType<typeof calculateRecipe>;

export function round(value: number, decimals = 1) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function formatGrams(value: number) {
  if (value === 0) return "0 g";
  if (value < 10) return `${round(value, 1)} g`;
  return `${Math.round(value)} g`;
}

export function formatMl(value: number) {
  return `${Math.round(value)} ml`;
}

export function formatVolume(valueMl: number, unit: Unit) {
  if (unit === "oz") {
    return `${round(valueMl / OZ_TO_ML, 1)} fl oz`;
  }

  return formatMl(valueMl);
}

function gelConcentrationLabel(carbPerMl: number) {
  if (carbPerMl < 0.4) return "Drink-like";
  if (carbPerMl < 0.7) return "Thin syrup";
  if (carbPerMl <= 1) return "Concentrated gel";
  return "Very concentrated";
}

function drinkStrengthLabel(carbPercent: number) {
  if (carbPercent === 0) return "No carb";
  if (carbPercent < 4) return "Light";
  if (carbPercent <= 8) return "Standard";
  if (carbPercent <= 12) return "Strong";
  return "Concentrated";
}

function getFlavor(input: RecipeInput) {
  const preset = flavorPresets[input.flavorPreset];
  if (input.flavorPreset === "custom") {
    return {
      label: "Custom flavor",
      fluidMl: Math.max(0, input.customFlavorFluidMl),
      carbs: input.mode === "hydration" ? 0 : Math.max(0, input.customFlavorCarbs),
      note: preset.note,
    };
  }

  return {
    ...preset,
    carbs: input.mode === "hydration" ? 0 : preset.carbs,
  };
}

function getSodiumMg(input: RecipeInput, volumeMl: number) {
  const presetMap =
    input.sodiumBasis === "liter"
      ? sodiumPerLiterPresets
      : sodiumPerContainerPresets;
  const presetValue =
    input.sodiumPreset === "custom"
      ? Math.max(0, input.customSodium)
      : presetMap[input.sodiumPreset];

  return input.sodiumBasis === "liter"
    ? presetValue * (volumeMl / 1000)
    : presetValue;
}

function calculateCarbs(input: RecipeInput, powderCarbs: number) {
  let maltodextrin = 0;
  let fructose = 0;
  let sucrose = 0;

  if (input.mode === "hydration" || powderCarbs === 0) {
    return { maltodextrin, fructose, sucrose };
  }

  if (input.ratioPreset === "modern") {
    maltodextrin = powderCarbs * (1 / 1.8);
    fructose = powderCarbs * (0.8 / 1.8);
  } else if (input.ratioPreset === "classic") {
    maltodextrin = powderCarbs * (2 / 3);
    fructose = powderCarbs * (1 / 3);
  } else if (input.ratioPreset === "equal") {
    maltodextrin = powderCarbs * 0.5;
    fructose = powderCarbs * 0.5;
  } else if (input.ratioPreset === "sucrose") {
    sucrose = powderCarbs;
  } else {
    const partsTotal = Math.max(0.1, input.mdParts + input.fructoseParts);
    maltodextrin = (powderCarbs * input.mdParts) / partsTotal;
    fructose = (powderCarbs * input.fructoseParts) / partsTotal;
  }

  return { maltodextrin, fructose, sucrose };
}

export function calculateRecipe(input: RecipeInput) {
  const volumeMl = input.unit === "oz" ? input.volume * OZ_TO_ML : input.volume;
  const flavor = getFlavor(input);
  const totalCarbs = input.mode === "hydration" ? 0 : Math.max(0, input.totalCarbs);
  const flavorCarbs = Math.min(flavor.carbs, totalCarbs);
  const powderCarbs = Math.max(0, totalCarbs - flavorCarbs);
  const carbs = calculateCarbs(input, powderCarbs);
  const sodiumMg = getSodiumMg(input, volumeMl);
  const sodiumGrams = sodiumMg / 1000;
  const sodiumSourceGrams =
    input.sodiumSource === "salt" ? sodiumGrams / 0.393 : sodiumGrams / 0.234;
  const sodiumSourceName =
    input.sodiumSource === "salt" ? "Table salt" : "Sodium citrate";
  const caffeineGrams = input.caffeineEnabled
    ? Math.max(0, input.caffeineMg) / 1000
    : 0;
  const sodiumMgPerLiter = volumeMl > 0 ? (sodiumMg / volumeMl) * 1000 : 0;
  const carbPercent = volumeMl > 0 ? (totalCarbs / volumeMl) * 100 : 0;
  const carbPerMl = volumeMl > 0 ? totalCarbs / volumeMl : 0;

  let pectin = 0;
  let sodiumAlginate = 0;
  let waterMl = Math.max(0, volumeMl - flavor.fluidMl);
  let tooConcentrated = false;
  let flavorOverflow = flavor.fluidMl > volumeMl;

  if (input.mode === "gel") {
    const firstDryDisplacementMl = powderCarbs * 0.62 + sodiumSourceGrams * 0.55;
    const minimumWaterMl = totalCarbs * 0.25;
    const firstWaterMl = Math.max(minimumWaterMl, volumeMl - firstDryDisplacementMl);
    const firstWeightEstimate =
      totalCarbs + firstWaterMl + sodiumSourceGrams + caffeineGrams + flavor.fluidMl;

    if (input.gelStyle === "pectin") {
      pectin = firstWeightEstimate * 0.006;
    }

    if (input.gelStyle === "hydrogel") {
      const totalHydrocolloid = firstWeightEstimate * 0.01;
      pectin = totalHydrocolloid * 0.5;
      sodiumAlginate = totalHydrocolloid * 0.5;
    }

    const dryDisplacementMl =
      powderCarbs * 0.62 +
      sodiumSourceGrams * 0.55 +
      pectin * 0.7 +
      sodiumAlginate * 0.7;
    const carrierFluidMl = volumeMl - dryDisplacementMl;
    tooConcentrated = carrierFluidMl < minimumWaterMl;
    const totalFluidMl = tooConcentrated ? minimumWaterMl : carrierFluidMl;
    flavorOverflow = flavor.fluidMl > totalFluidMl;
    waterMl = Math.max(0, totalFluidMl - flavor.fluidMl);
  }

  return {
    volumeMl,
    totalCarbs,
    powderCarbs,
    flavor,
    flavorCarbs,
    flavorFluidMl: flavor.fluidMl,
    ...carbs,
    sodiumMg,
    sodiumMgPerLiter,
    sodiumSourceGrams,
    sodiumSourceName,
    pectin,
    sodiumAlginate,
    caffeineGrams,
    waterMl,
    carbPerMl,
    carbPerOz: volumeMl > 0 ? totalCarbs / (volumeMl / OZ_TO_ML) : 0,
    carbsPer10Ml: carbPerMl * 10,
    carbPercent,
    drinkStrength: drinkStrengthLabel(carbPercent),
    estimatedServings: totalCarbs / 30,
    tooConcentrated,
    flavorOverflow,
    gelConcentration: gelConcentrationLabel(carbPerMl),
  };
}

export function copyRecipe(input: RecipeInput, recipe: RecipeResult) {
  const carbLines =
    input.mode === "hydration"
      ? ["Carbohydrate: none"]
      : recipe.sucrose > 0
        ? [`Table sugar / sucrose: ${formatGrams(recipe.sucrose)}`]
        : [
            `Maltodextrin: ${formatGrams(recipe.maltodextrin)}`,
            `Fructose: ${formatGrams(recipe.fructose)}`,
          ];

  return [
    "Endurance Mix Builder recipe",
    `Mode: ${modeDetails[input.mode].label}`,
    `Container: ${formatVolume(recipe.volumeMl, input.unit)}`,
    input.mode !== "hydration"
      ? `Total carbohydrate: ${Math.round(recipe.totalCarbs)} g`
      : "",
    ...carbLines,
    input.flavorPreset !== "none"
      ? `${recipe.flavor.label}: ${recipe.flavorFluidMl > 0 ? formatVolume(recipe.flavorFluidMl, input.unit) : "to taste"}${recipe.flavorCarbs > 0 ? `, ${round(recipe.flavorCarbs, 1)} g carbs` : ""}`
      : "",
    input.mode === "gel"
      ? `Plain water: ${formatVolume(recipe.waterMl, input.unit)}`
      : `Plain water: about ${formatVolume(recipe.waterMl, input.unit)}, then top to ${formatVolume(recipe.volumeMl, input.unit)}`,
    recipe.sodiumSourceGrams > 0
      ? `${recipe.sodiumSourceName}: ${formatGrams(recipe.sodiumSourceGrams)} (${Math.round(recipe.sodiumMg)} mg sodium, ${Math.round(recipe.sodiumMgPerLiter)} mg/L)`
      : "Sodium source: none",
    recipe.pectin > 0 ? `Pectin: ${formatGrams(recipe.pectin)}` : "",
    recipe.sodiumAlginate > 0
      ? `Sodium alginate: ${formatGrams(recipe.sodiumAlginate)}`
      : "",
    recipe.caffeineGrams > 0
      ? `Caffeine: ${Math.round(recipe.caffeineGrams * 1000)} mg`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}
