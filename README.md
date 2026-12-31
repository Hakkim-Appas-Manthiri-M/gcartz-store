# GCARTZ

A full-stack PC digital game storefront inspired by the Epic Games Store, built with **React 19**, **Vite 8**, **Tailwind CSS v4**, **Express 5**, and **MongoDB / Mongoose 9**.

- **Live Frontend:** https://gcartz-store.vercel.app/
- **Live Backend:** https://gcartz-store.onrender.com (`GET /api/health`)

## Features

- **Storefront & Discover (`/`)**:
  - Epic-style **horizontal sliding hero carousel** (`HomeHero.jsx`) with an 8s auto-advance rail, smooth right-to-left game logo entrance (`0.3s` delay), Gift & Bookmark Wishlist buttons with floating tooltips.
  - Dedicated **mobile hero carousel** (`MobileHeroCarousel.jsx`) with peeking swipe cards and `mobileImage` support.
  - Deals of the Week, Free Games panel with Mystery Game cover & horizontal mobile slider, Spotlight Trio, ranked discovery columns (`Top Sellers`, `Top Free to Play`, `Top Demos`, `Top Add-Ons`, `Biggest Discounts`, `Recently Updated`, etc.), and genre browsing.
  - **Live Sidebar Flash Sale** (`Sidebar.jsx`): pulls the currently active exclusive flash sale from MongoDB, shows the game's actual `contentType` (e.g., `Base Game`), exclusive discount %, and a real 1-second ticking countdown timer. Updates immediately when changed in Admin or when the timer reaches `0`.
- **Dedicated Store Collection Pages**:
  - `/free-games` — Weekly free game (`Alien: Isolation`), Mystery Game preview, Holiday Sale banner, GCARTZ Extras paginated showcase (full-height portrait cards on desktop, `3×2` horizontal snap sliders per page on mobile), Top Free to Play grid, Top Demos carousel, and ranked F2P lists.
  - `/top-free-to-play` — Full free-to-play catalog with `Most Played`, `Top Selling`, and `Most Popular` sort tabs (`?sort=`).
  - `/holiday-sale` — Auto-sliding featured carousel, sale catalog with hover `Add to cart` bar, New Releases on Sale, Browse by Genre (single-row mobile slider / desktop grid), Best Played with Friends, editions/bundles, and FAQs.
  - `/deals` — Paid discounted games only (excludes free games and `100%` off offers so stats and `Save up to` reflect real discounts up to `90%`).
  - `/extras` (alias `/epic-extras`) — Paginated Holiday Sale Extras & perks.
  - `/games`, `/categories`, `/trending`, `/most-popular`, `/new-releases`.
- **Rich Detail Pages**:
  - `/games/:gameId` — Simplified **`Overview`** and **`Achievements`** tabs, original transparent game title logo on desktop (with soft grey plate for dark-text logos) and clean wide cover on mobile, editable **PEGI Age Rating** (`AgeRatingCard.jsx`), highlighted `includedNotice` banner (e.g., GTA V Enhanced + Legacy), collapsible `Show more` / `Show less` description with section headings, sticky right purchase sidebar scoped through the end of the description, deduplicated media gallery (matches wide `trailerThumbnail` 1:1 with no duplicate thumbnails or portrait cropping), trailer controls hidden during playback, Editions switcher, clickable Add-Ons (hidden when empty), dynamic Flash Sale / `saleEndsAt` messaging, Player/Critic ratings, System Requirements, Follow Us bar, and Share/Report actions.
  - `/games/:gameId/achievements` — Dedicated Epic-style Achievements page with summary banner, total XP, sort options, and hidden achievement handling.
  - `/games/:gameId/add-ons/:addOnSlug` — Dedicated DLC / Add-On / Extra detail page.
  - `/games/:gameId/editions/:editionSlug` — Dedicated Game Edition detail page.
- **Timestamp-Based Promotions & Scheduling (No Cron / Redis Needed)**:
  - Powered by `server/src/utils/pricing.js` (`applyEffectivePricing`), evaluated in real time on every catalog read and during checkout (`orderController.js`).
  - **Exclusive Flash Sales**: Limited-time overrides (e.g., `-85%` for 2 days) that never overwrite the game's saved regular sale discount (e.g., `-70%`). Automatically reverts when the timer expires.
  - **Regular Sale Expiration (`saleEndsAt`)**: Discounted paid games automatically revert to their full `originalPrice` (`discount: 0`) once past the expiration timestamp (currently configured for **Jan 7, 2027 at 9:30 PM IST**).
  - **Free Game Windows (`freeFrom` / `freeUntil`)**: Scheduled giveaways activate during their window and automatically revert paid games back to normal pricing afterward.
