# GCARTZ

A full-stack PC digital game storefront inspired by the Epic Games Store, built with **React 19**, **Vite**, **Tailwind CSS v4**, **Express 5**, and **MongoDB / Mongoose**.

## Features

- **Storefront & Discover (`/`)**:
  - Epic-style **horizontal sliding hero carousel** with an 8s auto-advance rail, smooth right-to-left game logo entrance (`0.3s` delay), Gift & Bookmark Wishlist buttons with tooltips, and responsive mobile swipe controls.
  - Deals of the Week, Free Games panel with Mystery Game cover & weekly countdown, Spotlight Trio, ranked discovery columns (`Top Sellers`, `Top Free to Play`, `Top Demos`, `Top Add-Ons`, `Biggest Discounts`, `Recently Updated`, etc.), and genre browsing.
- **Dedicated Store Collection Pages**:
  - `/free-games` — Weekly free game (`Alien: Isolation`), Mystery Game preview, Holiday Sale banner, GCARTZ Extras paginated showcase, Top Free to Play grid, Top Demos carousel, and 3-column ranked F2P lists.
  - `/top-free-to-play` — Full free-to-play catalog with `Most Played`, `Top Selling`, and `Most Popular` sort tabs (`?sort=`).
  - `/holiday-sale` — Auto-sliding featured carousel, sale catalog with hover `Add to cart` bar, New Releases on Sale, Browse by Genre (single-row mobile slider / desktop grid), Best Played with Friends, editions/bundles, and FAQs.
  - `/extras` (alias `/epic-extras`) — Paginated Holiday Sale Extras & perks.
  - `/games`, `/categories`, `/deals`, `/trending`, `/most-popular`, `/new-releases`.
- **Rich Detail Pages**:
  - `/games/:gameId` — Quick-jump tabs, centered original game title logo (with soft grey backdrop plate for dark-text logos), Editions switcher, clickable Add-Ons, Trailer & screenshots, Player/Critic ratings, System Requirements, Age Rating, Follow Us bar, and Share/Report actions.
  - `/games/:gameId/add-ons/:addOnSlug` — Dedicated DLC / Add-On / Extra detail page.
  - `/games/:gameId/editions/:editionSlug` — Dedicated Game Edition detail page.
- **Account, Library & Commerce**:
  - Email/password + **Google OAuth** authentication (JWT stored in HTTP-only cookie).
  - Cart, Checkout, Demo Payment flow, Orders, Order Details, Wishlist, Library, Downloads, Notifications bell, and Gift sending modal.
- **Admin Panel (`/admin`)**:
  - Full CRUD for games (including `Base Game`, `Demo`, `Add-On`, and `App` content types), missing-artwork filter (`Needs artwork`), artwork/trailer/title-logo URL management, flags (`Featured`, `Trending`, `New release`, `Deal of the week`, `Spotlight`, `First Run`, `Coming soon`, `Free this week`), achievements, add-ons, and system requirements.
  - **MongoDB is the single source of truth**: deleting any game from `/admin` removes it everywhere across the storefront (no static runtime fallbacks).
  - Saving image URLs in `/admin` also mirrors updated URLs into `server/src/data/gameSeedData.js` automatically without restarting `nodemon` (configured via `server/nodemon.json`).
- **UX & Reliability**:
  - Aligned skeletons across all pages with an Epic-style `Loading` spinner pill (`SlowLoadSpinner`) for slow loads.
  - In-flight request deduplication and 30s in-memory GET cache in the client API service (auto-cleared on creates/updates/deletes).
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
│   ├── public/
│   │   ├── gcartz-icon.svg
│   │   └── images/
│   │       └── mystery-game-cover.jpg
│   ├── src/
│   │   ├── components/         # admin, common, discover, games, hero, info, navigation, notifications, store
│   │   ├── constants/          # categoryData.js
│   │   ├── context/            # Auth, Store, and Notification providers & hooks
│   │   ├── data/               # newsArticles.js, supportContent.js
│   │   ├── layouts/            # AppShell.jsx
│   │   ├── pages/              # Store, detail, auth, user, info, and admin pages
│   │   ├── routes/             # AppRoutes.jsx, ProtectedRoute.jsx, AdminRoute.jsx
│   │   ├── services/           # API modules (gameApi, authApi, orderApi, giftApi, ...)
│   │   ├── utils/              # coverFallback.js
│   │   ├── App.jsx
│   │   ├── index.css           # Tailwind v4 theme tokens, hero & loader animations
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── server/                     # Express + MongoDB backend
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
        ├── utils/              # catalogHelpers.js, syncSeedFile.js
        ├── seed.js             # Seeds core + showcase free-to-play + demo games
        └── server.js           # Express entry point
```

## Environment Variables

Create `.env` files inside both `server/` and `client/` (do not commit secrets).

### `server/.env`
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-jwt-secret>
GOOGLE_CLIENT_ID=<your-google-oauth-client-id>
```

### `client/.env`
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=<your-google-oauth-client-id>
```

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
| **Public Store** | `/`, `/games`, `/games/:gameId`, `/games/:gameId/add-ons/:addOnSlug`, `/games/:gameId/editions/:editionSlug`, `/free-games`, `/top-free-to-play`, `/holiday-sale`, `/extras` (`/epic-extras`), `/categories`, `/deals`, `/trending`, `/most-popular`, `/new-releases`, `/cart`, `/wishlist` |
| **Auth** | `/login`, `/register` |
| **Info & Legal** | `/community`, `/news`, `/support`, `/support/center`, `/refund-policy`, `/safety-security`, `/terms`, `/privacy` |
| **Protected User** | `/library`, `/downloads`, `/profile`, `/settings`, `/checkout`, `/demo-payment`, `/order-success`, `/orders`, `/orders/:orderId` |
| **Admin Only** | `/admin`, `/admin/games/new`, `/admin/games/:id/edit` |

## API Endpoints (`/api`)

| Prefix | Highlights |
| --- | --- |
| `/api/health` | Service health check |
| `/api/auth` | Register, login, Google sign-in, logout, current user |
| `/api/games` | `GET /`, `GET /discover`, `GET /free-games`, `GET /top-free-to-play`, `GET /extras`, `GET /holiday-sale`, `GET /:id`, `GET /:id/add-ons/:addOnSlug`, `GET /:id/editions/:editionSlug`, plus admin-only `POST /`, `PUT /:id`, `DELETE /:id` |
| `/api/orders` | Create and retrieve user orders |
| `/api/payments/demo` | Simulated payment completion |
| `/api/ownership` | Owned games / library retrieval |
| `/api/gifts` | Send and claim game gifts |
| `/api/notifications` | User notification inbox & read status |

## Notes

- **Rate limiting**: Dev localhost requests and public `GET /api/games*` reads are exempted from `apiLimiter` in `server/src/middleware/securityMiddleware.js`, while other routes allow up to `1000` requests per 15 minutes.
- **Seed sync during dev**: `server/nodemon.json` ignores `src/data/gameSeedData.js` so editing game images from `/admin` updates the seed file cleanly without restarting the backend mid-request.
- **Demo artwork**: The 4 seeded demo records are flagged `artworkPending: true` so you can filter them under `/admin → Needs artwork` and attach custom covers anytime.
