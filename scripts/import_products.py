#!/usr/bin/env python3
"""Import the shop's product spreadsheet (CSV, one row per product + pack size) into Supabase.

    export SUPABASE_URL=https://<project>.supabase.co
    export SUPABASE_SERVICE_ROLE_KEY=...   # dashboard > Project Settings > API. Never put this in the app.
    python3 scripts/import_products.py products.csv --dry-run   # validate only
    python3 scripts/import_products.py products.csv

Columns: see scripts/products_template.csv. Rows with the same product_code are one product;
product-level columns are read from its first row, so later rows may leave them blank.
Re-running is safe: products and pack sizes are upserted, crop/pest links are replaced.
"""
import csv
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

TOXICITY = {'red', 'yellow', 'blue', 'green'}
REQUIRED = ['product_code', 'pack_size', 'price', 'mrp']  # every row
REQUIRED_FIRST = ['category', 'name_mr']  # first row of each product


def split_list(cell):
    return [x.strip() for x in (cell or '').split(',') if x.strip()]


def parse_rows(rows, categories, crops, pests):
    """rows: list of dicts from csv.DictReader. categories: {id: is_pesticide}. crops/pests: sets of ids.
    Returns (products, errors). Each product dict maps to DB rows; errors are human-readable lines."""
    products, errors = {}, []
    for n, r in enumerate(rows, start=2):  # row 1 is the header
        r = {k.strip(): (v or '').strip() for k, v in r.items() if k}
        err = lambda msg: errors.append(f'row {n} ({r.get("product_code") or "?"}): {msg}')

        first = r.get('product_code') not in products
        missing = [c for c in REQUIRED + (REQUIRED_FIRST if first else []) if not r.get(c)]
        if missing:
            err('missing ' + ', '.join(missing))
            continue
        try:
            price, mrp = float(r['price']), float(r['mrp'])
            stock = int(r.get('stock') or 0)
        except ValueError:
            err('price, mrp and stock must be numbers')
            continue
        if price <= 0 or mrp < price:
            err(f'price {price} must be > 0 and not above MRP {mrp}')
        if stock < 0:
            err('stock cannot be negative')

        code = r['product_code']
        if first:
            if r['category'] not in categories:
                err(f'unknown category "{r["category"]}" (use one of: {", ".join(sorted(categories))})')
                continue
            tox = r.get('toxicity', '').lower() or None
            if tox and tox not in TOXICITY:
                err(f'toxicity must be one of {", ".join(sorted(TOXICITY))}')
            waiting = r.get('waiting_days')
            if waiting and not waiting.isdigit():
                err('waiting_days must be a whole number of days')
                waiting = None
            if (tox or categories[r['category']]) and not (tox and r.get('dose_per_acre') and waiting):
                err('pesticide needs toxicity, dose_per_acre and waiting_days copied from the pack label')
            for kind, known, ids in (('crop', crops, split_list(r.get('crops'))), ('pest', pests, split_list(r.get('pests')))):
                unknown = [i for i in ids if i not in known]
                if unknown:
                    err(f'unknown {kind}(s): {", ".join(unknown)}')
            name = {'mr': r['name_mr']}
            for lang in ('hi', 'en'):
                if r.get(f'name_{lang}'):
                    name[lang] = r[f'name_{lang}']
            products[code] = {
                'row': {
                    'id': code,
                    'category_id': r['category'],
                    'brand': r.get('brand') or None,
                    'name': name,
                    'ingredient': r.get('ingredient') or None,
                    'toxicity': tox,
                    'dose_per_acre': r.get('dose_per_acre') or None,
                    'water_per_acre': r.get('water_per_acre') or None,
                    'dose_per_pump': r.get('dose_per_pump') or None,
                    'waiting_days': int(waiting) if waiting else None,
                    'label_verified': r.get('label_verified', '').lower() in ('yes', 'y', 'true', '1'),
                    'images': split_list(r.get('images')),
                },
                'crops': split_list(r.get('crops')),
                'pests': split_list(r.get('pests')),
                'packs': [],
            }
        p = products[code]
        if any(pk['label'] == r['pack_size'] for pk in p['packs']):
            err(f'duplicate pack size "{r["pack_size"]}"')
            continue
        p['packs'].append({'product_id': code, 'label': r['pack_size'], 'price': price, 'mrp': mrp,
                           'stock': stock, 'sort': len(p['packs'])})
    return products, errors


class Supabase:
    def __init__(self, url, key):
        self.base = url.rstrip('/') + '/rest/v1/'
        self.headers = {'apikey': key, 'Authorization': f'Bearer {key}', 'Content-Type': 'application/json'}

    def call(self, method, path, body=None, prefer=None):
        headers = dict(self.headers, **({'Prefer': prefer} if prefer else {}))
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(self.base + path, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req) as res:
                text = res.read().decode()
                return json.loads(text) if text else None
        except urllib.error.HTTPError as e:
            sys.exit(f'{method} {path} failed: {e.code} {e.read().decode()}')

    def upsert(self, table, rows, on_conflict):
        if rows:
            self.call('POST', f'{table}?on_conflict={on_conflict}', rows, 'resolution=merge-duplicates')


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    dry = '--dry-run' in sys.argv
    if len(args) != 1:
        sys.exit(__doc__)
    url, key = os.environ.get('SUPABASE_URL'), os.environ.get('SUPABASE_SERVICE_ROLE_KEY')
    if not url or not key:
        sys.exit('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (needed to check categories, crops and pests).')
    db = Supabase(url, key)

    categories = {c['id']: c['is_pesticide'] for c in db.call('GET', 'categories?select=id,is_pesticide')}
    crops = {c['id'] for c in db.call('GET', 'crops?select=id')}
    pests = {p['id'] for p in db.call('GET', 'pests?select=id')}
    with open(args[0], newline='', encoding='utf-8-sig') as f:  # -sig: Excel's BOM
        products, errors = parse_rows(list(csv.DictReader(f)), categories, crops, pests)

    if errors:
        print('\n'.join(errors))
        sys.exit(f'\n{len(errors)} problem(s); nothing imported. Fix the sheet and run again.')
    packs = sum(len(p['packs']) for p in products.values())
    print(f'OK: {len(products)} products, {packs} pack sizes.')
    if dry:
        return

    ids = ','.join(urllib.parse.quote(i, safe='') for i in products)
    db.upsert('products', [p['row'] for p in products.values()], 'id')
    db.upsert('pack_sizes', [pk for p in products.values() for pk in p['packs']], 'product_id,label')
    db.call('DELETE', f'product_crops?product_id=in.({ids})')
    db.call('DELETE', f'product_pests?product_id=in.({ids})')
    db.upsert('product_crops', [{'product_id': c, 'crop_id': x} for c, p in products.items() for x in p['crops']], 'product_id,crop_id')
    db.upsert('product_pests', [{'product_id': c, 'pest_id': x} for c, p in products.items() for x in p['pests']], 'product_id,pest_id')
    print('Imported.')


if __name__ == '__main__':
    main()
