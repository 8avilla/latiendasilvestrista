interface Props {
  text?: string;
  enabled?: boolean;
}

const DEFAULT_TEXT =
  'Vivir Bonito · Colección Oficial · Envíos a toda Colombia · Pago Seguro con Bold · Moda Silvestrista';

function MarqueeTrack({ items, hidden = false }: { items: string[]; hidden?: boolean }) {
  return (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item, idx) => (
        <span key={idx} className="inline-flex items-center">
          <span className="text-[10px] uppercase tracking-[0.22em] font-semibold px-4 text-[#F7F3EC]/95">
            {item}
          </span>
          <span className="text-[#E52424] text-[11px] leading-none">★</span>
        </span>
      ))}
    </div>
  );
}

export default function AnnouncementBar({ text = DEFAULT_TEXT, enabled = true }: Props) {
  if (!enabled) return null;

  const segments = text
    .split('·')
    .map(s => s.trim())
    .filter(Boolean);

  const items = segments.length > 0 ? segments : [text];
  // Repetimos suficiente para cubrir pantallas ultrawide sin huecos en el bucle infinito
  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div
      className="bg-[#141210] text-[#F7F3EC] overflow-hidden py-2.5 select-none border-b border-white/10"
      aria-label="Anuncios de la tienda"
    >
      <div className="flex w-max animate-marquee">
        <MarqueeTrack items={repeated} />
        <MarqueeTrack items={repeated} hidden />
      </div>
    </div>
  );
}
