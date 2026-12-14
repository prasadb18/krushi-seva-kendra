@AGENTS.md

# Krushi Seva Kendra

Android app (Expo + Supabase + Razorpay) for New Pankaj Krushi Seva Kendra, a local agri-input shop. Farmers
browse seeds, fertilisers and pesticides, order for pickup or village delivery, pay by UPI, cash or khata (shop
credit), and ask the Crop Doctor. The owner gets an owner mode. Users are farmers on cheap Android phones, outdoors.

## Rules (non-negotiable)
- **Marathi first.** `mr` is the default and source language, then हिंदी, then English. Labels show the chosen
  language with the small English line under it (`t.en(key)`, null when the app is in English).
- **No hard-coded UI text.** Every string goes through `useT()` with keys in `src/i18n/mr.ts`; `hi.ts`/`en.ts`
  are typed `typeof mr`, so `npm run typecheck` fails on a missing key. DB text is jsonb `{mr, hi, en}`: show it
  with `useL()`. Product names, doses etc. come from the DB, never from code.
- **Tap targets ≥ 48 px** (`TAP`), main action 56 px. **Body text ≥ 16 px** (`type.body`). Contrast ≥ 4.5:1.
- **Every pesticide shows its toxicity** (`ToxicityBadge`, colour in the diamond + written level, never colour
  alone). Its product screen shows `SafetyBlock` (PPE, waiting period, read the label) and `DoseBlock` (dashed +
  SAMPLE until `label_verified`). Safety values come only from the owner-checked pack label: never invent them.
- Colours, type, spacing, radii come from `src/theme.ts` (tokens from the design system), never inline hex.
- Icons: `<Icon name>` (`src/components/Icon.tsx`), paths copied from the design system. No emoji.
- Red/orange are reserved for warnings and toxicity.

## Layout
- `design/` — the design canvas export: `DesignSystem.dc.html` (tokens, components) and one `.dc.html` per screen
  (HTML mockups; the data in their `<script>` shows what each screen needs). Read the matching file before
  building a screen; match it using our components and tokens.
- `src/app/` — Expo Router routes only. `(tabs)/`: index (Home), categories, doctor (Crop Doctor), cart, khata.
  `profile.tsx` is a stack screen (language switch).
- `src/components/` — Button, Chip, Icon, ProductCard/ProductTile/StockTag, ToxicityBadge/ToxDiamond, SafetyBlock,
  DoseBlock/SampleTag, Stepper, TabBar.
- `src/i18n/` — `mr.ts`, `hi.ts`, `en.ts`, `index.tsx` (`LangProvider`, `useT`, `useL`, `useLang`).
- `src/lib/supabase.ts` — client; needs `.env.local` (see `.env.example`).
- `supabase/migrations/` — schema, RLS, `place_order()`, reference data. `supabase/tests/run.sh` tests them.
- `scripts/import_products.py` — spreadsheet (CSV) → Supabase. Template: `scripts/products_template.csv`.

## Database notes
- Orders are created only by `place_order(items, fulfilment, pay_method, slot_date, slot, address)`: it reads
  prices from `pack_sizes`, checks and decrements stock, adds the ₹40 delivery fee and the khata entry. Never
  insert orders or compute totals in the app. Order number shown as `NP-<id>`.
- Catalogue is publicly readable; only `staff` (owner) writes. Farmers read their own orders/khata/payments.
- Farmers can't change `khata_allowed` or `phone` (trigger). Khata needs owner approval per farmer.
- Payments rows are written by a Razorpay Edge Function (phase 3/4) with the service role, never by the app.

## Phases
1. Base: Expo, theme, i18n, tabs, shared components. **(done, restyled to the design system)**
2. Database: tables, RLS, `place_order`, reference data, import script. **(done)**
3. Main flow (design files 01–09): Splash + language → OTP login → farm profile → Home → Category → Product →
   Cart → Checkout → Order confirmed → Track order. Cart state, Razorpay UPI via Edge Function.
4. Khata with UPI payment, Crop Doctor (owner-maintained symptom → product table, "Confirm with shop" WhatsApp),
   weather spray advice.
5. Owner mode, offline catalogue, outdoor testing, Play Store closed test.

## Workflow
- Plan before coding. One screen per session.
- Before finishing: `npm run typecheck` and `npx expo export --platform android` (catches bundling errors).
- DB changes: add a new migration file (never edit an applied one), then `supabase/tests/run.sh` (needs Docker).
- Import script changes: `python3 scripts/test_import_products.py`.
