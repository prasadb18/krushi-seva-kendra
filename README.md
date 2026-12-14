# Krushi Seva Kendra

Farmer ordering app for New Pankaj Krushi Seva Kendra. Expo (React Native) + Supabase.

## Run the app

```bash
npm install
cp .env.example .env.local   # fill in your Supabase URL and anon key
npx expo start               # scan the QR code with Expo Go on Android
npx expo start --tunnel      # if the phone can't reach your PC (e.g. on WSL)
npm run typecheck
```

## Set up the database (once)

1. In the Supabase dashboard, open **SQL Editor** and run, in order, the files in `supabase/migrations/`.
2. **Authentication → Providers → Phone**: enable it (needs an SMS provider; see phase 3).
3. Make the owner's account staff: after the owner logs in once, run
   `insert into staff (user_id) select id from auth.users where phone = '91XXXXXXXXXX';`

## Import products

Fill a copy of `scripts/products_template.csv` (one row per product + pack size; pesticides need toxicity,
dose and waiting period from the pack label), then:

```bash
export SUPABASE_URL=https://YOUR-PROJECT.supabase.co
export SUPABASE_SERVICE_ROLE_KEY=sb_secret_...   # dashboard > Project Settings > API Keys > secret key; never put it in the app or a file
python3 scripts/import_products.py products.csv --dry-run   # check only
python3 scripts/import_products.py products.csv
```

## Tests

```bash
supabase/tests/run.sh                      # schema, RLS and place_order on a throwaway Postgres (Docker)
python3 scripts/test_import_products.py    # spreadsheet validation
```

See [CLAUDE.md](CLAUDE.md) for the rules and build phases.
