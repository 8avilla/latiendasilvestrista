'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { Product, CategoryDoc } from '@/types';
import ProductCard from '@/components/ProductCard';
import QuickViewModal from '@/components/QuickViewModal';
import Reveal from '@/components/Reveal';

interface ProductGridProps {
  products: Product[];
  categories: CategoryDoc[];
}

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export default function ProductGrid({ products, categories }: ProductGridProps) {
  const [active, setActive] = useState('todos');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('featured');
  const [onlyFreeShipping, setOnlyFreeShipping] = useState(false);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [quickView, setQuickView] = useState<{
    product: Product;
    selections: Record<string, string>;
  } | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Escucha eventos desde el Header / Hero / Footer
  useEffect(() => {
    function onFocusSearch() {
      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => searchInputRef.current?.focus({ preventScroll: true }), 420);
    }
    function onSelectCategory(e: Event) {
      const slug = (e as CustomEvent<string>).detail;
      if (typeof slug === 'string') {
        setActive(slug);
        setQuery('');
      }
    }
    window.addEventListener('silvestrista:focus-search', onFocusSearch);
    window.addEventListener('silvestrista:select-category', onSelectCategory);
    return () => {
      window.removeEventListener('silvestrista:focus-search', onFocusSearch);
      window.removeEventListener('silvestrista:select-category', onSelectCategory);
    };
  }, []);

  const hasAnyFreeShipping = useMemo(() => products.some(p => p.freeShipping), [products]);
  const hasAnySoldOut = useMemo(() => products.some(p => p.soldOut), [products]);

  const countsByCategory = useMemo(() => {
    const map: Record<string, number> = { todos: products.length };
    for (const p of products) {
      map[p.category] = (map[p.category] ?? 0) + 1;
    }
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter(p => {
      if (active !== 'todos' && p.category !== active) return false;
      if (onlyFreeShipping && !p.freeShipping) return false;
      if (onlyAvailable && p.soldOut) return false;
      if (q) {
        const haystack = `${p.name} ${p.category} ${p.description ?? ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sort === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sort === 'name-asc') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'es'));
    }

    return list;
  }, [products, active, query, sort, onlyFreeShipping, onlyAvailable]);

  const allFilters = [
    { label: 'Todos', value: 'todos' },
    ...categories.map(c => ({ label: c.name, value: c.slug })),
  ];

  const hasActiveFilters =
    active !== 'todos' || query.trim() !== '' || sort !== 'featured' || onlyFreeShipping || onlyAvailable;

  function resetFilters() {
    setActive('todos');
    setQuery('');
    setSort('featured');
    setOnlyFreeShipping(false);
    setOnlyAvailable(false);
  }

  return (
    <section className="flex flex-col gap-8">
      {/* Encabezado editorial + Buscador y Orden */}
      <Reveal>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="relative">
            <span
              className="absolute -top-6 sm:-top-10 left-0 text-[6.5rem] sm:text-[9.5rem] font-black text-[#E5DDD0]/85 leading-none select-none pointer-events-none"
              style={{ fontFamily: 'var(--font-dm-serif)' }}
              aria-hidden="true"
            >
              01
            </span>
            <div className="relative pt-4">
              <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#D91616] font-semibold mb-1.5">
                <span>★</span> Catálogo oficial
              </p>
              <div className="flex items-baseline gap-3 flex-wrap">
                <h2 className="text-4xl sm:text-5xl text-[#141210]">Colección</h2>
                <span className="font-hand text-2xl sm:text-3xl text-[#D91616] font-semibold -rotate-2">
                  Vivir Bonito
                </span>
              </div>
            </div>
          </div>

          {/* Buscador + Selector de orden */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-72">
              <svg
                className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-4.35-4.35m1.35-5.65a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Buscar camisetas, gorras..."
                aria-label="Buscar en el catálogo"
                className="w-full pl-10 pr-9 py-2.5 text-xs bg-white/90 hover:bg-white focus:bg-white border border-[#DFD6C7] focus:border-[#141210] rounded-full text-[#141210] placeholder:text-stone-400 focus:outline-none transition-all duration-200 shadow-xs"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-gray-200 hover:bg-black hover:text-white text-gray-600 flex items-center justify-center text-xs transition-colors cursor-pointer"
                >
                  ×
                </button>
              )}
            </div>

            <div className="relative shrink-0">
              <select
                value={sort}
                onChange={e => setSort(e.target.value as SortKey)}
                aria-label="Ordenar productos"
                className="w-full sm:w-auto appearance-none bg-white/90 border border-[#DFD6C7] hover:border-stone-400 focus:border-[#141210] rounded-full pl-4 pr-9 py-2.5 text-xs font-medium text-stone-700 focus:outline-none transition-colors cursor-pointer shadow-xs"
              >
                <option value="featured">Ordenar: Destacados</option>
                <option value="price-asc">Precio: menor a mayor</option>
                <option value="price-desc">Precio: mayor a menor</option>
                <option value="name-asc">Nombre: A – Z</option>
              </select>
              <svg
                className="w-3.5 h-3.5 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Filtros por categoría + filtros rápidos */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 overflow-x-auto sm:flex-wrap pb-1 sm:pb-0 scrollbar-none">
          {allFilters.map(f => {
            const count = countsByCategory[f.value] ?? 0;
            const isSelected = active === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setActive(f.value)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-[0.12em] transition-all duration-200 border shrink-0 active:scale-95 cursor-pointer ${
                  isSelected
                    ? 'bg-[#141210] text-white border-[#141210] shadow-sm'
                    : 'border-[#DFD6C7] text-stone-600 hover:border-[#141210] hover:text-[#141210] bg-white/90'
                }`}
              >
                <span>{f.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full leading-none ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}

          {(hasAnyFreeShipping || hasAnySoldOut) && (
            <span className="hidden sm:inline-block h-5 w-px bg-gray-200 mx-1" aria-hidden="true" />
          )}

          {hasAnyFreeShipping && (
            <button
              type="button"
              onClick={() => setOnlyFreeShipping(v => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all duration-200 border shrink-0 active:scale-95 cursor-pointer ${
                onlyFreeShipping
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                  : 'border-emerald-200 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-50'
              }`}
            >
              <span>✦</span>
              <span>Envío gratis</span>
            </button>
          )}

          {hasAnySoldOut && (
            <button
              type="button"
              onClick={() => setOnlyAvailable(v => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all duration-200 border shrink-0 active:scale-95 cursor-pointer ${
                onlyAvailable
                  ? 'bg-red-600 text-white border-red-600 shadow-xs'
                  : 'border-gray-200 text-gray-600 bg-white hover:border-black hover:text-black'
              }`}
            >
              <span>Solo disponibles</span>
            </button>
          )}
        </div>

        {/* Contador de resultados y botón limpiar */}
        <div className="flex items-center justify-between gap-4 text-[11px] text-gray-400 uppercase tracking-widest">
          <p>
            {filtered.length === products.length
              ? `${filtered.length} ${filtered.length !== 1 ? 'productos' : 'producto'}`
              : `Mostrando ${filtered.length} de ${products.length} productos`}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-red-600 hover:text-black font-semibold transition-colors cursor-pointer"
            >
              Limpiar filtros ×
            </button>
          )}
        </div>
      </div>

      {/* Grid de productos */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-5 gap-y-7 sm:gap-y-8">
          {filtered.map((product, i) => (
            <ProductCard
              key={product.id}
              product={product}
              priority={false}
              delay={Math.min(i, 7) * 55}
              onQuickView={(prod, sel) => setQuickView({ product: prod, selections: sel })}
            />
          ))}
        </div>
      ) : (
        <div className="py-20 px-6 text-center rounded-3xl border border-dashed border-[#D8CEBE] bg-white/75 animate-fade-in">
          <p className="text-sm font-medium text-gray-700 mb-2">
            No encontramos productos con esos filtros
          </p>
          <p className="text-xs text-gray-400 mb-6">
            Prueba buscando otra palabra o vuelve a ver toda la colección.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 bg-black hover:bg-red-600 text-white px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer"
          >
            Ver toda la colección
          </button>
        </div>
      )}

      {/* Modal de Vista Rápida */}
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
