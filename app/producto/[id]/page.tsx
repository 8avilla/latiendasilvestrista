import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProduct, getActiveProducts } from '@/lib/store-data';
import AddToCart from './AddToCart';
import ProductGallery from './ProductGallery';
import ProductTabs from './ProductTabs';
import StickyAddToCart from './StickyAddToCart';
import ProductViewTracker from './ProductViewTracker';
import RelatedProducts from './RelatedProducts';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://latiendasilvestrista.com';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: 'Producto no encontrado' };

  const ogImage = product.images[0] ?? `${SITE_URL}/images/hero_colombia.jpg`;
  const url = `${SITE_URL}/producto/${id}`;

  return {
    title: product.name,
    description: product.description
      ? `${product.description} — $${product.price.toLocaleString('es-CO')} COP. Envíos a toda Colombia.`
      : `Compra ${product.name} de La Tienda Silvestrista — $${product.price.toLocaleString('es-CO')} COP. Envíos a toda Colombia.`,
    alternates: { canonical: url },
    openGraph: {
      title: `${product.name} — La Tienda Silvestrista`,
      description: `Compra ${product.name} por $${product.price.toLocaleString('es-CO')} COP. Envíos a toda Colombia.`,
      url,
      images: [{ url: ogImage, alt: product.name }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.name} — La Tienda Silvestrista`,
      images: [ogImage],
    },
  };
}

export default async function ProductoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, allProducts] = await Promise.all([
    getProduct(id),
    getActiveProducts().catch(() => []),
  ]);
  if (!product || !product.active) notFound();

  const others = allProducts.filter(p => p.id !== product.id);
  const sameCategory = others.filter(p => p.category === product.category && !p.soldOut);
  const rest = others.filter(p => !sameCategory.includes(p) && !p.soldOut);
  const related = [...sameCategory, ...rest].slice(0, 4);

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || `${product.name} de La Tienda Silvestrista`,
    image: product.images,
    brand: { '@type': 'Brand', name: 'La Tienda Silvestrista' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'COP',
      price: product.price,
      availability: product.soldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
      url: `${SITE_URL}/producto/${id}`,
      seller: { '@type': 'Organization', name: 'La Tienda Silvestrista' },
    },
    ...(product.images[0] && { thumbnailUrl: product.images[0] }),
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: product.category, item: `${SITE_URL}/#catalogo` },
      { '@type': 'ListItem', position: 3, name: product.name, item: `${SITE_URL}/producto/${id}` },
    ],
  };

  return (
    <>
      <ProductViewTracker productId={product.id} productName={product.name} price={product.price} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <main className="flex-1 vb-paper">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-gray-400 mb-8" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-black transition-colors">Inicio</Link>
            <span>/</span>
            <Link href="/#catalogo" className="hover:text-black transition-colors capitalize">{product.category}</Link>
            <span>/</span>
            <span className="text-black font-medium truncate max-w-[200px] sm:max-w-xs">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
            {/* Galería */}
            <div className="lg:sticky lg:top-24 animate-fade-in">
              <ProductGallery
                images={product.images}
                name={product.name}
                freeShipping={product.freeShipping}
                soldOut={product.soldOut}
              />
            </div>

            {/* Info */}
            <div className="flex flex-col gap-6 lg:py-2 animate-fade-up">
              <div>
                <div className="flex items-center gap-2.5 mb-2.5">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#D91616] font-semibold">
                    ★ {product.category}
                  </p>
                  {product.freeShipping && !product.soldOut && (
                    <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full">
                      Envío gratis
                    </span>
                  )}
                </div>

                <h1
                  className="text-3xl sm:text-4xl lg:text-[2.6rem] text-black leading-[1.08] mb-4"
                  style={{ fontFamily: 'var(--font-dm-serif)' }}
                >
                  {product.name}
                </h1>

                <div className="flex items-baseline gap-2.5">
                  <p
                    className="text-3xl sm:text-4xl font-bold text-black"
                    style={{ fontFamily: 'var(--font-dm-serif)' }}
                  >
                    ${product.price.toLocaleString('es-CO')}
                  </p>
                  <span className="text-xs uppercase tracking-widest text-gray-400">COP</span>
                </div>
              </div>

              <div id="add-to-cart-section">
                <AddToCart product={product} />
              </div>

              <ProductTabs description={product.description} />

              {/* Garantías */}
              <div className="pt-4 border-t border-[#E5DCCD] grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-stone-600">
                <div className="flex items-center gap-2.5 bg-white/90 rounded-xl p-3 border border-[#E5DCCD]">
                  <svg className="w-4 h-4 text-[#D91616] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                  </svg>
                  <span className="font-medium text-[#141210] leading-tight">Envíos a toda Colombia</span>
                </div>
                <div className="flex items-center gap-2.5 bg-white/90 rounded-xl p-3 border border-[#E5DCCD]">
                  <svg className="w-4 h-4 text-[#D91616] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                  </svg>
                  <span className="font-medium text-[#141210] leading-tight">Pago seguro Bold</span>
                </div>
                <div className="flex items-center gap-2.5 bg-white/90 rounded-xl p-3 border border-[#E5DCCD]">
                  <svg className="w-4 h-4 text-[#D91616] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                  </svg>
                  <span className="font-medium text-[#141210] leading-tight">Calidad garantizada</span>
                </div>
              </div>

              <Link
                href="/#catalogo"
                className="text-xs text-gray-400 hover:text-black transition-colors underline underline-offset-4 w-fit"
              >
                ← Ver toda la colección
              </Link>
            </div>
          </div>
        </div>

        {/* Productos relacionados */}
        <RelatedProducts products={related} />
      </main>

      <StickyAddToCart
        productName={product.name}
        price={product.price}
        soldOut={product.soldOut ?? false}
      />
    </>
  );
}
