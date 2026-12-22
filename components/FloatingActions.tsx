'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';

const WA_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '573004340482';
const WA_URL = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
  'Hola, estoy viendo La Tienda Silvestrista y necesito ayuda.',
)}`;

export default function FloatingActions() {
  const pathname = usePathname();
  const [showTop, setShowTop] = useState(false);
  const isProductPage = pathname.startsWith('/producto/');

  useEffect(() => {
    function onScroll() {
      setShowTop(window.scrollY > 520);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      className={`fixed right-4 sm:right-6 z-30 flex flex-col items-end gap-2.5 pointer-events-none ${
        isProductPage ? 'bottom-20 lg:bottom-6' : 'bottom-5 sm:bottom-6'
      }`}
    >
      {/* Volver arriba */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Volver arriba"
        className={`pointer-events-auto w-10 h-10 rounded-full bg-black/85 hover:bg-red-600 text-white shadow-lg backdrop-blur-sm flex items-center justify-center transition-all duration-300 cursor-pointer ${
          showTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      </button>

      {/* Burbuja WhatsApp */}
      <a
        href={WA_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir por WhatsApp"
        className="pointer-events-auto group relative flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white rounded-full p-3 sm:px-4 sm:py-3 shadow-lg shadow-green-600/25 hover:shadow-xl transition-all duration-200 active:scale-95"
      >
        <span
          className="animate-pulse-ring pointer-events-none absolute inset-0 rounded-full bg-green-500/40"
          aria-hidden="true"
        />
        <svg className="relative w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
          <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.557 4.122 1.529 5.855L0 24l6.335-1.652A11.954 11.954 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.006-1.37l-.36-.214-3.727.972.994-3.627-.234-.373A9.818 9.818 0 1112 21.818z" />
        </svg>
        <span className="relative hidden sm:inline text-xs font-semibold pr-0.5">
          ¿Ayuda?
        </span>
      </a>
    </div>
  );
}
