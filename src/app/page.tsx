"use client";

import { useEffect, useState } from "react";
import type { Dish } from "@/lib/supabase-types";
import { Button } from "@/components/ui/Button";
import MenuCard from "@/components/ui/MenuCard";
import Link from "next/link";
import { Smartphone, ChefHat, ScanLine, Sparkles, ArrowRight } from "lucide-react";
import { authHeaders } from "@/lib/api-fetch";
import { cn } from "@/lib/utils";

const bentoSteps = [
  {
    icon: ScanLine,
    title: "Browse Menu",
    desc: "Scan a QR code at your table to open the beautiful digital menu instantly on your browser.",
    span: "col-span-1 md:col-span-2 row-span-1",
  },
  {
    icon: Sparkles,
    title: "3D Orbit",
    desc: "Rotate, zoom, and explore details from every angle.",
    span: "col-span-1 md:col-span-1 row-span-1",
  },
  {
    icon: Smartphone,
    title: "View in Space",
    desc: "Project the dish onto your table using AR at 1:1 scale.",
    span: "col-span-1 md:col-span-1 row-span-1",
  },
  {
    icon: ChefHat,
    title: "Order",
    desc: "Call your server to place the order confidently.",
    span: "col-span-1 md:col-span-2 row-span-1",
  },
];

export default function HomePage() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dishes", { headers: { ...authHeaders() } })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setDishes(data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Show only top 3 featured dishes
  const featuredDishes = dishes.slice(0, 3);

  return (
    <div className="bg-[#080808]">
      {/* 1. IMMERSIVE HERO SECTION */}
      <section className="relative min-h-[95vh] md:min-h-screen flex items-end justify-center px-6 pb-24 md:pb-32 overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
          style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=2070")' }}
        />
        {/* Gradients to blend with dark background */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/70 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080808]/80 via-transparent to-transparent pointer-events-none" />
        
        <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col items-start text-left animate-fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/10 border border-gold/20 text-gold text-xs font-sans tracking-[0.2em] uppercase mb-6 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5" />
            The Future of Dining
          </div>
          <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl text-foreground leading-[1.1] mb-6 max-w-4xl drop-shadow-2xl">
            Elevating <br />
            <span className="text-gold italic font-light">Culinary Art.</span>
          </h1>
          <p className="text-lg md:text-xl text-foreground/80 font-sans font-light max-w-xl mb-10 leading-relaxed">
            Experience our masterpiece dishes in stunning 3D before you order. A multi-sensory preview of what awaits.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-6 w-full sm:w-auto">
            <Link href="/menu" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full sm:w-auto shimmer-button rounded-full px-10 py-7 text-sm tracking-wider uppercase font-semibold">
                Explore The Menu
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. PHILOSOPHY / EDITORIAL SECTION */}
      <section className="relative py-24 md:py-40 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          <div className="order-2 lg:order-1 relative aspect-[3/4] rounded-3xl overflow-hidden glassmorphism p-2 animate-fade-up animation-delay-200">
            <div className="absolute inset-0 bg-terracotta/10 mix-blend-overlay z-10 pointer-events-none" />
            <img 
              src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?q=80&w=1500" 
              alt="Chef crafting dish" 
              className="w-full h-full object-cover rounded-2xl"
            />
          </div>
          <div className="order-1 lg:order-2 space-y-8 animate-fade-up">
            <h2 className="font-heading text-4xl md:text-6xl text-foreground leading-tight">
              Tasting with <br />
              <span className="text-terracotta italic font-light">your eyes first.</span>
            </h2>
            <p className="text-foreground/60 font-sans text-lg md:text-xl font-light leading-relaxed">
              We believe dining is an immersive art form. Before the first bite, the anticipation begins visually. Our curated menu isn't just a list of ingredients—it's a 3D gallery of culinary excellence, projected right onto your table.
            </p>
            <div className="pt-4 border-t border-white/10">
              <div className="flex items-center gap-6">
                <div>
                  <span className="block text-gold font-heading text-3xl">100%</span>
                  <span className="text-xs uppercase tracking-widest text-foreground/40 font-sans">Visual Clarity</span>
                </div>
                <div className="w-px h-12 bg-white/10" />
                <div>
                  <span className="block text-gold font-heading text-3xl">Zero</span>
                  <span className="text-xs uppercase tracking-widest text-foreground/40 font-sans">App Downloads</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED MASTERPIECES (HORIZONTAL SCROLL) */}
      <section className="py-24 bg-gradient-to-b from-transparent to-black/40 overflow-hidden relative">
        <div className="max-w-7xl mx-auto px-6 mb-12 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-3xl md:text-5xl text-foreground">Signature <span className="text-gold italic font-light">Dishes</span></h2>
            <p className="text-foreground/50 mt-4 font-sans font-light">Swipe to preview our most beloved creations.</p>
          </div>
          <Link href="/menu" className="hidden md:flex items-center gap-2 text-gold hover:text-white transition-colors uppercase tracking-widest text-xs font-semibold">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="pl-6 md:pl-[max(1.5rem,calc((100vw-80rem)/2))] pb-12 overflow-x-auto snap-x snap-mandatory scrollbar-hide">
          <div className="flex gap-6 w-max pr-6">
            {loading ? (
              [1, 2, 3].map((i) => (
                <div key={i} className="w-[300px] md:w-[400px] aspect-[4/5] glassmorphism rounded-3xl animate-pulse shrink-0 snap-center" />
              ))
            ) : featuredDishes.length === 0 ? (
              <p className="text-foreground/40 font-sans pl-4">No dishes featured currently.</p>
            ) : (
              featuredDishes.map((dish) => (
                <div key={dish.id} className="w-[300px] md:w-[400px] shrink-0 snap-center transition-transform hover:scale-[1.02] duration-500">
                  <MenuCard dish={dish} />
                </div>
              ))
            )}
            
            {/* View More Card */}
            <div className="w-[150px] md:w-[200px] shrink-0 snap-center flex items-center justify-center">
              <Link href="/menu" className="flex flex-col items-center gap-4 text-foreground/40 hover:text-gold transition-colors group">
                <div className="w-16 h-16 rounded-full border border-current flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ArrowRight className="w-6 h-6" />
                </div>
                <span className="text-xs uppercase tracking-widest font-sans font-semibold">Explore All</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. AR EXPERIENCE (BENTO BOX) */}
      <section className="py-24 md:py-40 px-6 max-w-7xl mx-auto relative">
        <div className="text-center mb-16">
          <h2 className="font-heading text-3xl md:text-5xl text-foreground mb-4">
            How to <span className="text-terracotta italic font-light">Experience</span> It
          </h2>
          <p className="text-foreground/50 max-w-lg mx-auto font-sans font-light">A seamless digital journey from exploring the menu to projecting it on your table.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-fr">
          {bentoSteps.map((step, i) => (
            <div 
              key={step.title} 
              className={cn(
                "glassmorphism p-8 md:p-10 rounded-3xl flex flex-col justify-between group hover:border-gold/30 transition-colors duration-500",
                step.span
              )}
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gold/20 to-transparent border border-gold/10 flex items-center justify-center mb-12 group-hover:scale-110 group-hover:from-gold/30 transition-all duration-500">
                <step.icon className="w-6 h-6 text-gold" />
              </div>
              <div>
                <span className="text-[10px] text-terracotta font-sans font-bold tracking-widest uppercase mb-3 block">
                  Step 0{i + 1}
                </span>
                <h3 className="font-heading text-2xl text-foreground mb-3">{step.title}</h3>
                <p className="text-foreground/60 font-sans font-light leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
