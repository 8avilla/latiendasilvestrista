'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/types';
import { useCart } from '@/components/CartProvider';
import { usePopup } from '@/components/PopupProvider';
import { trackEvent } from '@/lib/sessionId';

interface QuickViewModalProps {
  product: Product;
  initialSelections?: Record<string, string>;
  onClose: () => void;
}

function initSelections(product: Product, initial?: Record<string, string>): Record<string, string> {
  const result: Record<string, string> = {};
  for (const group of product.variantGroups ?? []) {
    if (initial?.[group.name] && group.options.includes(initial[group.name])) {
      result[group.name] = initial[group.name];
    } else if (group.options.length > 0) {
      result[group.name] = group.options[0];
    }
  }
  return result;
}

export default function QuickViewModal({
  product,
  initialSelections,
  onClose,
}: QuickViewModalProps) {
  const { addItem, openSidebar } = useCart();
  const { openPopup } = usePopup();
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [selections, setSelections] = useState<Record<string, string>>(() =>
    initSelections(product, initialSelections),
  );

  const images = product.images ?? [];
  const groups = product.variantGroups ?? [];

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (images.length > 1) {
        if (e.key === 'ArrowRight') setImgIdx(i => (i + 1) % images.length);
        if (e.key === 'ArrowLeft') setImgIdx(i => (i - 1 + images.length) % images.length);
      }
    }

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, images.length]);

  function handleAdd() {
    const doAdd = () => {
      const sel = Object.keys(selections).length > 0 ? selections : undefined;
      for (let i = 0; i < qty; i++) {
        addItem(product, sel);
      }
      setAdded(true);
      trackEvent('add_to_cart', {
        productId: product.id,
        productName: product.name,
        price: product.price,
      });
      setTimeout(() => {
        onClose();
        openSidebar();
      }, 320);
    };

    if (product.showPopup && product.popupImage) {
      onClose();
      openPopup(doAdd, product.popupImage);
    } else {
      doAdd();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Vista rápida: ${product.name}`}
    >
      <div className="relative bg-white rounded-3xl overflow-hidden shadow-2xl w-full max-w-3xl max-h-[90vh] grid grid-cols-1 md:grid-cols-2 animate-scale-in">
        {/* Botón cerrar */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar vista rápida"
          className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-black hover:text-white text-black shadow-md flex items-center justify-center transition-all duration-200 cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Columna izquierda: Galería con toque Polaroid */}
        <div className="relative bg-[#FAF7F2] p-3 pb-0 flex flex-col">
          <div className="relative aspect-[4/4] md:aspect-auto md:flex-1 min-h-[260px] sm:min-h-[340px] overflow-hidden rounded-xl bg-white shadow-xs">
            {images[imgIdx] ? (
              <Image
                key={imgIdx}
                src={images[imgIdx]}
                alt={`${product.name} — imagen ${imgIdx + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, 384px"
                className="object-cover animate-fade-in"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs uppercase tracking-widest">
                Sin imagen
              </div>
            )}

            {/* Badges */}
            {product.freeShipping && !product.soldOut && (
              <span className="absolute top-3.5 left-3.5 bg-emerald-600/95 text-white text-[10px] uppercase tracking-wider font-bold px-3 py-1 rounded-full shadow">
                Envío gratis
              </span>
            )}

            {product.soldOut && (
              <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                <span className="bg-white text-black text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full shadow">
                  Agotado
                </span>
              </div>
            )}

            {/* Controles de galería */}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setImgIdx(i => (i - 1 + images.length) % images.length)}
                  aria-label="Imagen anterior"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow flex items-center justify-center text-base font-medium cursor-pointer"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => setImgIdx(i => (i + 1) % images.length)}
                  aria-label="Imagen siguiente"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow flex items-center justify-center text-base font-medium cursor-pointer"
                >
                  ›
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 p-3 bg-white border-t border-gray-100 overflow-x-auto scrollbar-none">
              {images.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setImgIdx(i)}
                  aria-label={`Ver imagen ${i + 1}`}
                  className={`relative w-12 h-12 rounded-lg overflow-hidden shrink-0 transition-all cursor-pointer ${
                    i === imgIdx ? 'ring-2 ring-black ring-offset-1 opacity-100' : 'opacity-55 hover:opacity-100'
                  }`}
                >
                  <Image src={src} alt="" fill sizes="48px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Columna derecha: Información y acciones */}
        <div className="flex flex-col p-5 sm:p-7 overflow-y-auto max-h-[55vh] md:max-h-[90vh] gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#D91616] font-semibold mb-1.5">
              ★ {product.category}
            </p>
            <h3
              className="text-2xl sm:text-3xl text-black leading-tight pr-8"
              style={{ fontFamily: 'var(--font-dm-serif)' }}
            >
              {product.name}
            </h3>
            <div className="flex items-baseline gap-2 mt-2.5">
              <span
                className="text-2xl font-bold text-black"
                style={{ fontFamily: 'var(--font-dm-serif)' }}
              >
                ${product.price.toLocaleString('es-CO')}
              </span>
              <span className="text-xs text-gray-400">COP</span>
            </div>
          </div>

          {product.description && (
            <p className="text-xs sm:text-sm text-gray-500 leading-relaxed line-clamp-4">
              {product.description}
            </p>
          )}

          {/* Variantes */}
          {groups.length > 0 && (
            <div className="flex flex-col gap-3 pt-1">
              {groups.map(group => (
                <div key={group.name} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold">
                      {group.name}
                    </span>
                    <span className="text-xs font-medium text-black">
                      {selections[group.name]}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {group.options.map(opt => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelections(prev => ({ ...prev, [group.name]: opt }))}
                        className={`px-3 py-1.5 text-xs uppercase tracking-wide rounded-full border transition-all duration-150 cursor-pointer ${
                          selections[group.name] === opt
                            ? 'border-black bg-black text-white shadow-xs'
                            : 'border-gray-200 text-gray-600 hover:border-black hover:text-black'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Cantidad + CTA */}
          <div className="mt-auto pt-3 flex flex-col gap-3 border-t border-gray-100">
            {!product.soldOut && (
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-gray-50/50">
                  <button
                    type="button"
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    aria-label="Reducir cantidad"
                    className="w-10 h-11 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors font-semibold cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-9 text-center text-sm font-semibold text-black">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty(q => Math.min(10, q + 1))}
                    aria-label="Aumentar cantidad"
                    className="w-10 h-11 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors font-semibold cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className={`flex-1 h-11 rounded-xl text-xs font-semibold uppercase tracking-[0.14em] transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                    added
                      ? 'bg-[#141210] text-white btn-cart-added'
                      : 'bg-[#D91616] hover:bg-[#B51111] text-white shadow-sm hover:shadow-md hover:shadow-red-700/20'
                  }`}
                >
                  {added ? '✓ ¡Añadido!' : '+ Añadir al carrito'}
                </button>
              </div>
            )}

            {product.soldOut && (
              <button
                type="button"
                disabled
                className="w-full py-3.5 rounded-xl bg-gray-100 text-gray-400 text-xs font-semibold uppercase tracking-widest cursor-not-allowed"
              >
                Producto agotado
              </button>
            )}

            <Link
              href={`/producto/${product.id}`}
              onClick={onClose}
              className="text-center text-xs font-medium text-gray-500 hover:text-black transition-colors py-1"
            >
              Ver ficha completa y detalles →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
