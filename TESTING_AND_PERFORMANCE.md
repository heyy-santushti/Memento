# Memento — Testing and Performance

## Automated testing (Jest + React Testing Library)

Install the development dependencies with `npm install`, then run:

- `npm test` — run the Jest test suite once.
- `npm run test:watch` — rerun tests while editing.
- `npm run test:coverage` — generate a coverage report.

The `tests/` directory demonstrates three layers:

- **Unit tests** (`validators.test.js`): isolated validation and password-strength helpers.
- **Integration tests** (`filters.integration.test.js`): search, category, city, and price filters working together.
- **UI tests** (`ui.test.jsx`): a user interaction updates the rendered ticket quantity, using React Testing Library queries and events.

## Performance optimizations already used in the app

- **Code splitting / lazy loading:** `src/App.jsx` loads route pages with `React.lazy()` and `Suspense`. Each page can be delivered as a separate chunk rather than loading every page on first visit.
- **Memoization:** `src/components/shared/ItemCard.jsx` exports `memo(ItemCard)` to avoid rerendering unchanged cards. `src/hooks/index.js` uses `useMemo` for the derived catalog and `useCallback` for stable retry handlers. `src/store/selectors.js` uses Redux Toolkit `createSelector` to memoize the merged catalog.
- **Lazy media:** use the shared `Img` component for catalog imagery; avoid adding large unoptimized images to the initial route.

## Suggested verification before deployment

1. `npm install`
2. `npm test -- --runInBand`
3. `npm run build`
4. `npm run preview`

A passing test suite and production build do not guarantee that a third-party live-events provider is available; verify the `/live` page against the deployed provider separately.
