import type { Metadata } from 'next';
import { getActiveProducts, getCategories } from '@/lib/store-data';
import Hero from '@/components/Hero';
import TrustBand from '@/components/TrustBand';
import ProductGrid from '@/components/ProductGrid';
import FAQ from '@/components/FAQ';
import SizeGuide from '@/components/SizeGuide';
import PageviewTracker from '@/components/PageviewTracker';

export const metadata: Metadata = {
  title: 'La Tienda Silvestrista',
  description:
    'Compra camisetas, gorras, sombreros, manillas y vasos con diseños exclusivos de moda silvestrista. Envíos a toda Colombia.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'La Tienda Silvestrista — Compra productos de moda silvestrista',
    description:
      'Camisetas, gorras, sombreros y más con diseños exclusivos. Envíos a toda Colombia.',
    url: '/',
  },
};

export default async function Home() {
  const [products, categories] = await Promise.all([
    getActiveProducts().catch(() => []),
    getCategories().catch(() => []),
  ]);

  return (
    <main className="flex-1 w-full">
      <PageviewTracker />
      <Hero productCount={products.length} categories={categories} />

      <TrustBand />

      <section id="catalogo" className="vb-paper w-full">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-16 sm:py-20">
          <ProductGrid products={products} categories={categories} />
        </div>
      </section>

      <SizeGuide />

      <FAQ />
    </main>
  );
}
