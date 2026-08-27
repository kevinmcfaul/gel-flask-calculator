const OZ_TO_ML = 29.5735;

const modeDetails = {
  gel: {
    heading: "Build The Flask",
    summary:
      "Size a concentrated carbohydrate gel to your flask, ratio, sodium choice, and texture.",
    subheading: "A compact gel recipe for soft flasks and concentrated fueling.",
    recipeSubheading: "Weigh ingredients, dissolve with warm water, cool, and flask.",
    volumeLabel: "Flask volume",
    carbLabel: "Target carbs per flask",
    sodiumBasis: "container",
    volumeMl: 150,
    carbs: 90,
  },
  drink: {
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

const sodiumPerContainerPresets = {
  none: 0,
  light: 200,
  moderate: 400,
  heavy: 800,
  custom: 400,
};

const sodiumPerLiterPresets = {
  none: 0,
  light: 300,
  moderate: 600,
  heavy: 900,
  custom: 600,
};

const ratioDetails = {
  modern:
    "About 56% maltodextrin and 44% fructose. Best fit for trained guts and higher hourly carb targets.",
  classic:
    "About 67% maltodextrin and 33% fructose. A conservative older DIY gel pattern.",
  equal:
    "Simple, but sweeter and often harder to tolerate at very high intakes.",
  sucrose:
    "Sucrose is effectively half glucose and half fructose after digestion. Cheap, sweet, and less ideal for very concentrated mixes.",
  custom: "Set maltodextrin and fructose parts directly.",
};

const state = {
  mode: "gel",
  unit: "ml",
  volume: 150,
  totalCarbs: 90,
  ratioPreset: "modern",
  mdParts: 1,
  fructoseParts: 0.8,
  gelStyle: "simple",
  sodiumBasis: "container",
  sodiumPreset: "moderate",
  customSodium: 400,
  sodiumSource: "citrate",
  caffeineEnabled: false,
  caffeineMg: 50,
};

const $ = (id) => document.getElementById(id);

function round(value, decimals = 1) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function formatGrams(value) {
  if (value === 0) return "0 g";
  if (value < 10) return `${round(value, 1)} g`;
  return `${Math.round(value)} g`;
}

function formatMl(value) {
  return `${Math.round(value)} ml`;
}

function gelConcentrationLabel(carbPerMl) {
  if (carbPerMl < 0.4) return "Drink-like";
  if (carbPerMl < 0.7) return "Thin syrup";
  if (carbPerMl <= 1) return "Concentrated gel";
  return "Very concentrated";
}

function drinkStrengthLabel(carbPercent) {
  if (carbPercent === 0) return "No carb";
  if (carbPercent < 4) return "Light";
  if (carbPercent <= 8) return "Standard";
  if (carbPercent <= 12) return "Strong";
  return "Concentrated";
}

function sodiumPresetMap() {
  return state.sodiumBasis === "liter"
    ? sodiumPerLiterPresets
    : sodiumPerContainerPresets;
}

function getVolumeMl() {
  return state.unit === "oz" ? state.volume * OZ_TO_ML : state.volume;
}

function getSodiumMg(volumeMl) {
  const presetValue =
    state.sodiumPreset === "custom"
      ? Math.max(0, state.customSodium)
      : sodiumPresetMap()[state.sodiumPreset];

  return state.sodiumBasis === "liter"
    ? presetValue * (volumeMl / 1000)
    : presetValue;
}

function calculateCarbs(totalCarbs) {
  let maltodextrin = 0;
  let fructose = 0;
  let sucrose = 0;

  if (state.mode === "hydration" || totalCarbs === 0) {
    return { maltodextrin, fructose, sucrose };
  }

  if (state.ratioPreset === "modern") {
    maltodextrin = totalCarbs * (1 / 1.8);
    fructose = totalCarbs * (0.8 / 1.8);
  } else if (state.ratioPreset === "classic") {
    maltodextrin = totalCarbs * (2 / 3);
    fructose = totalCarbs * (1 / 3);
  } else if (state.ratioPreset === "equal") {
    maltodextrin = totalCarbs * 0.5;
    fructose = totalCarbs * 0.5;
  } else if (state.ratioPreset === "sucrose") {
    sucrose = totalCarbs;
  } else {
    const partsTotal = Math.max(0.1, state.mdParts + state.fructoseParts);
    maltodextrin = (totalCarbs * state.mdParts) / partsTotal;
    fructose = (totalCarbs * state.fructoseParts) / partsTotal;
  }

  return { maltodextrin, fructose, sucrose };
}

function calculateRecipe() {
  const volumeMl = getVolumeMl();
  const totalCarbs = state.mode === "hydration" ? 0 : Math.max(0, state.totalCarbs);
  const carbs = calculateCarbs(totalCarbs);
  const sodiumMg = getSodiumMg(volumeMl);
  const sodiumGrams = sodiumMg / 1000;
  const sodiumSourceGrams =
    state.sodiumSource === "salt" ? sodiumGrams / 0.393 : sodiumGrams / 0.234;
  const sodiumSourceName =
    state.sodiumSource === "salt" ? "Table salt" : "Sodium citrate";
  const caffeineGrams = state.caffeineEnabled ? Math.max(0, state.caffeineMg) / 1000 : 0;
  const sodiumMgPerLiter = volumeMl > 0 ? (sodiumMg / volumeMl) * 1000 : 0;
  const carbPercent = volumeMl > 0 ? (totalCarbs / volumeMl) * 100 : 0;
  const carbPerMl = volumeMl > 0 ? totalCarbs / volumeMl : 0;

  let pectin = 0;
  let sodiumAlginate = 0;
  let waterMl = volumeMl;
  let tooConcentrated = false;

  if (state.mode === "gel") {
    const firstDryDisplacementMl = totalCarbs * 0.62 + sodiumSourceGrams * 0.55;
    const minimumWaterMl = totalCarbs * 0.25;
    const firstWaterMl = Math.max(minimumWaterMl, volumeMl - firstDryDisplacementMl);
    const firstWeightEstimate =
      totalCarbs + firstWaterMl + sodiumSourceGrams + caffeineGrams;

    if (state.gelStyle === "pectin") {
      pectin = firstWeightEstimate * 0.006;
    }
    if (state.gelStyle === "hydrogel") {
      const totalHydrocolloid = firstWeightEstimate * 0.01;
      pectin = totalHydrocolloid * 0.5;
      sodiumAlginate = totalHydrocolloid * 0.5;
    }

    const dryDisplacementMl =
      totalCarbs * 0.62 +
      sodiumSourceGrams * 0.55 +
      pectin * 0.7 +
      sodiumAlginate * 0.7;
    const rawWaterMl = volumeMl - dryDisplacementMl;
    tooConcentrated = rawWaterMl < minimumWaterMl;
    waterMl = tooConcentrated ? minimumWaterMl : rawWaterMl;
  }

  return {
    volumeMl,
    totalCarbs,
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
    gelConcentration: gelConcentrationLabel(carbPerMl),
  };
}

function recipeLine(name, value, detail) {
  return `
    <div class="recipe-line">
      <div>
        <span>${name}</span>
        <small>${detail}</small>
      </div>
      <strong>${value}</strong>
    </div>
  `;
}

function copyText(recipe) {
  const carbLines =
    state.mode === "hydration"
      ? ["Carbohydrate: none"]
      : recipe.sucrose > 0
        ? [`Table sugar / sucrose: ${formatGrams(recipe.sucrose)}`]
        : [
            `Maltodextrin: ${formatGrams(recipe.maltodextrin)}`,
            `Fructose: ${formatGrams(recipe.fructose)}`,
          ];

  return [
    "Endurance Mix Builder recipe",
    `Mode: ${modeDetails[state.mode].heading.replace("Build ", "")}`,
    `Container: ${Math.round(recipe.volumeMl)} ml (${round(recipe.volumeMl / OZ_TO_ML, 1)} fl oz)`,
    state.mode !== "hydration" ? `Total carbohydrate: ${Math.round(recipe.totalCarbs)} g` : "",
    ...carbLines,
    state.mode === "gel" ? `Water: ${formatMl(recipe.waterMl)}` : `Top with water to ${Math.round(recipe.volumeMl)} ml`,
    recipe.sodiumSourceGrams > 0
      ? `${recipe.sodiumSourceName}: ${formatGrams(recipe.sodiumSourceGrams)} (${Math.round(recipe.sodiumMg)} mg sodium, ${Math.round(recipe.sodiumMgPerLiter)} mg/L)`
      : "Sodium source: none",
    recipe.pectin > 0 ? `Pectin: ${formatGrams(recipe.pectin)}` : "",
    recipe.sodiumAlginate > 0 ? `Sodium alginate: ${formatGrams(recipe.sodiumAlginate)}` : "",
    recipe.caffeineGrams > 0 ? `Caffeine: ${Math.round(recipe.caffeineGrams * 1000)} mg` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function renderSodiumOptions() {
  const options =
    state.sodiumBasis === "liter"
      ? [
          ["none", "None"],
          ["light", "Light: 300 mg/L"],
          ["moderate", "Moderate: 600 mg/L"],
          ["heavy", "Heavy: 900 mg/L"],
          ["custom", "Custom mg/L"],
        ]
      : [
          ["none", "None"],
          ["light", "Light: 200 mg"],
          ["moderate", "Moderate: 400 mg"],
          ["heavy", "Heavy: 800 mg"],
          ["custom", "Custom mg"],
        ];

  $("sodium").innerHTML = options
    .map(
      ([value, label]) =>
        `<option value="${value}" ${state.sodiumPreset === value ? "selected" : ""}>${label}</option>`,
    )
    .join("");
}

function renderPresets() {
  let presets;
  if (state.unit === "oz") {
    presets = state.mode === "gel" ? [5, 8, 16] : [16, 20, 24];
  } else {
    presets = state.mode === "gel" ? [150, 250, 500] : [500, 650, 750];
  }

  $("presets").innerHTML = presets
    .map(
      (preset) => `
        <button type="button" data-preset="${preset}" class="${state.volume === preset ? "selected" : ""}">
          ${preset} ${state.unit === "ml" ? "ml" : "oz"}
        </button>
      `,
    )
    .join("");
}

function setMode(nextMode) {
  if (nextMode === state.mode) return;
  state.mode = nextMode;
  const detail = modeDetails[nextMode];
  state.sodiumBasis = detail.sodiumBasis;
  state.volume = state.unit === "ml" ? detail.volumeMl : round(detail.volumeMl / OZ_TO_ML, 1);
  state.totalCarbs = detail.carbs;
  state.sodiumPreset = nextMode === "gel" ? "moderate" : "moderate";
  state.customSodium = state.sodiumBasis === "liter" ? 600 : 400;
  $("volume").value = state.volume;
  $("carbs").value = state.totalCarbs;
  $("carbs-number").value = state.totalCarbs;
  $("custom-sodium").value = state.customSodium;
  syncButtons("[data-mode]", "mode", nextMode);
  syncButtons("[data-sodium-basis]", "sodiumBasis", state.sodiumBasis);
  render();
}

function syncButtons(selector, key, activeValue) {
  document.querySelectorAll(selector).forEach((button) => {
    button.classList.toggle("active", button.dataset[key] === activeValue);
  });
}

function renderModeText(recipe) {
  const detail = modeDetails[state.mode];
  $("mode-summary").textContent = detail.summary;
  $("input-heading").textContent = detail.heading;
  $("input-subheading").textContent = detail.subheading;
  $("recipe-subheading").textContent = detail.recipeSubheading;
  $("volume-label").textContent = detail.volumeLabel;
  $("carb-label").textContent = detail.carbLabel;
  $("stat-carb-label").textContent = state.mode === "hydration" ? "carbs" : "carbs";
  $("stat-texture-label").textContent = state.mode === "gel" ? "texture" : "strength";
  $("recipe-heading").textContent =
    state.mode === "gel"
      ? "Your Gel Recipe"
      : state.mode === "drink"
        ? "Your Bottle Recipe"
        : "Your Hydration Recipe";
  $("sodium-basis-note").textContent =
    state.sodiumBasis === "liter"
      ? "Bottle recipes are usually easier to scale by sodium concentration."
      : "Gel recipes usually think in total sodium per flask.";

  $("info-one-title").textContent =
    state.mode === "hydration" ? "Sodium By Liter" : "How The Ratios Read";
  $("info-one-body").textContent =
    state.mode === "hydration"
      ? "Hydration-only bottles use sodium concentration first. Choose mg/L, then the app converts that into grams of sodium citrate or table salt for your bottle size."
      : "The modern preset is written as glucose-type carb to fructose: 1:0.8. In ingredient terms, that is about 1.25:1 maltodextrin:fructose. The classic preset is a simpler 2:1 maltodextrin:fructose split.";
  $("info-two-title").textContent =
    state.mode === "gel" ? "Mixing Notes" : "Drink Strength";
  $("info-two-body").textContent =
    state.mode === "gel"
      ? "Warm the water, add powders gradually, stir until smooth, then cool before filling. Final volume varies by ingredient brand, trapped air, and mixing method."
      : "Fuel bottles are easier to judge by carbohydrate concentration: light under 4%, standard 4-8%, strong 8-12%, and concentrated above 12%.";

  $("stat-texture").textContent =
    state.mode === "gel" ? recipe.gelConcentration : recipe.drinkStrength;
}

function renderControls(recipe) {
  document.querySelectorAll(".carb-control").forEach((item) => {
    item.hidden = state.mode === "hydration";
  });
  document.querySelectorAll(".gel-control").forEach((item) => {
    item.hidden = state.mode !== "gel";
  });
  document.querySelectorAll(".caffeine-control").forEach((item) => {
    item.hidden = state.mode === "hydration" || (item.id === "caffeine-group" && !state.caffeineEnabled);
  });

  $("custom-ratio").hidden = state.ratioPreset !== "custom";
  $("custom-sodium").hidden = state.sodiumPreset !== "custom";
  $("custom-sodium").setAttribute(
    "aria-label",
    state.sodiumBasis === "liter" ? "Custom sodium in milligrams per liter" : "Custom sodium in milligrams",
  );
  $("sodium-select-label").textContent =
    state.sodiumBasis === "liter" ? "Sodium concentration" : "Sodium";
  $("carb-display").textContent = `${Math.round(recipe.totalCarbs)} g`;
  $("carb-density-display").textContent =
    state.mode === "drink"
      ? `${round(recipe.carbPercent, 1)}% drink strength`
      : `${round(recipe.carbPerOz, 1)} g/fl oz`;
  $("ratio-note").textContent = ratioDetails[state.ratioPreset];
  $("warning").classList.toggle("visible", recipe.tooConcentrated || recipe.carbPercent > 12);
  $("warning").textContent =
    state.mode === "gel" && recipe.tooConcentrated
      ? "This target is likely too concentrated for the selected flask. The water amount below uses the minimum mixing estimate and may exceed the flask once fully blended."
      : "This bottle is above 12% carbohydrate. It may behave more like concentrated fuel than a drinkable sports bottle.";

  renderSodiumOptions();
  renderPresets();
}

function renderRecipe(recipe) {
  const carbLines =
    state.mode === "hydration"
      ? recipeLine("Carbohydrate", "None", "Hydration-only mode")
      : recipe.sucrose > 0
        ? recipeLine("Table sugar / sucrose", formatGrams(recipe.sucrose), "Pantry carbohydrate source")
        : [
            recipeLine("Maltodextrin", formatGrams(recipe.maltodextrin), "Glucose-pathway carbohydrate"),
            recipeLine("Fructose", formatGrams(recipe.fructose), "Second transport pathway"),
          ].join("");

  const waterLine =
    state.mode === "gel"
      ? recipeLine("Water", formatMl(recipe.waterMl), "Estimated to fit final flask volume")
      : recipeLine("Water", `to ${Math.round(recipe.volumeMl)} ml`, "Fill bottle to final volume");

  $("recipe-list").innerHTML =
    carbLines +
    waterLine +
    recipeLine(
      recipe.sodiumSourceName,
      formatGrams(recipe.sodiumSourceGrams),
      `${Math.round(recipe.sodiumMg)} mg sodium, ${Math.round(recipe.sodiumMgPerLiter)} mg/L`,
    ) +
    (recipe.pectin > 0 ? recipeLine("Pectin", formatGrams(recipe.pectin), "Texture and gel structure") : "") +
    (recipe.sodiumAlginate > 0
      ? recipeLine("Sodium alginate", formatGrams(recipe.sodiumAlginate), "Hydrogel-inspired matrix")
      : "") +
    (recipe.caffeineGrams > 0
      ? recipeLine("Caffeine", `${Math.round(recipe.caffeineGrams * 1000)} mg`, "Optional stimulant")
      : "");
}

function renderMetrics(recipe) {
  if (state.mode === "hydration") {
    $("metric-one").textContent = `${Math.round(recipe.sodiumMg)} mg`;
    $("metric-one-label").textContent = "Sodium per bottle";
    $("metric-two").textContent = `${Math.round(recipe.sodiumMgPerLiter)} mg/L`;
    $("metric-two-label").textContent = "Sodium concentration";
    $("metric-three").textContent = formatGrams(recipe.sodiumSourceGrams);
    $("metric-three-label").textContent = recipe.sodiumSourceName;
    $("metric-four").textContent = "0 g";
    $("metric-four-label").textContent = "Carbohydrate";
    return;
  }

  if (state.mode === "drink") {
    $("metric-one").textContent = `${round(recipe.carbPercent, 1)}%`;
    $("metric-one-label").textContent = "Drink strength";
    $("metric-two").textContent = `${Math.round(recipe.sodiumMgPerLiter)} mg/L`;
    $("metric-two-label").textContent = "Sodium concentration";
    $("metric-three").textContent = `${round(recipe.carbsPer10Ml, 1)} g`;
    $("metric-three-label").textContent = "Carbs per 10 ml";
    $("metric-four").textContent = `${round(recipe.estimatedServings, 1)}x`;
    $("metric-four-label").textContent = "30 g servings";
    return;
  }

  $("metric-one").textContent = `${round(recipe.carbPerMl, 2)} g`;
  $("metric-one-label").textContent = "Carbs per ml";
  $("metric-two").textContent = `${round(recipe.carbPerOz, 1)} g`;
  $("metric-two-label").textContent = "Carbs per fl oz";
  $("metric-three").textContent = `${Math.round(recipe.sodiumMgPerLiter)} mg/L`;
  $("metric-three-label").textContent = "Sodium concentration";
  $("metric-four").textContent = `${round(recipe.estimatedServings, 1)}x`;
  $("metric-four-label").textContent = "30 g servings";
}

function renderGuidance(recipe) {
  if (state.mode === "hydration") {
    $("guidance-note").textContent =
      "Hydration-only bottles are for electrolyte support during activity. Sodium needs vary with heat, sweat rate, duration, and what else you are eating or drinking.";
    return;
  }

  if (state.mode === "drink") {
    $("guidance-note").textContent =
      recipe.carbPercent > 12
        ? "This is a concentrated fuel bottle. Consider sipping with extra water or lowering the carb target if you want a standard drink."
        : "Drink bottles are easiest to test by strength: standard sports drink range is roughly 4-8%, while stronger bottles can work when practiced in training.";
    return;
  }

  $("guidance-note").textContent =
    "Chase each 25-30 g of carbohydrate with plain water. Concentrated gels are designed to be taken with fluid.";
}

function render() {
  const recipe = calculateRecipe();
  $("stat-carbs").textContent =
    state.mode === "hydration" ? "0 g" : `${Math.round(recipe.totalCarbs)} g`;
  $("stat-volume").textContent = `${Math.round(recipe.volumeMl)} ml`;
  renderModeText(recipe);
  renderControls(recipe);
  renderRecipe(recipe);
  renderMetrics(recipe);
  renderGuidance(recipe);
  window.currentRecipe = recipe;
}

document.querySelectorAll("[data-mode]").forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

document.querySelectorAll("[data-unit]").forEach((button) => {
  button.addEventListener("click", () => {
    const nextUnit = button.dataset.unit;
    if (nextUnit === state.unit) return;
    state.volume =
      nextUnit === "ml"
        ? Math.round(state.volume * OZ_TO_ML)
        : round(state.volume / OZ_TO_ML, 1);
    state.unit = nextUnit;
    $("volume").value = state.volume;
    $("volume").step = state.unit === "ml" ? "5" : "0.5";
    $("volume-unit-label").textContent = state.unit === "ml" ? "ml" : "fl oz";
    syncButtons("[data-unit]", "unit", nextUnit);
    render();
  });
});

document.querySelectorAll("[data-sodium-basis]").forEach((button) => {
  button.addEventListener("click", () => {
    state.sodiumBasis = button.dataset.sodiumBasis;
    state.customSodium = state.sodiumBasis === "liter" ? 600 : 400;
    $("custom-sodium").value = state.customSodium;
    syncButtons("[data-sodium-basis]", "sodiumBasis", state.sodiumBasis);
    render();
  });
});

document.querySelectorAll("[data-sodium-source]").forEach((button) => {
  button.addEventListener("click", () => {
    state.sodiumSource = button.dataset.sodiumSource;
    syncButtons("[data-sodium-source]", "sodiumSource", state.sodiumSource);
    render();
  });
});

$("presets").addEventListener("click", (event) => {
  if (!event.target.matches("[data-preset]")) return;
  state.volume = Number(event.target.dataset.preset);
  $("volume").value = state.volume;
  render();
});

$("volume").addEventListener("input", (event) => {
  state.volume = Number(event.target.value);
  render();
});

$("carbs").addEventListener("input", (event) => {
  state.totalCarbs = Number(event.target.value);
  $("carbs-number").value = state.totalCarbs;
  render();
});

$("carbs-number").addEventListener("input", (event) => {
  state.totalCarbs = Number(event.target.value);
  $("carbs").value = Math.min(250, Math.max(0, state.totalCarbs));
  render();
});

$("ratio").addEventListener("change", (event) => {
  state.ratioPreset = event.target.value;
  render();
});

$("md-parts").addEventListener("input", (event) => {
  state.mdParts = Number(event.target.value);
  render();
});

$("fructose-parts").addEventListener("input", (event) => {
  state.fructoseParts = Number(event.target.value);
  render();
});

$("gel-style").addEventListener("change", (event) => {
  state.gelStyle = event.target.value;
  render();
});

$("sodium").addEventListener("change", (event) => {
  state.sodiumPreset = event.target.value;
  render();
});

$("custom-sodium").addEventListener("input", (event) => {
  state.customSodium = Number(event.target.value);
  render();
});

$("caffeine").addEventListener("change", (event) => {
  state.caffeineEnabled = event.target.checked;
  render();
});

$("caffeine-mg").addEventListener("input", (event) => {
  state.caffeineMg = Number(event.target.value);
  render();
});

$("copy-button").addEventListener("click", async () => {
  const button = $("copy-button");
  await navigator.clipboard.writeText(copyText(window.currentRecipe));
  button.textContent = "Copied";
  window.setTimeout(() => {
    button.textContent = "Copy recipe";
  }, 1800);
});

render();
