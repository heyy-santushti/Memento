# Re-renders: kab aur kyun

A component re-renders when (1) its state changes, (2) its parent re-renders, or (3) a context it reads changes.
Re-render ka matlab DOM update nahi hai; React pehle compare karta hai.

| Is app me | Kya kiya | Kyun |
|---|---|---|
| `ItemCard` | `React.memo`; `onToggle` and `onQuickView` are stable | Ek card like karne par baaki card body dobara render nahi hoti |
| Wishlist `toggle` | `useCallback` + ref | Function ki identity list badalne par bhi same |
| Context values | `useMemo`, alag contexts (items, wishlist, cart, auth) | Cart badle to items wale consumers render na hon |
| Listing filters | `useMemo` | Filtering sirf input badalne par |
| Search box | `useDeferredValue` | Typing smooth, list baad me update |

**Proof:** `components.test.jsx` me Profiler test dikhata hai ki parent state badalne par memo card commit nahi hota.

**Khud dekhne ke liye:** React DevTools > Profiler > "Highlight updates".

**Galtiyan jo memo tod deti hain:** `onClick={() => ...}` ya `style={{}}` ko memo child me har render naya dena.
Har jagah memo lagana zaroori nahi; pehle Profiler se measure karein.
