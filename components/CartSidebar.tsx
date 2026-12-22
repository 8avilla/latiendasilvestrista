'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useCart, buildSelectionsKey } from '@/components/CartProvider';
import Image from 'next/image';
import { useShippingEstimate } from '@/components/useShippingEstimate';

function formatSelections(selections?: Record<string, string>): string {
  if (!selections || Object.keys(selections).length === 0) return '';
  return Object.entries(selections)
    .map(([k, v]) => `${k}: ${v}`)
    .join(', ');
}

export default function CartSidebar() {
  const {
    items,
    isOpen,
    closeSidebar,
    removeItem,
    updateQty,
    clearCart,
    totalItems,
    totalPrice,
  } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const { free: freeShipping, defaultPrice } = useShippingEstimate(items, isOpen);
  const shippingEstimate = freeShipping ? 0 : defaultPrice;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') closeSidebar();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [closeSidebar]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  function handleGoToCart() {
    closeSidebar();
    router.push('/carrito');
  }

  function handleExplore() {
    closeSidebar();
    if (pathname === '/') {
      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      router.push('/#catalogo');
    }
  }

  return (
    <>
      {/* Backdrop con transición fluida */}
      <div
        className={`fixed inset-0 bg-black/35 backdrop-blur-xs z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      <aside
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 flex flex-col border-l-4 border-[#D91616] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Carrito de compras"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#EAE2D6] bg-[#FAF7F2]">
          <div>
            <h2
              className="text-xl text-black italic font-semibold leading-none"
              style={{ fontFamily: 'var(--font-dm-serif)' }}
            >
              Tu carrito
            </h2>
            {totalItems > 0 && (
              <p className="text-[11px] uppercase tracking-widest text-gray-400 mt-1">
                {totalItems} {totalItems === 1 ? 'ítem' : 'ítems'} seleccionados
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={closeSidebar}
            className="w-9 h-9 rounded-full hover:bg-gray-100 text-gray-400 hover:text-black transition-colors flex items-center justify-center cursor-pointer"
            aria-label="Cerrar carrito"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Banner dinámico de envío */}
        {items.length > 0 && (
          <div
            className={`px-6 py-2.5 text-xs font-medium flex items-center gap-2 border-b ${
              freeShipping
                ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                : 'bg-gray-50 text-gray-600 border-gray-100'
            }`}
          >
            <span className={freeShipping ? 'text-emerald-600' : 'text-[#D91616]'}>★</span>
            {freeShipping ? (
              <span>¡Genial! Tu pedido califica para envío gratis.</span>
            ) : (
              <span>Envíos rápidos a toda Colombia · Pago seguro con Bold</span>
            )}
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-5 text-center px-4">
              <div className="w-16 h-16 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.25}
                    d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-black mb-1">Tu carrito está vacío</p>
                <p className="text-xs text-gray-400">
                  Explora nuestros diseños exclusivos y agrega tus favoritos.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExplore}
                className="bg-black hover:bg-red-600 text-white px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer"
              >
                Explorar colección →
              </button>
            </div>
          ) : (
            <ul className="flex flex-col divide-y divide-gray-100">
              {items.map(item => {
                const itemKey = `${item.product.id}-${buildSelectionsKey(item.selections)}`;
                const selText = formatSelections(item.selections);
                return (
                  <li key={itemKey} className="py-4 first:pt-0 flex gap-3.5 items-center group">
                    {/* Imagen del Producto */}
                    <Link
                      href={`/producto/${item.product.id}`}
                      onClick={closeSidebar}
                      className="relative w-14 h-[4.5rem] rounded-xl overflow-hidden bg-gray-50 border border-gray-100 shrink-0 block"
                    >
                      {item.product.images && item.product.images[0] ? (
                        <Image
                          src={item.product.images[0]}
                          alt={item.product.name}
                          fill
                          sizes="56px"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center text-[8px] text-gray-400">
                          Sin foto
                        </div>
                      )}
                    </Link>

                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] uppercase tracking-widest text-red-600 font-semibold mb-0.5">
                        {item.product.category}
                      </p>
                      <Link
                        href={`/producto/${item.product.id}`}
                        onClick={closeSidebar}
                        className="text-sm font-medium text-black hover:text-red-600 transition-colors leading-snug truncate block"
                      >
                        {item.product.name}
                      </Link>
                      {selText && (
                        <p className="text-xs text-gray-400 mt-0.5 truncate">{selText}</p>
                      )}
                      <p
                        className="text-base text-black font-bold mt-1"
                        style={{ fontFamily: 'var(--font-dm-serif)' }}
                      >
                        ${(item.product.price * item.quantity).toLocaleString('es-CO')}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex items-center border border-gray-200 rounded-full overflow-hidden bg-gray-50/60">
                        <button
                          type="button"
                          onClick={() =>
                            updateQty(
                              item.product.id,
                              buildSelectionsKey(item.selections),
                              item.quantity - 1,
                            )
                          }
                          className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-200/60 transition-colors text-sm cursor-pointer"
                          aria-label="Reducir"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-xs font-semibold text-black">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQty(
                              item.product.id,
                              buildSelectionsKey(item.selections),
                              item.quantity + 1,
                            )
                          }
                          className="w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-200/60 transition-colors text-sm cursor-pointer"
                          aria-label="Aumentar"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          removeItem(item.product.id, buildSelectionsKey(item.selections))
                        }
                        className="text-[10px] uppercase tracking-widest text-gray-400 hover:text-red-600 transition-colors cursor-pointer"
                        aria-label="Eliminar"
                      >
                        Eliminar
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#EAE2D6] bg-[#FAF7F2] flex flex-col gap-3">
            {/* Subtotal */}
            <div className="flex justify-between items-baseline">
              <span className="text-xs uppercase tracking-widest text-gray-400">Subtotal</span>
              <span className="text-sm font-semibold text-black">
                ${totalPrice.toLocaleString('es-CO')}
              </span>
            </div>

            {/* Envío estimado */}
            <div className="flex justify-between items-center">
              <span className="text-xs uppercase tracking-widest text-gray-400">Envío</span>
              {freeShipping ? (
                <span data-testid="sidebar-shipping" className="text-xs font-semibold text-green-600">
                  Gratis
                </span>
              ) : (
                <span data-testid="sidebar-shipping" className="text-xs font-semibold text-black">
                  ${shippingEstimate.toLocaleString('es-CO')}
                </span>
              )}
            </div>

            {/* Total estimado */}
            <div className="flex justify-between items-baseline pt-2.5 border-t border-gray-200/70">
              <span className="text-xs uppercase tracking-widest text-gray-500 font-semibold">
                Total
              </span>
              <span
                data-testid="sidebar-total"
                className="text-2xl text-red-600"
                style={{ fontFamily: 'var(--font-dm-serif)' }}
              >
                ${(totalPrice + shippingEstimate).toLocaleString('es-CO')}
                <span className="text-xs text-gray-400 font-sans ml-1">est.</span>
              </span>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={handleGoToCart}
                className="group w-full bg-black hover:bg-red-600 text-white py-4 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.99] text-xs font-semibold uppercase tracking-[0.14em] shadow-sm cursor-pointer"
              >
                <span>Pagar con Tarjeta / PSE</span>
                <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
              </button>
            </div>

            <button
              type="button"
              onClick={clearCart}
              className="text-[10px] uppercase tracking-widest text-stone-400 hover:text-[#141210] transition-colors text-center mt-0.5 cursor-pointer"
            >
              Vaciar carrito
            </button>
            <p className="font-hand text-center text-[#D91616]/80 text-base leading-none">
              Vivir Bonito ★ Valledupar
            </p>
          </div>
        )}
      </aside>
    </>
  );
}
