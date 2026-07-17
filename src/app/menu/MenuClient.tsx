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
import { useLanguage } from "@/lib/language-context";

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

  const { t, dir } = useLanguage();

  const fetchDishes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/dishes", { headers: { ...authHeaders() } });
      if (!res.ok) throw new Error(t("menu.error"));
      const data = await res.json();
      setDishes(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("menu.error"));
    } finally {
      setLoading(false);
    }
  }, [t]);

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

  const getCategoryLabel = useCallback((category: string) => {
    if (dir !== "rtl") return category;
    const firstDish = groupedDishes[category]?.[0];
    return (firstDish && firstDish.category_ar) ? firstDish.category_ar : category;
  }, [dir, groupedDishes]);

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
        <div className="relative rounded-3xl overflow-hidden mb-16 bg-gradient-to-b from-[#0a0a0a] to-transparent border border-surface-border p-10 md:p-16 text-center flex flex-col items-center justify-center">
          <div className="absolute inset-0 bg-gradient-to-br from-gold/5 via-transparent to-transparent opacity-50 pointer-events-none"></div>
          <span className="text-gold text-xs font-heading tracking-[0.3em] uppercase mb-4 relative z-10">
            {t("menu.badge")}
          </span>
          <h1 className="font-heading text-5xl md:text-7xl text-foreground mt-2 relative z-10">
            {t("menu.title1")} <span className="text-gold italic font-light">{t("menu.title2")}</span>
          </h1>
          <p className="text-foreground/60 mt-6 max-w-2xl mx-auto font-sans font-light text-lg relative z-10 leading-relaxed">
            {t("menu.desc")}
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
            <p className="text-xl">{t("menu.error")}</p>
            <p className="text-foreground/50 mt-2">{error}</p>
            <button
              onClick={handleRetry}
              className="mt-4 px-6 py-2 rounded-xl bg-gold/20 text-gold text-sm font-medium hover:bg-gold/30 transition-all"
            >
              {t("menu.retry")}
            </button>
          </div>
        )}

        {!loading && !error && categories.length > 0 && (
          <>
            <div
              ref={categoryBarRef}
              className="sticky top-20 sm:top-24 z-30 mb-12 flex justify-center w-full pointer-events-none"
            >
              <div className="flex gap-2 items-center bg-surface/70 backdrop-blur-2xl border border-surface-border p-2 rounded-full overflow-x-auto scrollbar-hide shadow-2xl pointer-events-auto max-w-full">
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
                        : "bg-surface-elevated text-foreground/50 border border-surface-border hover:bg-surface-elevated"
                    )}
                  >
                    <Heart className={cn("w-3.5 h-3.5", showFavoritesOnly ? "fill-red-400 text-red-400" : "text-foreground/50")} />
                    {t("menu.fav.btn")} ({favorites.length})
                  </button>
                )}
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => scrollToCategory(cat)}
                    className={`shrink-0 px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      activeCategory === cat
                        ? "bg-gold/20 text-gold border border-gold/30"
                        : "bg-surface-elevated text-foreground/50 border border-surface-border hover:bg-surface-elevated"
                    }`}
                  >
                    {getCategoryLabel(cat)}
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
                  className="mb-16 scroll-mt-32"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <h2 className="font-heading text-3xl md:text-4xl text-foreground">
                      {getCategoryLabel(category)}
                    </h2>
                    <div className={cn("h-[1px] flex-1 bg-gradient-to-r from-gold/30 to-transparent", dir === "rtl" && "bg-gradient-to-l")}></div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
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
              {showFavoritesOnly ? t("menu.empty.fav") : t("menu.empty.all")}
            </p>
            {showFavoritesOnly && (
              <p className="text-xs text-foreground/35 mt-2">
                {t("menu.empty.hint")}
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
