'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import type { CategoryDoc } from '@/types';

const DEFAULT_CHIPS = [
  'Moda Silvestrista',
  'Colección oficial',
  'Envíos a Colombia',
  'Pago seguro en línea',
];

interface HeroProps {
  productCount?: number;
  categories?: CategoryDoc[];
}

export default function Hero({ productCount = 0, categories = [] }: HeroProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const frameRef = useRef<HTMLDivElement>(null);

  function scrollToCatalog() {
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
  }

  function scrollToSizes() {
    document.getElementById('tallas')?.scrollIntoView({ behavior: 'smooth' });
  }

  function jumpToCategory(slug: string) {
    window.dispatchEvent(new CustomEvent('silvestrista:select-category', { detail: slug }));
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: x * 6, y: y * -6 });
  }

  function handleMouseLeave() {
    setTilt({ x: 0, y: 0 });
  }

  const quickCategories = categories.slice(0, 4);

  return (
    <section className="relative overflow-hidden vb-paper">
      {/* Acentos suaves cálidos y carmesí de fondo */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#D91616]/[0.05] blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-0 w-80 h-80 rounded-full bg-amber-900/[0.04] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-10 sm:py-12 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
        {/* ── Columna texto (mantiene la estructura editorial limpia) ── */}
        <div className="lg:col-span-6 flex flex-col gap-4 sm:gap-5 order-2 lg:order-1">
          {/* Tag vivo inspirado en Vivir Bonito */}
          <div
            className="inline-flex items-center gap-2.5 self-start bg-white/90 border border-[#E5DCCD] rounded-full px-3.5 py-1.5 shadow-xs animate-fade-up"
            style={{ animationDelay: '0ms' }}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#D91616] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D91616]" />
            </span>
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#141210] font-semibold">
              Colección oficial
            </span>
            <span className="text-[#D91616] text-[10px] leading-none">★</span>
            <span className="font-hand text-[#D91616] text-base font-semibold leading-none">
              Vivir Bonito
            </span>
          </div>

          {/* Headline editorial */}
          <h1
            className="text-5xl sm:text-6xl lg:text-[4.4rem] leading-[1.01] tracking-tight animate-fade-up"
            style={{ fontFamily: 'var(--font-dm-serif)', animationDelay: '70ms' }}
          >
            <span className="text-[#141210] block">Silvestrista,</span>
            <span className="italic text-[#D91616] inline-block relative">
              hecho moda.
              {/* Trazo de marcador rojo hecho a mano */}
              <svg
                viewBox="0 0 220 14"
                fill="none"
                className="w-40 sm:w-52 h-3 -mt-0.5 text-[#D91616]/55"
                aria-hidden="true"
              >
                <path
                  d="M3 9.5C52 3.5 142 2 217 8.5"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          {/* Descripción */}
          <p
            className="text-sm sm:text-base text-stone-600 max-w-md leading-relaxed animate-fade-up"
            style={{ animationDelay: '140ms' }}
          >
            Viste el sentimiento y la alegría de{' '}
            <span className="font-hand text-[#D91616] text-xl font-semibold leading-none">
              Vivir Bonito
            </span>
            . Camisetas, gorras, sombreros y accesorios oficiales con el sello inconfundible de
            la marca.
          </p>

          {/* CTAs principales */}
          <div
            className="flex flex-wrap items-center gap-3 pt-1 animate-fade-up"
            style={{ animationDelay: '210ms' }}
          >
            <button
              type="button"
              onClick={scrollToCatalog}
              className="group inline-flex items-center gap-2.5 bg-[#D91616] hover:bg-[#B51111] text-white px-7 py-3.5 rounded-full text-sm font-semibold transition-all duration-200 shadow-md shadow-red-700/20 hover:shadow-lg hover:shadow-red-700/30 active:scale-[0.98] cursor-pointer"
            >
              <span>Ver colección</span>
              <span className="inline-block transition-transform duration-200 group-hover:translate-x-1">
                →
              </span>
            </button>

            <button
              type="button"
              onClick={scrollToSizes}
              className="inline-flex items-center gap-2 border border-[#141210]/25 hover:border-[#141210] bg-white/75 text-[#141210] hover:bg-[#141210] hover:text-white px-6 py-3.5 rounded-full text-sm font-medium transition-all duration-200 active:scale-[0.98] cursor-pointer"
            >
              Guía de tallas
            </button>
          </div>

          {/* Métricas / respaldo editorial */}
          <div
            className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2.5 border-t border-[#E5DCCD] text-xs text-stone-600 animate-fade-up"
            style={{ animationDelay: '280ms' }}
          >
            {productCount > 0 && (
              <div className="flex items-center gap-2">
                <span
                  className="text-lg font-bold text-[#141210] leading-none"
                  style={{ fontFamily: 'var(--font-dm-serif)' }}
                >
                  {productCount}+
                </span>
                <span className="text-[11px] uppercase tracking-wider text-stone-500">
                  Diseños activos
                </span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <span className="text-[#D91616] text-[10px]">★</span>
              <span>Pago seguro Bold</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[#141210] text-[10px]">★</span>
              <span>Envíos a toda Colombia</span>
            </div>
          </div>

          {/* Accesos rápidos a categorías */}
          <div
            className="flex flex-col gap-2.5 animate-fade-up"
            style={{ animationDelay: '340ms' }}
          >
            {quickCategories.length > 0 ? (
              <>
                <p className="text-[10px] uppercase tracking-[0.2em] text-stone-500 font-semibold">
                  Explora por categoría
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickCategories.map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => jumpToCategory(cat.slug)}
                      className="group flex items-center gap-2 border border-[#DFD6C7] hover:border-[#141210] bg-white/90 hover:bg-[#141210] text-stone-700 hover:text-white rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 active:scale-95 shadow-xs cursor-pointer"
                    >
                      <span className="text-[#D91616] group-hover:text-red-400 text-[9px] leading-none transition-colors">
                        ★
                      </span>
                      <span>{cat.name}</span>
                      <span className="text-[10px] opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
                        →
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {DEFAULT_CHIPS.map(chip => (
                  <div
                    key={chip}
                    className="flex items-center gap-2 border border-[#DFD6C7] bg-white/90 rounded-full px-4 py-2 text-xs text-stone-600"
                  >
                    <span className="text-[#D91616] text-[10px] leading-none">★</span>
                    {chip}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Columna imagen: Polaroid Vivir Bonito con cinta adhesiva y trazo pincel ── */}
        <div
          className="lg:col-span-6 order-1 lg:order-2 flex justify-center pt-20 sm:pt-24 lg:pt-18 pb-2 animate-scale-in"
          style={{ perspective: '1100px' }}
        >
          <div
            ref={frameRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="relative w-full max-w-[455px] transition-transform duration-300 ease-out group"
            style={{
              transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
            }}
          >
            {/* Cintas adhesivas (masking tape) sujetando las esquinas del Polaroid */}
            <div
              className="vb-tape pointer-events-none absolute -top-2.5 -left-4 sm:-left-6 z-20 w-24 sm:w-28 h-7 -rotate-[32deg]"
              aria-hidden="true"
            />
            <div
              className="vb-tape pointer-events-none absolute -top-2 -right-4 sm:-right-6 z-20 w-24 sm:w-28 h-7 rotate-[30deg]"
              aria-hidden="true"
            />
            <div
              className="vb-tape pointer-events-none hidden sm:block absolute -bottom-2 -right-5 z-20 w-24 h-6 -rotate-[26deg] opacity-90"
              aria-hidden="true"
            />

            {/* Logo manuscrito oficial "Vivir Bonito Valledupar" sobre el papel encima del Polaroid */}
            <div className="pointer-events-none absolute -top-24 sm:-top-28 left-1/2 -translate-x-1/2 z-30 w-40 sm:w-44 drop-shadow-[0_2px_8px_rgba(247,243,236,0.95)]">
              <Image
                src="/images/vivir-bonito-script.png"
                alt="Vivir Bonito Valledupar"
                width={635}
                height={466}
                sizes="180px"
                className="w-full h-auto -rotate-2"
                preload
              />
            </div>

            {/* Marco Polaroid */}
            <div className="vb-polaroid relative rounded-sm p-3 sm:p-4 pb-12 sm:pb-14 -rotate-[1.2deg] group-hover:rotate-0 transition-transform duration-500 ease-out">
              <div className="relative w-full aspect-[4/4] max-h-[380px] overflow-hidden bg-white ring-1 ring-[#EAE2D6]">
                <Image
                  src="/images/portada-vivir-bonito.jpg"
                  alt="Gorra oficial Vivir Bonito — La Tienda Silvestrista"
                  fill
                  sizes="(max-width: 1024px) 100vw, 455px"
                  className="object-contain object-center p-2 sm:p-3 transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  preload
                />
              </div>

              {/* Pie manuscrito del Polaroid (estilo "Silvestre ★ Dangond") */}
              <button
                type="button"
                onClick={scrollToCatalog}
                className="absolute bottom-2.5 sm:bottom-3.5 left-4 right-4 flex items-center justify-center gap-2 cursor-pointer group/cap"
              >
                <span className="font-hand text-[#D91616] text-2xl sm:text-[1.7rem] font-semibold tracking-wide leading-none flex items-center gap-2.5 group-hover/cap:scale-105 transition-transform">
                  <span>Silvestre</span>
                  <span className="text-xs leading-none">★</span>
                  <span>Dangond</span>
                </span>
              </button>
            </div>

            {/* Pincelada roja estilo "Ya a la venta" flotando sobre el borde izquierdo */}
            <button
              type="button"
              onClick={scrollToCatalog}
              className="vb-brush-ribbon animate-float-slow absolute bottom-16 sm:bottom-18 -left-3 sm:-left-7 z-30 px-5 sm:px-6 py-2 text-white cursor-pointer hover:brightness-105 transition-all"
            >
              <span className="font-hand text-xl sm:text-2xl font-semibold tracking-wide leading-none block">
                Ya a la venta ★
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
