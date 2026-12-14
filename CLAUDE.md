@AGENTS.md

# Krushi Seva Kendra

Android app (Expo + Supabase + Razorpay) for a local agri-input shop. Farmers browse seeds, fertilisers and
pesticides, order for pickup or delivery, pay by UPI, cash or khata (shop credit), and ask the Crop Doctor.
The owner gets an owner mode to manage stock and orders. Users are farmers on cheap Android phones, often outdoors.

## Rules (non-negotiable)
- **Marathi first.** `mr` is the default and source language. Then हिंदी, then English.
- **No hard-coded UI text.** Every string goes through `useT()` with keys in `src/i18n/mr.ts`; `hi.ts`/`en.ts`
  are typed `typeof mr`, so `npm run typecheck` fails on a missing key. Product data (names, doses) comes from the DB.
- **Tap targets ≥ 48 px** (`TAP` in `src/theme.ts`). **Body text ≥ 16 px** (`font.body`).
- **Every pesticide shows its toxicity** (`ToxicityBadge`) on cards, and the product screen shows `SafetyBlock`
  (toxicity, dose, waiting period). Safety values come only from the owner-checked pack label data: never invent them.
- Colours, fonts and spacing come from `src/theme.ts`, not inline hex values.

## Layout
- `src/app/` — Expo Router routes only. `(tabs)/`: index (Home), doctor, cart, khata, profile.
- `src/components/` — shared UI: Button, Chip, ProductCard, ToxicityBadge, SafetyBlock, Stepper.
- `src/i18n/` — `mr.ts`, `hi.ts`, `en.ts`, and `index.tsx` (`LangProvider`, `useT`, `useLang`).
- `src/theme.ts` — design tokens.
- `design/` — canvas screen exports and design-system notes. Read the matching screen before building one.

## Phases
1. Base: Expo, theme, i18n, tabs, shared components. **(done)**
2. Database: Supabase tables (products, pack_sizes, crops/pests, farmers, orders, khata_entries, payments), RLS,
   Python import script for the shop spreadsheet.
3. Main flow: OTP login + farm profile → Home → Category → Product → Cart → Checkout → order tracking.
4. Khata with UPI payment, Crop Doctor (owner-maintained symptom → product table, "Confirm with shop" WhatsApp),
   weather spray advice.
5. Owner mode, offline catalogue, outdoor testing, Play Store closed test.

## Workflow
- Plan before coding. One screen per session.
- Before finishing: `npm run typecheck` and `npx expo export --platform android` (catches bundling errors).
