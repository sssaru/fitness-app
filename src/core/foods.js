// Eingebaute Lebensmittel-Datenbank. Nährwerte pro 100 g bzw. 100 ml (Richtwerte, angelehnt an die
// Schweizer Nährwertdatenbank und USDA). Portion = übliche Menge in g/ml.
// [Name, Kategorie, kcal, Protein, Kohlenhydrate, Fett, Portion, Portionsname, Getränk]
const F = [
  // Frühstück & Brot
  ['Haferflocken', 'Getreide & Brot', 372, 13.5, 58.7, 7, 50, 'Portion (50 g)'],
  ['Müesli (Birchermüesli)', 'Getreide & Brot', 130, 3.5, 18, 4.5, 200, 'Schale'],
  ['Müesli Knusper', 'Getreide & Brot', 440, 9, 63, 16, 50, 'Portion'],
  ['Cornflakes', 'Getreide & Brot', 370, 7, 83, 1, 30, 'Portion'],
  ['Ruchbrot', 'Getreide & Brot', 240, 8.5, 46, 1.5, 50, 'Scheibe'],
  ['Vollkornbrot', 'Getreide & Brot', 220, 8, 39, 2, 50, 'Scheibe'],
  ['Weissbrot / Toast', 'Getreide & Brot', 265, 8, 49, 3.5, 30, 'Scheibe'],
  ['Zopf', 'Getreide & Brot', 310, 9, 50, 8, 50, 'Scheibe'],
  ['Gipfeli', 'Getreide & Brot', 420, 8, 45, 23, 50, 'Stück'],
  ['Brötli', 'Getreide & Brot', 270, 9, 53, 2, 60, 'Stück'],
  ['Knäckebrot', 'Getreide & Brot', 360, 10, 70, 2, 10, 'Scheibe'],
  ['Reiswaffel', 'Getreide & Brot', 385, 8, 81, 3, 8, 'Stück'],
  ['Konfitüre', 'Getreide & Brot', 250, 0.4, 60, 0, 20, 'Esslöffel'],
  ['Honig', 'Getreide & Brot', 305, 0.3, 82, 0, 20, 'Esslöffel'],
  ['Nutella', 'Getreide & Brot', 540, 6, 57, 31, 15, 'Portion'],
  ['Erdnussbutter', 'Getreide & Brot', 600, 25, 15, 50, 15, 'Esslöffel'],
  // Milchprodukte & Eier
  ['Milch 3.5 %', 'Milch & Eier', 65, 3.3, 4.8, 3.5, 250, 'Glas', true],
  ['Milchdrink 1.5 %', 'Milch & Eier', 47, 3.4, 4.9, 1.5, 250, 'Glas', true],
  ['Hafermilch', 'Milch & Eier', 45, 0.5, 6.5, 1.5, 250, 'Glas', true],
  ['Joghurt nature', 'Milch & Eier', 66, 4, 5, 3.5, 180, 'Becher'],
  ['Joghurt Frucht', 'Milch & Eier', 100, 3.5, 15, 3, 180, 'Becher'],
  ['Griechisches Joghurt', 'Milch & Eier', 120, 5, 4, 10, 150, 'Portion'],
  ['Skyr', 'Milch & Eier', 63, 11, 4, 0.2, 170, 'Becher'],
  ['Magerquark', 'Milch & Eier', 67, 12, 4, 0.3, 250, 'Becher'],
  ['Hüttenkäse (Cottage Cheese)', 'Milch & Eier', 98, 12, 3, 4.3, 200, 'Becher'],
  ['Proteinpudding', 'Milch & Eier', 80, 10, 6, 1.5, 200, 'Becher'],
  ['Ei', 'Milch & Eier', 145, 12.5, 0.7, 10, 60, 'Stück'],
  ['Rührei (2 Eier, mit Butter)', 'Milch & Eier', 190, 12, 1, 15, 130, 'Portion'],
  ['Butter', 'Milch & Eier', 740, 0.7, 0.6, 82, 10, 'Portion'],
  ['Gruyère', 'Milch & Eier', 410, 29, 0, 33, 30, 'Scheibe'],
  ['Emmentaler', 'Milch & Eier', 385, 29, 0, 30, 30, 'Scheibe'],
  ['Mozzarella', 'Milch & Eier', 250, 18, 1, 19, 125, 'Kugel'],
  ['Feta', 'Milch & Eier', 265, 16, 1, 22, 50, 'Portion'],
  ['Hüttenkäse light', 'Milch & Eier', 75, 12, 3, 1.5, 200, 'Becher'],
  ['Rahm (Vollrahm)', 'Milch & Eier', 335, 2, 3, 35, 30, 'Schuss'],
  // Fleisch & Fisch
  ['Pouletbrust', 'Fleisch & Fisch', 110, 23, 0, 1.5, 150, 'Stück'],
  ['Poulet-Schenkel', 'Fleisch & Fisch', 180, 18, 0, 12, 150, 'Stück'],
  ['Rindshackfleisch', 'Fleisch & Fisch', 220, 19, 0, 16, 125, 'Portion'],
  ['Rindsentrecôte', 'Fleisch & Fisch', 180, 22, 0, 10, 180, 'Stück'],
  ['Schweinsschnitzel', 'Fleisch & Fisch', 120, 22, 0, 3, 150, 'Stück'],
  ['Cervelat', 'Fleisch & Fisch', 260, 12, 1, 23, 100, 'Stück'],
  ['Bratwurst (Kalb)', 'Fleisch & Fisch', 250, 12, 1, 22, 130, 'Stück'],
  ['Schinken', 'Fleisch & Fisch', 120, 20, 1, 4, 50, 'Portion'],
  ['Trutenbrust (Aufschnitt)', 'Fleisch & Fisch', 105, 21, 1, 2, 50, 'Portion'],
  ['Bündnerfleisch', 'Fleisch & Fisch', 220, 39, 0, 6, 30, 'Portion'],
  ['Salami', 'Fleisch & Fisch', 420, 22, 1, 36, 30, 'Portion'],
  ['Lachs', 'Fleisch & Fisch', 200, 20, 0, 13, 125, 'Filet'],
  ['Thunfisch (Dose, im eigenen Saft)', 'Fleisch & Fisch', 110, 25, 0, 1, 130, 'Dose'],
  ['Crevetten', 'Fleisch & Fisch', 90, 20, 0, 1, 100, 'Portion'],
  ['Kabeljau / Weissfisch', 'Fleisch & Fisch', 80, 18, 0, 0.7, 150, 'Filet'],
  ['Tofu', 'Fleisch & Fisch', 120, 13, 2, 7, 100, 'Portion'],
  // Beilagen
  ['Reis gekocht', 'Beilagen', 130, 2.7, 28, 0.3, 200, 'Portion'],
  ['Teigwaren gekocht', 'Beilagen', 150, 5.5, 30, 1, 220, 'Portion'],
  ['Vollkorn-Teigwaren gekocht', 'Beilagen', 140, 6, 27, 1.2, 220, 'Portion'],
  ['Kartoffeln gekocht', 'Beilagen', 75, 2, 16, 0.1, 200, 'Portion'],
  ['Pommes frites', 'Beilagen', 290, 3.5, 36, 15, 150, 'Portion'],
  ['Rösti', 'Beilagen', 170, 2.5, 20, 9, 200, 'Portion'],
  ['Quinoa gekocht', 'Beilagen', 120, 4.4, 21, 1.9, 180, 'Portion'],
  ['Couscous gekocht', 'Beilagen', 112, 3.8, 23, 0.2, 180, 'Portion'],
  ['Süsskartoffel', 'Beilagen', 86, 1.6, 20, 0.1, 200, 'Portion'],
  ['Linsen gekocht', 'Beilagen', 115, 9, 20, 0.4, 150, 'Portion'],
  ['Kichererbsen gekocht', 'Beilagen', 140, 7.5, 21, 2.5, 150, 'Portion'],
  ['Kidneybohnen', 'Beilagen', 110, 8, 16, 0.5, 120, 'Portion'],
  // Gemüse & Früchte
  ['Salat gemischt (ohne Sauce)', 'Gemüse & Früchte', 20, 1.3, 2.5, 0.2, 150, 'Schale'],
  ['Salatsauce (French)', 'Gemüse & Früchte', 400, 1, 6, 41, 20, 'Esslöffel'],
  ['Broccoli', 'Gemüse & Früchte', 35, 3, 4, 0.4, 150, 'Portion'],
  ['Rüebli', 'Gemüse & Früchte', 36, 0.8, 7, 0.2, 100, 'Stück'],
  ['Tomate', 'Gemüse & Früchte', 18, 0.9, 3, 0.2, 120, 'Stück'],
  ['Gurke', 'Gemüse & Früchte', 13, 0.6, 2, 0.1, 150, 'Portion'],
  ['Peperoni', 'Gemüse & Früchte', 30, 1, 5, 0.3, 150, 'Stück'],
  ['Spinat', 'Gemüse & Früchte', 23, 2.9, 1.4, 0.4, 150, 'Portion'],
  ['Zucchetti', 'Gemüse & Früchte', 20, 1.6, 2, 0.3, 150, 'Portion'],
  ['Avocado', 'Gemüse & Früchte', 200, 2, 1, 20, 80, 'halbe'],
  ['Apfel', 'Gemüse & Früchte', 54, 0.3, 12, 0.2, 150, 'Stück'],
  ['Banane', 'Gemüse & Früchte', 95, 1.1, 21, 0.2, 120, 'Stück'],
  ['Orange', 'Gemüse & Früchte', 45, 1, 9, 0.2, 150, 'Stück'],
  ['Beeren gemischt', 'Gemüse & Früchte', 45, 1, 8, 0.4, 125, 'Schale'],
  ['Trauben', 'Gemüse & Früchte', 70, 0.7, 16, 0.3, 125, 'Portion'],
  ['Birne', 'Gemüse & Früchte', 55, 0.4, 12, 0.2, 160, 'Stück'],
  ['Kiwi', 'Gemüse & Früchte', 60, 1, 11, 0.6, 75, 'Stück'],
  ['Datteln getrocknet', 'Gemüse & Früchte', 290, 2.5, 66, 0.4, 25, '3 Stück'],
  // Nüsse & Snacks
  ['Mandeln', 'Snacks', 600, 24, 6, 52, 30, 'Handvoll'],
  ['Baumnüsse', 'Snacks', 680, 15, 7, 65, 30, 'Handvoll'],
  ['Cashewnüsse', 'Snacks', 590, 18, 30, 46, 30, 'Handvoll'],
  ['Studentenfutter', 'Snacks', 470, 13, 40, 30, 40, 'Portion'],
  ['Proteinriegel', 'Snacks', 360, 33, 35, 10, 60, 'Riegel'],
  ['Müesliriegel', 'Snacks', 420, 6, 65, 14, 25, 'Riegel'],
  ['Schokolade (Milch)', 'Snacks', 545, 7, 56, 32, 25, '4 Riegel'],
  ['Dunkle Schokolade 70 %', 'Snacks', 580, 9, 33, 43, 20, '2 Riegel'],
  ['Chips', 'Snacks', 530, 6, 52, 33, 50, 'halbe Tüte'],
  ['Glace (Rahmglace)', 'Snacks', 220, 3.5, 25, 12, 100, '2 Kugeln'],
  ['Guetzli', 'Snacks', 480, 6, 68, 20, 30, '3 Stück'],
  ['Popcorn gesalzen', 'Snacks', 480, 8, 57, 23, 40, 'Portion'],
  // Gerichte
  ['Pizza Margherita', 'Gerichte', 250, 11, 31, 9, 350, 'Pizza'],
  ['Spaghetti Bolognese', 'Gerichte', 160, 8, 20, 5, 400, 'Teller'],
  ['Älplermagronen', 'Gerichte', 210, 8, 22, 10, 400, 'Teller'],
  ['Käsefondue (pro Person)', 'Gerichte', 330, 18, 4, 26, 200, 'Portion Käse'],
  ['Raclette (Käse)', 'Gerichte', 360, 24, 0, 29, 200, 'Portion'],
  ['Zürcher Geschnetzeltes', 'Gerichte', 170, 15, 3, 11, 250, 'Portion'],
  ['Kebab im Fladenbrot', 'Gerichte', 230, 11, 22, 11, 350, 'Stück'],
  ['Burger mit Brot', 'Gerichte', 260, 13, 24, 12, 250, 'Stück'],
  ['Sandwich Schinken-Käse', 'Gerichte', 250, 12, 28, 10, 180, 'Stück'],
  ['Sushi (Maki/Nigiri)', 'Gerichte', 150, 6, 28, 1.5, 250, '8 Stück'],
  ['Curry mit Reis', 'Gerichte', 150, 7, 18, 5, 450, 'Teller'],
  ['Poke Bowl', 'Gerichte', 140, 8, 17, 4.5, 450, 'Bowl'],
  ['Gemüsesuppe', 'Gerichte', 40, 1.5, 6, 1, 300, 'Teller'],
  ['Wrap mit Poulet', 'Gerichte', 210, 12, 22, 8, 250, 'Stück'],
  ['Omelette (3 Eier)', 'Gerichte', 160, 11, 1, 12, 180, 'Portion'],
  // Getränke
  ['Wasser', 'Getränke', 0, 0, 0, 0, 500, 'Flasche (5 dl)', true],
  ['Mineralwasser mit Kohlensäure', 'Getränke', 0, 0, 0, 0, 500, 'Flasche (5 dl)', true],
  ['Tee ungesüsst', 'Getränke', 1, 0, 0.2, 0, 300, 'Tasse', true],
  ['Eistee', 'Getränke', 28, 0, 7, 0, 500, 'Flasche', true],
  ['Kaffee schwarz', 'Getränke', 2, 0.2, 0, 0, 150, 'Tasse', true],
  ['Cappuccino', 'Getränke', 40, 2.2, 3.5, 2, 200, 'Tasse', true],
  ['Latte Macchiato', 'Getränke', 50, 2.6, 4, 2.5, 300, 'Glas', true],
  ['Orangensaft', 'Getränke', 45, 0.7, 9.5, 0.2, 250, 'Glas', true],
  ['Cola', 'Getränke', 42, 0, 10.6, 0, 500, 'Flasche', true],
  ['Cola Zero', 'Getränke', 0.3, 0, 0, 0, 500, 'Flasche', true],
  ['Rivella rot', 'Getränke', 33, 0, 8, 0, 500, 'Flasche', true],
  ['Energy Drink', 'Getränke', 45, 0, 11, 0, 250, 'Dose', true],
  ['Isostar / Sportgetränk', 'Getränke', 25, 0, 6, 0, 500, 'Flasche', true],
  ['Bier', 'Getränke', 43, 0.5, 3.5, 0, 330, 'Stange (3.3 dl)', true],
  ['Wein rot', 'Getränke', 85, 0.1, 2.6, 0, 150, 'Glas', true],
  ['Proteinshake mit Wasser', 'Getränke', 38, 8, 1, 0.5, 300, 'Shaker (30 g Pulver)', true],
  ['Proteinshake mit Milch', 'Getränke', 85, 9, 5, 3, 330, 'Shaker', true],
  ['Proteinpulver (Whey)', 'Getränke', 380, 78, 6, 5, 30, 'Messlöffel'],
  ['Smoothie', 'Getränke', 55, 0.8, 12, 0.3, 250, 'Flasche', true],
  // Öle & Saucen
  ['Olivenöl', 'Öle & Saucen', 885, 0, 0, 100, 10, 'Esslöffel'],
  ['Mayonnaise', 'Öle & Saucen', 680, 1, 2, 75, 15, 'Esslöffel'],
  ['Ketchup', 'Öle & Saucen', 110, 1.5, 25, 0.2, 15, 'Esslöffel'],
  ['Pesto', 'Öle & Saucen', 450, 5, 6, 45, 30, 'Portion'],
  ['Tomatensauce', 'Öle & Saucen', 50, 1.5, 7, 1.5, 125, 'Portion'],
  ['Hummus', 'Öle & Saucen', 240, 7, 14, 17, 50, 'Portion'],
];

