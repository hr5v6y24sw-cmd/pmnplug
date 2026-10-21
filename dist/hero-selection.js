// A fresh mix of current catalog products, balanced by brand and category.
function chooseHeroProducts(rows, recentIds = [], random = Math.random) {
  const shuffled = list => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const eligible = rows.filter(p => p.image && p.image !== 'photo-request.svg' &&
    Number.isFinite(p.price) && p.price > 0 && p.available !== false && p.inStock !== false);
  const excluded = new Set(recentIds);
  const fresh = eligible.filter(p => !excluded.has(p.id));
  const pool = fresh.length >= 12 ? fresh : eligible;
  const brands = new Map();
  for (const p of pool) {
    const brand = (p.brand || 'Dolce & Gabbana').toLocaleLowerCase();
    if (!brands.has(brand)) brands.set(brand, []);
    brands.get(brand).push(p);
  }
  for (const [brand, items] of brands) {
    items.sort((a, b) => (Date.parse(b.priceCheckedAt || b.checkedAt) || 0) -
      (Date.parse(a.priceCheckedAt || a.checkedAt) || 0));
    // Include the newest entries of each category, not just one large collection.
    const categories = new Map();
    for (const p of items) {
      const key = p.category || 'Аксессуары';
      if (!categories.has(key)) categories.set(key, []);
      if (categories.get(key).length < 40) categories.get(key).push(p);
    }
    brands.set(brand, shuffled([...categories.values()].flat()));
  }
  const selected = [], models = new Set(), counts = new Map();
  for (let round = 0; round < 3 && selected.length < 12; round++) {
    for (const brand of shuffled([...brands.keys()])) {
      const candidates = brands.get(brand).filter(p => !models.has(p.modelKey || p.id));
      const p = candidates.find(p => (counts.get(p.category) || 0) < 3) ||
        (round === 2 ? candidates[0] : null);
      if (!p) continue;
      selected.push(p);
      models.add(p.modelKey || p.id);
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
      if (selected.length === 12) break;
    }
  }
  return selected;
}
