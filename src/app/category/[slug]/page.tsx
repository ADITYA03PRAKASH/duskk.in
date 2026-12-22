import React from "react";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/product/ProductCard";
import { getCategoryBySlug, getProducts } from "@/services/catalog.service";
import { getPageBanner } from "@/services/banner.service";
import { CategoryPageBanner } from "@/components/layout/CategoryPageBanner";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface CategoryPageProps {
  params: { slug: string };
  searchParams: { sort?: string };
}

export const revalidate = 30;

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = params;
  const { sort } = searchParams;

  const [category, pageBanner] = await Promise.all([
    getCategoryBySlug(slug),
    getPageBanner(slug),
  ]);

  if (!category) {
    notFound();
  }

  const productsResult = await getProducts({
    categoryId: category.id,
    category: slug,
    sort: sort || "recommended",
    limit: 60,
  });

  const products = productsResult.products;

  return (
    <>
      <Navbar />

      <main className="flex-1 bg-[#8B0000] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link
              href="/shop"
              className="inline-flex items-center text-xs tracking-wider uppercase text-[#F5E6E6] hover:text-[#D4AF37] space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to all collections</span>
            </Link>
          </div>

          {/* Category Banner / Header */}
          <CategoryPageBanner
            banner={pageBanner}
            fallbackTitle={category.name}
            fallbackLabel="COLLECTION"
            fallbackDescription={category.description || undefined}
          />

          {/* Sorting Header */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-8 border-b border-white/20 pb-4">
            <span className="text-xs text-[#F5E6E6]">
              Showing {products.length} {category.name} designs
            </span>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link
                href={`/category/${slug}`}
                className={`px-3 py-1 rounded whitespace-nowrap ${!sort || sort === "newest" ? "bg-[#176B3A] text-white font-medium" : "text-[#F5E6E6] hover:bg-white/10"}`}
              >
                Newest
              </Link>
              <Link
                href={`/category/${slug}?sort=popular`}
                className={`px-3 py-1 rounded whitespace-nowrap ${sort === "popular" ? "bg-[#176B3A] text-white font-medium" : "text-[#F5E6E6] hover:bg-white/10"}`}
              >
                Popular
              </Link>
              <Link
                href={`/category/${slug}?sort=price_asc`}
                className={`px-3 py-1 rounded whitespace-nowrap ${sort === "price_asc" ? "bg-[#176B3A] text-white font-medium" : "text-[#F5E6E6] hover:bg-white/10"}`}
              >
                Price: Low &rarr; High
              </Link>
            </div>
          </div>

          {/* Grid */}
          {products.length === 0 ? (
            <div className="bg-white p-12 text-center border border-duskk-200 max-w-md mx-auto my-8">
              <p className="text-sm text-[#252525]">No products currently in this collection.</p>
              <Link href="/shop" className="mt-4 inline-block px-4 py-2 bg-[#176B3A] text-white text-xs uppercase">
                Explore Other Jewels
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {products.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
