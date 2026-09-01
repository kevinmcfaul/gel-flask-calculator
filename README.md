# Endurance Mix Builder

A one-page endurance mix calculator built with React, TypeScript, Tailwind CSS, and shadcn-style local UI components.

## What It Builds

- Gel flasks
- Drink bottles
- Hydration-only bottles

The calculator handles carbohydrate ratios, sodium citrate or salt conversion, sodium mg/L, optional flavor add-ins, caffeine, gel texture agents, and plain water volume. Volume displays match the selected container unit.

The page also includes simple support sections for About, Methodology, References, Privacy, and Contact.

## Project Structure

- `app/page.tsx` is the main app screen.
- `lib/calculations.ts` contains the nutrition and volume calculations.
- `components/ui/` contains local shadcn-style UI primitives.
- `app/globals.css` contains theme tokens and global styling.

## Run Locally

```bash
pnpm install
pnpm run dev
```

## Build

```bash
pnpm run build
```

## Notes

This app is for endurance nutrition planning and recipe building. It is not medical advice. Test mixes in training and adjust carbohydrate and sodium targets for tolerance, heat, sweat rate, and duration.