export const FOOD_CATS = ['Getreide & Brot', 'Milch & Eier', 'Fleisch & Fisch', 'Beilagen', 'Gemüse & Früchte', 'Snacks', 'Gerichte', 'Getränke', 'Öle & Saucen'];

export const FOODS = F.map(([name, cat, kcal, p, c, f, portion, portionName, drink], i) => ({
  id: 'f' + i, name, cat, kcal, p, c, f, portion, portionName, drink: !!drink,
}));

export const MEALS = [['fruehstueck', 'Frühstück'], ['mittag', 'Mittagessen'], ['abend', 'Abendessen'], ['snack', 'Snacks'], ['getraenke', 'Getränke']];

/** Nährwerte für eine Menge (g/ml) berechnen. */
export function portionValues(food, grams) {
  const k = (Number(grams) || 0) / 100;
  return {
    kcal: Math.round(food.kcal * k), p: Math.round(food.p * k * 10) / 10,
    c: Math.round(food.c * k * 10) / 10, f: Math.round(food.f * k * 10) / 10,
  };
}

export function dayTotals(entries = []) {
  const t = { kcal: 0, p: 0, c: 0, f: 0, waterMl: 0 };
  for (const e of entries) {
    t.kcal += e.kcal || 0; t.p += e.p || 0; t.c += e.c || 0; t.f += e.f || 0;
    if (e.drink && e.kcal / Math.max(1, e.grams) < 0.5) t.waterMl += e.grams; // Wasser, Tee, Kaffee, Zero-Getränke
  }
  t.p = Math.round(t.p); t.c = Math.round(t.c); t.f = Math.round(t.f);
  return t;
}

