import { Lock } from "lucide-react";
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";

import PageLoader from "../components/common/PageLoader";
import useAuth from "../context/useAuth";

/**
 * Admin-only area.
 *  - signed out      -> sent to the login page
 *  - signed in user  -> "no access" page
 *  - admin           -> the page
 *
 * This is a convenience for the UI. The real protection is on the server:
 * every create / update / delete request is rejected unless the account is
 * an admin.
 */
function AdminRoute() {
  const { user, isAuthenticated, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) return <PageLoader />;

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-2xl bg-white/[0.06] text-slate-300">
          <Lock className="size-7" />
        </span>

        <h1 className="gz-display mt-6 text-3xl font-black text-white">
          Admin access only
        </h1>

        <p className="mt-3 max-w-md !text-[15px] leading-7 text-slate-400">
          Your account doesn&apos;t have permission to open this page.
        </p>

        <Link
          to="/"
          className="mt-7 inline-flex h-11 items-center rounded-lg bg-white px-6 !text-[13px] font-extrabold uppercase tracking-[0.04em] !text-black transition hover:bg-slate-200"
        >
          Back to store
        </Link>
      </div>
    );
  }

  return <Outlet />;
}

export default AdminRoute;
