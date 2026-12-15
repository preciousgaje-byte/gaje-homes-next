"use client";

import React, { useState } from "react";
import { UserProfile } from "@/types/real-estate";
import { Icon } from "./Icons";
import { isSupabaseConfigured } from "@/lib/supabase-client";
import {
  SupabaseSession,
  sendPasswordReset,
  signInWithEmail,
  signUpWithEmail,
} from "@/lib/supabase-auth";

interface AuthModalProps {
  onClose: () => void;
  onSignIn: (user: UserProfile) => void;
}

type Mode = "signin" | "signup" | "forgot";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const toDisplayName = (email: string) =>
  email
    .split("@")[0]
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

export default function AuthModal({ onClose, onSignIn }: AuthModalProps) {
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError("");
    setInfo("");
    setPassword("");
    setConfirm("");
  };

  const finish = (session: SupabaseSession) => {
    onSignIn({
      id: session.user.id,
      name: session.user.full_name || toDisplayName(session.user.email),
      email: session.user.email,
      phone: session.user.phone || "",
    });
    onClose();
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setInfo("");

    const cleanEmail = email.trim().toLowerCase();

    if (!EMAIL_RE.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (mode === "forgot") {
      setLoading(true);
      const r = await sendPasswordReset(cleanEmail);
      setLoading(false);
      if (!r.ok) {
        setError(r.error);
        return;
      }
      setInfo(`If an account exists for ${cleanEmail}, a reset link is on its way.`);
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (mode === "signup") {
      if (!name.trim()) {
        setError("Please tell us your full name.");
        return;
      }
      if (password !== confirm) {
        setError("Passwords don't match.");
        return;
      }
    }

    if (!isSupabaseConfigured()) {
      setError("Sign-in is not available right now (Supabase is not configured).");
      return;
    }

    setLoading(true);
    if (mode === "signup") {
      const r = await signUpWithEmail({
        email: cleanEmail,
        password,
        fullName: name.trim(),
        phone: phone.trim(),
      });
      setLoading(false);
      if (!r.ok) {
        setError(r.error);
        return;
      }
      if (r.session) {
        finish(r.session);
      } else {
        setMode("signin");
        setPassword("");
        setConfirm("");
        setInfo("Account created! Check your email to confirm it, then sign in.");
      }
      return;
    }

    const r = await signInWithEmail(cleanEmail, password);
    setLoading(false);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    if (r.session) finish(r.session);
  };

  const heading =
    mode === "signin"
      ? "Welcome back."
      : mode === "signup"
        ? "Create your account."
        : "Reset your password.";

  const subheading =
    mode === "signin"
      ? "Sign in to sync your saved homes, comparisons, search alerts and scheduled tours."
      : mode === "signup"
        ? "Save homes, compare listings and book tours across Negros Occidental."
        : "Enter your email and we'll send you a link to set a new password.";

  const inputCls =
    "w-full rounded-lg border border-beige-200 bg-beige-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-500/70 focus:border-green-800";
  const labelCls = "mb-1.5 block text-xs font-semibold text-gray-700";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="page-enter relative max-h-[95vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-beige-200 bg-white p-7 shadow-2xl sm:p-9"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={heading}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
        >
          <Icon.Close className="h-4 w-4" />
        </button>

        <div className="mb-5 flex items-center gap-2">
          <Icon.Logo className="h-6 w-6" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-green-800">
            Gaje Homes · Customer account
          </span>
        </div>

        <h2 className="font-serif text-4xl leading-tight text-green-900">{heading}</h2>
        <p className="mt-2 text-sm text-gray-700">{subheading}</p>

        {error && (
          <div role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}
        {info && (
          <div role="status" className="mt-5 rounded-lg border border-green-800/20 bg-green-100 px-3.5 py-2.5 text-xs text-green-900">
            ✓ {info}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {mode === "signup" && (
            <div>
              <label htmlFor="auth-name" className={labelCls}>Full name</label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Juan Dela Cruz"
                className={inputCls}
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className={labelCls}>Email</label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputCls}
            />
          </div>

          {mode === "signup" && (
            <div>
              <label htmlFor="auth-phone" className={labelCls}>
                Mobile number <span className="font-normal text-gray-500">(optional)</span>
              </label>
              <input
                id="auth-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+63 9XX XXX XXXX"
                className={inputCls}
              />
            </div>
          )}

          {mode !== "forgot" && (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="auth-password" className="text-xs font-semibold text-gray-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-[11px] font-medium text-green-800 hover:underline"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className={inputCls}
              />
            </div>
          )}

          {mode === "signup" && (
            <div>
              <label htmlFor="auth-confirm" className={labelCls}>Confirm password</label>
              <input
                id="auth-confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Re-enter your password"
                className={inputCls}
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-green-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Please wait…"
                : mode === "signin"
                  ? "Sign in"
                  : mode === "signup"
                    ? "Create account"
                    : "Send reset link"}
            </button>
            {mode === "signin" && (
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className="rounded-lg border border-green-900 px-5 py-3 text-sm font-semibold text-green-900 transition hover:bg-green-100"
              >
                Need an account? Sign up
              </button>
            )}
          </div>
        </form>

        <div className="mt-5 text-sm">
          {mode === "signin" && (
            <button
              type="button"
              onClick={() => switchMode("forgot")}
              className="font-medium text-green-900 underline underline-offset-2 hover:text-green-700"
            >
              Forgot password?
            </button>
          )}
          {mode !== "signin" && (
            <button
              type="button"
              onClick={() => switchMode("signin")}
              className="font-medium text-green-900 underline underline-offset-2 hover:text-green-700"
            >
              ← Back to sign in
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
