"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className={cn("flex items-center gap-1 bg-surface-elevated border border-surface-border rounded-full p-1 w-[72px] h-[34px]", className)}>
      </div>
    );
  }

  const isDark = theme === "dark";

  return (
    <div className={cn("flex items-center gap-1 bg-surface-elevated border border-surface-border rounded-full p-1 relative", className)}>
      <button
        onClick={() => setTheme("light")}
        className={cn(
          "p-1.5 text-xs font-sans rounded-full transition-all duration-300 z-10",
          !isDark 
            ? "bg-gold text-background shadow-[0_0_15px_rgba(212,175,55,0.4)]" 
            : "text-foreground/50 hover:text-foreground"
        )}
        aria-label="Light mode"
      >
        <Sun size={14} />
      </button>
      <button
        onClick={() => setTheme("dark")}
        className={cn(
          "p-1.5 text-xs font-sans rounded-full transition-all duration-300 z-10",
          isDark 
            ? "bg-gold text-background shadow-[0_0_15px_rgba(212,175,55,0.4)]" 
            : "text-foreground/50 hover:text-foreground"
        )}
        aria-label="Dark mode"
      >
        <Moon size={14} />
      </button>
    </div>
  );
}
