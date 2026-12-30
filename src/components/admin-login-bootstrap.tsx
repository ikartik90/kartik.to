"use client";

import { useEffect } from "react";
import { ADMIN_LOGIN_PENDING_KEY, adminLogin } from "@/utils/admin-login";

declare global {
  interface Window {
    adminLogin?: () => void;
  }
}

export function AdminLoginBootstrap() {
  useEffect(() => {
    const pending = sessionStorage.getItem(ADMIN_LOGIN_PENDING_KEY);
    if (pending) {
      sessionStorage.removeItem(ADMIN_LOGIN_PENDING_KEY);
      // Fetched only on the way back from signing in.
      import("@/lib/auth/client")
        .then(({ authClient }) => authClient.getSession())
        .then(({ data }) => {
          if (data?.user) console.log("Login successful!");
        })
        .catch((err: unknown) => {
          console.error("[adminLogin] getSession error:", err);
        });
    }

    window.adminLogin = () => void adminLogin();

    return () => {
      delete window.adminLogin;
    };
  }, []);

  return null;
}
