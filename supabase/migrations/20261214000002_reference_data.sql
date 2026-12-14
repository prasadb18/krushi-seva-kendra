-- Categories, crops and starter pests from the design (design/Main.dc.html, design/ProductDetail.dc.html).
-- Icon keys match the icon set in src/components/Icon.tsx. The owner can add more rows in the dashboard.

insert into categories (id, name, icon, is_pesticide, sort) values
  ('seeds',        '{"mr":"बियाणे","hi":"बीज","en":"Seeds"}', 'seeds', false, 1),
  ('fertilizers',  '{"mr":"खते","hi":"खाद","en":"Fertilizers"}', 'fertilizers', false, 2),
  ('insecticides', '{"mr":"कीटकनाशके","hi":"कीटनाशक","en":"Insecticides"}', 'insecticides', true, 3),
  ('fungicides',   '{"mr":"बुरशीनाशके","hi":"फफूंदनाशक","en":"Fungicides"}', 'fungicides', true, 4),
  ('herbicides',   '{"mr":"तणनाशके","hi":"खरपतवारनाशक","en":"Herbicides"}', 'herbicides', true, 5),
  ('growth',       '{"mr":"वाढ संजीवके","hi":"वृद्धि नियामक","en":"Growth Promoters"}', 'growth', false, 6),
  ('pumps',        '{"mr":"पंप व मोटर","hi":"पंप और मोटर","en":"Pumps & Motors"}', 'pumps', false, 7),
  ('sprayers',     '{"mr":"बॅटरी स्प्रेअर","hi":"बैटरी स्प्रेयर","en":"Battery Sprayers"}', 'sprayers', false, 8),
  ('batteries',    '{"mr":"बॅटरी","hi":"बैटरी","en":"Batteries"}', 'batteries', false, 9),
  ('irrigation',   '{"mr":"ठिबक व तुषार","hi":"ड्रिप और स्प्रिंकलर","en":"Irrigation"}', 'irrigation', false, 10),
  ('tools',        '{"mr":"अवजारे","hi":"औज़ार","en":"Tools"}', 'tools', false, 11);

insert into crops (id, name, icon, sort) values
  ('cotton',    '{"mr":"कापूस","hi":"कपास","en":"Cotton"}', 'cotton', 1),
  ('soybean',   '{"mr":"सोयाबीन","hi":"सोयाबीन","en":"Soybean"}', 'soybean', 2),
  ('onion',     '{"mr":"कांदा","hi":"प्याज","en":"Onion"}', 'onion', 3),
  ('sugarcane', '{"mr":"ऊस","hi":"गन्ना","en":"Sugarcane"}', 'sugarcane', 4),
  ('tomato',    '{"mr":"टोमॅटो","hi":"टमाटर","en":"Tomato"}', 'tomato', 5),
  ('wheat',     '{"mr":"गहू","hi":"गेहूं","en":"Wheat"}', 'wheat', 6),
  ('gram',      '{"mr":"हरभरा","hi":"चना","en":"Gram"}', 'gram', 7),
  ('tur',       '{"mr":"तूर","hi":"अरहर","en":"Tur"}', 'tur', 8),
  ('rice',      '{"mr":"भात","hi":"धान","en":"Rice"}', null, 9),
  ('chilli',    '{"mr":"मिरची","hi":"मिर्च","en":"Chilli"}', null, 10),
  ('okra',      '{"mr":"भेंडी","hi":"भिंडी","en":"Okra"}', null, 11);

insert into pests (id, name) values
  ('aphids',   '{"mr":"मावा","hi":"माहू","en":"Aphids"}'),
  ('jassids',  '{"mr":"तुडतुडे","hi":"हरा तेला","en":"Jassids"}'),
  ('whitefly', '{"mr":"पांढरी माशी","hi":"सफ़ेद मक्खी","en":"Whitefly"}'),
  ('thrips',   '{"mr":"फुलकिडे","hi":"थ्रिप्स","en":"Thrips"}');
