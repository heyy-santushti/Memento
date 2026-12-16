const POOL = [
  ["Gurleen K.", 5, "Absolutely loved it — worth every rupee. Will definitely come back!"],
  ["Rohit S.", 4, "Great experience overall. Well organised and the staff were super helpful."],
  ["Priya M.", 5, "Brought my friends and everyone had a blast. Highly recommended."],
  ["Aman D.", 4, "Really good, only wish it was a bit less crowded on weekends."],
  ["Simran B.", 5, "One of the best things I've done in the Tricity this year."],
  ["Harsh V.", 3, "Decent, but I expected a little more for the price. Still enjoyable."],
];

export function seedReviewsFor(itemId) {
  const hash = [...String(itemId)].reduce((a, c) => a + c.charCodeAt(0), 0);
  return [0, 1, 2].map((n) => {
    const [name, rating, comment] = POOL[(hash + n * 2) % POOL.length];
    return { id: `seed-${itemId}-${n}`, itemId, userName: name, rating, comment, date: new Date(Date.now() - (n + 2) * 6 * 864e5).toISOString(), seeded: true };
  });
}
