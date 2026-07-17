"use client";

import Link from "next/link";
import { Menu, X, User } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-context";
import LanguageToggle from "@/components/ui/LanguageToggle";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function Header() {
  const [open, setOpen] = useState(false);
  const { role, profile, signOut } = useAuth();
  const { t, dir } = useLanguage();
  
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  const isAdmin = role === "admin" || role === "staff";

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY.current && currentScrollY > 80) {
        setVisible(false);
      } else {
        setVisible(true);
      }
      lastScrollY.current = currentScrollY;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "/", label: t("nav.home") },
    { href: "/menu", label: t("nav.menu") },
  ];

  return (
    <header
      className={cn(
        "fixed top-4 left-4 right-4 mx-auto max-w-5xl z-50 transition-all duration-300 transform",
        visible ? "translate-y-0" : "-translate-y-28",
        "glassmorphism border border-surface-border shadow-lg px-4",
        open ? "rounded-[24px]" : "rounded-full"
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16 px-6">
        <Link href="/" className="font-heading text-xl text-gold tracking-wider shrink-0">
          OASIS ROYALE
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-foreground/70 hover:text-gold transition-colors"
            >
              {link.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              href="/admin"
              className="text-sm text-gold hover:text-gold/80 transition-colors font-semibold"
            >
              {t("nav.admin")}
            </Link>
          )}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageToggle />
          </div>
          <Link href="/profile" className="text-foreground/50 hover:text-gold transition-colors" title={t("nav.profile")}>
            <User className="w-4 h-4" />
          </Link>
          {profile && (
            <button
              onClick={signOut}
              className="text-xs text-foreground/40 hover:text-gold transition-colors uppercase tracking-widest"
            >
              {t("nav.logout")}
            </button>
          )}
        </nav>
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={() => setOpen(!open)}
            className="text-foreground p-2"
            aria-label="Toggle menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <div 
        className={cn(
          "md:hidden absolute -bottom-14 right-2 transition-all duration-300",
          open ? "opacity-0 pointer-events-none" : "opacity-100 pointer-events-auto",
          !visible && "opacity-0 pointer-events-none translate-y-[-20px]"
        )}
      >
        <LanguageToggle className="shadow-lg backdrop-blur-xl bg-surface-elevated/80 border-surface-border" />
      </div>

      {open && (
        <div className="md:hidden glassmorphism border-t border-surface-border px-6 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block text-foreground/70 hover:text-gold transition-colors"
            >
              {link.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="block text-gold hover:text-gold/85 transition-colors font-semibold py-1.5"
            >
              {t("nav.admin")}
            </Link>
          )}
          <div className="flex items-center gap-4 py-2 border-y border-surface-border my-2">
            <ThemeToggle />
            <LanguageToggle />
          </div>
          <Link
            href="/profile"
            onClick={() => setOpen(false)}
            className="block text-foreground/70 hover:text-gold transition-colors"
          >
            {t("nav.profile")}
          </Link>
          {profile && (
            <button
              onClick={() => { signOut(); setOpen(false); }}
              className={cn("block text-foreground/40 hover:text-gold transition-colors text-sm w-full", dir === "rtl" ? "text-right" : "text-left")}
            >
              {t("nav.logout")}
            </button>
          )}
          {!profile && (
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="block text-foreground/40 hover:text-gold transition-colors text-sm"
            >
              {t("nav.signin")}
            </Link>
          )}
        </div>
      )}
    </header>
  );
}