- **Account, Auth, Library & Commerce**:
  - Email/password + **Google OAuth** authentication (JWT stored in HTTP-only cookie).
  - **Profile Set / Change Password** (`/profile`, `PUT /api/auth/password`): Google-only accounts (`password: null`) can securely set a password while authenticated so both Google Sign-In and manual email/password login work on the same account. Login/register return clear inline guidance for Google-only accounts instead of allowing unauthenticated password overwrites.
  - Cart, Checkout, Demo Payment flow, Orders, Order Details, Bookmark Wishlist, Library, Downloads, Notifications bell, and Gift sending modal.
- **Admin Panel (`/admin`)**:
  - Tabbed navigation (`AdminNav.jsx`):
    - **`/admin` (Games)** — Full CRUD for games (`Base Game`, `Demo`, `Add-On`, `App`), `Needs artwork` filter, artwork/trailer/title-logo URLs, flags, **PEGI Age Rating**, **Included Pack / Legacy Notice**, **About Sections**, **Editions** (with cover URLs & `editionsCustomized` so deleting all editions sticks), **Add-Ons** (with cover URLs), achievements, and system requirements.
    - **`/admin/flash-sales` (Flash Sales)** — Global **Regular Sale Expiration** bulk updater, exclusive flash sale scheduler with live **Base → Normal Sale → Flash Sale** price preview, quick duration presets (`+12h`, `+24h`, `+2 days`, `+7 days`), status badges, and live countdowns.
    - **`/admin/free-games` (Free Games)** — Schedule `Free From` / `Free Until` windows with quick presets (`+2 days`, `+7 days`, `+14 days`), status badges, live countdowns, edit, and remove.
  - **MongoDB is the single source of truth**: deleting any game removes it across the entire storefront (no static runtime fallbacks).
  - Saving image URLs in `/admin` mirrors updated URLs into `server/src/data/gameSeedData.js` without restarting `nodemon` (configured via `server/nodemon.json`).
- **UX & Reliability**:
  - Consistent `Bookmark` icon language across desktop and mobile navigation, aligned mobile `MENU` drawer, locked scroll only while menu/search overlays are open, and arrow-free blue scrollbar.
  - Aligned skeletons with an Epic-style `Loading` spinner pill (`SlowLoadSpinner`) for slow loads.
  - In-flight request deduplication and 30s in-memory GET cache in `gameApi.js` (auto-cleared on admin writes).
  - Deterministic `_id` pagination tie-breaking in `GET /api/games`.
  - Solid `#0074e4` (hover `#1a8cff`) primary button & discount badge theme (`.gz-btn-logo`, `.gz-badge-discount`) matching the Library `INSTALL` button.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend (`client/`)** | React 19, Vite 8, Tailwind CSS v4, React Router 7, Lucide React, Motion, React Hot Toast, `@react-oauth/google`, `@fontsource/inter`, `@fontsource/space-grotesk` |
| **Backend (`server/`)** | Node.js, Express 5, MongoDB, Mongoose 9, JWT, `bcryptjs`, `cookie-parser`, `cors`, `helmet`, `express-rate-limit`, `express-validator`, `google-auth-library`, `dotenv` |

## Project Structure

```text
GCARTZ-main/
├── README.md
├── client/                     # React + Vite frontend
│   ├── .env.example            # Frontend env template
│   ├── public/
│   │   ├── gcartz-icon.svg
│   │   └── images/
│   │       └── mystery-game-cover.jpg
│   ├── src/
│   │   ├── components/         # admin (AdminNav, AdminUi), common, discover, games, hero, info, navigation, notifications, store (AgeRatingCard, ...)
│   │   ├── constants/          # categoryData.js
│   │   ├── context/            # Auth, Store, and Notification providers & hooks
│   │   ├── data/               # newsArticles.js, supportContent.js
│   │   ├── layouts/            # AppShell.jsx
│   │   ├── pages/              # Store, detail, achievements, auth, user, info, and admin (AdminGames, AdminGameForm, AdminFlashSales, AdminFreeGames)
│   │   ├── routes/             # AppRoutes.jsx, ProtectedRoute.jsx, AdminRoute.jsx
│   │   ├── services/           # API modules (gameApi, authApi, orderApi, giftApi, ...)
│   │   ├── utils/              # coverFallback.js
│   │   ├── App.jsx
│   │   ├── index.css           # Tailwind v4 theme tokens, hero, loader, and scrollbar styles
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── server/                     # Express + MongoDB backend
    ├── .env.example            # Backend env template
    ├── nodemon.json            # Ignores src/data/gameSeedData.js during admin image edits
    ├── package.json
    └── src/
        ├── config/db.js
        ├── controllers/        # auth, game, order, demoPayment, ownership, gift, notification, health
        ├── data/               # gameSeedData.js, gameExtraData.js, gameDiscoverData.js, validateGameSeed.js
        ├── middleware/         # auth, validation, error, securityMiddleware
        ├── models/             # Game, User, Order, GameOwnership, GameGift, Notification
        ├── routes/             # index.js + resource route files
        ├── scripts/            # makeAdmin.js, syncShowcaseGames.js
        ├── services/           # giftService, notificationService, ownershipService
        ├── utils/              # catalogHelpers.js, pricing.js, syncSeedFile.js
        ├── seed.js             # Seeds core + showcase free-to-play + demo games
        └── server.js           # Express entry point (includes root GET / status route)
```

