"use client";

import { useMemo, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  type FlavorPreset,
  type GelStyle,
  type Mode,
  type RatioPreset,
  type RecipeInput,
  type RecipeResult,
  type SodiumBasis,
  type SodiumPreset,
  type SodiumSource,
  type Unit,
  OZ_TO_ML,
  calculateRecipe,
  copyRecipe,
  flavorPresets,
  formatGrams,
  formatVolume,
  modeDetails,
  ratioDetails,
  round,
  sodiumPerContainerPresets,
  sodiumPerLiterPresets,
} from "@/lib/calculations";
import { cn } from "@/lib/utils";

const modes: Mode[] = ["gel", "drink", "hydration"];
const ratioPresets: RatioPreset[] = ["modern", "classic", "equal", "sucrose", "custom"];
const flavorOptions: FlavorPreset[] = [
  "none",
  "lime",
  "lemonGinger",
  "mocha",
  "berryLemon",
  "orange",
  "cola",
  "bouillon",
  "custom",
];

function initialState(): RecipeInput {
  return {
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
    flavorPreset: "none",
    customFlavorFluidMl: 0,
    customFlavorCarbs: 0,
    caffeineEnabled: false,
    caffeineMg: 50,
  };
}

export default function Home() {
  const [input, setInput] = useState<RecipeInput>(initialState);
  const [copied, setCopied] = useState(false);
  const recipe = useMemo(() => calculateRecipe(input), [input]);
  const detail = modeDetails[input.mode];

  function update(patch: Partial<RecipeInput>) {
    setInput((current) => ({ ...current, ...patch }));
  }

  function setMode(mode: Mode) {
    const modeDetail = modeDetails[mode];
    setInput((current) => ({
      ...current,
      mode,
      sodiumBasis: modeDetail.sodiumBasis,
      volume:
        current.unit === "ml"
          ? modeDetail.volumeMl
          : round(modeDetail.volumeMl / OZ_TO_ML, 1),
      totalCarbs: modeDetail.carbs,
      customSodium: modeDetail.sodiumBasis === "liter" ? 600 : 400,
    }));
  }

  function setUnit(unit: Unit) {
    setInput((current) => {
      if (current.unit === unit) return current;
      return {
        ...current,
        unit,
        volume:
          unit === "ml"
            ? Math.round(current.volume * OZ_TO_ML)
            : round(current.volume / OZ_TO_ML, 1),
      };
    });
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(copyRecipe(input, recipe));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex w-[min(1180px,calc(100%-32px))] flex-col gap-5 py-8 md:py-10">
        <header className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase text-primary">
              Endurance fueling and hydration calculator
            </p>
            <h1 className="max-w-4xl text-4xl font-black tracking-normal sm:text-6xl">
              Endurance Mix Builder
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
              {detail.summary}
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-3 lg:w-[430px]">
            <Stat value={`${Math.round(recipe.totalCarbs)} g`} label="carbs" />
            <Stat value={formatVolume(recipe.volumeMl, input.unit)} label="container" />
            <Stat
              value={input.mode === "gel" ? recipe.gelConcentration : recipe.drinkStrength}
              label={input.mode === "gel" ? "texture" : "strength"}
            />
          </div>
        </header>

        <nav
          className="flex flex-wrap gap-2 rounded-lg border bg-card/70 p-2"
          aria-label="Page sections"
        >
          {["About", "Methodology", "References", "Privacy", "Contact"].map(
            (section) => (
              <a
                key={section}
                className="inline-flex h-9 items-center rounded-md px-3 text-sm font-medium no-underline hover:bg-accent hover:text-accent-foreground"
                href={`#${section.toLowerCase()}`}
              >
                {section}
              </a>
            ),
          )}
        </nav>

        <div className="grid gap-2 md:grid-cols-3" aria-label="Mix mode">
          {modes.map((mode) => (
            <Button
              key={mode}
              type="button"
              variant={input.mode === mode ? "secondary" : "outline"}
              className={cn(
                "h-auto justify-start rounded-lg p-4 text-left",
                input.mode === mode && "border-primary/30 bg-primary/10",
              )}
              onClick={() => setMode(mode)}
            >
              <span>
                <span className="block font-bold">{modeDetails[mode].label}</span>
                <span className="block text-xs font-medium text-muted-foreground">
                  {modeDetails[mode].description}
                </span>
              </span>
            </Button>
          ))}
        </div>

        <section className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <Card>
            <CardHeader>
              <CardTitle>{detail.heading}</CardTitle>
              <CardDescription>{detail.subheading}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <Control label="Container unit">
                <div className="grid grid-cols-2 rounded-md border bg-muted p-1">
                  {(["ml", "oz"] as Unit[]).map((unit) => (
                    <Button
                      key={unit}
                      type="button"
                      variant={input.unit === unit ? "secondary" : "ghost"}
                      onClick={() => setUnit(unit)}
                    >
                      {unit === "ml" ? "ml" : "fl oz"}
                    </Button>
                  ))}
                </div>
              </Control>

              <Control label={detail.volumeLabel} htmlFor="volume">
                <div className="grid grid-cols-[1fr_auto] overflow-hidden rounded-md border bg-background">
                  <Input
                    id="volume"
                    type="number"
                    min={1}
                    step={input.unit === "ml" ? 5 : 0.5}
                    value={input.volume}
                    onChange={(event) => update({ volume: Number(event.target.value) })}
                    className="rounded-none border-0 shadow-none"
                  />
                  <span className="grid min-w-20 place-items-center border-l text-sm font-semibold text-muted-foreground">
                    {input.unit === "ml" ? "ml" : "fl oz"}
                  </span>
                </div>
                <PresetButtons input={input} update={update} />
              </Control>

              {input.mode !== "hydration" && (
                <>
                  <Control label={detail.carbLabel} htmlFor="carbs">
                    <div className="flex items-center justify-between gap-4">
                      <strong className="text-3xl">{Math.round(input.totalCarbs)} g</strong>
                      <span className="text-sm text-muted-foreground">
                        {input.mode === "drink"
                          ? `${round(recipe.carbPercent, 1)}% drink strength`
                          : densityText(recipe, input.unit)}
                      </span>
                    </div>
                    <Input
                      id="carbs"
                      type="range"
                      min={0}
                      max={250}
                      step={5}
                      value={input.totalCarbs}
                      onChange={(event) =>
                        update({ totalCarbs: Number(event.target.value) })
                      }
                    />
                    <Input
                      aria-label="Target carbohydrates in grams"
                      type="number"
                      min={0}
                      value={input.totalCarbs}
                      onChange={(event) =>
                        update({ totalCarbs: Number(event.target.value) })
                      }
                      className="max-w-36"
                    />
                  </Control>

                  <Control label="Carbohydrate ratio" htmlFor="ratio">
                    <Select
                      id="ratio"
                      value={input.ratioPreset}
                      onChange={(event) =>
                        update({ ratioPreset: event.target.value as RatioPreset })
                      }
                    >
                      {ratioPresets.map((preset) => (
                        <option key={preset} value={preset}>
                          {ratioDetails[preset].label}: {ratioDetails[preset].short}
                        </option>
                      ))}
                    </Select>
                    <p className="text-sm leading-6 text-muted-foreground">
                      {ratioDetails[input.ratioPreset].note}
                    </p>
                    {input.ratioPreset === "custom" && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Control label="Maltodextrin parts" htmlFor="md-parts">
                          <Input
                            id="md-parts"
                            type="number"
                            min={0.1}
                            step={0.1}
                            value={input.mdParts}
                            onChange={(event) =>
                              update({ mdParts: Number(event.target.value) })
                            }
                          />
                        </Control>
                        <Control label="Fructose parts" htmlFor="fructose-parts">
                          <Input
                            id="fructose-parts"
                            type="number"
                            min={0.1}
                            step={0.1}
                            value={input.fructoseParts}
                            onChange={(event) =>
                              update({ fructoseParts: Number(event.target.value) })
                            }
                          />
                        </Control>
                      </div>
                    )}
                  </Control>
                </>
              )}

              {input.mode === "gel" && (
                <Control label="Gel style" htmlFor="gel-style">
                  <Select
                    id="gel-style"
                    value={input.gelStyle}
                    onChange={(event) =>
                      update({ gelStyle: event.target.value as GelStyle })
                    }
                  >
                    <option value="simple">Simple syrup</option>
                    <option value="pectin">Pectin gel</option>
                    <option value="hydrogel">Hydrogel-inspired</option>
                  </Select>
                </Control>
              )}

              <Control label="Sodium target">
                <div className="grid grid-cols-2 rounded-md border bg-muted p-1">
                  {(["container", "liter"] as SodiumBasis[]).map((basis) => (
                    <Button
                      key={basis}
                      type="button"
                      variant={input.sodiumBasis === basis ? "secondary" : "ghost"}
                      onClick={() =>
                        update({
                          sodiumBasis: basis,
                          customSodium: basis === "liter" ? 600 : 400,
                        })
                      }
                    >
                      {basis === "container" ? "Per container" : "mg/L"}
                    </Button>
                  ))}
                </div>
                <p className="text-sm leading-6 text-muted-foreground">
                  {input.sodiumBasis === "liter"
                    ? "Bottle recipes are usually easier to scale by sodium concentration."
                    : "Gel recipes usually think in total sodium per flask."}
                </p>
              </Control>

              <div className="grid gap-4 sm:grid-cols-2">
                <Control
                  label={input.sodiumBasis === "liter" ? "Sodium concentration" : "Sodium"}
                  htmlFor="sodium"
                >
                  <Select
                    id="sodium"
                    value={input.sodiumPreset}
                    onChange={(event) =>
                      update({ sodiumPreset: event.target.value as SodiumPreset })
                    }
                  >
                    <SodiumOptions basis={input.sodiumBasis} />
                  </Select>
                  {input.sodiumPreset === "custom" && (
                    <Input
                      aria-label={
                        input.sodiumBasis === "liter"
                          ? "Custom sodium in milligrams per liter"
                          : "Custom sodium in milligrams"
                      }
                      type="number"
                      min={0}
                      value={input.customSodium}
                      onChange={(event) =>
                        update({ customSodium: Number(event.target.value) })
                      }
                      className="max-w-36"
                    />
                  )}
                </Control>

                <Control label="Sodium source">
                  <div className="grid grid-cols-2 rounded-md border bg-muted p-1">
                    {(["citrate", "salt"] as SodiumSource[]).map((source) => (
                      <Button
                        key={source}
                        type="button"
                        variant={input.sodiumSource === source ? "secondary" : "ghost"}
                        onClick={() => update({ sodiumSource: source })}
                      >
                        {source === "citrate" ? "Citrate" : "Salt"}
                      </Button>
                    ))}
                  </div>
                </Control>
              </div>

              <Control label="Optional flavor add-in" htmlFor="flavor">
                <Select
                  id="flavor"
                  value={input.flavorPreset}
                  onChange={(event) => {
                    const flavorPreset = event.target.value as FlavorPreset;
                    const preset = flavorPresets[flavorPreset];
                    update({
                      flavorPreset,
                      customFlavorFluidMl:
                        flavorPreset === "custom"
                          ? input.customFlavorFluidMl
                          : preset.fluidMl,
                      customFlavorCarbs:
                        flavorPreset === "custom"
                          ? input.customFlavorCarbs
                          : preset.carbs,
                    });
                  }}
                >
                  {flavorOptions.map((preset) => (
                    <option key={preset} value={preset}>
                      {flavorPresets[preset].label}
                    </option>
                  ))}
                </Select>
                <p className="text-sm leading-6 text-muted-foreground">
                  {recipe.flavor.note}
                </p>
                {input.flavorPreset === "custom" && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Control
                      label={`Flavor liquid ${input.unit === "ml" ? "ml" : "fl oz"}`}
                      htmlFor="flavor-fluid"
                    >
                      <Input
                        id="flavor-fluid"
                        type="number"
                        min={0}
                        step={input.unit === "ml" ? 1 : 0.1}
                        value={
                          input.unit === "ml"
                            ? input.customFlavorFluidMl
                            : round(input.customFlavorFluidMl / OZ_TO_ML, 1)
                        }
                        onChange={(event) =>
                          update({
                            customFlavorFluidMl:
                              input.unit === "ml"
                                ? Number(event.target.value)
                                : Number(event.target.value) * OZ_TO_ML,
                          })
                        }
                      />
                    </Control>
                    <Control label="Flavor carbs g" htmlFor="flavor-carbs">
                      <Input
                        id="flavor-carbs"
                        type="number"
                        min={0}
                        value={input.customFlavorCarbs}
                        onChange={(event) =>
                          update({ customFlavorCarbs: Number(event.target.value) })
                        }
                      />
                    </Control>
                  </div>
                )}
              </Control>

              {input.mode !== "hydration" && (
                <>
                  <Separator />
                  <div className="flex items-center justify-between gap-4">
                    <Label htmlFor="caffeine">Add caffeine</Label>
                    <Switch
                      id="caffeine"
                      checked={input.caffeineEnabled}
                      onChange={(event) =>
                        update({ caffeineEnabled: event.target.checked })
                      }
                    />
                  </div>
                  {input.caffeineEnabled && (
                    <Control label="Caffeine per container" htmlFor="caffeine-mg">
                      <div className="grid grid-cols-[1fr_auto] overflow-hidden rounded-md border bg-background">
                        <Input
                          id="caffeine-mg"
                          type="number"
                          min={0}
                          value={input.caffeineMg}
                          onChange={(event) =>
                            update({ caffeineMg: Number(event.target.value) })
                          }
                          className="rounded-none border-0 shadow-none"
                        />
                        <span className="grid min-w-16 place-items-center border-l text-sm font-semibold text-muted-foreground">
                          mg
                        </span>
                      </div>
                    </Control>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <RecipeCard
            input={input}
            recipe={recipe}
            copied={copied}
            onCopy={handleCopy}
          />
        </section>

        <InfoPanels mode={input.mode} />
        <SupportSections />
        <Evidence />
      </div>
    </main>
  );
}

function Control({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}

function PresetButtons({
  input,
  update,
}: {
  input: RecipeInput;
  update: (patch: Partial<RecipeInput>) => void;
}) {
  const presets =
    input.unit === "oz"
      ? input.mode === "gel"
        ? [5, 8, 16]
        : [16, 20, 24]
      : input.mode === "gel"
        ? [150, 250, 500]
        : [500, 650, 750];

  return (
    <div className="grid grid-cols-3 gap-2">
      {presets.map((preset) => (
        <Button
          key={preset}
          type="button"
          variant={input.volume === preset ? "secondary" : "outline"}
          onClick={() => update({ volume: preset })}
        >
          {preset} {input.unit === "ml" ? "ml" : "oz"}
        </Button>
      ))}
    </div>
  );
}

function SodiumOptions({ basis }: { basis: SodiumBasis }) {
  const labels =
    basis === "liter"
      ? {
          none: "None",
          light: "Light: 300 mg/L",
          moderate: "Moderate: 600 mg/L",
          heavy: "Heavy: 900 mg/L",
          custom: "Custom mg/L",
        }
      : {
          none: "None",
          light: "Light: 200 mg",
          moderate: "Moderate: 400 mg",
          heavy: "Heavy: 800 mg",
          custom: "Custom mg",
        };

  const source = basis === "liter" ? sodiumPerLiterPresets : sodiumPerContainerPresets;

  return Object.keys(source).map((preset) => (
    <option key={preset} value={preset}>
      {labels[preset as SodiumPreset]}
    </option>
  ));
}

function RecipeCard({
  input,
  recipe,
  copied,
  onCopy,
}: {
  input: RecipeInput;
  recipe: RecipeResult;
  copied: boolean;
  onCopy: () => void;
}) {
  const warning = recipe.flavorOverflow
    ? "The selected flavor liquid is larger than the available fluid room. Reduce the flavor amount, lower the carb target, or use a larger container."
    : input.mode === "gel" && recipe.tooConcentrated
      ? "This target is likely too concentrated for the selected flask. The water amount below uses the minimum mixing estimate and may exceed the flask once fully blended."
      : input.mode === "drink" && recipe.carbPercent > 12
        ? "This bottle is above 12% carbohydrate. It may behave more like concentrated fuel than a drinkable sports bottle."
        : "";

  return (
    <Card className="lg:sticky lg:top-5">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>
              {input.mode === "gel"
                ? "Your Gel Recipe"
                : input.mode === "drink"
                  ? "Your Bottle Recipe"
                  : "Your Hydration Recipe"}
            </CardTitle>
            <CardDescription>{modeDetails[input.mode].recipeSubheading}</CardDescription>
          </div>
          <Badge>{input.mode === "gel" ? recipe.gelConcentration : recipe.drinkStrength}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {warning && <Alert className="border-warning/40 bg-warning/10 text-warning">{warning}</Alert>}
        <div className="space-y-2">
          <CarbLines input={input} recipe={recipe} />
          {input.flavorPreset !== "none" && (
            <RecipeLine
              name={recipe.flavor.label}
              value={
                recipe.flavorFluidMl > 0
                  ? formatVolume(recipe.flavorFluidMl, input.unit)
                  : "to taste"
              }
              detail={
                recipe.flavorCarbs > 0
                  ? `${round(recipe.flavorCarbs, 1)} g carbs counted toward target`
                  : "Flavor volume counted toward final mix"
              }
            />
          )}
          <RecipeLine
            name={input.mode === "gel" ? "Plain water" : "Plain water"}
            value={
              input.mode === "gel"
                ? formatVolume(recipe.waterMl, input.unit)
                : `${formatVolume(recipe.waterMl, input.unit)} plus top-up`
            }
            detail={
              input.mode === "gel"
                ? "Adjusted for flavor liquid"
                : "Add flavor first, then top to final volume"
            }
          />
          <RecipeLine
            name={recipe.sodiumSourceName}
            value={formatGrams(recipe.sodiumSourceGrams)}
            detail={`${Math.round(recipe.sodiumMg)} mg sodium, ${Math.round(recipe.sodiumMgPerLiter)} mg/L`}
          />
          {recipe.pectin > 0 && (
            <RecipeLine
              name="Pectin"
              value={formatGrams(recipe.pectin)}
              detail="Texture and gel structure"
            />
          )}
          {recipe.sodiumAlginate > 0 && (
            <RecipeLine
              name="Sodium alginate"
              value={formatGrams(recipe.sodiumAlginate)}
              detail="Hydrogel-inspired matrix"
            />
          )}
          {recipe.caffeineGrams > 0 && (
            <RecipeLine
              name="Caffeine"
              value={`${Math.round(recipe.caffeineGrams * 1000)} mg`}
              detail="Optional stimulant"
            />
          )}
        </div>
        <Button className="w-full" type="button" onClick={onCopy}>
          {copied ? "Copied" : "Copy recipe"}
        </Button>
        <Metrics input={input} recipe={recipe} />
        <Alert className="border-primary/20 bg-primary/10 text-primary">
          {guidanceText(input, recipe)}
        </Alert>
      </CardContent>
    </Card>
  );
}

function CarbLines({
  input,
  recipe,
}: {
  input: RecipeInput;
  recipe: RecipeResult;
}) {
  if (input.mode === "hydration") {
    return <RecipeLine name="Carbohydrate" value="None" detail="Hydration-only mode" />;
  }

  if (recipe.sucrose > 0) {
    return (
      <RecipeLine
        name="Table sugar / sucrose"
        value={formatGrams(recipe.sucrose)}
        detail="Pantry carbohydrate source"
      />
    );
  }

  return (
    <>
      <RecipeLine
        name="Maltodextrin"
        value={formatGrams(recipe.maltodextrin)}
        detail="Glucose-pathway carbohydrate"
      />
      <RecipeLine
        name="Fructose"
        value={formatGrams(recipe.fructose)}
        detail="Second transport pathway"
      />
    </>
  );
}

function RecipeLine({
  name,
  value,
  detail,
}: {
  name: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="grid min-h-[72px] grid-cols-[1fr_auto] items-center gap-4 rounded-lg border bg-background p-4 max-sm:grid-cols-1">
      <div>
        <span className="block font-semibold">{name}</span>
        <small className="text-sm text-muted-foreground">{detail}</small>
      </div>
      <strong className="font-mono text-xl">{value}</strong>
    </div>
  );
}

function Metrics({ input, recipe }: { input: RecipeInput; recipe: RecipeResult }) {
  const metrics =
    input.mode === "hydration"
      ? [
          [`${Math.round(recipe.sodiumMg)} mg`, "Sodium per bottle"],
          [`${Math.round(recipe.sodiumMgPerLiter)} mg/L`, "Sodium concentration"],
          [formatGrams(recipe.sodiumSourceGrams), recipe.sodiumSourceName],
          ["0 g", "Carbohydrate"],
        ]
      : input.mode === "drink"
        ? [
            [`${round(recipe.carbPercent, 1)}%`, "Drink strength"],
            [`${Math.round(recipe.sodiumMgPerLiter)} mg/L`, "Sodium concentration"],
            densityMetric(recipe, input.unit),
            [`${round(recipe.estimatedServings, 1)}x`, "30 g servings"],
          ]
        : [
            densityMetric(recipe, input.unit),
            [formatVolume(recipe.waterMl, input.unit), "Plain water"],
            [`${Math.round(recipe.sodiumMgPerLiter)} mg/L`, "Sodium concentration"],
            [`${round(recipe.estimatedServings, 1)}x`, "30 g servings"],
          ];

  return (
    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(([value, label]) => (
        <Stat key={label} value={value} label={label} />
      ))}
    </div>
  );
}

function densityText(recipe: RecipeResult, unit: Unit) {
  return unit === "ml"
    ? `${round(recipe.carbPerMl, 2)} g/ml`
    : `${round(recipe.carbPerOz, 1)} g/fl oz`;
}

function densityMetric(recipe: RecipeResult, unit: Unit): [string, string] {
  return unit === "ml"
    ? [`${round(recipe.carbPerMl, 2)} g`, "Carbs per ml"]
    : [`${round(recipe.carbPerOz, 1)} g`, "Carbs per fl oz"];
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="min-h-[72px] rounded-lg border bg-card/70 p-3">
      <span className="block font-bold leading-tight">{value}</span>
      <small className="text-xs text-muted-foreground">{label}</small>
    </div>
  );
}

function InfoPanels({ mode }: { mode: Mode }) {
  return (
    <section className="grid gap-3 md:grid-cols-3" aria-label="Ratio and evidence notes">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {mode === "hydration" ? "Sodium By Liter" : "How The Ratios Read"}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-6 text-muted-foreground">
          {mode === "hydration"
            ? "Hydration-only bottles use sodium concentration first. Choose mg/L, then the app converts that into grams of sodium citrate or table salt for your bottle size."
            : "The modern preset is written as glucose-type carb to fructose: 1:0.8. In ingredient terms, that is about 1.25:1 maltodextrin:fructose. The classic preset is a simpler 2:1 maltodextrin:fructose split."}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {mode === "gel" ? "Mixing Notes" : "Drink Strength"}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-6 text-muted-foreground">
          {mode === "gel"
            ? "Warm the water, add powders gradually, stir until smooth, then cool before filling. Final volume varies by ingredient brand, trapped air, and mixing method."
            : "Fuel bottles are easier to judge by carbohydrate concentration: light under 4%, standard 4-8%, strong 8-12%, and concentrated above 12%."}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Training Caveats</CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-6 text-muted-foreground">
          Test in training, build high carb intakes gradually, and adjust sodium to
          heat, sweat rate, and tolerance. Medical conditions deserve advice from a
          clinician or sports dietitian.
        </CardContent>
      </Card>
    </section>
  );
}

function Evidence() {
  return (
    <Card>
      <CardContent className="pt-6">
        <details>
          <summary className="cursor-pointer font-bold">Evidence and references</summary>
          <ul className="mt-4 grid gap-2 pl-5 text-sm leading-6 text-muted-foreground">
            <li>
              Jeukendrup 2014 carbohydrate intake guidelines:{" "}
              <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4008807/">PMC</a>
            </li>
            <li>
              Wallis et al. 2005 maltodextrin + fructose oxidation study:{" "}
              <a href="https://pubmed.ncbi.nlm.nih.gov/15741841/">PubMed</a>
            </li>
            <li>
              O&apos;Brien &amp; Rowlands 2011 ratio comparison:{" "}
              <a href="https://journals.physiology.org/doi/abs/10.1152/ajpgi.00419.2010">
                Journal
              </a>
            </li>
            <li>
              O&apos;Brien et al. 2013 ratio and sprint performance study:{" "}
              <a href="https://pubmed.ncbi.nlm.nih.gov/23949097/">PubMed</a>
            </li>
            <li>
              Rowlands &amp; Houltham 2017 half-Ironman field study:{" "}
              <a href="https://pubmed.ncbi.nlm.nih.gov/28350714/">PubMed</a>
            </li>
            <li>
              Sutehall et al. 2020 alginate/pectin gastric emptying study:{" "}
              <a href="https://pubmed.ncbi.nlm.nih.gov/32079920/">PubMed</a>
            </li>
          </ul>
        </details>
      </CardContent>
    </Card>
  );
}

function SupportSections() {
  return (
    <section className="grid gap-3 md:grid-cols-2" aria-label="App information">
      <Card id="about">
        <CardHeader>
          <CardTitle className="text-base">About</CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-6 text-muted-foreground">
          Endurance Mix Builder helps runners, cyclists, swimmers, mountain
          bikers, and ultra-endurance athletes turn a container size into a
          practical homemade mix recipe. It is built for planning gels, fuel
          bottles, and hydration-only bottles by weight, volume, ratio, sodium,
          flavor, and texture.
        </CardContent>
      </Card>

      <Card id="methodology">
        <CardHeader>
          <CardTitle className="text-base">Methodology</CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-6 text-muted-foreground">
          The calculator uses evidence-informed carbohydrate ratio presets,
          sodium-source conversion factors, and simple displacement estimates.
          Maltodextrin and fructose are split by the selected ratio, sodium
          citrate and table salt are converted from sodium targets, and liquid
          flavor additions reduce the plain water amount so the final mix fits
          the selected container unit.
        </CardContent>
      </Card>

      <Card id="references">
        <CardHeader>
          <CardTitle className="text-base">References</CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-6 text-muted-foreground">
          The formula presets are informed by endurance nutrition research on
          multiple transportable carbohydrates, including glucose or
          maltodextrin with fructose, plus published discussion of concentrated
          carbohydrate drinks and alginate/pectin hydrogel-style mixtures. The
          detailed study links are listed in the evidence drawer below.
        </CardContent>
      </Card>

      <Card id="privacy">
        <CardHeader>
          <CardTitle className="text-base">Privacy</CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-6 text-muted-foreground">
          This calculator runs in the browser and does not require an account.
          Recipe inputs are used to update the page and copy recipes locally.
          If analytics, ads, or affiliate links are added later, this section
          should be updated to explain what third-party services are used and
          what data they may collect.
        </CardContent>
      </Card>

      <Card id="contact" className="md:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Contact</CardTitle>
        </CardHeader>
        <CardContent className="text-sm leading-6 text-muted-foreground">
          Questions, corrections, feature ideas, or recipe notes can be sent to{" "}
          <a href="mailto:EnduranceMixBuilder@gmail.com">
            EnduranceMixBuilder@gmail.com
          </a>
          .
        </CardContent>
      </Card>
    </section>
  );
}

function guidanceText(input: RecipeInput, recipe: RecipeResult) {
  if (input.mode === "hydration") {
    return "Hydration-only bottles are for electrolyte support during activity. Sodium needs vary with heat, sweat rate, duration, and what else you are eating or drinking.";
  }

  if (input.mode === "drink") {
    return recipe.carbPercent > 12
      ? "This is a concentrated fuel bottle. Consider sipping with extra water or lowering the carb target if you want a standard drink."
      : "Drink bottles are easiest to test by strength: standard sports drink range is roughly 4-8%, while stronger bottles can work when practiced in training.";
  }

  return "Chase each 25-30 g of carbohydrate with plain water. Concentrated gels are designed to be taken with fluid.";
}
