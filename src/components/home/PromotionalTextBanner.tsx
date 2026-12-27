import React from "react";

export function PromotionalTextBanner() {
  return (
    <section className="w-full bg-[#FAF8F5] border-y border-[#EAE3DA]/60 py-7 sm:py-8 md:py-10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 select-none">
        <div className="flex flex-col items-center justify-center gap-4 sm:gap-5 text-center">
          {/* Line 1 — Centered Luxury Editorial Heading */}
          <h2 className="font-['Bodoni_Moda',Georgia,serif] text-[26px] sm:text-[36px] md:text-[44px] lg:text-[52px] xl:text-[60px] uppercase tracking-[0.06em] sm:tracking-[0.08em] font-normal text-duskk-800 leading-tight max-w-full">
            CHERISH YOUR LOVE
          </h2>

          {/* Line 2 — Centered Burgundy Capsule with Champagne-Gold Accent */}
          <div className="inline-flex items-center justify-center bg-[#800020] border border-[#C5A880]/60 px-5 py-2 sm:px-8 sm:py-2.5 md:px-10 md:py-3 rounded-full shadow-[3px_3px_0px_#C5A880] sm:shadow-[4px_4px_0px_#C5A880] max-w-full">
            <span className="font-sans text-xs sm:text-sm md:text-base lg:text-lg uppercase tracking-[0.12em] sm:tracking-[0.16em] font-bold text-white whitespace-nowrap leading-none">
              EVERYDAY LUXURY COLLECTION
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