## Environment Variables

Copy the example templates inside both folders and fill in your real values (never commit `.env` files):

```bash
# Windows PowerShell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

Templates are available at:
- [server/.env.example](server/.env.example) — `PORT`, `NODE_ENV`, `CLIENT_URL`, `MONGODB_URI`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`
- [client/.env.example](client/.env.example) — `VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID`

## Getting Started

### 1. Install Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 2. Validate & Seed the Database

`npm --prefix server run seed` seeds:
- **35** core games from `server/src/data/gameSeedData.js` (with default title logos applied when missing)
- **30** showcase games (`Alien: Isolation` as `freeNow` + 29 free-to-play games)
- **4** showcase demos (`EA SPORTS FC 27 Lite`, `EXODUS Demo`, `Backrooms: Lost Signal Demo`, `Football Manager 27 Demo`) — alongside `Resident Evil Requiem - Demo`

Existing showcase/demo documents in MongoDB are **not overwritten** on re-seed, preserving your Admin Panel edits.

```bash
npm --prefix server run seed:validate
npm --prefix server run seed
```

Optional scripts:
```bash
# Sync only Alien: Isolation and showcase free-to-play games (non-destructive)
npm --prefix server run sync-free-games

# Promote an existing user account to admin
npm --prefix server run make-admin
```

### 3. Run in Development

Start the backend and frontend in separate terminals:

```bash
# Backend (http://localhost:5000)
npm --prefix server run dev

# Frontend (http://localhost:5173)
npm --prefix client run dev
```

### 4. Build & Lint (Frontend)

```bash
npm --prefix client run lint
npm --prefix client run build
npm --prefix client run preview
```

## Frontend Routes

| Access | Routes |
| --- | --- |
| **Public Store** | `/`, `/games`, `/games/:gameId`, `/games/:gameId/achievements`, `/games/:gameId/add-ons/:addOnSlug`, `/games/:gameId/editions/:editionSlug`, `/free-games`, `/top-free-to-play`, `/holiday-sale`, `/extras` (`/epic-extras`), `/categories`, `/deals`, `/trending`, `/most-popular`, `/new-releases`, `/cart`, `/wishlist` |
| **Auth** | `/login`, `/register` |
| **Info & Legal** | `/community`, `/news`, `/support`, `/support/center`, `/refund-policy`, `/safety-security`, `/terms`, `/privacy` |
| **Protected User** | `/library`, `/downloads`, `/profile`, `/settings`, `/checkout`, `/demo-payment`, `/order-success`, `/orders`, `/orders/:orderId` |
| **Admin Only** | `/admin`, `/admin/flash-sales`, `/admin/free-games`, `/admin/games/new`, `/admin/games/:id/edit` |

## API Endpoints (`/api`)

| Prefix | Highlights |
| --- | --- |
| `/` | API status message & link to `/api/health` |
| `/api/health` | Service health check |
| `/api/auth` | `POST /register`, `POST /login`, `POST /google`, `POST /logout`, `GET /me`, `PUT /password` *(protected)* |
| `/api/games` | `GET /`, `GET /discover`, `GET /free-games`, `GET /top-free-to-play`, `GET /extras`, `GET /holiday-sale`, `GET /flash-sale`, `GET /:id` (`?raw=1` for admin edit), `GET /:id/add-ons/:addOnSlug`, `GET /:id/editions/:editionSlug`, plus admin-only `GET /admin/promotions`, `PUT /admin/sale-expiry`, `POST /`, `PUT /:id`, `PUT /:id/flash-sale`, `PUT /:id/free-schedule`, `DELETE /:id` |
| `/api/orders` | Create (recalculates live effective pricing server-side) and retrieve user orders |
| `/api/payments/demo` | Simulated payment completion |
| `/api/ownership` | Owned games / library retrieval |
| `/api/gifts` | Send and claim game gifts |
| `/api/notifications` | User notification inbox & read status |

## Notes

- **Rate limiting**: Dev localhost requests and public `GET /api/games*` reads are exempted from `apiLimiter` in `server/src/middleware/securityMiddleware.js`, while other routes allow up to `1000` requests per 15 minutes.
- **Seed sync during dev**: `server/nodemon.json` ignores `src/data/gameSeedData.js` so editing game images from `/admin` updates the seed file cleanly without restarting the backend mid-request.
- **Demo artwork**: The 4 seeded demo records are flagged `artworkPending: true` so you can filter them under `/admin → Needs artwork` and attach custom covers anytime.
- **Code hygiene**: Unused files, assets, CSS tokens/classes, exports, and unused server dependency (`nodemailer`) have been removed; `server` dependency audit reports `0` vulnerabilities.
