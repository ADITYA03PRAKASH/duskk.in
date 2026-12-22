import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/product/ProductCard";
import { getProducts, getCategories, getBanners } from "@/services/catalog.service";
import { optimizeImageUrl } from "@/lib/utils";
import { getPublicTestimonials, getTestimonialSectionSettings } from "@/services/testimonials.service";
import { getPromotionalCoupon } from "@/services/pricing.service";
import { getPublishedCombos, getCustomComboSettings } from "@/services/combo.service";
import { ComboOffersSection } from "@/components/home/ComboOffersSection";
import { ArrowRight, Sparkles, ShieldCheck, Truck, RefreshCw, Gem, Heart, Star, Award, ExternalLink } from "lucide-react";

import { Hero } from "@/components/home/Hero";
import { MobileCategoryNav } from "@/components/home/MobileCategoryNav";
import { PromotionalTextBanner } from "@/components/home/PromotionalTextBanner";

export const revalidate = 60; // ISR cache 60 seconds

export default async function HomePage() {
  const [
    categories,
    featuredResult,
    bestSellersResult,
    testimonials,
    testimonialSection,
    banners,
    promoCoupon,
    combos,
    customComboSettings,
  ] = await Promise.all([
    getCategories(),
    getProducts({ limit: 4, featured: true }),
    getProducts({ limit: 4, bestSeller: true }),
    getPublicTestimonials(),
    getTestimonialSectionSettings(),
    getBanners(),
    getPromotionalCoupon(),
    getPublishedCombos(),
    getCustomComboSettings(),
  ]);

  const featuredProducts = featuredResult.products;
  const bestSellers = bestSellersResult.products;

  // CMS Hero Banner — find active hero banner matching 'hero' type
  const heroBanner = banners.find(
    (b: any) => b.banner_type === "hero" && b.is_active !== false
  );

  return (
    <>
      <Navbar initialPromoCoupon={promoCoupon} />

      <main className="flex-1">
        {/* Accessible Primary Heading for SEO and Screen Readers */}
        <h1 className="sr-only">DUSKK — Modern Demi-Fine Jewellery Collection</h1>

        {/* Mobile Horizontal Category Navigation — below header, above hero */}
        <MobileCategoryNav categories={categories} />

        {/* 1. HERO SECTION — Render only if an active CMS HERO banner exists */}
        {heroBanner && (
          <Hero
            link={heroBanner.link_url}
            imageUrl={heroBanner.image_url_desktop}
            isActive={heroBanner.is_active !== false}
          />
        )}

        {/* 2. PROMOTIONAL TEXT SECTION — Three-text editorial banner */}
        <PromotionalTextBanner />

        {/* 3. FEATURED CATEGORIES — Desktop/Tablet only; on mobile, horizontal MobileCategoryNav is shown above Hero */}
        <section className="hidden md:block py-20 lg:py-8 bg-[#8B0000] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-14">
              <span className="text-xs uppercase font-mono tracking-[0.25em] text-duskk-gold block mb-2">
                CURATED ATELIER
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-white font-medium">
                Shop By Category
              </h2>
              <div className="w-12 h-0.5 bg-duskk-gold mx-auto mt-4" />
            </div>

            <div
              className={`grid grid-cols-2 sm:grid-cols-3 ${
                categories.length <= 4
                  ? "lg:grid-cols-4 max-w-5xl mx-auto"
                  : categories.length === 5
                  ? "lg:grid-cols-5 max-w-6xl mx-auto"
                  : "lg:grid-cols-6"
              } gap-4 sm:gap-6 justify-center`}
            >
              {categories.map((cat: any) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="group flex flex-col items-center text-center bg-white p-3 border border-duskk-200/80 shadow-sm hover:shadow-md transition-all duration-300 w-full"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-duskk-100 mb-3">
                    <img
                      src={optimizeImageUrl(
                        cat.image_url ||
                        cat.image ||
                        (cat.slug === "earrings"
                          ? "https://i.pinimg.com/736x/f3/6c/23/f36c237d407964256dbd7ca71a760284.jpg"
                          : "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=400&q=80"),
                        400
                      )}
                      alt={cat.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="font-serif text-sm font-bold text-duskk-900 group-hover:text-duskk-gold transition">
                    {cat.name}
                  </h3>
                  <span className="text-[11px] text-duskk-500 mt-0.5">Explore &rarr;</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* CURATED GIFT SETS — EXCLUSIVE COMBO OFFERS */}
        <ComboOffersSection combos={combos} builderSettings={customComboSettings} />

        {/* 3. NEW ARRIVALS & FEATURED PIECES */}
        <section className="py-20 bg-[#8B0000] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <span className="text-xs uppercase font-mono tracking-[0.25em] text-[#D4AF37] block mb-2">
                  FRESH AT THE VAULT
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl text-white font-medium">
                  New Arrivals
                </h2>
              </div>
              <Link
                href="/shop?sort=newest"
                className="mt-4 md:mt-0 text-xs uppercase tracking-widest text-[#F5E6E6] hover:text-[#D4AF37] font-semibold flex items-center space-x-1"
              >
                <span>View All New Additions</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {featuredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>

        {/* 4. PROMOTIONAL BANNER — Driven by existing CMS coupon */}
        {promoCoupon && (
          <section className="py-16 bg-duskk-900 text-white relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
              <span className="text-xs uppercase font-mono tracking-[0.3em] text-duskk-gold block mb-2">
                LIMITED TIME OFFER
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-light mb-4">
                {promoCoupon.description || (
                  promoCoupon.discountType === "PERCENT"
                    ? `Unlock ${promoCoupon.discountValue}% Off Your Order`
                    : `Enjoy Flat ₹${promoCoupon.discountValue} Off Your Order`
                )}
              </h2>
              <p className="text-xs sm:text-sm text-duskk-300 max-w-lg mx-auto mb-6">
                Apply code{" "}
                <strong className="text-duskk-gold font-mono font-bold bg-white/10 px-2 py-0.5 rounded">
                  {promoCoupon.code}
                </strong>{" "}
                at guest checkout.{" "}
                {promoCoupon.minOrderValue > 0
                  ? `Valid on orders above ₹${promoCoupon.minOrderValue.toLocaleString("en-IN")}. `
                  : ""}
                {promoCoupon.discountType === "PERCENT" && promoCoupon.maxDiscount
                  ? `Maximum discount up to ₹${promoCoupon.maxDiscount.toLocaleString("en-IN")}. `
                  : ""}
                Complimentary insured express shipping on all orders.
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center px-8 py-3.5 bg-duskk-gold hover:bg-duskk-goldHover text-duskk-900 text-xs font-semibold uppercase tracking-widest transition shadow-lg"
              >
                <span>Shop With Code</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </section>
        )}

        {/* 5. BEST SELLERS */}
        <section className="py-20 bg-[#8B0000] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <span className="text-xs uppercase font-mono tracking-[0.25em] text-duskk-gold block mb-2">
                  MOST-LOVED DESIGNS
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl text-white font-medium">
                  Best Sellers
                </h2>
              </div>
              <Link
                href="/shop?sort=popular"
                className="mt-4 md:mt-0 text-xs uppercase tracking-widest text-duskk-900 hover:text-duskk-gold font-semibold flex items-center space-x-1"
              >
                <span>View All Best Sellers</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {bestSellers.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>

        {/* 6. BRAND STORY SECTION */}
        <section className="py-12 sm:py-14 bg-white border-y border-duskk-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12 lg:gap-14">
              {/* Compact Portrait Image (approx. 280-300px width, 350-360px height on desktop) */}
              <div className="w-full max-w-[280px] sm:max-w-[290px] md:w-[290px] lg:w-[300px] flex-shrink-0">
                <div className="relative w-full h-[350px] sm:h-[360px] overflow-hidden shadow-xl border border-duskk-200/80">
                  <img
                    src="https://i.pinimg.com/736x/5a/bd/84/5abd84ac52a6b23b4d28f69d9252214f.jpg"
                    alt="DUSKK Craftsmanship — Crafted For The Modern Muse"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-105"
                  />
                </div>
              </div>

              {/* Story Content Block */}
              <div className="flex-1 max-w-xl space-y-3.5 text-left">
                <span className="text-[11px] uppercase font-mono tracking-[0.25em] text-duskk-gold block font-semibold">
                  THE DUSKK STORY
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#800020] font-light leading-snug">
                  Crafted For The Modern Muse
                </h2>
                <div className="space-y-2.5 text-xs sm:text-[13px] text-[#0F0F0F] leading-relaxed">
                  <p>
                    DUSKK was founded in New Delhi with a clear conviction: creating refined demi-fine jewellery for everyday wear without unnecessary luxury markups. We handcraft pieces using hypoallergenic 925 sterling silver and medical-grade stainless steel finished in radiant gold plating.
                  </p>
                  <p>
                    From organic baroque pearls selected by hand to brilliant-cut zircons, each design is made in limited artisan batches to maintain uncompromising quality and everyday durability.
                  </p>
                </div>

                <div className="pt-1">
                  <Link
                    href="/about"
                    className="inline-flex items-center text-xs uppercase font-mono tracking-widest text-duskk-900 border-b border-duskk-900 pb-0.5 hover:text-duskk-gold hover:border-duskk-gold transition-colors font-semibold"
                  >
                    Read Our Story &rarr;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. WHY DUSKK PILLARS */}
        <section className="py-20 bg-[#8B0000] text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-14">
              <span className="text-xs uppercase font-mono tracking-[0.25em] text-duskk-gold block mb-2">
                UNCOMPROMISING QUALITY
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-white font-medium">
                The DUSKK Standard
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="bg-white p-6 border border-duskk-200/80 text-center space-y-3 shadow-sm">
                <div className="w-12 h-12 bg-duskk-cream text-duskk-gold rounded-full flex items-center justify-center mx-auto">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#800020]">Demi-Fine Gold</h3>
                <p className="text-xs text-[#0F0F0F] leading-relaxed">
                  Substantially thicker gold plating that outlasts ordinary costume jewellery and retains its warm golden sheen.
                </p>
              </div>

              <div className="bg-white p-6 border border-duskk-200/80 text-center space-y-3 shadow-sm">
                <div className="w-12 h-12 bg-duskk-cream text-duskk-gold rounded-full flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#800020]">Hypoallergenic</h3>
                <p className="text-xs text-[#0F0F0F] leading-relaxed">
                  100% Nickel-free, Lead-free, and Cadmium-free. Safe for sensitive ears and delicate skin.
                </p>
              </div>

              <div className="bg-white p-6 border border-duskk-200/80 text-center space-y-3 shadow-sm">
                <div className="w-12 h-12 bg-duskk-cream text-duskk-gold rounded-full flex items-center justify-center mx-auto">
                  <Truck className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#800020]">Insured Delivery</h3>
                <p className="text-xs text-[#0F0F0F] leading-relaxed">
                  Fast delivery across 26,000+ Indian pincodes in our signature tamper-proof velvet unboxing.
                </p>
              </div>

              <div className="bg-white p-6 border border-duskk-200/80 text-center space-y-3 shadow-sm">
                <div className="w-12 h-12 bg-duskk-cream text-duskk-gold rounded-full flex items-center justify-center mx-auto">
                  <RefreshCw className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#800020]">7-Day Easy Returns</h3>
                <p className="text-xs text-[#0F0F0F] leading-relaxed">
                  Shop with complete peace of mind. Instant return scheduling with doorstep pickup.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 8. TESTIMONIALS / CUSTOMER EXPERIENCES */}
        {testimonials && testimonials.length > 0 && (
          <section className="py-20 bg-[#8B0000] text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <span className="text-xs uppercase font-mono tracking-[0.25em] text-duskk-gold block mb-2">
                {testimonialSection.eyebrow || "CUSTOMER EXPERIENCES"}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-duskk-900 font-medium mb-4">
                {testimonialSection.heading || "Loved By Modern Muses"}
              </h2>
              {testimonialSection.description ? (
                <p className="text-xs sm:text-sm text-duskk-600 max-w-lg mx-auto mb-10">
                  {testimonialSection.description}
                </p>
              ) : (
                <div className="mb-12" />
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
                {testimonials.map((item) => (
                  <div
                    key={item.id}
                    className="p-6 bg-duskk-50 border border-duskk-200 rounded space-y-3 flex flex-col justify-between shadow-sm"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex text-amber-500">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < item.rating ? "fill-current" : "text-duskk-200"
                              }`}
                            />
                          ))}
                        </div>
                        {item.source_type && (
                          <span className="text-[10px] uppercase font-mono text-duskk-500 bg-duskk-100 px-2 py-0.5 rounded">
                            {item.source_type}
                          </span>
                        )}
                      </div>

                      <p className="text-xs sm:text-sm text-duskk-700 italic leading-relaxed">
                        &ldquo;{item.review_text}&rdquo;
                      </p>
                    </div>

                    <div className="pt-3 border-t border-duskk-200 flex flex-col gap-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-xs font-bold text-duskk-900 font-serif">
                            {item.customer_name}
                          </h4>
                          <span className="text-[11px] text-duskk-500">
                            {item.location ? `${item.location}` : ""}
                            {item.is_verified_buyer
                              ? `${item.location ? " • " : ""}Verified Buyer`
                              : ""}
                          </span>
                        </div>
                        {item.avatar_url && (
                          <img
                            src={item.avatar_url}
                            alt={item.customer_name}
                            className="w-8 h-8 rounded-full object-cover border border-duskk-200"
                          />
                        )}
                      </div>

                      {item.source_url && (
                        <a
                          href={item.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-duskk-gold hover:underline inline-flex items-center gap-1 mt-1 font-medium"
                        >
                          <span>View Original Review</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
