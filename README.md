# Memento

Food, movies, events, workshops and classes around Chandigarh, Zirakpur and Panchkula.
React + Vite frontend, Express REST API, JSON file or MongoDB database.

Design aapke app wala hai (navy, cream, terracotta theme, carousel photos, About page, calendar date filter,
Wishlist). Code ab ek `App.jsx` ke bajaye `src/` ke alag folders me hai. Jin events/listings ki apni photo nahi hai,
un par generic stock photo (Unsplash, internet se) dikhti hai, wo us event ka poster nahi hai.
Purane app me jo wishlist, login aur bookings browser me save thi, wo naye version me nahi aayengi: dobara sign up karein.

## Chalane ka tareeka (Node 20.19+ ya 22.12+)

Windows: zip ko Extract karke `start.bat` par double-click karein. Ya terminal me:

    npm install
    npm run dev

Website: http://localhost:5173 (API: http://localhost:4000)
Admin login (sirf development): `admin@memento.local` / `admin123`

Production jaisa (PWA aur push isi me chalte hain):

    npm run build
    npm start          # http://localhost:4000

| Command | Kaam |
|---|---|
| `npm test` | Unit, integration aur UI tests (Jest + React Testing Library) |
| `npm run test:coverage` | Coverage report |
| `npm run lint` | Code checks (React hooks rules) |

Sample data dobara banana ho (dates purani ho jayein): server band karke `data/db.json` delete karein.

## Demo mode aur real keys

Bina `.env` ke sab flows chalte hain. Real service ke liye `.env.example` ko `.env` me copy karke keys bharein.

| Feature | Bina key | Key ke saath |
|---|---|---|
| Payment | Demo form, paisa nahi katta | Razorpay Checkout |
| Email / SMS | Dashboard > Settings > Outbox | SMTP / Twilio |
| Database | `data/db.json` | MongoDB |
| Image upload | `data/uploads/` | Cloudinary |
| Analytics | Off | Google Analytics 4 |

Public website par demo mode me koi bhi "payment" karke booking bana sakta hai. Real bookings lene se pehle Razorpay lagayein.

## Events

Events page par **real public events** hain (`server/realEvents.js`), jo 13 December 2026 ko listings se liye gaye.
Har event ke saath source ka link hai aur ticket wahi se milta hai. Beeti hui date wale events apne aap hat jaate hain,
isliye naye events is file me jodte rahein. Live feed chale to usse naye events bhi aate hain.
In-app booking check karni ho to `.env` me `SAMPLE_EVENTS=on` karein, ya Admin panel se apna event jodein.

## Agar dikkat aaye

- **Port busy:** `npm run dev` khud agla free port le leta hai. Terminal me likha address kholein.
- **Page crash:** "Something went wrong" ke neeche likha message dekhein. Browser data saaf karne ke liye Console me `localStorage.clear()`.
- **Purana server band karna (PowerShell):**
  `Get-NetTCPConnection -LocalPort 4000,5173 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`

## Deployment

**Option A, sabse aasaan (Render):** repo GitHub par daalein, Render me "Blueprint" se `render.yaml` chunein,
`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `MONGODB_URI` bharein. Render ka disk restart par saaf ho sakta hai,
isliye MongoDB zaroori samjhein (uploads ke liye Cloudinary).

**Option B, frontend Vercel/Netlify par:** pehle backend Option A se deploy karein. Phir Vercel ya Netlify me
repo import karein (`vercel.json` / `netlify.toml` ready hain) aur `VITE_API_URL` = backend URL set karein.
Backend me `CORS_ORIGINS` = frontend URL set karein. Backend Vercel/Netlify par nahi chalega,
kyunki live updates ko lagataar chalne wala server chahiye.

## Folder structure

    server/        REST API, auth, bookings, payments, admin, live updates
    src/pages/     Screens (route ke hisaab se)
    src/components/ Reusable UI (dashboard/ = mini project)
    src/context/   Shared state: auth, wishlist, cart, theme, toasts
    src/utils/     Pure logic (filters, validation, calendar)
    docs/          Concept checklist, re-renders, code review, capstone plan

## Limitations

- Ek hi server instance chalayein (seat locking aur live updates memory me hain).
- Events ko chhod kar baaki catalogue (food, movies, workshops, classes) sample data hai. Movies Blender ki open movies hain, showtimes sample.
- Live event listings tumhare original source (thestagetime.com, r.jina.ai ke through) se aati hain; source band ya badle to sirf sample events dikhenge.
- Password reset aur email verification abhi nahi hai.
