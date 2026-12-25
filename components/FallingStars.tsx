interface StarParticle {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  drift: string;
  opacity: number;
  color: string;
  variant: 'sparkle' | 'star';
}

const STARS: StarParticle[] = [
  { id: 1, left: '4%', size: 12, duration: 15, delay: -2, drift: '18px', opacity: 0.45, color: '#D91616', variant: 'sparkle' },
  { id: 2, left: '10%', size: 8, duration: 19, delay: -11, drift: '-14px', opacity: 0.34, color: '#E52424', variant: 'star' },
  { id: 3, left: '16%', size: 14, duration: 17, delay: -6, drift: '22px', opacity: 0.42, color: '#D91616', variant: 'sparkle' },
  { id: 4, left: '23%', size: 9, duration: 21, delay: -14, drift: '-18px', opacity: 0.32, color: '#B91C1C', variant: 'sparkle' },
  { id: 5, left: '29%', size: 11, duration: 16, delay: -4, drift: '15px', opacity: 0.36, color: '#D91616', variant: 'sparkle' },
  { id: 6, left: '36%', size: 15, duration: 20, delay: -9, drift: '-20px', opacity: 0.42, color: '#E52424', variant: 'sparkle' },
  { id: 7, left: '42%', size: 8, duration: 14, delay: -12, drift: '12px', opacity: 0.32, color: '#D91616', variant: 'star' },
  { id: 8, left: '49%', size: 12, duration: 18, delay: -3, drift: '-16px', opacity: 0.38, color: '#B91C1C', variant: 'sparkle' },
  { id: 9, left: '55%', size: 10, duration: 22, delay: -16, drift: '20px', opacity: 0.3, color: '#D91616', variant: 'sparkle' },
  { id: 10, left: '62%', size: 14, duration: 16, delay: -7, drift: '-15px', opacity: 0.44, color: '#E52424', variant: 'sparkle' },
  { id: 11, left: '68%', size: 9, duration: 19, delay: -13, drift: '14px', opacity: 0.34, color: '#D91616', variant: 'star' },
  { id: 12, left: '74%', size: 13, duration: 15, delay: -5, drift: '-22px', opacity: 0.4, color: '#D91616', variant: 'sparkle' },
  { id: 13, left: '81%', size: 8, duration: 21, delay: -10, drift: '16px', opacity: 0.32, color: '#B91C1C', variant: 'sparkle' },
  { id: 14, left: '87%', size: 15, duration: 17, delay: -1, drift: '-14px', opacity: 0.42, color: '#D91616', variant: 'sparkle' },
  { id: 15, left: '93%', size: 10, duration: 20, delay: -8, drift: '18px', opacity: 0.35, color: '#E52424', variant: 'star' },
  { id: 16, left: '97%', size: 11, duration: 16, delay: -15, drift: '-12px', opacity: 0.36, color: '#D91616', variant: 'sparkle' },
  { id: 17, left: '19%', size: 7, duration: 23, delay: -17, drift: '12px', opacity: 0.28, color: '#E52424', variant: 'sparkle' },
  { id: 18, left: '58%', size: 7, duration: 24, delay: -19, drift: '-14px', opacity: 0.28, color: '#D91616', variant: 'sparkle' },
];

export default function FallingStars() {
  return (
    <div
      className="falling-stars-layer fixed inset-0 pointer-events-none z-20 overflow-hidden"
      aria-hidden="true"
    >
      {STARS.map((star) => (
        <span
          key={star.id}
          className="animate-star-fall absolute -top-6"
          style={
            {
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              color: star.color,
              '--star-opacity': star.opacity,
              '--star-drift': star.drift,
              animationDuration: `${star.duration}s`,
              animationDelay: `${star.delay}s`,
            } as React.CSSProperties
          }
        >
          {star.variant === 'sparkle' ? (
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full drop-shadow-[0_0_4px_rgba(217,22,22,0.3)]">
              <path d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full drop-shadow-[0_0_4px_rgba(217,22,22,0.28)]">
              <path d="M12 2l2.6 6.2L21 9l-4.8 4.4L17.4 20 12 16.7 6.6 20l1.2-6.6L3 9l6.4-.8L12 2z" />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}
