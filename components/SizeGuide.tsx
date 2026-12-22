'use client';

import { useState, useMemo } from 'react';
import Reveal from '@/components/Reveal';

const SIZES = [
  { talla: 'S',   min: 0,   max: 96,  mid: 93,  pecho: '91 – 96',   largo: '67', hombros: '40' },
  { talla: 'M',   min: 97,  max: 102, mid: 100, pecho: '97 – 102',  largo: '69', hombros: '42' },
  { talla: 'L',   min: 103, max: 108, mid: 106, pecho: '103 – 108', largo: '71', hombros: '44' },
  { talla: 'XL',  min: 109, max: 115, mid: 112, pecho: '109 – 115', largo: '73', hombros: '46' },
  { talla: 'XXL', min: 116, max: 999, mid: 119, pecho: '116 – 122', largo: '75', hombros: '48' },
];

type FitPreference = 'ajustado' | 'regular' | 'holgado';

const FIT_OPTIONS: { key: FitPreference; label: string; offset: number; hint: string }[] = [
  { key: 'ajustado', label: 'Ajustado', offset: -2, hint: 'Silueta más ceñida' },
  { key: 'regular',  label: 'Regular',  offset: 0,  hint: 'Calce clásico equilibrado' },
  { key: 'holgado',  label: 'Holgado',  offset: 4,  hint: 'Caída más suelta y cómoda' },
];

const STEPS = [
  {
    num: '01',
    title: 'Pecho',
    desc: 'Pasa la cinta métrica por la parte más ancha del pecho, justo por debajo de las axilas. Mantén los brazos relajados.',
  },
  {
    num: '02',
    title: 'Largo',
    desc: 'Mide desde el punto más alto del hombro hasta donde deseas que llegue la camiseta. Mantén la cinta recta y sin tensión.',
  },
  {
    num: '03',
    title: 'Hombros',
    desc: 'Mide de costura a costura por la espalda. Es el ancho que va desde un hombro hasta el otro en línea recta.',
  },
];

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '573004340482';

