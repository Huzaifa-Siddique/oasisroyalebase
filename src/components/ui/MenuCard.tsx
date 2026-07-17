"use client";

import { useState, useRef, useEffect, useCallback, memo } from "react";
import { createPortal } from "react-dom";
import { cn, formatPrice } from "@/lib/utils";
import type { Dish } from "@/lib/supabase-types";
import { AlertCircle, Heart, X } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { arSingleton, ARState } from "@/lib/ar-singleton";
import { useCardVirtualization } from "@/hooks/useCardVirtualization";
import { canActivateAR, launchAR } from "@/lib/ar";
import { useLanguage } from "@/lib/language-context";

type MenuCardProps = {
  dish?: Dish;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  className?: string;
  isFavorite?: boolean;
  onToggleFavorite?: (dishId: string) => void;
};

function MenuCard({
  dish,
  loading,
  error,
  onRetry,
  className,
  isFavorite = false,
  onToggleFavorite,
}: MenuCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [arState, setArState] = useState<ARState>("idle");
  const [arSupported, setArSupported] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  
  const { dir, t } = useLanguage();
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  // Check AR support on mount
  useEffect(() => {
    let cancelled = false;
    canActivateAR().then((supported) => {
      if (!cancelled) setArSupported(supported);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Cleanup active model-viewer container if card unmounts
  useEffect(() => {
    return () => {
      if (canvasContainerRef.current && arSingleton.getActiveContainer() === canvasContainerRef.current) {
        arSingleton.detach();
      }
    };
  }, []);

  // Garbage collection handler for offscreen virtualization
  const handleGcTrigger = useCallback(() => {
    if (arState !== "idle" && canvasContainerRef.current && arSingleton.getActiveContainer() === canvasContainerRef.current) {
      arSingleton.detach();
    }
  }, [arState]);



  const { ref: cardRef, isNearViewport } = useCardVirtualization({
    onGcTrigger: handleGcTrigger,
  });

  const start3DInteraction = useCallback(async () => {
    if (!dish || !dish.model_url || !canvasContainerRef.current) return;
    try {
      await arSingleton.attachTo(
        canvasContainerRef.current,
        {
          src: dish.model_url,
          poster: dish.poster_url,
          iosSrc: dish.ios_src,
          alt: dish.name,
        },
        (state) => {
          setArState(state);
        }
      );
    } catch (err) {
      setArState("error");
    }
  }, [dish]);

  if (loading) {
    return (
      <div className={cn("glassmorphism rounded-2xl overflow-hidden flex flex-col h-full", className)}>
        <Skeleton variant="image" className="aspect-[4/3] !rounded-none" />
        <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
          <div className="space-y-2">
            <Skeleton variant="text" className="h-5 w-2/3" />
            <Skeleton variant="text" className="h-4 w-full" />
            <Skeleton variant="text" className="h-4 w-1/2" />
          </div>
          <Skeleton variant="text" className="h-11 w-full !rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !dish) {
    return (
      <div
        className={cn(
          "glassmorphism rounded-2xl overflow-hidden flex flex-col items-center justify-center p-8 min-h-[320px] text-center h-full",
          className
        )}
      >
        <AlertCircle className="w-10 h-10 text-red-400 mb-3" />
        <p className="text-foreground/60 text-sm mb-4">
          {error || "Dish unavailable"}
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gold/20 text-gold text-sm font-medium hover:bg-gold/30 transition-all active:scale-95"
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  const isShawarma = dish.name.toLowerCase().includes('shawarma');
  const fallbackShawarmaImage = "https://images.unsplash.com/photo-1528735602780-2ea562828be2?w=800&q=80";
  const finalImageUrl = (isShawarma && !dish.image_url) ? fallbackShawarmaImage : dish.image_url;

  const showImage = !!finalImageUrl && !imageError;
  const isInteractive = arState === "ready";
  const isLoading = arState === "loading";
  const hasModel = !!dish.model_url;

  const displayName = dir === "rtl" && dish.name_ar ? dish.name_ar : dish.name;
  const displayDescription = dir === "rtl" && dish.description_ar ? dish.description_ar : dish.description;
  const displayCategory = dir === "rtl" && dish.category_ar ? dish.category_ar : dish.category;
  
  const displayAllergens = (dir === "rtl" && (dish.metadata as any)?.allergens_ar ? (dish.metadata as any).allergens_ar : ((dish.metadata as any)?.allergens_en || "")) as string;
  const displayPrepTime = (dir === "rtl" && (dish.metadata as any)?.prep_time_ar ? (dish.metadata as any).prep_time_ar : ((dish.metadata as any)?.prep_time_en || "")) as string;

  return (
    <div
      ref={cardRef}
      className={cn(
        "glassmorphism rounded-2xl overflow-hidden group cursor-pointer flex flex-col h-full ambient-glow",
        "transition-all duration-300 hover:scale-[1.01] hover:border-gold/40 hover:shadow-2xl hover:shadow-gold/5",
        !dish.is_available && "opacity-50 pointer-events-none",
        arState !== "idle" ? "ambient-glow-active border-gold/50 shadow-2xl scale-[1.01]" : "",
        className
      )}
    >
      {/* 3D / Image Viewport Container */}
      <div className="aspect-[4/3] relative overflow-hidden bg-surface/40">
        {/* Favorite Button */}
        {onToggleFavorite && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(dish.id);
            }}
            className="absolute top-3 left-3 z-45 p-2 rounded-full 
                       bg-surface/60 border border-surface-border text-foreground/70 
                       backdrop-blur-md transition-all duration-200 
                       hover:text-red-400 hover:bg-surface/80 hover:border-red-400/30
                       active:scale-90"
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
          >
            <Heart
              className={cn(
                "w-4 h-4 transition-transform duration-200 active:scale-125",
                isFavorite ? "fill-red-500 text-red-500 scale-110" : ""
              )}
            />
          </button>
        )}
        {/* Shimmer/Overlay for Loading State */}
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface/60 z-20 gap-3">
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
            <span className="text-gold text-xs font-heading tracking-widest uppercase animate-pulse">
              Loading 3D Model...
            </span>
          </div>
        )}

        {/* Error overlay */}
        {arState === "error" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface/80 z-20 p-4 gap-2 text-center">
            <AlertCircle className="w-8 h-8 text-red-400" />
            <span className="text-red-400 text-xs font-semibold">3D Preview Unstable</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                arSingleton.detach();
              }}
              className="text-xs text-foreground/60 hover:text-foreground underline mt-1"
            >
              Back to Image
            </button>
          </div>
        )}

        {/* 3D Interactive Canvas Container */}
        {hasModel && (
          <div
            ref={canvasContainerRef}
            className={cn(
              "absolute inset-0 w-full h-full z-10 transition-opacity duration-300",
              isInteractive ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
            )}
            style={{ touchAction: isInteractive ? "none" : "auto" }}
          />
        )}

        {/* "✕ Close 3D" Exit Control */}
        {isInteractive && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              arSingleton.detach();
            }}
            className="absolute top-3 right-3 z-40 px-3 py-1.5 rounded-full 
                       bg-surface/80 border border-gold/30 text-gold text-[10px] 
                       font-heading tracking-widest uppercase backdrop-blur-md
                       transition-all duration-200 hover:bg-gold hover:text-background active:scale-95"
            aria-label="Close 3D interaction mode"
          >
            ✕ Close 3D
          </button>
        )}

        {/* Idle state Tap-to-Interact Mask Overlay */}
        {hasModel && arState === "idle" && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              start3DInteraction();
            }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center 
                       bg-surface/30 hover:bg-surface/50 transition-all duration-300 group/mask"
          >
            <div className="px-4 py-2 rounded-xl bg-surface/80 border border-gold/20 text-gold text-xs
                            font-heading tracking-widest uppercase backdrop-blur-md shadow-lg
                            flex items-center gap-2 transition-all duration-300 group-hover/mask:scale-105 group-hover/mask:border-gold/50">
              <svg className="w-3.5 h-3.5 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
              {t("menu.tap_orbit") || "Tap to Orbit 3D"}
            </div>
          </div>
        )}

        {/* Poster Image Layer */}
        <div className={cn(
          "absolute inset-0 w-full h-full transition-opacity duration-300",
          isInteractive ? "opacity-0" : "opacity-100",
          hasModel ? "z-[5]" : "z-10"
        )}>
          {/* Gradient overlay for poster image */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] to-transparent z-10 pointer-events-none" />
          
          {showImage ? (
            <img
              src={isNearViewport ? finalImageUrl : undefined}
              alt={displayName}
              loading="lazy"
              className="w-full h-full object-cover"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-teal/20 to-gold/10 flex items-center justify-center">
              <span className="text-4xl">🍽️</span>
            </div>
          )}
        </div>
      </div>

      {/* Details & Action Section */}
      <div 
        onClick={() => setIsDetailsOpen(true)}
        className="p-4 flex flex-col flex-1 justify-between gap-4 bg-background/90 hover:bg-surface-elevated transition-colors"
      >
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-heading text-lg text-foreground truncate group-hover:text-gold transition-colors">{displayName}</h3>
            <span className="text-gold font-heading text-sm flex-shrink-0">
              {formatPrice(dish.price)}
            </span>
          </div>
          <p className="text-sm text-foreground/60 line-clamp-2 leading-relaxed">{displayDescription}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsDetailsOpen(true);
            }}
            className={cn(
              "flex-1 min-h-[44px] rounded-xl bg-surface-elevated text-foreground/80 text-xs font-heading tracking-wider uppercase border border-surface-border",
              "flex items-center justify-center transition-all duration-200 active:scale-[0.97]",
              "hover:bg-surface-elevated hover:text-foreground"
            )}
          >
            {t("menu.details") || "Details"}
          </button>
          
          {hasModel && arSupported && (
            <button
              onClick={async (e) => {
                e.stopPropagation();
                try {
                  await launchAR(dish.model_url!, dish.ios_src);
                } catch (err) {
                  console.error("Failed to launch AR:", err);
                }
              }}
              className={cn(
                "flex-1 min-h-[44px] rounded-xl bg-gold/10 text-gold text-xs font-heading tracking-wider uppercase border border-gold/20",
                "flex items-center justify-center gap-1.5 transition-all duration-200 active:scale-[0.97]",
                "hover:bg-gold/20 hover:border-gold/30"
              )}
              title="View in your space using Augmented Reality"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
              {t("menu.ar") || "AR View"}
            </button>
          )}
        </div>
      </div>

      {/* Dish Details Dialog Modal */}
      {isDetailsOpen && typeof window !== "undefined" && createPortal(
        <div 
          className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-surface/85 backdrop-blur-md transition-all animate-fade-in"
          onClick={(e) => {
            e.stopPropagation();
            setIsDetailsOpen(false);
          }}
        >
          <div 
            className="relative w-full max-w-xl bg-gradient-to-b from-[#0f1b20] to-[#050b0d] border border-gold/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              onClick={() => setIsDetailsOpen(false)}
              className="absolute top-4 right-4 z-50 p-2 rounded-full bg-surface/60 border border-surface-border text-foreground/70 hover:text-gold transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Image/3D Area */}
            <div className="w-full aspect-[16/10] relative bg-surface/40 border-b border-surface-border shrink-0">
              {showImage ? (
                <img src={finalImageUrl} alt={dish.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-5xl">🍽️</div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-surface/80 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Content Area */}
            <div className="p-6 flex flex-col justify-between overflow-y-auto gap-6">
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] text-gold font-heading tracking-widest uppercase px-2 py-0.5 rounded bg-gold/10 border border-gold/15">
                    {displayCategory}
                  </span>
                  <h2 className="font-heading text-2xl text-foreground mt-2">{displayName}</h2>
                  <p className="text-gold font-heading font-semibold text-lg mt-1">{formatPrice(dish.price)}</p>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs text-foreground/45 font-heading uppercase tracking-wider">{t("menu.description") || "Description"}</h4>
                  <p className="text-sm text-foreground/80 leading-relaxed font-sans">
                    {displayDescription || "A delicious culinary masterpiece crafted with fresh premium ingredients and styled to perfection."}
                  </p>
                </div>

                {/* Info Grid */}
                {(displayAllergens || displayPrepTime) && (
                  <div className="grid grid-cols-2 gap-4 border-t border-surface-border pt-4">
                    {displayAllergens && (
                      <div>
                        <span className="text-[10px] text-foreground/40 block font-heading uppercase tracking-widest">{t("menu.allergens") || "Allergens"}</span>
                        <span className="text-xs text-foreground/80 font-mono mt-1 block">{displayAllergens}</span>
                      </div>
                    )}
                    {displayPrepTime && (
                      <div>
                        <span className="text-[10px] text-foreground/40 block font-heading uppercase tracking-widest">{t("menu.prep_time") || "Prep Time"}</span>
                        <span className="text-xs text-foreground/80 font-mono mt-1 block">{displayPrepTime}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-4 border-t border-surface-border">
                {hasModel && arSupported && (
                  <button
                    onClick={async () => {
                      try {
                        await launchAR(dish.model_url!, dish.ios_src);
                      } catch (err) {
                        console.error("Failed to launch AR:", err);
                      }
                    }}
                    className="w-full min-h-[46px] rounded-xl bg-teal/20 text-teal-300 text-xs font-heading tracking-wider uppercase border border-teal/20 flex items-center justify-center gap-1.5 hover:bg-teal/30 active:scale-95 transition-all"
                  >
                    View in Space (AR)
                  </button>
                )}
                <button
                  onClick={() => setIsDetailsOpen(false)}
                  className="w-full min-h-[46px] rounded-xl bg-surface-elevated border border-surface-border text-foreground/80 hover:bg-surface-elevated hover:text-foreground text-xs font-heading tracking-wider uppercase flex items-center justify-center active:scale-95 transition-all"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

export default memo(MenuCard);


