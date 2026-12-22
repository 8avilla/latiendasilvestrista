'use client';

import { useState } from 'react';

type Section = { id: string; label: string; content: React.ReactNode };

function AccordionItem({
  section,
  open,
  onToggle,
}: {
  section: Section;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border-b border-gray-100 last:border-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="w-full flex items-center justify-between py-4 text-left group cursor-pointer"
      >
        <span
          className={`text-sm font-semibold transition-colors ${
            open ? 'text-red-600' : 'text-black group-hover:text-red-600'
          }`}
        >
          {section.label}
        </span>
        <svg
          className={`w-4 h-4 transition-all duration-300 shrink-0 ${
            open ? 'rotate-180 text-red-600' : 'text-gray-400 group-hover:text-black'
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          open ? 'grid-rows-[1fr] opacity-100 pb-5' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="text-sm text-gray-600 leading-relaxed space-y-2">{section.content}</div>
        </div>
      </div>
    </div>
  );
}

export default function ProductTabs({ description }: { description?: string }) {
  const [openId, setOpenId] = useState<string | null>('desc');

  const sections: Section[] = [
    {
      id: 'desc',
      label: 'Descripción',
      content: description ? (
        <p>{description}</p>
      ) : (
        <p className="text-gray-400 italic">Sin descripción disponible.</p>
      ),
    },
    {
      id: 'envio',
      label: 'Envío',
      content: (
        <>
          <p>
            Realizamos envíos a todo el territorio colombiano. El tiempo estimado de entrega es de{' '}
            <strong className="text-black">2 a 5 días hábiles</strong> según tu municipio.
          </p>
          <p>El costo del domicilio se confirma al momento de finalizar tu pedido.</p>
        </>
      ),
    },
    {
      id: 'garantia',
      label: 'Garantía y cambios',
      content: (
        <p>
          Todos nuestros productos pasan por un riguroso control de calidad. Atendemos cambios por
          talla o defecto de fabricación dentro de los 5 días hábiles siguientes a la entrega.
        </p>
      ),
    },
  ];

  return (
    <div className="border-t border-gray-100">
      {sections.map(s => (
        <AccordionItem
          key={s.id}
          section={s}
          open={openId === s.id}
          onToggle={() => setOpenId(prev => (prev === s.id ? null : s.id))}
        />
      ))}
    </div>
  );
}
