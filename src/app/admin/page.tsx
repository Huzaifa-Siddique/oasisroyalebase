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
  AlertTriangle
} from "lucide-react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { Button, Input, Modal } from "@/components/ui";
import { toast } from "sonner";
import type { Dish } from "@/lib/supabase-types";

function AdminDashboardContent() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [loading, setLoading] = useState(true);
  const [dishSearch, setDishSearch] = useState("");
  const [isDishModalOpen, setIsDishModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);

  const [dishForm, setDishForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image_url: "",
    model_url: "",
    poster_url: "",
    ios_src: "",
    is_available: true,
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
      description: "",
      price: "",
      category: "",
      image_url: "",
      model_url: "",
      poster_url: "",
      ios_src: "",
      is_available: true,
    });
    setIsDishModalOpen(true);
  };

  const handleOpenEditDish = (dish: Dish) => {
    setEditingDish(dish);
    setDishForm({
      name: dish.name,
      description: dish.description || "",
      price: String(dish.price),
      category: dish.category,
      image_url: dish.image_url || "",
      model_url: dish.model_url || "",
      poster_url: dish.poster_url || "",
      ios_src: dish.ios_src || "",
      is_available: dish.is_available ?? true,
    });
    setIsDishModalOpen(true);
  };

  const handleSubmitDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishForm.name || !dishForm.price || !dishForm.category) {
      toast.error("Name, Price, and Category are required");
      return;
    }

    const payload = {
      ...dishForm,
      price: Number(dishForm.price),
      metadata: editingDish?.metadata || {},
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
      <div className="pt-32 text-center">
        <p className="text-foreground/40">Loading dishes data...</p>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-16">
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-16 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-white/5 pb-6">
          <SectionHeader
            tag="Administration"
            title="Menu Management"
            subtitle="Manage your restaurant menu items, categories, and 3D/AR models."
            align="left"
            className="!mb-0"
          />
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-b border-white/10 pb-4">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-foreground/35" />
            <input
              type="text"
              placeholder="Search dish, category..."
              value={dishSearch}
              onChange={(e) => setDishSearch(e.target.value)}
              className="pl-9 pr-3 py-2 rounded-xl bg-white/5 border border-white/5 text-xs text-foreground placeholder:text-foreground/35 focus:border-gold/30 focus:outline-none w-full"
            />
          </div>
          <button
            onClick={handleOpenAddDish}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gold text-background font-heading text-xs tracking-wider uppercase font-bold hover:bg-gold/90 transition-all cursor-pointer shadow-lg shadow-gold/15 w-full sm:w-auto justify-center"
          >
            <Plus className="w-4 h-4" />
            Add Dish
          </button>
        </div>

        {/* Dishes list */}
        {filteredDishes.length === 0 ? (
          <GlassCard className="text-center py-16 text-foreground/30">No dishes found.</GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDishes.map((dish) => (
              <GlassCard key={dish.id} className={cn("p-5 flex flex-col justify-between hover:border-gold/20 transition-all relative overflow-hidden", !dish.is_available && "opacity-60")}>
                <div className="space-y-3">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="text-[10px] text-gold font-heading tracking-widest uppercase px-2 py-0.5 rounded bg-gold/10 border border-gold/15">
                        {dish.category}
                      </span>
                      <h3 className="font-heading text-base text-foreground mt-2">{dish.name}</h3>
                    </div>
                    <span className="text-foreground font-heading font-semibold text-sm">
                      {formatPrice(dish.price)}
                    </span>
                  </div>
                  
                  <p className="text-xs text-foreground/60 leading-relaxed line-clamp-3">
                    {dish.description || "No description provided."}
                  </p>

                  <div className="flex flex-col gap-1 text-[10px] text-foreground/45 pt-1 font-mono">
                    {dish.model_url ? (
                      <span className="text-teal-300">✓ GLB Model attached</span>
                    ) : (
                      <span className="text-foreground/30">✕ No GLB Model</span>
                    )}
                    {dish.ios_src ? (
                      <span className="text-teal-300">✓ USDZ Model attached</span>
                    ) : (
                      <span className="text-foreground/30">✕ No USDZ Model</span>
                    )}
                  </div>
                </div>

                <div className="border-t border-white/5 pt-4 mt-6 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-foreground/40 font-heading uppercase">Available:</span>
                    <button
                      onClick={() => handleToggleAvailability(dish)}
                      className={cn(
                        "w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer",
                        dish.is_available ? "bg-gold" : "bg-white/10"
                      )}
                    >
                      <div className={cn(
                        "bg-background w-4.5 h-4.5 rounded-full shadow transition-transform",
                        dish.is_available ? "translate-x-4.5" : "translate-x-0"
                      )} />
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleOpenEditDish(dish)}
                      className="p-2 text-foreground/65 hover:text-gold hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                      title="Edit dish"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteDish(dish.id)}
                      className="p-2 text-foreground/45 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                      title="Delete dish"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
      >
        <form onSubmit={handleSubmitDish} className="space-y-4">
          <Input
            label="Dish Name *"
            value={dishForm.name}
            onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })}
            placeholder="e.g. Artisan Pizza"
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Category *"
              value={dishForm.category}
              onChange={(e) => setDishForm({ ...dishForm, category: e.target.value })}
              placeholder="e.g. Main, Dessert"
              required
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

          <div className="space-y-1">
            <label className="text-[10px] font-heading tracking-wider uppercase text-foreground/50">
              Description
            </label>
            <textarea
              value={dishForm.description}
              onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })}
              placeholder="Describe the dish ingredients and preparation..."
              className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-gold/30 transition-colors placeholder:text-foreground/25 h-20 resize-none font-sans"
            />
          </div>

          <Input
            label="Image URL"
            value={dishForm.image_url}
            onChange={(e) => setDishForm({ ...dishForm, image_url: e.target.value })}
            placeholder="https://..."
          />

          <div className="border-t border-white/5 pt-3 space-y-3">
            <h4 className="text-[10px] font-heading tracking-widest text-gold uppercase">
              3D &amp; AR Files (Optional)
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="GLB Model URL (Android/Web)"
                value={dishForm.model_url}
                onChange={(e) => setDishForm({ ...dishForm, model_url: e.target.value })}
                placeholder="/models/pizza.glb"
              />
              <Input
                label="USDZ Model URL (iOS QuickLook)"
                value={dishForm.ios_src}
                onChange={(e) => setDishForm({ ...dishForm, ios_src: e.target.value })}
                placeholder="/models/pizza.usdz"
              />
            </div>
            <Input
              label="Poster Image URL (Placeholder before 3D model loads)"
              value={dishForm.poster_url}
              onChange={(e) => setDishForm({ ...dishForm, poster_url: e.target.value })}
              placeholder="/models/pizza-placeholder.webp"
            />
          </div>

          <div className="flex items-center justify-between border-t border-white/5 pt-4">
            <span className="text-xs text-foreground/60 font-semibold">Available for Customers</span>
            <button
              type="button"
              onClick={() => setDishForm({ ...dishForm, is_available: !dishForm.is_available })}
              className={cn(
                "w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer",
                dishForm.is_available ? "bg-gold" : "bg-white/10"
              )}
            >
              <div className={cn(
                "bg-background w-4.5 h-4.5 rounded-full shadow transition-transform",
                dishForm.is_available ? "translate-x-4.5" : "translate-x-0"
              )} />
            </button>
          </div>

          <div className="border-t border-white/5 pt-4 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsDishModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
            >
              {editingDish ? "Save Changes" : "Add Dish"}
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
