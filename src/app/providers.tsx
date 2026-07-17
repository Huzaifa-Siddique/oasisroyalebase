"use client";

import { AuthProvider } from "@/lib/auth-context";
import { Toaster } from "sonner";

import { LanguageProvider } from "@/lib/language-context";
import { ThemeProvider } from "next-themes";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <LanguageProvider>
        <AuthProvider>
          {children}
          <Toaster position="top-right" theme="dark" />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

