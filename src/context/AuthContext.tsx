import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { AccountInfo } from "@azure/msal-browser";
import { config } from "../services/config";
import type { AppUser } from "../types";

const SESSION_KEY = "greenmart_auth_email";

interface AuthContextValue {
  isAuthenticated: boolean;
  isInitializing: boolean;
  user: AppUser | null;
  account: AccountInfo | null;
  error: string | null;
  signIn: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isAuthorized(email: string): boolean {
  const owners = config.app.authorizedOwners;
  // Empty list = no restriction configured, so allow everyone.
  if (!owners || owners.length === 0) {
    return true;
  }
  return owners.includes(email.trim().toLowerCase());
}

function toAppUser(email: string): AppUser {
  const namePart = email.split("@")[0];
  const name = namePart
    .split(/[._-]/)
    .filter(Boolean)
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join(" ");
  const initials = (namePart[0] || "?").toUpperCase() + (namePart[1] || "").toUpperCase();
  return { name: name || email, email, initials };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(SESSION_KEY);
    if (stored && isAuthorized(stored)) {
      setEmail(stored);
    }
    setIsInitializing(false);
  }, []);

  const signIn = async (inputEmail: string) => {
    setError(null);
    const normalized = inputEmail.trim().toLowerCase();
    if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!isAuthorized(normalized)) {
      setError("This email is not authorized for the GreenMart analytics portal.");
      return;
    }
    window.localStorage.setItem(SESSION_KEY, normalized);
    setEmail(normalized);
  };

  const signOut = async () => {
    window.localStorage.removeItem(SESSION_KEY);
    setEmail(null);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: !!email,
      isInitializing,
      user: email ? toAppUser(email) : null,
      // No Microsoft/AAD account in email-login mode. Kept (always null) so
      // components like PowerBIEmbed that read `account` continue to no-op
      // instead of crashing.
      account: null,
      error,
      signIn,
      signOut
    }),
    [email, isInitializing, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}