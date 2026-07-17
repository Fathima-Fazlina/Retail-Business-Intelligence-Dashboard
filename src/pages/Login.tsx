import { useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { signIn, error, isInitializing } = useAuth();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-light">
        <div className="h-8 w-8 rounded-full border-2 border-slate-200 border-t-primary animate-spin" />
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await signIn(email);
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-light px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-primary flex items-center justify-center">
            <span className="text-white font-display font-extrabold text-xl">G</span>
          </div>
          <h1 className="font-display text-2xl font-extrabold">GreenMart Analytics Portal</h1>
          <p className="text-sm text-slate-500 mt-1">Sign in with your GreenMart owner email</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-soft p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@greenmart.com"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <button
              type="submit"
              disabled={submitting || !email}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary hover:bg-primary-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium py-3 px-4 transition-colors"
            >
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>
          {error && (
            <p className="mt-4 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">{error}</p>
          )}
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          Access is restricted to authorized GreenMart owner accounts.
        </p>
      </div>
    </div>
  );
}
