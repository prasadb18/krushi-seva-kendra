"""python3 scripts/test_import_products.py"""
from import_products import parse_rows

CATS = {'insecticides': True, 'fertilizers': False}
CROPS, PESTS = {'cotton', 'wheat'}, {'aphids'}


def row(**kw):
    base = dict(product_code='P1', category='fertilizers', name_mr='युरिया', pack_size='45 kg', price='267', mrp='267', stock='5')
    return {**base, **kw}


pesticide = dict(category='insecticides', toxicity='Yellow', dose_per_acre='40 ml', waiting_days='21', crops='cotton', pests='aphids')

# product with two pack sizes; second row leaves product columns blank
products, errors = parse_rows([row(**pesticide, name_en='Imida'), row(name_mr='', category='', pack_size='500 ml', price='460', mrp='540')], CATS, CROPS, PESTS)
assert errors == [], errors
p = products['P1']
assert p['row']['toxicity'] == 'yellow' and p['row']['waiting_days'] == 21
assert p['row']['name'] == {'mr': 'युरिया', 'en': 'Imida'}
assert [pk['label'] for pk in p['packs']] == ['45 kg', '500 ml'] and p['crops'] == ['cotton']

# a pesticide without its label safety data is refused
_, errors = parse_rows([row(category='insecticides', toxicity='red')], CATS, CROPS, PESTS)
assert any('pack label' in e for e in errors), errors

checks = {
    'price': row(price='300', mrp='267'),
    'numbers': row(price='abc'),
    'missing': row(name_mr=''),
    'unknown category': row(category='toys'),
    'toxicity': row(**{**pesticide, 'toxicity': 'purple'}),
    'unknown crop': row(crops='mango'),
    'whole number': row(**{**pesticide, 'waiting_days': '2.5'}),
}
for expected, r in checks.items():
    _, errors = parse_rows([r], CATS, CROPS, PESTS)
    assert any(expected in e for e in errors), (expected, errors)

_, errors = parse_rows([row(), row()], CATS, CROPS, PESTS)
assert any('duplicate pack size' in e for e in errors), errors
print('import tests passed')
