'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Product } from '@/types';
import ProductCard from '@/components/ProductCard';
import QuickViewModal from '@/components/QuickViewModal';
import Reveal from '@/components/Reveal';

export default function RelatedProducts({ products }: { products: Product[] }) {
  const [quickView, setQuickView] = useState<{
    product: Product;
    selections: Record<string, string>;
  } | null>(null);

  if (products.length === 0) return null;

  return (
    <section className="border-t border-[#E5DCCD] vb-paper-deep py-14 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col gap-8">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#D91616] font-semibold mb-1.5">
                ★ Completa tu estilo
              </p>
              <div className="flex items-baseline gap-3 flex-wrap">
                <h2 className="text-3xl sm:text-4xl text-[#141210]">También te puede gustar</h2>
                <span className="font-hand text-2xl text-[#D91616] font-semibold -rotate-2">
                  Vivir Bonito
                </span>
              </div>
            </div>
            <Link
              href="/#catalogo"
              className="text-xs font-semibold uppercase tracking-widest text-gray-500 hover:text-black transition-colors"
            >
              Ver todo el catálogo →
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {products.map((prod, idx) => (
            <ProductCard
              key={prod.id}
              product={prod}
              delay={idx * 70}
              onQuickView={(p, sel) => setQuickView({ product: p, selections: sel })}
            />
          ))}
        </div>
      </div>

      {quickView && (
        <QuickViewModal
          product={quickView.product}
          initialSelections={quickView.selections}
          onClose={() => setQuickView(null)}
        />
      )}
    </section>
  );
}
