'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { Product } from '@/types';
import { useCart } from '@/components/CartProvider';
import { usePopup } from '@/components/PopupProvider';
import { trackEvent } from '@/lib/sessionId';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  delay?: number;
  onQuickView?: (product: Product, selections: Record<string, string>) => void;
}

function initSelections(product: Product): Record<string, string> {
  const result: Record<string, string> = {};
  for (const group of product.variantGroups ?? []) {
    if (group.options.length > 0) result[group.name] = group.options[0];
  }
  return result;
}

export default function ProductCard({
  product,
  priority = false,
  delay = 0,
  onQuickView,
}: ProductCardProps) {
  const { addItem, openSidebar } = useCart();
  const { openPopup } = usePopup();
  const [selections, setSelections] = useState<Record<string, string>>(() => initSelections(product));
  const [added, setAdded] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const [manualBrowse, setManualBrowse] = useState(false);
  const [visible, setVisible] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);

  const images = product.images ?? [];
  const hasMultiple = images.length > 1;
  const currentImage = images[imgIdx] ?? '';
  const hoverSwapImage = !manualBrowse && hasMultiple && imgIdx === 0 ? images[1] : null;

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.02, rootMargin: '80px 0px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  function prev(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setManualBrowse(true);
    setImgIdx(i => (i - 1 + images.length) % images.length);
  }

  function next(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setManualBrowse(true);
    setImgIdx(i => (i + 1) % images.length);
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null || !hasMultiple) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) < 40) return;
    setManualBrowse(true);
    setImgIdx(i => (delta > 0 ? (i + 1) % images.length : (i - 1 + images.length) % images.length));
    touchStartX.current = null;
  }

  function handleAdd() {
    const doAdd = () => {
      addItem(product, Object.keys(selections).length > 0 ? selections : undefined);
      openSidebar();
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
      trackEvent('add_to_cart', {
        productId: product.id,
        productName: product.name,
        price: product.price,
      });
    };
    if (product.showPopup && product.popupImage) {
      openPopup(doAdd, product.popupImage);
    } else {
      doAdd();
    }
  }

  const groups = product.variantGroups ?? [];

  return (
    <div className="h-full relative group/wrap">
      {/* Cinta adhesiva sutil que aparece al pasar el mouse (guiño Polaroid Vivir Bonito) */}
      <div
        className="vb-tape pointer-events-none hidden lg:block absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-16 h-4 -rotate-2 opacity-0 group-hover/wrap:opacity-95 transition-opacity duration-300"
        aria-hidden="true"
      />
      <article
        ref={cardRef}
        style={{ animationDelay: `${delay}ms` }}
        className={`group flex flex-col h-full rounded-2xl overflow-hidden bg-white border border-[#E7DFD2] hover:border-[#D5C9B7] shadow-[0_4px_16px_-6px_rgba(20,18,16,0.08)] hover:shadow-[0_20px_42px_-14px_rgba(20,18,16,0.18)] hover:-translate-y-1 transition-all duration-300 ${
          visible ? 'animate-fade-up' : 'opacity-0'
        }`}
      >
        {/* Contenedor de imagen */}
        <div
          className="relative aspect-[3/4] overflow-hidden bg-gray-100 shrink-0"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <Link href={`/producto/${product.id}`} className="block w-full h-full relative">
            {currentImage ? (
              <>
                <Image
                  src={currentImage}
                  alt={product.name}
                  fill
                  className={`object-cover transition-all duration-700 ease-out group-hover:scale-[1.06] ${
                    hoverSwapImage ? 'lg:group-hover:opacity-0' : ''
                  }`}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  preload={priority}
                />
                {hoverSwapImage && (
                  <Image
                    src={hoverSwapImage}
                    alt={`${product.name} — vista alternativa`}
                    fill
                    className="hidden lg:block object-cover opacity-0 group-hover:opacity-100 scale-105 group-hover:scale-[1.02] transition-all duration-500 ease-out"
                    sizes="(max-width: 1024px) 33vw, 25vw"
                  />
                )}
              </>
            ) : (
              <div className="w-full h-full bg-gray-100" />
            )}

            {/* Overlay hover sutil */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-60 lg:opacity-35 lg:group-hover:opacity-75 transition-opacity duration-500" />
          </Link>

          {/* Badge envío gratis — top left */}
          {product.freeShipping && !product.soldOut && (
            <div className="pointer-events-none absolute top-3 left-3 bg-emerald-600/95 backdrop-blur-xs text-white text-[9px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full shadow-sm">
              Envío gratis
            </div>
          )}

          {/* Badge stock bajo / últimas unidades — top right */}
          {!product.soldOut &&
            product.stockTracked &&
            product.stock != null &&
            product.stock > 0 &&
            product.stock <= 5 && (
              <div
                className={`pointer-events-none absolute top-3 right-3 text-white text-[9px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full shadow-sm ${
                  product.stock <= 2 ? 'bg-red-600 animate-pulse' : 'bg-orange-500'
                }`}
              >
                {product.stock <= 2
                  ? `¡Último${product.stock === 1 ? '' : 's'}! ${product.stock}`
                  : `Solo ${product.stock} disponibles`}
              </div>
            )}
          {!product.soldOut &&
            product.lastUnits &&
            !(product.stockTracked && product.stock != null && product.stock > 0 && product.stock <= 5) && (
              <div className="pointer-events-none absolute top-3 right-3 bg-orange-500 animate-pulse text-white text-[9px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full shadow-sm">
                Últimas unidades
              </div>
            )}

          {/* Badge agotado */}
          {product.soldOut && (
            <div className="pointer-events-none absolute inset-0 bg-black/45 backdrop-blur-[1px] flex items-center justify-center">
              <span className="bg-white text-black text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full shadow">
                Agotado
              </span>
            </div>
          )}

          {/* Badge de precio */}
          <div className="pointer-events-none absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-md">
            <span
              className="text-sm font-bold text-black leading-none"
              style={{ fontFamily: 'var(--font-dm-serif)' }}
            >
              ${product.price.toLocaleString('es-CO')}
            </span>
          </div>

          {/* Botón Vista Rápida */}
          {onQuickView && (
            <button
              type="button"
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product, selections);
              }}
              aria-label={`Vista rápida de ${product.name}`}
              title="Vista rápida"
              className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 bg-black/80 hover:bg-red-600 text-white backdrop-blur-sm px-2.5 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-wider shadow-md transition-all duration-200 lg:opacity-0 lg:translate-y-2 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 active:scale-95 cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
              <span className="hidden sm:inline">Ver</span>
            </button>
          )}

          {/* Flechas y puntos si hay varias fotos */}
          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Imagen anterior"
                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/85 hover:bg-white flex items-center justify-center opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-all shadow-sm text-base font-medium cursor-pointer"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Imagen siguiente"
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/85 hover:bg-white flex items-center justify-center opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-all shadow-sm text-base font-medium cursor-pointer"
              >
                ›
              </button>
              <div className="absolute bottom-12 lg:bottom-3 left-1/2 -translate-x-1/2 z-10 flex gap-1 bg-black/30 backdrop-blur-xs px-2 py-1 rounded-full lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                {images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={e => {
                      e.preventDefault();
                      e.stopPropagation();
                      setManualBrowse(true);
                      setImgIdx(i);
                    }}
                    aria-label={`Ver imagen ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                      i === imgIdx ? 'w-3.5 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/85'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 flex flex-col p-3.5 sm:p-4 gap-2">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#D91616] font-semibold leading-none">
            {product.category}
          </p>
          <Link href={`/producto/${product.id}`} className="hover:text-[#D91616] transition-colors">
            <h3 className="text-sm font-medium text-[#141210] leading-snug line-clamp-2 min-h-[2.5rem]">
              {product.name}
            </h3>
          </Link>

          {/* Variantes */}
          <div className="flex flex-col gap-2 mt-0.5 min-h-[2rem]">
            {groups.map(group => (
              <div key={group.name} className="flex flex-col gap-1.5">
                <p className="text-[10px] uppercase tracking-wider text-gray-400">{group.name}</p>
                <div className="flex flex-wrap gap-1">
                  {group.options.map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelections(prev => ({ ...prev, [group.name]: opt }))}
                      className={`px-2.5 py-0.5 text-[10px] uppercase tracking-wide rounded-full border transition-all duration-150 shrink-0 active:scale-95 cursor-pointer ${
                        selections[group.name] === opt
                          ? 'border-black bg-black text-white shadow-xs'
                          : 'border-gray-200 text-gray-500 hover:border-black hover:text-black bg-white'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="px-3.5 sm:px-4 pb-3.5 sm:pb-4">
          <button
            type="button"
            onClick={handleAdd}
            disabled={product.soldOut}
            className={`w-full py-3 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] rounded-xl transition-all duration-200 active:scale-[0.97] select-none disabled:cursor-not-allowed cursor-pointer ${
              product.soldOut
                ? 'bg-stone-100 text-stone-400'
                : added
                  ? 'bg-[#141210] text-white btn-cart-added'
                  : 'bg-[#D91616] hover:bg-[#B51111] text-white shadow-xs hover:shadow-md hover:shadow-red-700/20'
            }`}
          >
            {product.soldOut ? 'Agotado' : added ? '✓ ¡Añadido!' : '+ Añadir al carrito'}
          </button>
        </div>
      </article>
    </div>
  );
}
