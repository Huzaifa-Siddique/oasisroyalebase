"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { SectionHeader } from "@/components/ui/Section";
import GlassCard from "@/components/ui/GlassCard";
import { formatPrice, cn } from "@/lib/utils";
import { authHeaders } from "@/lib/api-fetch";
import { useAuth } from "@/lib/auth-context";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  X,
  Check,
  AlertTriangle,
  Sparkles
} from "lucide-react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { Button, Input, Modal } from "@/components/ui";
import { toast } from "sonner";
import type { Dish } from "@/lib/supabase-types";

import { useLanguage } from "@/lib/language-context";

function AdminDashboardContent() {
  const { t, dir } = useLanguage();
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [dishSearch, setDishSearch] = useState("");
  const [isDishModalOpen, setIsDishModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);

  const [dishForm, setDishForm] = useState({
    name: "",
    name_ar: "",
    description: "",
    description_ar: "",
    price: "",
    category: "",
    category_ar: "",
    image_url: "",
    model_url: "",
    poster_url: "",
    ios_src: "",
    is_available: true,
    allergens_en: "",
    allergens_ar: "",
    prep_time_en: "",
    prep_time_ar: "",
  });

  const fetchDishes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dishes", { headers: { ...authHeaders() } });
      if (!res.ok) throw new Error("Failed to fetch dishes");
      const data = await res.json();
      setDishes(data || []);
    } catch (err: any) {
      toast.error(err.message || "Failed to load dishes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDishes();
  }, [fetchDishes]);

  const handleOpenAddDish = () => {
    setEditingDish(null);
    setDishForm({
      name: "",
      name_ar: "",
      description: "",
      description_ar: "",
      price: "",
      category: "",
      category_ar: "",
      image_url: "",
      model_url: "",
      poster_url: "",
      ios_src: "",
      is_available: true,
      allergens_en: "",
      allergens_ar: "",
      prep_time_en: "",
      prep_time_ar: "",
    });
    setIsDishModalOpen(true);
  };

  const handleOpenEditDish = (dish: Dish) => {
    setEditingDish(dish);
    setDishForm({
      name: dish.name,
      name_ar: dish.name_ar || "",
      description: dish.description || "",
      description_ar: dish.description_ar || "",
      price: String(dish.price),
      category: dish.category,
      category_ar: dish.category_ar || "",
      image_url: dish.image_url || "",
      model_url: dish.model_url || "",
      poster_url: dish.poster_url || "",
      ios_src: dish.ios_src || "",
      is_available: dish.is_available ?? true,
      allergens_en: (dish.metadata as any)?.allergens_en || "",
      allergens_ar: (dish.metadata as any)?.allergens_ar || "",
      prep_time_en: (dish.metadata as any)?.prep_time_en || "",
      prep_time_ar: (dish.metadata as any)?.prep_time_ar || "",
    });
    setIsDishModalOpen(true);
  };

  const handleSubmitDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishForm.name || !dishForm.price || !dishForm.category) {
      toast.error("Name, Price, and Category are required");
      return;
    }

    const { allergens_en, allergens_ar, prep_time_en, prep_time_ar, ...restForm } = dishForm;
    const payload = {
      ...restForm,
      price: Number(restForm.price),
      metadata: {
        ...(editingDish?.metadata as any || {}),
        allergens_en,
        allergens_ar,
        prep_time_en,
        prep_time_ar,
      },
    };

    try {
      let res;
      if (editingDish) {
        res = await fetch(`/api/admin/dishes/${editingDish.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/admin/dishes", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders() },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Save operation failed");
      }

      toast.success(editingDish ? "Dish updated successfully!" : "Dish added successfully!");
      setIsDishModalOpen(false);
      fetchDishes();
    } catch (e: any) {
      toast.error(e.message || "Failed to save dish");
    }
  };

  const handleToggleAvailability = async (dish: Dish) => {
    try {
      const res = await fetch(`/api/admin/dishes/${dish.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ is_available: !dish.is_available }),
      });
      if (!res.ok) throw new Error("Operation failed");
      
      setDishes((prev) =>
        prev.map((d) => (d.id === dish.id ? { ...d, is_available: !d.is_available } : d))
      );
      toast.success(`${dish.name} availability updated`);
    } catch {
      toast.error("Failed to toggle availability");
    }
  };

  const handleDeleteDish = async (dishId: string) => {
    if (!confirm("Are you sure you want to delete this dish?")) return;
    try {
      const res = await fetch(`/api/admin/dishes/${dishId}`, {
        method: "DELETE",
        headers: { ...authHeaders() },
      });
      if (!res.ok) throw new Error("Operation failed");

      setDishes((prev) => prev.filter((d) => d.id !== dishId));
      toast.success("Dish deleted successfully");
    } catch {
      toast.error("Failed to delete dish");
    }
  };

  const filteredDishes = useMemo(() => {
    const query = dishSearch.toLowerCase().trim();
    if (!query) return dishes;
    return dishes.filter(
      (d) =>
        d.name.toLowerCase().includes(query) ||
        d.category.toLowerCase().includes(query) ||
        (d.description && d.description.toLowerCase().includes(query))
    );
  }, [dishes, dishSearch]);

  if (loading) {
    return (
      <div className="pt-32 text-center min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
          <p className="text-gold text-xs font-heading tracking-widest uppercase animate-pulse">Loading System...</p>
        </div>
      </div>
    );
  }

  const activeCount = dishes.filter(d => d.is_available).length;
  const categoriesCount = new Set(dishes.map(d => d.category)).size;

  return (
    <div className="flex min-h-screen bg-[#050505] pt-[88px]">
      {/* Sidebar Navigation */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-surface-border bg-background p-6 sticky top-[88px] h-[calc(100vh-88px)]">
        <div className="mb-10">
          <span className="text-gold text-[10px] font-heading tracking-[0.3em] uppercase">Control Center</span>
        </div>
        <nav className="flex-1 space-y-2">
          <button className="flex items-center gap-3 w-full px-4 py-3 bg-gold/10 text-gold rounded-xl text-sm font-medium transition-colors border border-gold/20 shadow-[0_0_15px_rgba(212,175,55,0.05)]">
            <Edit2 className="w-4 h-4" />
            {t("admin.title")}
          </button>
        </nav>
        <div className="pt-6 border-t border-surface-border">
          <button className="flex items-center gap-3 w-full px-4 py-3 text-foreground/40 hover:text-red-400 hover:bg-red-400/10 rounded-xl text-sm font-medium transition-all">
            <AlertTriangle className="w-4 h-4" />
            Base Tier Admin
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 px-4 md:px-8 lg:px-12 py-8 space-y-8 overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-surface-border pb-6">
          <SectionHeader
            tag="Administration"
            title={t("admin.title")}
            subtitle={t("admin.subtitle")}
            align="left"
            className="!mb-0"
          />
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <GlassCard className="p-6 flex flex-col gap-1 border-surface-border hover:border-gold/20 transition-all bg-surface">
            <span className="text-foreground/40 text-[10px] font-heading uppercase tracking-widest">{t("admin.stats.total")}</span>
            <span className="text-4xl font-heading text-foreground">{dishes.length}</span>
          </GlassCard>
          <GlassCard className="p-6 flex flex-col gap-1 border-surface-border hover:border-teal-400/20 transition-all bg-surface">
            <span className="text-foreground/40 text-[10px] font-heading uppercase tracking-widest">{t("admin.stats.active")}</span>
            <span className="text-4xl font-heading text-teal-400">{activeCount}</span>
          </GlassCard>
          <GlassCard className="p-6 flex flex-col gap-1 border-surface-border hover:border-gold/20 transition-all bg-surface">
            <span className="text-foreground/40 text-[10px] font-heading uppercase tracking-widest">{t("admin.stats.cats")}</span>
            <span className="text-4xl font-heading text-gold">{categoriesCount}</span>
          </GlassCard>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-b border-surface-border pb-4">
          <div className="relative w-full sm:max-w-xs">
            <Search className={cn("absolute top-2.5 h-4 w-4 text-foreground/35", dir === "rtl" ? "right-3" : "left-3")} />
            <input
              type="text"
              placeholder={t("admin.search")}
              value={dishSearch}
              onChange={(e) => setDishSearch(e.target.value)}
              className={cn("py-2.5 rounded-xl bg-surface-elevated border border-surface-border text-sm text-foreground placeholder:text-foreground/30 focus:border-gold/40 focus:bg-surface-elevated focus:outline-none w-full transition-all", dir === "rtl" ? "pr-9 pl-3" : "pl-9 pr-3")}
            />
          </div>
          <button
            onClick={handleOpenAddDish}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold text-background font-heading text-xs tracking-wider uppercase font-bold hover:bg-gold/90 transition-all cursor-pointer shadow-[0_0_20px_rgba(212,175,55,0.2)] hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] w-full sm:w-auto justify-center hover:scale-105 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            {t("admin.add")}
          </button>
        </div>

        {/* Dishes list */}
        {filteredDishes.length === 0 ?
          <GlassCard className="text-center py-16 text-foreground/30">{t("admin.empty")}</GlassCard>
        : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDishes.map((dish) => (
              <GlassCard key={dish.id} className={cn("flex flex-col hover:border-gold/30 hover:shadow-[0_0_30px_rgba(212,175,55,0.05)] transition-all duration-300 relative overflow-hidden group bg-surface p-0", !dish.is_available && "opacity-50 grayscale-[50%]")}>
                {/* Image Header */}
                <div className="h-36 w-full bg-surface/40 relative border-b border-surface-border shrink-0">
                  {dish.image_url ? (
                    <img src={dish.image_url} alt={dish.name} className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl opacity-30">🍽️</div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-surface/20 to-transparent pointer-events-none" />
                  <span className="absolute top-3 left-3 text-[9px] text-gold font-heading tracking-widest uppercase px-2 py-1 rounded bg-surface/60 border border-gold/20 backdrop-blur-md">
                    {dish.category}
                  </span>
                </div>
                
                {/* Content */}
                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div>
                    <div className="flex justify-between items-start gap-3">
                      <h3 className="font-heading text-lg text-foreground group-hover:text-gold transition-colors line-clamp-1">{dish.name}</h3>
                      <span className="text-gold font-heading font-semibold text-sm shrink-0">
                        {formatPrice(dish.price)}
                      </span>
                    </div>
                    <p className="text-xs text-foreground/50 leading-relaxed line-clamp-2 mt-2 font-sans">
                      {dish.description || "No description provided."}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5 text-[10px] pt-4 border-t border-surface-border font-mono">
                    <div className="flex items-center justify-between">
                      <span className="text-foreground/40 uppercase tracking-widest">3D Orbit (GLB)</span>
                      {dish.model_url ? <span className="text-teal-400">Attached</span> : <span className="text-red-400/50">Missing</span>}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-foreground/40 uppercase tracking-widest">AR iOS (USDZ)</span>
                      {dish.ios_src ? <span className="text-teal-400">Attached</span> : <span className="text-red-400/50">Missing</span>}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-4 mt-2 border-t border-surface-border">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-foreground/40 font-heading uppercase tracking-widest">Active</span>
                      <button
                        onClick={() => handleToggleAvailability(dish)}
                        className={cn(
                          "w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer",
                          dish.is_available ? "bg-gold" : "bg-surface-elevated"
                        )}
                      >
                        <div className={cn(
                          "bg-background w-4 h-4 rounded-full shadow transition-transform",
                          dish.is_available ? "translate-x-4" : "translate-x-0"
                        )} />
                      </button>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleOpenEditDish(dish)}
                        className="p-2 text-foreground/50 hover:text-gold hover:bg-gold/10 rounded-lg transition-colors cursor-pointer"
                        title="Edit dish"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteDish(dish.id)}
                        className="p-2 text-foreground/50 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                        title="Delete dish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>

      {/* Dish Edit/Add Modal */}
      <Modal
        open={isDishModalOpen}
        onClose={() => setIsDishModalOpen(false)}
        title={editingDish ? "Edit Menu Dish" : "Add New Menu Dish"}
        className="max-w-2xl bg-[#050505]/95 backdrop-blur-3xl border-gold/20 shadow-[0_0_50px_rgba(212,175,55,0.05)]"
      >
        <form onSubmit={handleSubmitDish} className="space-y-5">
          <div className="bg-surface border border-surface-border p-4 rounded-xl space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Dish Name (English) *"
                value={dishForm.name}
                onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })}
                placeholder="e.g. Artisan Pizza"
                required
              />
              <Input
                label="Dish Name (Arabic)"
                value={dishForm.name_ar}
                onChange={(e) => setDishForm({ ...dishForm, name_ar: e.target.value })}
                placeholder="e.g. بيتزا أرتيزان"
                dir="rtl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Category (English) *"
                value={dishForm.category}
                onChange={(e) => setDishForm({ ...dishForm, category: e.target.value })}
                placeholder="e.g. Main"
                required
              />
              <Input
                label="Category (Arabic)"
                value={dishForm.category_ar}
                onChange={(e) => setDishForm({ ...dishForm, category_ar: e.target.value })}
                placeholder="e.g. رئيسي"
                dir="rtl"
              />
              <Input
                label="Price ($) *"
                type="number"
                step="0.01"
                value={dishForm.price}
                onChange={(e) => setDishForm({ ...dishForm, price: e.target.value })}
                placeholder="0.00"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-heading tracking-wider uppercase text-foreground/50">
                  Description (English)
                </label>
                <textarea
                  value={dishForm.description}
                  onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })}
                  placeholder="Describe the dish ingredients..."
                  className="w-full bg-surface-elevated border border-surface-border rounded-xl px-4 py-3 text-xs text-foreground focus:outline-none focus:border-gold/40 focus:bg-surface-elevated transition-all placeholder:text-foreground/25 h-24 resize-none font-sans"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-heading tracking-wider uppercase text-foreground/50">
                  Description (Arabic)
                </label>
                <textarea
                  value={dishForm.description_ar}
                  onChange={(e) => setDishForm({ ...dishForm, description_ar: e.target.value })}
                  placeholder="وصف الطبق..."
                  dir="rtl"
                  className="w-full bg-surface-elevated border border-surface-border rounded-xl px-4 py-3 text-xs text-foreground focus:outline-none focus:border-gold/40 focus:bg-surface-elevated transition-all placeholder:text-foreground/25 h-24 resize-none font-sans"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Allergens (English)"
                value={dishForm.allergens_en}
                onChange={(e) => setDishForm({ ...dishForm, allergens_en: e.target.value })}
                placeholder="e.g. Gluten Free, Nuts"
              />
              <Input
                label="Allergens (Arabic)"
                value={dishForm.allergens_ar}
                onChange={(e) => setDishForm({ ...dishForm, allergens_ar: e.target.value })}
                placeholder="e.g. خالي من الغلوتين"
                dir="rtl"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Prep Time (English)"
                value={dishForm.prep_time_en}
                onChange={(e) => setDishForm({ ...dishForm, prep_time_en: e.target.value })}
                placeholder="e.g. 15 - 20 mins"
              />
              <Input
                label="Prep Time (Arabic)"
                value={dishForm.prep_time_ar}
                onChange={(e) => setDishForm({ ...dishForm, prep_time_ar: e.target.value })}
                placeholder="e.g. ١٥ - ٢٠ دقيقة"
                dir="rtl"
              />
            </div>
            
            <Input
              label="Cover Image URL"
              value={dishForm.image_url}
              onChange={(e) => setDishForm({ ...dishForm, image_url: e.target.value })}
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div className="bg-surface border border-surface-border p-4 rounded-xl space-y-4">
            <h4 className="text-[10px] font-heading tracking-widest text-gold uppercase flex items-center gap-2">
              <Sparkles className="w-3 h-3" />
              3D &amp; AR Files (Optional)
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="GLB Model (Android/Web)"
                value={dishForm.model_url}
                onChange={(e) => setDishForm({ ...dishForm, model_url: e.target.value })}
                placeholder="/models/pizza.glb"
              />
              <Input
                label="USDZ Model (iOS QuickLook)"
                value={dishForm.ios_src}
                onChange={(e) => setDishForm({ ...dishForm, ios_src: e.target.value })}
                placeholder="/models/pizza.usdz"
              />
            </div>
            <Input
              label="Loading Poster Image"
              value={dishForm.poster_url}
              onChange={(e) => setDishForm({ ...dishForm, poster_url: e.target.value })}
              placeholder="/models/pizza-placeholder.webp"
            />
          </div>

          <div className="flex items-center justify-between bg-surface border border-surface-border p-4 rounded-xl">
            <div className="flex flex-col">
              <span className="text-sm text-foreground/90 font-medium">Available for Order</span>
              <span className="text-[10px] text-foreground/40 mt-0.5">Toggle if the item is currently out of stock</span>
            </div>
            <button
              type="button"
              onClick={() => setDishForm({ ...dishForm, is_available: !dishForm.is_available })}
              className={cn(
                "w-12 h-6 rounded-full p-0.5 transition-colors cursor-pointer",
                dishForm.is_available ? "bg-gold" : "bg-surface-elevated"
              )}
            >
              <div className={cn(
                "bg-background w-5 h-5 rounded-full shadow transition-transform",
                dishForm.is_available ? "translate-x-6" : "translate-x-0"
              )} />
            </button>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDishModalOpen(false)}
              className="border-surface-border hover:bg-surface-elevated"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="bg-gold hover:bg-gold/90 text-background px-8 shadow-[0_0_20px_rgba(212,175,55,0.2)]"
            >
              {editingDish ? "Save Changes" : "Create Dish"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}
