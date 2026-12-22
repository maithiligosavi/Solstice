const WORDS = [
  'Comfort First',
  'Modern Design',
  'Quality Materials',
  'Everyday Performance',
  'Thoughtful Craft',
];

export default function Marquee() {
  const row = [...WORDS, ...WORDS];

  return (
    <div className="overflow-hidden border-y border-black/5 bg-cream py-5">
      <div
        className="marquee-track flex w-max animate-marquee items-center gap-10"
        style={{ transform: 'translateX(0)' }}
        aria-hidden
      >
        {row.map((word, index) => (
          <span
            key={`${word}-${index}`}
            className="flex items-center gap-10 whitespace-nowrap font-display text-sm font-semibold uppercase tracking-mega text-ink/50"
          >
            {word}
            <span className="h-1.5 w-1.5 rounded-full bg-tan" />
          </span>
        ))}
      </div>
    </div>
  );
}