export default function SizeGuide() {
  const [chest, setChest] = useState<number>(100);
  const [fit, setFit] = useState<FitPreference>('regular');

  const recommended = useMemo(() => {
    const offset = FIT_OPTIONS.find(f => f.key === fit)?.offset ?? 0;
    const effective = chest + offset;
    return SIZES.find(s => effective >= s.min && effective <= s.max) ?? SIZES[2];
  }, [chest, fit]);

  function openWhatsApp() {
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Hola, necesito ayuda para confirmar mi talla en La Tienda Silvestrista (pecho aprox. ${chest} cm, ajuste ${fit}).`,
      )}`,
      '_blank',
      'noopener,noreferrer',
    );
  }

  return (
    <section id="tallas" className="border-t border-[#E5DCCD] vb-paper-deep py-16 sm:py-20 px-4 sm:px-6 overflow-hidden">
      <div className="max-w-5xl mx-auto flex flex-col gap-12">
        {/* Header con número editorial */}
        <Reveal>
          <div className="relative text-center">
            <span
              className="absolute -top-8 left-1/2 -translate-x-1/2 text-[6.5rem] sm:text-[9rem] font-black text-[#E2D8C8]/75 leading-none select-none pointer-events-none"
              style={{ fontFamily: 'var(--font-dm-serif)' }}
              aria-hidden="true"
            >
              02
            </span>
            <div className="relative pt-4">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#D91616] font-semibold mb-3">
                <span className="mr-2">★</span>Guía de tallas interactiva
              </p>
              <h2 className="text-4xl sm:text-5xl leading-tight text-[#141210] mb-4">
                Encuentra tu talla<br className="hidden sm:block" /> con confianza
              </h2>
              <p className="text-sm text-stone-600 font-light max-w-md mx-auto leading-relaxed">
                Desliza tu medida de pecho y elige cómo prefieres el calce para ver tu
                talla sugerida al instante.
              </p>
            </div>
          </div>
        </Reveal>

        {/* Recomendador interactivo de talla */}
        <Reveal delay={80}>
          <div className="relative bg-white rounded-3xl border border-[#E5DCCD] shadow-[0_12px_36px_-14px_rgba(20,18,16,0.12)] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div
              className="vb-tape pointer-events-none hidden sm:block absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 -rotate-1"
              aria-hidden="true"
            />
            {/* Controles */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <label
                    htmlFor="chest-slider"
                    className="text-xs uppercase tracking-[0.16em] font-semibold text-gray-500"
                  >
                    Contorno de pecho
                  </label>
                  <span className="inline-flex items-baseline gap-1 bg-black text-white px-3 py-1 rounded-full text-sm font-bold">
                    {chest}
                    <span className="text-[10px] font-normal text-white/70">cm</span>
                  </span>
                </div>
                <input
                  id="chest-slider"
                  type="range"
                  min={88}
                  max={124}
                  step={1}
                  value={chest}
                  onChange={e => setChest(Number(e.target.value))}
                  className="w-full lts-slider"
                />
                <div className="flex justify-between text-[10px] text-gray-400 mt-2 font-medium">
                  <span>88 cm (S)</span>
                  <span>100 cm (M)</span>
                  <span>112 cm (XL)</span>
                  <span>124 cm (XXL)</span>
                </div>
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.16em] font-semibold text-gray-500 mb-2.5">
                  Preferencia de ajuste
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {FIT_OPTIONS.map(opt => {
                    const active = fit === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setFit(opt.key)}
                        className={`rounded-xl px-3 py-2.5 text-left border transition-all duration-200 cursor-pointer ${
                          active
                            ? 'bg-black text-white border-black shadow-sm'
                            : 'bg-gray-50/70 text-gray-700 border-gray-200 hover:border-black'
                        }`}
                      >
                        <span className="block text-xs font-semibold">{opt.label}</span>
                        <span
                          className={`block text-[10px] mt-0.5 leading-tight ${
                            active ? 'text-white/70' : 'text-gray-400'
                          }`}
                        >
                          {opt.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Resultado dinámico con círculo manuscrito rojo estilo Vivir Bonito */}
            <div className="lg:col-span-5 bg-[#141210] text-[#F7F3EC] rounded-2xl p-6 flex flex-col justify-between gap-4 relative overflow-hidden">
              <div
                className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#D91616]/25 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-red-400 font-semibold">
                    ★ Tu talla sugerida
                  </p>
                  <div className="relative inline-flex items-center justify-center mt-2 px-5 py-2">
                    <svg
                      viewBox="0 0 120 84"
                      fill="none"
                      className="pointer-events-none absolute inset-0 w-full h-full text-[#E52424]"
                      aria-hidden="true"
                    >
                      <path
                        d="M18 16C44 4 98 6 111 26C122 44 108 72 68 78C30 83 6 66 9 40C12 20 35 10 66 11"
                        stroke="currentColor"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                      />
                    </svg>
                    <p
                      key={recommended.talla}
                      className="relative text-5xl sm:text-6xl leading-none text-white animate-scale-in"
                      style={{ fontFamily: 'var(--font-dm-serif)' }}
                    >
                      {recommended.talla}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] uppercase tracking-widest bg-white/10 border border-white/15 px-3 py-1 rounded-full text-white/80">
                  Calce {fit}
                </span>
              </div>

              <div className="relative grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-center">
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-white/50">Pecho</p>
                  <p className="text-xs font-semibold text-white mt-0.5">{recommended.pecho}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-white/50">Largo</p>
                  <p className="text-xs font-semibold text-white mt-0.5">{recommended.largo} cm</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-white/50">Hombros</p>
                  <p className="text-xs font-semibold text-white mt-0.5">{recommended.hombros} cm</p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Cómo medirse */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {STEPS.map((step, i) => (
            <Reveal key={step.num} delay={i * 80}>
              <div className="h-full bg-white border border-gray-100 hover:border-red-200 hover:shadow-lg hover:-translate-y-1 rounded-2xl p-6 flex flex-col gap-3 transition-all duration-300 ease-out group/step">
                <span className="text-[10px] uppercase tracking-[0.2em] text-red-600 font-semibold group-hover/step:tracking-[0.26em] transition-all duration-300">
                  {step.num}
                </span>
                <p
                  className="text-lg font-medium text-black transition-colors duration-300 group-hover/step:text-red-600"
                  style={{ fontFamily: 'var(--font-dm-serif)' }}
                >
                  {step.title}
                </p>
                <p className="text-xs text-gray-500 font-light leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Tabla de tallas sincronizada */}
        <Reveal delay={100}>
          <div className="overflow-x-auto rounded-2xl border border-gray-200/80 bg-white shadow-xs">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70">
                  <th className="text-left px-4 sm:px-6 py-3.5 text-[10px] uppercase tracking-[0.16em] text-gray-400 font-semibold">
                    Talla
                  </th>
                  <th className="text-left px-4 sm:px-6 py-3.5 text-[10px] uppercase tracking-[0.16em] text-gray-400 font-semibold">
                    Pecho (cm)
                  </th>
                  <th className="text-left px-4 sm:px-6 py-3.5 text-[10px] uppercase tracking-[0.16em] text-gray-400 font-semibold">
                    Largo (cm)
                  </th>
                  <th className="text-left px-4 sm:px-6 py-3.5 text-[10px] uppercase tracking-[0.16em] text-gray-400 font-semibold">
                    Hombros (cm)
                  </th>
                </tr>
              </thead>
              <tbody>
                {SIZES.map((row, i) => {
                  const isRec = row.talla === recommended.talla;
                  return (
                    <tr
                      key={row.talla}
                      onClick={() => {
                        setChest(row.mid);
                        setFit('regular');
                      }}
                      className={`border-b border-gray-50 last:border-0 transition-all duration-200 cursor-pointer ${
                        isRec
                          ? 'bg-red-50/60'
                          : i % 2 === 0
                            ? 'hover:bg-gray-50/70'
                            : 'bg-gray-50/30 hover:bg-gray-50/80'
                      }`}
                    >
                      <td
                        className={`px-4 sm:px-6 py-3.5 font-semibold tracking-wide flex items-center gap-2 ${
                          isRec ? 'text-red-600 border-l-[3px] border-l-red-600' : 'text-black'
                        }`}
                      >
                        <span>{row.talla}</span>
                        {isRec && (
                          <span className="text-[9px] uppercase tracking-wider bg-red-600 text-white px-2 py-0.5 rounded-full font-bold">
                            Sugerida
                          </span>
                        )}
                      </td>
                      <td className={`px-4 sm:px-6 py-3.5 ${isRec ? 'text-black font-medium' : 'text-gray-600 font-light'}`}>
                        {row.pecho}
                      </td>
                      <td className={`px-4 sm:px-6 py-3.5 ${isRec ? 'text-black font-medium' : 'text-gray-600 font-light'}`}>
                        {row.largo}
                      </td>
                      <td className={`px-4 sm:px-6 py-3.5 ${isRec ? 'text-black font-medium' : 'text-gray-600 font-light'}`}>
                        {row.hombros}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Reveal>

        {/* Accesorios + CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-1">
          <p className="text-xs text-gray-500 leading-relaxed text-center sm:text-left max-w-sm">
            Gorras, sombreros, manillas y vasos son{' '}
            <span className="text-black font-semibold">talla única</span>. ¿Entre dos
            tallas? Escríbenos y te asesoramos al instante.
          </p>
          <button
            type="button"
            onClick={openWhatsApp}
            className="shrink-0 border-2 border-black text-black hover:bg-black hover:text-white px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-[0.15em] transition-all duration-300 cursor-pointer active:scale-95 hover:shadow-md"
          >
            Consultar mi talla →
          </button>
        </div>
      </div>
    </section>
  );
}
