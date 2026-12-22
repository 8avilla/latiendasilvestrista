'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useCart } from '@/components/CartProvider';

const WA_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '573004340482';
const WA_URL = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
  'Hola, quiero información sobre La Tienda Silvestrista.',
)}`;

export default function Footer() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const { openSidebar } = useCart();

  return (
    <footer
      id="contacto"
      className="bg-[#141210] text-[#F7F3EC] border-t-2 border-[#D91616] mt-auto relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Marca + firma Vivir Bonito */}
        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border-2 border-[#F7F3EC] flex items-center justify-center shrink-0">
              <span className="text-xs font-black tracking-tighter text-[#F7F3EC]">LTS</span>
            </div>
            <div>
              <p
                className="text-xl text-[#F7F3EC] italic leading-none"
                style={{ fontFamily: 'var(--font-dm-serif)' }}
              >
                La Tienda Silvestrista
              </p>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#E52424] font-semibold mt-1">
                Moda Silvestrista ★ Colección Oficial
              </p>
            </div>
          </div>

          <p className="text-xs text-[#F7F3EC]/65 leading-relaxed max-w-sm">
            Diseños exclusivos inspirados en el sentimiento, la alegría y la tradición vallenata.
            Envíos seguros a todos los municipios de Colombia con pago verificado en línea.
          </p>

          {/* Firma artística oficial del álbum */}
          <div className="pt-1 flex items-center gap-4">
            <Image
              src="/images/vivir-bonito-script.png"
              alt="Vivir Bonito Valledupar"
              width={635}
              height={466}
              sizes="128px"
              className="w-28 h-auto -rotate-2 opacity-95"
            />
            <div className="flex flex-wrap gap-1.5">
              {['Bold.co', 'PSE', 'Tarjetas', 'Colombia'].map(badge => (
                <span
                  key={badge}
                  className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[#F7F3EC]/75"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Explorar */}
        <div className="md:col-span-3 flex flex-col gap-3">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#F7F3EC]/45 font-semibold">
            Explorar
          </p>
          <nav className="flex flex-col gap-2.5 text-xs text-[#F7F3EC]/75">
            <a
              href={isHome ? '#catalogo' : '/#catalogo'}
              className="hover:text-white hover:translate-x-0.5 transition-all w-fit"
            >
              Colección completa
            </a>
            <a
              href={isHome ? '#tallas' : '/#tallas'}
              className="hover:text-white hover:translate-x-0.5 transition-all w-fit"
            >
              Guía de tallas
            </a>
            <a
              href={isHome ? '#faq' : '/#faq'}
              className="hover:text-white hover:translate-x-0.5 transition-all w-fit"
            >
              Preguntas frecuentes
            </a>
            <Link
              href="/seguimiento"
              className="hover:text-white hover:translate-x-0.5 transition-all w-fit"
            >
              Seguir mi pedido
            </Link>
            <button
              type="button"
              onClick={openSidebar}
              className="text-left hover:text-white hover:translate-x-0.5 transition-all w-fit cursor-pointer"
            >
              Abrir mi carrito
            </button>
          </nav>
        </div>

        {/* Atención directa */}
        <div className="md:col-span-4 flex flex-col gap-3">
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#F7F3EC]/45 font-semibold">
            Atención al cliente
          </p>
          <p className="text-xs text-[#F7F3EC]/65 leading-relaxed">
            ¿Dudas sobre tallas, disponibilidad o envíos? Escríbenos por WhatsApp y te
            atendemos personalmente.
          </p>
          <a
            href={WA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center sm:justify-start gap-2.5 bg-green-600 hover:bg-green-500 text-white px-5 py-3 rounded-full text-xs font-semibold uppercase tracking-wider transition-all active:scale-95 w-full sm:w-fit mt-1"
          >
            <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.557 4.122 1.529 5.855L0 24l6.335-1.652A11.954 11.954 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 01-5.006-1.37l-.36-.214-3.727.972.994-3.627-.234-.373A9.818 9.818 0 1112 21.818z" />
            </svg>
            <span>Chatear por WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Barra inferior */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#F7F3EC]/45">
          <p>© {new Date().getFullYear()} La Tienda Silvestrista · Todos los derechos reservados.</p>
          <a
            href="/admin"
            className="text-[10px] uppercase tracking-widest text-[#F7F3EC]/40 hover:text-white transition-colors"
          >
            Administración
          </a>
        </div>
      </div>
    </footer>
  );
}
