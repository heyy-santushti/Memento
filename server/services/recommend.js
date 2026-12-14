/* "You might also like": scores items by the user's favourites, bookings and reviews. */
function recommend(items, seenIds, limit = 4) {
  const seen = items.filter((i) => seenIds.includes(i.id));
  const count = (key) =>
    seen.reduce((m, i) => m.set(i[key], (m.get(i[key]) || 0) + 1), new Map());
  const types = count("type");
  const categories = count("category");
  const cities = count("city");
  const avgPrice = seen.length ? seen.reduce((n, i) => n + i.price, 0) / seen.length : null;

  return items
    .filter((i) => !seenIds.includes(i.id))
    .map((i) => {
      let score = i.rating + i.popularity / 100;
      score += (categories.get(i.category) || 0) * 3;
      score += (types.get(i.type) || 0) * 2;
      score += cities.get(i.city) || 0;
      if (avgPrice !== null && Math.abs(i.price - avgPrice) <= 300) score += 1;
      const reason = categories.get(i.category)
        ? `Because you like ${i.category}`
        : types.get(i.type)
          ? `More ${i.type} picks for you`
          : "Popular right now";
      return { item: i, score, reason };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item, reason }) => ({ ...item, reason }));
}

module.exports = { recommend };
