'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useCart } from '@/components/CartProvider';

const NAV_LINKS = [
  { label: 'Colección', href: '#catalogo', sectionId: 'catalogo' },
  { label: 'Tallas',    href: '#tallas',   sectionId: 'tallas' },
  { label: 'Preguntas', href: '#faq',      sectionId: 'faq' },
  { label: 'Contacto',  href: '#contacto', sectionId: 'contacto' },
];

export default function Header() {
  const { totalItems, openSidebar } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === '/';
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<string>('');
  const [cartBump, setCartBump] = useState(false);
  const prevItemsRef = useRef(totalItems);

  useEffect(() => {
    function handleScroll() {
      const y = window.scrollY;
      setScrolled(y > 20);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll-spy para resaltar la sección activa en la página principal
  useEffect(() => {
    if (!isHome) return;

    const ids = NAV_LINKS.map(l => l.sectionId);
    const elements = ids
      .map(id => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.05, 0.2, 0.5] },
    );

    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome]);

  // Animación de pulso en el botón del carrito al añadir productos
  useEffect(() => {
    if (totalItems > prevItemsRef.current) {
      setCartBump(true);
      const t = setTimeout(() => setCartBump(false), 480);
      prevItemsRef.current = totalItems;
      return () => clearTimeout(t);
    }
    prevItemsRef.current = totalItems;
  }, [totalItems]);

  function handleQuickSearch() {
    setMenuOpen(false);
    if (isHome) {
      window.dispatchEvent(new CustomEvent('silvestrista:focus-search'));
    } else {
      router.push('/#catalogo');
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('silvestrista:focus-search'));
      }, 350);
    }
  }

  return (
    <header
      className={`sticky top-0 z-30 transition-all duration-300 ${
        scrolled
          ? 'bg-[#FAF7F2]/90 backdrop-blur-md shadow-[0_4px_24px_rgba(20,18,16,0.07)] border-b border-[#E7DFD2]'
          : 'bg-[#FAF7F2] border-b-2 border-[#D91616]'
      }`}
    >
      <div
        className={`relative max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between transition-all duration-300 ${
          scrolled ? 'h-14' : 'h-16'
        }`}
      >
        {/* Logo */}
        <Link
          href="/"
          onClick={e => {
            if (isHome) {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="flex items-center shrink-0 cursor-pointer select-none hover:opacity-75 transition-opacity duration-200"
        >
          <Image
            src="/images/logo-la-tienda-silvestrista.png"
            alt="La Tienda Silvestrista"
            height={345}
            width={3667}
            sizes="260px"
            className="h-4 sm:h-5 lg:h-6 w-auto"
            preload
          />
        </Link>

        {/* Nav — desktop */}
        <nav
          className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-8"
          aria-label="Navegación principal"
        >
          {NAV_LINKS.map(link => {
            const isActive = isHome && activeSection === link.sectionId;
            return (
              <a
                key={link.href}
                href={isHome ? link.href : `/${link.href}`}
                className={`relative text-xs uppercase tracking-widest transition-colors whitespace-nowrap py-1 group ${
                  isActive ? 'text-[#141210] font-semibold' : 'text-stone-500 hover:text-[#141210]'
                }`}
              >
                {link.label}
                <span
                  className={`absolute bottom-0 left-0 w-full h-[1.5px] bg-[#D91616] transition-transform duration-300 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </a>
            );
          })}
          <Link
            href="/seguimiento"
            className={`relative text-xs uppercase tracking-widest transition-colors whitespace-nowrap py-1 group ${
              pathname.startsWith('/seguimiento')
                ? 'text-[#141210] font-semibold'
                : 'text-stone-500 hover:text-[#141210]'
            }`}
          >
            Mi pedido
            <span
              className={`absolute bottom-0 left-0 w-full h-[1.5px] bg-[#D91616] transition-transform duration-300 origin-left ${
                pathname.startsWith('/seguimiento')
                  ? 'scale-x-100'
                  : 'scale-x-0 group-hover:scale-x-100'
              }`}
            />
          </Link>
        </nav>

        {/* Derecha: buscar + hamburger (móvil) + carrito */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Botón búsqueda rápida */}
          <button
            type="button"
            onClick={handleQuickSearch}
            className="w-9 h-9 rounded-full flex items-center justify-center text-stone-500 hover:text-[#141210] hover:bg-stone-200/60 transition-all duration-200 active:scale-95 cursor-pointer"
            aria-label="Buscar productos"
            title="Buscar en el catálogo"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-4.35-4.35m1.35-5.65a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </button>

          {/* Hamburger — solo móvil/tablet */}
          <button
            type="button"
            onClick={() => setMenuOpen(o => !o)}
            className="lg:hidden flex flex-col justify-center items-center gap-[5px] w-9 h-9 rounded-full hover:bg-stone-200/60 transition-colors shrink-0"
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
          >
            <span
              className={`block h-[1.5px] w-5 bg-[#141210] transition-all duration-200 origin-center ${
                menuOpen ? 'rotate-45 translate-y-[6.5px]' : ''
              }`}
            />
            <span
              className={`block h-[1.5px] w-5 bg-[#141210] transition-all duration-150 ${
                menuOpen ? 'opacity-0 scale-x-0' : ''
              }`}
            />
            <span
              className={`block h-[1.5px] w-5 bg-[#141210] transition-all duration-200 origin-center ${
                menuOpen ? '-rotate-45 -translate-y-[6.5px]' : ''
              }`}
            />
          </button>

          {/* Carrito */}
          <button
            type="button"
            onClick={openSidebar}
            className={`relative flex items-center gap-2 bg-[#D91616] hover:bg-[#B51111] text-white px-3 sm:pl-4 sm:pr-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wide transition-all duration-200 active:scale-95 shadow-sm hover:shadow-md hover:shadow-red-700/20 shrink-0 cursor-pointer ${
              cartBump ? 'animate-cart-bump' : ''
            }`}
            aria-label={`Abrir carrito, ${totalItems} ítems`}
          >
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
              />
            </svg>
            <span className="hidden sm:inline">Carrito</span>
            {totalItems > 0 && (
              <span className="bg-white text-[#D91616] text-[10px] font-black rounded-full min-w-[1.125rem] h-[1.125rem] px-1 flex items-center justify-center leading-none">
                {totalItems > 9 ? '9+' : totalItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Barra fina de progreso de lectura (solo al hacer scroll) */}
      {scrolled && (
        <div className="h-[2px] w-full bg-[#E7DFD2]/80 overflow-hidden" aria-hidden="true">
          <div
            className="h-full bg-[#D91616] origin-left transition-transform duration-75 ease-out"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>
      )}

      {/* Menú móvil desplegable */}
      <div
        className={`lg:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-out border-t border-[#E7DFD2] bg-[#FAF7F2] ${
          menuOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <nav className="px-4 sm:px-6 py-3 flex flex-col">
            {NAV_LINKS.map(link => {
              const isActive = isHome && activeSection === link.sectionId;
              return (
                <a
                  key={link.href}
                  href={isHome ? link.href : `/${link.href}`}
                  onClick={() => setMenuOpen(false)}
                  className={`py-3 text-xs uppercase tracking-widest transition-colors border-b border-[#E7DFD2]/60 flex items-center justify-between ${
                    isActive ? 'text-[#D91616] font-semibold' : 'text-stone-600 hover:text-[#141210]'
                  }`}
                >
                  <span>{link.label}</span>
                  <span className="text-stone-300 text-xs">→</span>
                </a>
              );
            })}
            <Link
              href="/seguimiento"
              onClick={() => setMenuOpen(false)}
              className={`py-3 text-xs uppercase tracking-widest transition-colors flex items-center justify-between ${
                pathname.startsWith('/seguimiento')
                  ? 'text-[#D91616] font-semibold'
                  : 'text-stone-600 hover:text-[#141210]'
              }`}
            >
              <span>Mi pedido</span>
              <span className="text-stone-300 text-xs">→</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
