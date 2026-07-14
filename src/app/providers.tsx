"use client";

import { AuthProvider } from "@/lib/auth-context";
import { Toaster } from "sonner";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <Toaster position="top-right" theme="dark" />
    </AuthProvider>
  );
}

