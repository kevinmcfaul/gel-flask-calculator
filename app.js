const OZ_TO_ML = 29.5735;
      const sodiumMgByPreset = {
        none: 0,
        light: 200,
        moderate: 400,
        heavy: 800,
        custom: 400,
      };
      const ratioDetails = {
        modern:
          "About 56% maltodextrin and 44% fructose. Best fit for trained guts and higher hourly carb targets.",
        classic:
          "About 67% maltodextrin and 33% fructose. A conservative older DIY gel pattern.",
        equal:
          "Simple, but sweeter and often harder to tolerate at very high intakes.",
        sucrose:
          "Sucrose is effectively half glucose and half fructose after digestion. Cheap, sweet, and less ideal for very concentrated gels.",
        custom: "Set maltodextrin and fructose parts directly.",
      };
      const state = {
        unit: "ml",
        volume: 150,
        totalCarbs: 90,
        ratioPreset: "modern",
        mdParts: 1,
        fructoseParts: 0.8,
        gelStyle: "simple",
        sodiumPreset: "moderate",
        customSodiumMg: 400,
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

      function concentrationLabel(carbPerMl) {
        if (carbPerMl < 0.4) return "Drink-like";
        if (carbPerMl < 0.7) return "Thin syrup";
        if (carbPerMl <= 1) return "Concentrated gel";
        return "Very concentrated";
      }

      function calculateRecipe() {
        const volumeMl =
          state.unit === "oz" ? state.volume * OZ_TO_ML : state.volume;
        const totalCarbs = Math.max(0, state.totalCarbs);
        let maltodextrin = 0;
        let fructose = 0;
        let sucrose = 0;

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

        const sodiumMg =
          state.sodiumPreset === "custom"
            ? Math.max(0, state.customSodiumMg)
            : sodiumMgByPreset[state.sodiumPreset];
        const sodiumGrams = sodiumMg / 1000;
        const sodiumSourceGrams =
          state.sodiumSource === "salt"
            ? sodiumGrams / 0.393
            : sodiumGrams / 0.234;
        const sodiumSourceName =
          state.sodiumSource === "salt" ? "Table salt" : "Sodium citrate";
        const caffeineGrams = state.caffeineEnabled
          ? Math.max(0, state.caffeineMg) / 1000
          : 0;

        const firstDryDisplacementMl =
          totalCarbs * 0.62 + sodiumSourceGrams * 0.55;
        const minimumWaterMl = totalCarbs * 0.25;
        const firstWaterMl = Math.max(
          minimumWaterMl,
          volumeMl - firstDryDisplacementMl,
        );
        const firstWeightEstimate =
          totalCarbs + firstWaterMl + sodiumSourceGrams + caffeineGrams;
        let pectin = 0;
        let sodiumAlginate = 0;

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
        const tooConcentrated = rawWaterMl < minimumWaterMl;
        const waterMl = tooConcentrated ? minimumWaterMl : rawWaterMl;
        const carbPerMl = totalCarbs / volumeMl;

        return {
          volumeMl,
          totalCarbs,
          maltodextrin,
          fructose,
          sucrose,
          sodiumMg,
          sodiumSourceGrams,
          sodiumSourceName,
          pectin,
          sodiumAlginate,
          caffeineGrams,
          waterMl,
          carbPerMl,
          carbPerOz: totalCarbs / (volumeMl / OZ_TO_ML),
          carbsPer10Ml: carbPerMl * 10,
          estimatedServings: totalCarbs / 30,
          tooConcentrated,
          concentration: concentrationLabel(carbPerMl),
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
          recipe.sucrose > 0
            ? [`Table sugar / sucrose: ${formatGrams(recipe.sucrose)}`]
            : [
                `Maltodextrin: ${formatGrams(recipe.maltodextrin)}`,
                `Fructose: ${formatGrams(recipe.fructose)}`,
              ];
        return [
          "Gel Flask Builder recipe",
          `Flask: ${Math.round(recipe.volumeMl)} ml (${round(recipe.volumeMl / OZ_TO_ML, 1)} fl oz)`,
          `Total carbohydrate: ${Math.round(recipe.totalCarbs)} g`,
          ...carbLines,
          `Water: ${formatMl(recipe.waterMl)}`,
          recipe.sodiumSourceGrams > 0
            ? `${recipe.sodiumSourceName}: ${formatGrams(recipe.sodiumSourceGrams)}`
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

      function renderPresets() {
        const presets = state.unit === "ml" ? [150, 250, 500] : [5, 8, 16];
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

      function render() {
        const recipe = calculateRecipe();
        $("stat-carbs").textContent = `${Math.round(recipe.totalCarbs)} g`;
        $("stat-volume").textContent = `${Math.round(recipe.volumeMl)} ml`;
        $("stat-texture").textContent = recipe.concentration;
        $("carb-display").textContent = `${Math.round(recipe.totalCarbs)} g`;
        $("carb-per-oz-display").textContent = `${round(recipe.carbPerOz, 1)} g/fl oz`;
        $("ratio-note").textContent = ratioDetails[state.ratioPreset];
        $("custom-ratio").hidden = state.ratioPreset !== "custom";
        $("custom-sodium").hidden = state.sodiumPreset !== "custom";
        $("caffeine-group").hidden = !state.caffeineEnabled;
        $("warning").classList.toggle("visible", recipe.tooConcentrated);

        const carbLines =
          recipe.sucrose > 0
            ? recipeLine(
                "Table sugar / sucrose",
                formatGrams(recipe.sucrose),
                "Pantry carbohydrate source",
              )
            : [
                recipeLine(
                  "Maltodextrin",
                  formatGrams(recipe.maltodextrin),
                  "Glucose-pathway carbohydrate",
                ),
                recipeLine(
                  "Fructose",
                  formatGrams(recipe.fructose),
                  "Second transport pathway",
                ),
              ].join("");

        $("recipe-list").innerHTML =
          carbLines +
          recipeLine(
            "Water",
            formatMl(recipe.waterMl),
            "Estimated to fit final flask volume",
          ) +
          recipeLine(
            recipe.sodiumSourceName,
            formatGrams(recipe.sodiumSourceGrams),
            `${Math.round(recipe.sodiumMg)} mg sodium`,
          ) +
          (recipe.pectin > 0
            ? recipeLine("Pectin", formatGrams(recipe.pectin), "Texture and gel structure")
            : "") +
          (recipe.sodiumAlginate > 0
            ? recipeLine(
                "Sodium alginate",
                formatGrams(recipe.sodiumAlginate),
                "Hydrogel-inspired matrix",
              )
            : "") +
          (recipe.caffeineGrams > 0
            ? recipeLine(
                "Caffeine",
                `${Math.round(recipe.caffeineGrams * 1000)} mg`,
                "Optional stimulant",
              )
            : "");

        $("metric-carb-ml").textContent = `${round(recipe.carbPerMl, 2)} g`;
        $("metric-carb-oz").textContent = `${round(recipe.carbPerOz, 1)} g`;
        $("metric-carb-10ml").textContent = `${round(recipe.carbsPer10Ml, 1)} g`;
        $("metric-servings").textContent = `${round(recipe.estimatedServings, 1)}x`;

        renderPresets();
        window.currentRecipe = recipe;
      }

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
          document
            .querySelectorAll("[data-unit]")
            .forEach((item) => item.classList.toggle("active", item === button));
          render();
        });
      });

      document.querySelectorAll("[data-sodium-source]").forEach((button) => {
        button.addEventListener("click", () => {
          state.sodiumSource = button.dataset.sodiumSource;
          document
            .querySelectorAll("[data-sodium-source]")
            .forEach((item) => item.classList.toggle("active", item === button));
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
        $("carbs").value = state.totalCarbs;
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
        state.customSodiumMg = Number(event.target.value);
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
