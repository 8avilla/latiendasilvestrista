'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Product } from '@/types';
import { useCart } from '@/components/CartProvider';
import { usePopup } from '@/components/PopupProvider';
import { trackEvent } from '@/lib/sessionId';

export default function AddToCart({ product }: { product: Product }) {
  const { addItem, openSidebar } = useCart();
  const { openPopup } = usePopup();
  const router = useRouter();
  const [selections, setSelections] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const g of product.variantGroups ?? []) {
      if (g.options.length > 0) init[g.name] = g.options[0];
    }
    return init;
  });
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  function commitAdd(goToCart: boolean) {
    const doAdd = () => {
      const sel = Object.keys(selections).length > 0 ? selections : undefined;
      for (let i = 0; i < qty; i++) {
        addItem(product, sel);
      }
      trackEvent('add_to_cart', {
        productId: product.id,
        productName: product.name,
        price: product.price,
      });

      if (goToCart) {
        router.push('/carrito');
      } else {
        openSidebar();
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }
    };

    if (product.showPopup && product.popupImage) {
      openPopup(doAdd, product.popupImage);
    } else {
      doAdd();
    }
  }

  const groups = product.variantGroups ?? [];

  return (
    <div className="flex flex-col gap-5">
      {groups.map(group => {
        const isSizeGroup = group.name.toLowerCase().includes('talla');
        return (
          <div key={group.name}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs uppercase tracking-widest text-gray-400 font-semibold">
                {group.name}:{' '}
                <span className="text-black font-bold">{selections[group.name]}</span>
              </p>
              {isSizeGroup && (
                <Link
                  href="/#tallas"
                  className="text-[11px] font-medium text-red-600 hover:text-black underline underline-offset-2 transition-colors"
                >
                  Guía de tallas →
                </Link>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {group.options.map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelections(prev => ({ ...prev, [group.name]: opt }))}
                  className={`px-4 py-2 text-xs uppercase tracking-wide rounded-full border transition-all duration-150 active:scale-95 cursor-pointer ${
                    selections[group.name] === opt
                      ? 'border-black bg-black text-white shadow-xs'
                      : 'border-gray-200 text-gray-600 hover:border-black hover:text-black bg-white'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        );
      })}

      {/* Urgencia por últimas unidades (manual) */}
      {!product.soldOut &&
        product.lastUnits &&
        !(product.stockTracked && product.stock != null && product.stock > 0 && product.stock <= 5) && (
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-orange-50 text-orange-700 border border-orange-200">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-orange-400" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-500" />
            </span>
            ¡Últimas unidades disponibles — no te quedes sin el tuyo!
          </div>
        )}

      {/* Urgencia por stock bajo */}
      {!product.soldOut &&
        product.stockTracked &&
        product.stock != null &&
        product.stock > 0 &&
        product.stock <= 5 && (
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold ${
              product.stock <= 2
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'bg-orange-50 text-orange-700 border border-orange-200'
            }`}
          >
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span
                className={`animate-pulse-ring absolute inline-flex h-full w-full rounded-full ${
                  product.stock <= 2 ? 'bg-red-500' : 'bg-orange-400'
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                  product.stock <= 2 ? 'bg-red-600' : 'bg-orange-500'
                }`}
              />
            </span>
            {product.stock <= 2
              ? `¡${product.stock === 1 ? 'Queda solo 1 unidad' : `Quedan solo ${product.stock} unidades`}!`
              : `Solo ${product.stock} disponibles — ¡no te quedes sin el tuyo!`}
          </div>
        )}

      {/* Selector de cantidad + CTAs */}
      {!product.soldOut ? (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-stretch gap-3">
            <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-gray-50/70 shrink-0">
              <button
                type="button"
                onClick={() => setQty(q => Math.max(1, q - 1))}
                aria-label="Reducir cantidad"
                className="w-11 h-13 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors text-base font-semibold cursor-pointer"
              >
                −
              </button>
              <span className="w-9 text-center text-sm font-bold text-black">{qty}</span>
              <button
                type="button"
                onClick={() => setQty(q => Math.min(10, q + 1))}
                aria-label="Aumentar cantidad"
                className="w-11 h-13 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors text-base font-semibold cursor-pointer"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={() => commitAdd(false)}
              className={`flex-1 py-4 px-5 text-xs sm:text-sm font-semibold uppercase tracking-widest rounded-xl transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                added
                  ? 'bg-[#141210] text-white btn-cart-added'
                  : 'bg-[#D91616] hover:bg-[#B51111] text-white shadow-md shadow-red-700/20 hover:shadow-lg hover:shadow-red-700/25'
              }`}
            >
              {added ? '✓ ¡Añadido al carrito!' : '+ Añadir al carrito'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => commitAdd(true)}
            className="w-full py-3.5 text-xs font-semibold uppercase tracking-[0.16em] rounded-xl border-2 border-black text-black hover:bg-black hover:text-white transition-all duration-200 active:scale-[0.98] cursor-pointer"
          >
            Comprar ahora →
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled
          className="w-full py-4 text-sm font-semibold uppercase tracking-widest rounded-xl bg-gray-100 text-gray-400 cursor-not-allowed"
        >
          Producto agotado
        </button>
      )}
    </div>
  );
}
