"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice, optimizeImageUrl } from "@/lib/utils";
import { Combo, CustomComboSettings } from "@/types";
import { useCart } from "@/context/CartContext";
import { ArrowRight, Check, ShoppingBag, Sparkles, Layers, Zap, Package } from "lucide-react";

export function ComboOffersSection({
  combos,
  builderSettings,
}: {
  combos: Combo[];
  builderSettings?: CustomComboSettings | null;
}) {
  const router = useRouter();
  const { addComboToCart } = useCart();
  const [addedComboId, setAddedComboId] = useState<string | null>(null);

  const hasCombos = combos && combos.length > 0;
  const showBuilder = Boolean(builderSettings?.isEnabled && builderSettings?.showOnHomepage);

  if (!hasCombos && !showBuilder) {
    return null;
  }

  const handleAddCombo = (combo: Combo) => {
    addComboToCart(combo, 1);
    setAddedComboId(combo.id);
    setTimeout(() => setAddedComboId(null), 2500);
  };

  const handleBuyNow = (combo: Combo) => {
    addComboToCart(combo, 1);
    router.push("/checkout");
  };

  return (
    <section className="py-20 bg-duskk-900 text-white relative overflow-hidden">
      {/* Subtle gold glow accents */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-duskk-gold/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-96 h-96 bg-duskk-gold/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Mode B: Build Your Own Combo Feature Banner */}
        {showBuilder && builderSettings && (
          <div className="mb-14 relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#211d17] via-duskk-950 to-[#272118] border border-duskk-gold/30 p-6 sm:p-8 md:p-10 shadow-2xl">
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-duskk-gold/10 rounded-full blur-2xl pointer-events-none" />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="max-w-2xl">
                <div className="inline-flex items-center space-x-2 bg-duskk-gold/15 text-duskk-gold border border-duskk-gold/30 px-3 py-1 rounded-full text-xs font-mono uppercase tracking-widest mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Interactive Combo Atelier</span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl text-white font-medium">
                  {builderSettings.title || "Build Your Own Custom Combo"}
                </h3>
                <p className="text-duskk-300 text-xs sm:text-sm mt-2 leading-relaxed">
                  {builderSettings.subtitle ||
                    "Handpick your favorite demi-fine earrings, necklaces, and rings to create a personalized gift set with instant bundle savings."}
                </p>
                <div className="flex flex-wrap items-center gap-4 mt-4 text-xs font-mono text-duskk-200">
                  <span className="flex items-center space-x-1.5 text-duskk-champagne">
                    <Check className="w-3.5 h-3.5 text-duskk-gold" />
                    <span>Choose {builderSettings.minItems}-{builderSettings.maxItems} pieces</span>
                  </span>
                  {builderSettings.discountType !== "none" && (
                    <span className="flex items-center space-x-1.5 text-duskk-champagne">
                      <Check className="w-3.5 h-3.5 text-duskk-gold" />
                      <span>
                        {builderSettings.discountType === "percentage"
                          ? `Flat ${builderSettings.discountValue}% Bundle Savings`
                          : `Save ₹${builderSettings.discountValue} Instantly`}
                      </span>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex-shrink-0">
                <Link
                  href="/build-your-combo"
                  className="inline-flex items-center justify-center px-6 py-3.5 bg-duskk-gold text-duskk-950 hover:bg-white text-xs font-bold uppercase tracking-widest rounded-lg transition-all shadow-lg hover:shadow-duskk-gold/20 hover:scale-[1.02]"
                >
                  <Layers className="w-4 h-4 mr-2" />
                  <span>Design Your Combo</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Curated Combo Offers — Independent White Panel */}
        {hasCombos && (
          <div className="bg-white text-duskk-900 rounded-2xl p-6 sm:p-8 md:p-10 shadow-2xl">
            {/* Section Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <span className="text-xs uppercase font-mono tracking-[0.25em] text-duskk-gold block mb-2">
                  CURATED GIFT SETS
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#800020] font-medium">
                  Exclusive Combo
                </h2>
              </div>

              <Link
                href="/combos"
                className="mt-4 md:mt-0 text-xs uppercase tracking-widest text-duskk-900 hover:text-duskk-gold font-semibold flex items-center space-x-1"
              >
                <span>Explore All Combos</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Combos Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {combos.slice(0, 4).map((combo) => {
                const isAdded = addedComboId === combo.id;
                const pieceCount = combo.itemsCount || combo.items?.length || 2;

                return (
                  <div
                    key={combo.id}
                    className="group relative bg-white border border-duskk-200/70 rounded-none overflow-hidden transition-all duration-300 hover:shadow-lg flex flex-col justify-between"
                  >
                    {/* Image Container */}
                    <div className="relative aspect-square w-full overflow-hidden bg-duskk-cream">
                      <Link href={`/combos/${combo.slug}`} className="block w-full h-full relative">
                        <img
                          src={optimizeImageUrl(
                            combo.imageUrl ||
                            (combo.galleryImages && combo.galleryImages[0]) ||
                            "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=500&q=80",
                            500
                          )}
                          alt={combo.title}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                          loading="lazy"
                          decoding="async"
                        />
                      </Link>

                      {/* Discount Badge */}
                      {combo.savingsPercent ? (
                        <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none">
                          <span className="bg-rose-700 text-white text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 shadow-sm">
                            {combo.savingsPercent}% OFF
                          </span>
                        </div>
                      ) : null}

                      {/* Featured Badge */}
                      {combo.isFeatured && (
                        <div className="absolute top-2.5 right-2.5 z-10 bg-black/60 backdrop-blur-sm text-amber-400 p-1.5 rounded-full pointer-events-none">
                          <Sparkles className="w-3.5 h-3.5" />
                        </div>
                      )}

                      {/* Luxury Pieces Count */}
                      <div className="absolute bottom-2.5 left-2.5 z-10 pointer-events-none">
                        <span className="bg-white/90 text-duskk-800 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 shadow-sm border border-duskk-200 inline-flex items-center space-x-1">
                          <Package className="w-3 h-3 text-duskk-gold" />
                          <span>{pieceCount} Luxury Pieces</span>
                        </span>
                      </div>

                      {/* Desktop Hover Quick Add */}
                      <div className="absolute bottom-0 inset-x-0 p-3 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 hidden sm:block z-20">
                        <button
                          onClick={() => handleAddCombo(combo)}
                          disabled={isAdded}
                          className={`w-full py-2.5 text-xs font-medium uppercase tracking-widest transition flex items-center justify-center space-x-1.5 shadow-md ${
                            isAdded
                              ? "bg-emerald-700 text-white"
                              : "bg-white/95 hover:bg-duskk-900 text-duskk-900 hover:text-white backdrop-blur-sm"
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Added to Bag</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Add to Bag</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Card Details */}
                    <div className="p-4 flex flex-col flex-1 justify-between space-y-2.5">
                      <div>
                        <Link
                          href={`/combos/${combo.slug}`}
                          className="block text-sm font-medium text-duskk-900 hover:text-duskk-gold transition line-clamp-1"
                        >
                          {combo.title}
                        </Link>
                        {combo.shortDescription ? (
                          <p className="text-xs text-duskk-500 mt-1 line-clamp-2">
                            {combo.shortDescription}
                          </p>
                        ) : (
                          <p className="text-xs text-duskk-500 mt-1 line-clamp-1 font-mono">
                            Includes: {combo.items?.map((i) => i.product.title).join(", ")}
                          </p>
                        )}
                      </div>

                      {/* Pricing, Mobile Add to Bag & Buy Now */}
                      <div className="pt-2 border-t border-duskk-100 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="flex items-baseline space-x-2">
                              <span className="text-base font-serif font-bold text-duskk-900">
                                {formatPrice(combo.price)}
                              </span>
                              {combo.mrp > combo.price && (
                                <span className="text-xs text-duskk-400 line-through">
                                  {formatPrice(combo.mrp)}
                                </span>
                              )}
                            </div>
                            {combo.savingsAmount && combo.savingsAmount > 0 ? (
                              <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
                                You save {formatPrice(combo.savingsAmount)}
                              </p>
                            ) : null}
                          </div>

                          <button
                            onClick={() => handleAddCombo(combo)}
                            disabled={isAdded}
                            className={`sm:hidden p-1.5 rounded-full transition disabled:opacity-50 ${
                              isAdded ? "bg-emerald-700 text-white" : "bg-duskk-900 text-white"
                            }`}
                            aria-label={isAdded ? "Added to Bag" : "Add to Bag"}
                          >
                            {isAdded ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
                          </button>
                        </div>

                        <button
                          onClick={() => handleBuyNow(combo)}
                          className="w-full py-2 px-3 text-center text-[11px] font-semibold uppercase tracking-wider bg-duskk-gold text-duskk-950 hover:bg-duskk-900 hover:text-white transition flex items-center justify-center space-x-1"
                        >
                          <Zap className="w-3.5 h-3.5" />
                          <span>Buy Now</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
