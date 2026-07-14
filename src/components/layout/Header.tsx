"use client";

import Link from "next/link";
import { Menu, X, User } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { role, profile, signOut } = useAuth();
  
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

  return (
    <header
      className={cn(
        "fixed top-4 left-4 right-4 mx-auto max-w-5xl z-50 transition-all duration-300 transform",
        visible ? "translate-y-0" : "-translate-y-28",
        "glassmorphism border border-white/10 shadow-lg px-4",
        open ? "rounded-[24px]" : "rounded-full"
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16 px-6">
        <Link href="/" className="font-heading text-xl text-gold tracking-wider">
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
              Admin Panel
            </Link>
          )}
          <Link href="/profile" className="text-foreground/50 hover:text-gold transition-colors">
            <User className="w-4 h-4" />
          </Link>
          {profile && (
            <button
              onClick={signOut}
              className="text-xs text-foreground/40 hover:text-gold transition-colors"
            >
              Logout
            </button>
          )}
        </nav>
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden text-foreground p-2"
          aria-label="Toggle menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>
      {open && (
        <div className="md:hidden glassmorphism border-t border-white/5 px-6 py-4 space-y-3">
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
              Admin Panel
            </Link>
          )}
          <Link
            href="/profile"
            onClick={() => setOpen(false)}
            className="block text-foreground/70 hover:text-gold transition-colors"
          >
            Profile
          </Link>
          {profile && (
            <button
              onClick={() => { signOut(); setOpen(false); }}
              className="block text-foreground/40 hover:text-gold transition-colors text-sm text-left w-full"
            >
              Logout
            </button>
          )}
          {!profile && (
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="block text-foreground/40 hover:text-gold transition-colors text-sm"
            >
              Sign In
            </Link>
          )}
        </div>
      )}
    </header>
  );
}




