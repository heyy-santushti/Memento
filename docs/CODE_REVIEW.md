# Code review and debugging

## Bugs found and fixed during this build

| Bug | Fix |
|---|---|
| Toast CSS class `success` clashed with the confirmation icon, giant toasts | Icon class renamed |
| Admin "add listing" gave food a capacity and movies an expiry date | Server sets these only for events, workshops, classes |
| Referrer got nothing for referring | Reward balance derived from confirmed bookings |
| A show that had already started could be booked | Checked on server and disabled in UI |
| Uploaded images would break with a separately hosted frontend | `assetUrl()` adds the API URL |

## Improvements over the original code

- Calendar arrows were disabled; they work now.
- "Weekend" listed the first 8 events of any day; it now lists this Saturday and Sunday.
- Price is calculated on the server, so it cannot be edited from the browser.
- Card details stay in the browser (demo) or go only to Razorpay.

## Review checklist for new changes

1. Is input validated on the server? 2. Is the route protected? 3. Loading, empty and error states?
4. Keyboard and mobile? 5. A test for the behaviour? 6. `npm run lint && npm test && npm run build` pass?

## Debugging

Browser DevTools (Console, Network), React DevTools, server terminal logs, `GET /api/health`.
Stale UI after deploy: DevTools > Application > Service Workers > Unregister.
