import { useState } from "react";
import {
  Bookmark,
  CalendarDays,
  Eye,
  EyeOff,
  KeyRound,
  Library,
  LockKeyhole,
  Mail,
  Package,
  Settings,
  ShieldCheck,
  UserRound,
  Gamepad2Icon,
  ShoppingCart,
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import toast from "react-hot-toast";

import useAuth from "../context/useAuth";
import { updatePassword } from "../services/authApi";

function Profile() {
  const { user, updateUser } = useAuth();
  const hasPassword = Boolean(user?.hasPassword);
  const hasGoogle = Boolean(user?.hasGoogle);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [passwordError, setPasswordError] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;
    setPasswordForm((current) => ({ ...current, [name]: value }));
    if (passwordError) {
      setPasswordError("");
    }
  };

  const toggleVisibility = (field) => {
    setShowPasswords((current) => ({ ...current, [field]: !current[field] }));
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordError("");

    if (hasPassword && !passwordForm.currentPassword) {
      setPasswordError("Please enter your current password.");
      return;
    }

    if (!passwordForm.newPassword || passwordForm.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    try {
      setSavingPassword(true);

      const payload = {
        newPassword: passwordForm.newPassword,
      };

      if (hasPassword) {
        payload.currentPassword = passwordForm.currentPassword;
      }

      const data = await updatePassword(payload);

      if (data.user) {
        updateUser(data.user);
      }

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      toast.success(
        data.message ||
          (hasPassword
            ? "Password updated successfully."
            : "Password set successfully."),
      );
    } catch (error) {
      const message = error.message || "Unable to update password.";
      setPasswordError(message);
      toast.error(message);
    } finally {
      setSavingPassword(false);
    }
  };

  const displayName = user?.name || "GCARTZ User";
  const email = user?.email || "No email available";
  const role = user?.role || "user";

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      })
    : "Recently";

  return (
    <main className="min-h-[calc(100vh-5rem)] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-6"
        >
          <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-brand-400">
            Account
          </p>

          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            Profile
          </h1>

          <p className="mt-1 text-xs text-slate-500">
            Manage your GCARTZ account and gaming profile.
          </p>
        </motion.div>

        {/* Profile Card */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#1c1c21]"
        >
          {/* Cover */}
          <div className="relative h-28 overflow-hidden bg-gradient-to-r from-brand-950/50 via-[#1c1c21] to-brand-950/40 sm:h-36">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(0,116,228,0.18),transparent_35%),radial-gradient(circle_at_80%_50%,rgba(99,102,241,0.12),transparent_35%)]" />
          </div>

          {/* Profile Information */}
          <div className="relative px-5 pb-6 sm:px-7">
            <div className="-mt-10 flex flex-col gap-5 sm:-mt-12 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                {/* Avatar */}
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-[#1c1c21] bg-gradient-to-br from-brand-500 to-brand-600 text-xl font-bold text-white shadow-xl shadow-brand-950/30 sm:h-24 sm:w-24 sm:text-2xl">
                  {initials || <UserRound size={28} />}
                </div>

                <div className="pb-1">
                  <h2 className="text-lg font-bold text-white sm:text-xl">
                    {displayName}
                  </h2>

                  <div className="mt-1 flex items-center gap-1.5 !text-[11px] text-slate-500">
                    <Mail size={12} />
                    <span>{email}</span>
                  </div>
                </div>
              </div>

              {/* Role */}
              <div className="flex w-fit items-center gap-2 rounded-lg border border-brand-500/15 bg-brand-500/[0.06] px-3 py-2">
                <ShieldCheck size={13} className="text-brand-400" />

                <span className="!text-[9px] font-semibold uppercase tracking-[0.12em] text-brand-300">
                  {role}
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400">
                  <CalendarDays size={15} />
                </div>

                <p className="!text-[9px] uppercase tracking-[0.12em] text-slate-600">
                  Member Since
                </p>

                <p className="mt-1 text-xs font-semibold text-slate-200">
                  {joinedDate}
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400">
                  <Gamepad2Icon size={15} />
                </div>

                <p className="!text-[9px] uppercase tracking-[0.12em] text-slate-600">
                  Account Type
                </p>

                <p className="mt-1 text-xs font-semibold capitalize text-slate-200">
                  {role}
                </p>
              </div>

              <div className="col-span-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 sm:col-span-1">
                <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
                  <ShieldCheck size={15} />
                </div>

                <p className="!text-[9px] uppercase tracking-[0.12em] text-slate-600">
                  Account Status
                </p>

                <p className="mt-1 text-xs font-semibold text-emerald-400">
                  Verified
                </p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Password & Security */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="mt-5 rounded-2xl border border-white/[0.07] bg-[#1c1c21] p-5 sm:p-7"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400">
                <KeyRound size={18} />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-white sm:text-base">
                  {hasPassword ? "Change Password" : "Set Password"}
                </h2>
                <p className="mt-1 max-w-xl text-xs leading-5 text-slate-400">
                  {hasPassword
                    ? "Update your password used for manual email and password sign-in."
                    : hasGoogle
                      ? "Your account currently uses Google Sign-In only. Set a password below so you can also log in with your email and password."
                      : "Set a password to enable email and password sign-in for your account."}
                </p>
              </div>
            </div>

            <span
              className={`inline-flex w-fit shrink-0 items-center rounded-full border px-2.5 py-1 !text-[10px] font-semibold uppercase tracking-[0.1em] ${
                hasPassword
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                  : "border-amber-500/20 bg-amber-500/10 text-amber-300"
              }`}
            >
              {hasPassword ? "Password Active" : "Google Only"}
            </span>
          </div>

          <form
            onSubmit={handlePasswordSubmit}
            className="mt-5 grid gap-4 sm:grid-cols-2"
            noValidate
          >
            {hasPassword && (
              <div className="sm:col-span-2 sm:max-w-md">
                <label
                  htmlFor="currentPassword"
                  className="mb-1.5 block !text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400"
                >
                  Current Password
                </label>
                <div className="relative">
                  <LockKeyhole
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    id="currentPassword"
                    name="currentPassword"
                    type={showPasswords.current ? "text" : "password"}
                    autoComplete="current-password"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    disabled={savingPassword}
                    placeholder="Enter current password"
                    className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#141418] pl-9 pr-10 text-xs text-white placeholder:text-slate-600 focus:border-brand-500/50 focus:outline-none focus:ring-2 focus:ring-brand-500/15 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => toggleVisibility("current")}
                    aria-label={
                      showPasswords.current
                        ? "Hide current password"
                        : "Show current password"
                    }
                    className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition hover:bg-white/[0.06] hover:text-slate-200"
                  >
                    {showPasswords.current ? (
                      <EyeOff size={14} />
                    ) : (
                      <Eye size={14} />
                    )}
                  </button>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="newPassword"
                className="mb-1.5 block !text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400"
              >
                New Password
              </label>
              <div className="relative">
                <LockKeyhole
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  id="newPassword"
                  name="newPassword"
                  type={showPasswords.next ? "text" : "password"}
                  autoComplete="new-password"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  disabled={savingPassword}
                  placeholder="Minimum 6 characters"
                  className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#141418] pl-9 pr-10 text-xs text-white placeholder:text-slate-600 focus:border-brand-500/50 focus:outline-none focus:ring-2 focus:ring-brand-500/15 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => toggleVisibility("next")}
                  aria-label={
                    showPasswords.next
                      ? "Hide new password"
                      : "Show new password"
                  }
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition hover:bg-white/[0.06] hover:text-slate-200"
                >
                  {showPasswords.next ? (
                    <EyeOff size={14} />
                  ) : (
                    <Eye size={14} />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block !text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400"
              >
                Confirm Password
              </label>
              <div className="relative">
                <LockKeyhole
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showPasswords.confirm ? "text" : "password"}
                  autoComplete="new-password"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  disabled={savingPassword}
                  placeholder="Re-enter new password"
                  className="h-10 w-full rounded-lg border border-white/[0.08] bg-[#141418] pl-9 pr-10 text-xs text-white placeholder:text-slate-600 focus:border-brand-500/50 focus:outline-none focus:ring-2 focus:ring-brand-500/15 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => toggleVisibility("confirm")}
                  aria-label={
                    showPasswords.confirm
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition hover:bg-white/[0.06] hover:text-slate-200"
                >
                  {showPasswords.confirm ? (
                    <EyeOff size={14} />
                  ) : (
                    <Eye size={14} />
                  )}
                </button>
              </div>
            </div>

            {passwordError && (
              <div
                className="rounded-lg border border-red-400/20 bg-red-500/[0.07] px-3 py-2 sm:col-span-2"
                role="alert"
              >
                <p className="!text-[11px] text-red-300">{passwordError}</p>
              </div>
            )}

            <div className="flex items-center justify-end sm:col-span-2">
              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0074e4] px-5 text-xs font-semibold text-white transition hover:bg-[#1a84eb] focus:outline-none focus:ring-2 focus:ring-brand-400/50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingPassword
                  ? "Saving..."
                  : hasPassword
                    ? "Update Password"
                    : "Set Password"}
              </button>
            </div>
          </form>
        </motion.section>

        {/* Account Shortcuts */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mt-5"
        >
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-white">
              Account shortcuts
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <Link
              to="/orders"
              className="group rounded-xl border border-white/[0.06] bg-[#1c1c21] p-4 transition-all duration-200 hover:border-brand-500/20 hover:bg-white/[0.025]"
            >
              <Package
                size={17}
                className="text-cyan-400 transition-transform duration-200 group-hover:scale-110"
              />

              <p className="mt-3 text-xs font-semibold text-slate-200">
                Orders
              </p>

              <p className="mt-1 !text-[10px] text-slate-600">
                Purchase history
              </p>
            </Link>

            <Link
              to="/library"
              className="group rounded-xl border border-white/[0.06] bg-[#1c1c21] p-4 transition-all duration-200 hover:border-brand-500/20 hover:bg-white/[0.025]"
            >
              <Library
                size={17}
                className="text-brand-400 transition-transform duration-200 group-hover:scale-110"
              />

              <p className="mt-3 text-xs font-semibold text-slate-200">
                Library
              </p>

              <p className="mt-1 !text-[10px] text-slate-600">Your games</p>
            </Link>

            <Link
              to="/wishlist"
              className="group rounded-xl border border-white/[0.06] bg-[#1c1c21] p-4 transition-all duration-200 hover:border-brand-500/20 hover:bg-white/[0.025]"
            >
              <Bookmark
                size={17}
                className="text-brand-400 transition-transform duration-200 group-hover:scale-110"
              />

              <p className="mt-3 text-xs font-semibold text-slate-200">
                Wishlist
              </p>

              <p className="mt-1 !text-[10px] text-slate-600">Saved games</p>
            </Link>

            <Link
              to="/cart"
              className="group rounded-xl border border-white/[0.06] bg-[#1c1c21] p-4 transition-all duration-200 hover:border-brand-500/20 hover:bg-white/[0.025]"
            >
              <ShoppingCart
                size={17}
                className="text-amber-400 transition-transform duration-200 group-hover:scale-110"
              />

              <p className="mt-3 text-xs font-semibold text-slate-200">Cart</p>

              <p className="mt-1 !text-[10px] text-slate-600">Current items</p>
            </Link>

            <Link
              to="/settings"
              className="group rounded-xl border border-white/[0.06] bg-[#1c1c21] p-4 transition-all duration-200 hover:border-brand-500/20 hover:bg-white/[0.025]"
            >
              <Settings
                size={17}
                className="text-slate-400 transition-transform duration-200 group-hover:rotate-45"
              />

              <p className="mt-3 text-xs font-semibold text-slate-200">
                Settings
              </p>

              <p className="mt-1 !text-[10px] text-slate-600">
                Account settings
              </p>
            </Link>
          </div>
        </motion.section>
      </div>
    </main>
  );
}

export default Profile;
