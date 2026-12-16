import { filterItems } from '../src/utils/filters';

const catalog = [
  { id: '1', title: 'Jazz Night', type: 'event', city: 'Chandigarh', price: 400, rating: 4.5, popularity: 10 },
  { id: '2', title: 'Pottery Workshop', type: 'workshop', city: 'Mohali', price: 800, rating: 4.8, popularity: 20 },
];

describe('catalog filtering (integration)', () => {
  test('combines search, type, city and price filters', () => {
    const result = filterItems(catalog, {
      q: 'jazz', type: 'event', city: 'Chandigarh', price: 'u500', rating: 4, date: 'any', sort: 'popular',
    });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });
  test('returns no results when filters do not match', () => {
    expect(filterItems(catalog, { q: 'jazz', type: 'workshop', date: 'any' })).toHaveLength(0);
  });
});
