'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';

export default function ProductGallery({
  images,
  name,
  freeShipping,
  soldOut,
}: {
  images: string[];
  name: string;
  freeShipping?: boolean;
  soldOut?: boolean;
}) {
  const [current, setCurrent] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomActive, setZoomActive] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (images.length > 1) {
        if (e.key === 'ArrowRight') setCurrent(i => (i + 1) % images.length);
        if (e.key === 'ArrowLeft') setCurrent(i => (i - 1 + images.length) % images.length);
      }
    }

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxOpen, images.length]);

  if (!images.length) {
    return (
      <div className="aspect-[3/4] rounded-3xl bg-gray-100 flex items-center justify-center text-gray-300 text-sm">
        Sin imagen
      </div>
    );
  }

  function prev() {
    setCurrent(i => (i - 1 + images.length) % images.length);
  }

  function next() {
    setCurrent(i => (i + 1) % images.length);
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) {
      if (delta > 0) next();
      else prev();
    }
    touchStartX.current = null;
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({ x, y });
  }

  return (
    <>
      <div className="flex flex-col gap-3.5">
        {/* Marco Polaroid sutil con cinta adhesiva Vivir Bonito */}
        <div className="relative">
          <div
            className="vb-tape pointer-events-none hidden sm:block absolute -top-2.5 -left-4 z-20 w-20 h-6 -rotate-[28deg]"
            aria-hidden="true"
          />
          <div
            className="vb-tape pointer-events-none hidden sm:block absolute -top-2.5 -right-4 z-20 w-20 h-6 rotate-[28deg]"
            aria-hidden="true"
          />
          <div className="vb-polaroid rounded-2xl p-2.5 sm:p-3">
            {/* Imagen principal con zoom en hover y clic para lightbox */}
            <div
              className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-gray-100 select-none cursor-zoom-in"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              onMouseEnter={() => setZoomActive(true)}
              onMouseLeave={() => setZoomActive(false)}
              onMouseMove={handleMouseMove}
              onClick={() => setLightboxOpen(true)}
            >
          <Image
            key={current}
            src={images[current]}
            alt={`${name} — imagen ${current + 1}`}
            fill
            preload={current === 0}
            sizes="(max-width: 1024px) 100vw, 50vw"
            style={{
              transformOrigin: `${origin.x}% ${origin.y}%`,
            }}
            className={`object-cover transition-transform duration-300 ease-out animate-fade-in ${
              zoomActive ? 'lg:scale-[1.65]' : 'scale-100'
            }`}
          />

          {freeShipping && !soldOut && (
            <div className="pointer-events-none absolute top-4 left-4 bg-emerald-600/95 backdrop-blur-xs text-white text-[10px] uppercase tracking-wider font-bold px-3.5 py-1.5 rounded-full shadow">
              Envío gratis
            </div>
          )}

          {soldOut && (
            <div className="pointer-events-none absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="bg-white text-black text-xs font-bold uppercase tracking-widest px-5 py-2 rounded-full shadow">
                Agotado
              </span>
            </div>
          )}

          {/* Indicador ampliar */}
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              setLightboxOpen(true);
            }}
            aria-label="Ampliar imagen en pantalla completa"
            className="absolute bottom-4 left-4 bg-white/90 hover:bg-white text-black text-[10px] font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-md backdrop-blur-sm flex items-center gap-1.5 transition-all lg:opacity-0 lg:group-hover:opacity-100 cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-4.35-4.35M11 8v6m-3-3h6m4 0a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <span>Ampliar</span>
          </button>

          {/* Contador */}
          {images.length > 1 && (
            <div className="pointer-events-none absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white text-[10px] font-medium px-3 py-1 rounded-full">
              {current + 1} / {images.length}
            </div>
          )}

          {/* Flechas */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  prev();
                }}
                aria-label="Imagen anterior"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow-md flex items-center justify-center text-lg font-medium transition-all active:scale-95 cursor-pointer"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  next();
                }}
                aria-label="Imagen siguiente"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white shadow-md flex items-center justify-center text-lg font-medium transition-all active:scale-95 cursor-pointer"
              >
                ›
              </button>
            </>
          )}
            </div>
          </div>
        </div>

        {/* Miniaturas */}
        {images.length > 1 && (
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
            {images.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={`Ver imagen ${i + 1}`}
                className={`relative aspect-square rounded-xl overflow-hidden bg-gray-100 transition-all duration-200 cursor-pointer ${
                  i === current
                    ? 'ring-2 ring-black ring-offset-2 opacity-100 scale-[0.98]'
                    : 'opacity-55 hover:opacity-100'
                }`}
              >
                <Image
                  src={img}
                  alt={`${name} — miniatura ${i + 1}`}
                  fill
                  sizes="(max-width: 1024px) 25vw, 10vw"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox pantalla completa */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8 animate-fade-in"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`Galería de ${name}`}
        >
          {/* Barra superior */}
          <div
            className="w-full max-w-5xl flex items-center justify-between text-white mb-4"
            onClick={e => e.stopPropagation()}
          >
            <span className="text-xs uppercase tracking-widest text-white/70">
              {current + 1} / {images.length} · {name}
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Cerrar galería"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Imagen ampliada */}
          <div
            className="relative w-full max-w-4xl flex-1 min-h-[55vh] max-h-[75vh] flex items-center justify-center"
            onClick={e => e.stopPropagation()}
          >
            <Image
              key={`lb-${current}`}
              src={images[current]}
              alt={`${name} — ampliada ${current + 1}`}
              fill
              sizes="100vw"
              className="object-contain animate-scale-in"
            />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Imagen anterior"
                  className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white backdrop-blur-sm flex items-center justify-center text-2xl transition-colors cursor-pointer"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Imagen siguiente"
                  className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white backdrop-blur-sm flex items-center justify-center text-2xl transition-colors cursor-pointer"
                >
                  ›
                </button>
              </>
            )}
          </div>

          {/* Miniaturas lightbox */}
          {images.length > 1 && (
            <div
              className="flex gap-2 mt-4 overflow-x-auto max-w-full py-1"
              onClick={e => e.stopPropagation()}
            >
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrent(i)}
                  className={`relative w-14 h-14 rounded-lg overflow-hidden shrink-0 transition-all cursor-pointer ${
                    i === current ? 'ring-2 ring-white opacity-100' : 'opacity-45 hover:opacity-80'
                  }`}
                >
                  <Image src={img} alt="" fill sizes="56px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
