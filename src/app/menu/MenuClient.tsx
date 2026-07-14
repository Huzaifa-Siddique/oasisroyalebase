"use client";

import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import MenuCard from "@/components/ui/MenuCard";
import type { Dish } from "@/lib/supabase-types";
import { authHeaders } from "@/lib/api-fetch";
import { toast } from "sonner";
import { arSingleton } from "@/lib/ar-singleton";
import { cn } from "@/lib/utils";
import { Heart } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export default function MenuClient() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [retryCount, setRetryCount] = useState(0);
  const categoryRefs = useRef<Map<string, HTMLElement>>(new Map());
  const { user } = useAuth();

  // Favorites States
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const fetchDishes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/dishes", { headers: { ...authHeaders() } });
      if (!res.ok) throw new Error("Failed to fetch dishes");
      const data = await res.json();
      setDishes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDishes();
  }, [fetchDishes]);

  const fetchFavorites = useCallback(async () => {
    if (!user) {
      setFavorites([]);
      return;
    }
    try {
      const res = await fetch("/api/favorites", { headers: { ...authHeaders() } });
      if (res.ok) {
        const data = await res.json();
        setFavorites((data || []).map((fav: any) => fav.dish_id));
      }
    } catch (e) {
      console.error("Error fetching favorites:", e);
    }
  }, [user]);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const handleToggleFavorite = useCallback(async (dishId: string) => {
    if (!user) {
      toast.error("Please sign in to favorite dishes");
      return;
    }
    
    const isFav = favorites.includes(dishId);
    try {
      if (isFav) {
        setFavorites((prev) => prev.filter((id) => id !== dishId));
        const res = await fetch(`/api/favorites?dish_id=${dishId}`, {
          method: "DELETE",
          headers: { ...authHeaders() },
        });
        if (!res.ok) {
          setFavorites((prev) => [...prev, dishId]);
          toast.error("Failed to remove from favorites");
        } else {
          toast.success("Removed from favorites");
        }
      } else {
        setFavorites((prev) => [...prev, dishId]);
        const res = await fetch("/api/favorites", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
          },
          body: JSON.stringify({ dish_id: dishId }),
        });
        if (!res.ok) {
          setFavorites((prev) => prev.filter((id) => id !== dishId));
          toast.error("Failed to add to favorites");
        } else {
          toast.success("Added to favorites!");
        }
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to update favorites");
    }
  }, [user, favorites]);

  const groupedDishes = useMemo(() => {
    const filtered = showFavoritesOnly
      ? dishes.filter((d) => favorites.includes(d.id))
      : dishes;

    return filtered.reduce<Record<string, Dish[]>>((acc, dish) => {
      const category = dish.category || "Other";
      if (!acc[category]) acc[category] = [];
      acc[category].push(dish);
      return acc;
    }, {});
  }, [dishes, favorites, showFavoritesOnly]);

  const categories = useMemo(() => Object.keys(groupedDishes), [groupedDishes]);

  const categoryBarRef = useRef<HTMLDivElement>(null);

  const scrollToCategory = useCallback((category: string) => {
    arSingleton.detach();
    const el = categoryRefs.current.get(category);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      setActiveCategory(categories[0]);
    }
  }, [categories, activeCategory]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cat = entry.target.getAttribute("data-category");
            if (cat) setActiveCategory(cat);
          }
        }
      },
      { rootMargin: "-100px 0px -60% 0px", threshold: 0 }
    );

    categoryRefs.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [categories]);

  const setCategoryRef = useCallback((category: string, el: HTMLElement | null) => {
    if (el) {
      categoryRefs.current.set(category, el);
    } else {
      categoryRefs.current.delete(category);
    }
  }, []);

  const handleRetry = useCallback(() => {
    setRetryCount((c) => c + 1);
    fetchDishes();
  }, [fetchDishes]);

  return (
    <main className="min-h-screen pb-32 pt-28 sm:pt-32">
      <div className="max-w-7xl mx-auto px-6 py-6 sm:py-12">
        <div className="text-center mb-12">
          <span className="text-gold text-sm font-heading tracking-[0.2em] uppercase">
            Discover
          </span>
          <h1 className="font-heading text-4xl md:text-6xl text-foreground mt-3">
            Our Menu
          </h1>
          <p className="text-foreground/60 mt-4 max-w-xl mx-auto">
            Explore our carefully curated selection of dishes, each crafted
            to elevate your dining experience in 3D and Augmented Reality.
          </p>
        </div>

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <MenuCard key={i} loading />
            ))}
          </div>
        )}

        {error && (
          <div className="text-center text-red-400 py-12">
            <p className="text-xl">Something went wrong</p>
            <p className="text-foreground/50 mt-2">{error}</p>
            <button
              onClick={handleRetry}
              className="mt-4 px-6 py-2 rounded-xl bg-gold/20 text-gold text-sm font-medium hover:bg-gold/30 transition-all"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && categories.length > 0 && (
          <>
            <div
              ref={categoryBarRef}
              className="sticky top-0 z-30 -mx-6 px-6 py-3 mb-8 backdrop-blur-xl bg-[#050505]/80 border-b border-white/5 overflow-x-auto scrollbar-hide"
            >
              <div className="flex gap-2 items-center">
                {user && (
                  <button
                    onClick={() => {
                      arSingleton.detach();
                      setShowFavoritesOnly(!showFavoritesOnly);
                    }}
                    className={cn(
                      "shrink-0 px-4 py-2 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer",
                      showFavoritesOnly
                        ? "bg-red-500/20 text-red-400 border border-red-500/30"
                        : "bg-white/5 text-foreground/50 border border-white/5 hover:bg-white/10"
                    )}
                  >
                    <Heart className={cn("w-3.5 h-3.5", showFavoritesOnly ? "fill-red-400 text-red-400" : "text-foreground/50")} />
                    Favorites ({favorites.length})
                  </button>
                )}
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => scrollToCategory(cat)}
                    className={`shrink-0 px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      activeCategory === cat
                        ? "bg-gold/20 text-gold border border-gold/30"
                        : "bg-white/5 text-foreground/50 border border-white/5 hover:bg-white/10"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              {categories.map((category) => (
                <div
                  key={category}
                  ref={(el) => setCategoryRef(category, el)}
                  data-category={category}
                  className="mb-12 scroll-mt-24"
                >
                  <h2 className="font-heading text-2xl text-foreground mb-6 border-l-2 border-gold/45 pl-3">
                    {category}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {groupedDishes[category].map((dish) => (
                      <MenuCard
                        key={dish.id}
                        dish={dish}
                        onRetry={undefined}
                        isFavorite={favorites.includes(dish.id)}
                        onToggleFavorite={handleToggleFavorite}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {!loading && !error && categories.length === 0 && (
          <div className="text-center text-foreground/50 py-12">
            <p className="text-xl">
              {showFavoritesOnly ? "No favorite dishes yet" : "No dishes available"}
            </p>
            {showFavoritesOnly && (
              <p className="text-xs text-foreground/35 mt-2">
                Tap the heart icon on any dish to add it to your favorites list.
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
