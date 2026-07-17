"use client";

import { useLanguage } from "@/lib/language-context";
import { cn } from "@/lib/utils";

export default function LanguageToggle({ className }: { className?: string }) {
  const { language, setLanguage } = useLanguage();

  return (
    <div className={cn("flex items-center gap-1 bg-surface-elevated border border-surface-border rounded-full p-1", className)}>
      <button
        onClick={() => setLanguage("en")}
        className={cn(
          "px-3 py-1 text-xs font-sans font-semibold rounded-full transition-all duration-300 uppercase tracking-widest",
          language === "en" 
            ? "bg-gold text-background shadow-[0_0_15px_rgba(212,175,55,0.4)]" 
            : "text-foreground/50 hover:text-foreground"
        )}
      >
        EN
      </button>
      <button
        onClick={() => setLanguage("ar")}
        className={cn(
          "px-3 py-1 text-xs font-sans font-semibold rounded-full transition-all duration-300 uppercase tracking-widest",
          language === "ar" 
            ? "bg-gold text-background shadow-[0_0_15px_rgba(212,175,55,0.4)]" 
            : "text-foreground/50 hover:text-foreground"
        )}
      >
        ع
      </button>
    </div>
  );
}
