"use client";

import { AuthProvider } from "@/lib/auth-context";
import { Toaster } from "sonner";

import { LanguageProvider } from "@/lib/language-context";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <AuthProvider>
        {children}
        <Toaster position="top-right" theme="dark" />
      </AuthProvider>
    </LanguageProvider>
  );
}