export function searchFoods(q, list) {
  const s = q.trim().toLowerCase();
  if (!s) return list;
  const words = s.split(/\s+/);
  return list
    .filter((f) => words.every((w) => f.name.toLowerCase().includes(w)))
    .sort((a, b) => a.name.toLowerCase().indexOf(s) - b.name.toLowerCase().indexOf(s));
}

/** Antwort der Open-Food-Facts-API in eigene Einträge umwandeln. */
export function fromOpenFoodFacts(json) {
  return (json.products || [])
    .map((p) => {
      const n = p.nutriments || {};
      const kcal = n['energy-kcal_100g'] ?? (n.energy_100g ? n.energy_100g / 4.184 : null);
      if (kcal == null) return null;
      const name = [p.product_name_de || p.product_name, p.brands && p.brands.split(',')[0]].filter(Boolean).join(' · ');
      if (!name) return null;
      const q = parseFloat(p.serving_quantity);
      return {
        id: 'off-' + p.code, name, cat: 'Online', kcal: Math.round(kcal), p: round1(n.proteins_100g), c: round1(n.carbohydrates_100g), f: round1(n.fat_100g),
        portion: q > 0 ? q : 100, portionName: q > 0 ? (p.serving_size || 'Portion') : '100 g', drink: /beverages|getränke|boissons/i.test(p.categories || ''),
      };
    })
    .filter(Boolean);
}
const round1 = (x) => Math.round((Number(x) || 0) * 10) / 10;
