import { Navigate, Route, Routes } from "react-router-dom";

import AppShell from "../layouts/AppShell";
import Library from "../pages/Library";
import Downloads from "../pages/Downloads";
import GameAchievements from "../pages/GameAchievements";
import GameDetails from "../pages/GameDetails";
import Games from "../pages/Games";
import Trending from "../pages/Trending";
import NewReleases from "../pages/NewReleases";
import Home from "../pages/Home";
import Wishlist from "../pages/Wishlist";
import Cart from "../pages/Cart";
import Categories from "../pages/Categories";
import Deals from "../pages/Deals";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ProtectedRoute from "./ProtectedRoute";
import Checkout from "../pages/Checkout";
import Profile from "../pages/Profile";
import OrderSuccess from "../pages/OrderSuccess";
import Orders from "../pages/Orders";
import OrderDetails from "../pages/OrderDetails";
import DemoPayment from "../pages/DemoPayment";
import AdminRoute from "./AdminRoute";
import AdminFlashSales from "../pages/admin/AdminFlashSales";
import AdminFreeGames from "../pages/admin/AdminFreeGames";
import AdminGameForm from "../pages/admin/AdminGameForm";
import AdminGames from "../pages/admin/AdminGames";
import ComingSoon from "../pages/ComingSoon";
import Community from "../pages/Community";
import Extras from "../pages/Extras";
import FreeGames from "../pages/FreeGames";
import HolidaySale from "../pages/HolidaySale";
import AddOnDetails from "../pages/AddOnDetails";
import EditionDetails from "../pages/EditionDetails";
import MostPopular from "../pages/MostPopular";
import TopFreeToPlay from "../pages/TopFreeToPlay";
import News from "../pages/News";
import Privacy from "../pages/Privacy";
import RefundPolicy from "../pages/RefundPolicy";
import SafetySecurity from "../pages/SafetySecurity";
import Support from "../pages/Support";
import SupportCenter from "../pages/SupportCenter";
import Terms from "../pages/Terms";

function AppRoutes() {
  return (
    <Routes>
      {/* Authentication */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Standalone Download Manager */}
      <Route element={<ProtectedRoute />}>
        <Route path="/downloads" element={<Downloads />} />
      </Route>

      <Route element={<AppShell />}>
        {/* =========================
            PUBLIC STORE
        ========================== */}

        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Store */}
        <Route path="/games" element={<Games />} />

        {/* Trending */}
        <Route path="/trending" element={<Trending />} />
        <Route path="/most-popular" element={<MostPopular />} />
        
        {/* New Releases */}
        <Route path="/new-releases" element={<NewReleases />} />

        {/* Game Details */}
        <Route path="/games/:gameId" element={<GameDetails />} />
        <Route path="/games/:gameId/achievements" element={<GameAchievements />} />
        <Route path="/games/:gameId/add-ons/:addOnSlug" element={<AddOnDetails />} />
        <Route path="/games/:gameId/editions/:editionSlug" element={<EditionDetails />} />

        {/* Free Games / Holiday Sale / Extras / Top Free to Play */}
        <Route path="/free-games" element={<FreeGames />} />
        <Route path="/top-free-to-play" element={<TopFreeToPlay />} />
        <Route path="/holiday-sale" element={<HolidaySale />} />
        <Route path="/extras" element={<Extras />} />
        <Route path="/epic-extras" element={<Extras />} />

        {/* Categories */}
        <Route path="/categories" element={<Categories />} />

        {/* Cart */}
        <Route path="/cart" element={<Cart />} />

        {/* Wishlist */}
        <Route path="/wishlist" element={<Wishlist />} />

        {/* Deals */}
        <Route path="/deals" element={<Deals />} />

        {/* =========================
            PROTECTED USER AREA
        ========================== */}

        <Route element={<ProtectedRoute />}>
          {/* Library */}
          <Route path="/library" element={<Library />} />

          {/* Profile */}
          <Route path="/profile" element={<Profile />} />

          {/* Settings */}
          <Route
            path="/settings"
            element={<ComingSoon title="Settings" />}
          />

          {/* Checkout */}
          <Route path="/checkout" element={<Checkout />} />

          {/* Demo Payment */}
          <Route path="/demo-payment" element={<DemoPayment />} />

          {/* Order Success */}
          <Route path="/order-success" element={<OrderSuccess />} />

          {/* Orders */}
          <Route path="/orders" element={<Orders />} />

          {/* Order Details */}
          <Route path="/orders/:orderId" element={<OrderDetails />} />
          
        </Route>

        {/* =========================
            ADMIN (admin accounts only)
        ========================== */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminGames />} />
          <Route path="/admin/flash-sales" element={<AdminFlashSales />} />
          <Route path="/admin/free-games" element={<AdminFreeGames />} />
          <Route path="/admin/games/new" element={<AdminGameForm />} />
          <Route path="/admin/games/:id/edit" element={<AdminGameForm />} />
        </Route>

        {/* =========================
            INFORMATION PAGES
        ========================== */}
        <Route path="/community" element={<Community />} />
        <Route path="/news" element={<News />} />
        <Route path="/support" element={<Support />} />
        <Route path="/support/center" element={<SupportCenter />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
        <Route path="/safety-security" element={<SafetySecurity />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;