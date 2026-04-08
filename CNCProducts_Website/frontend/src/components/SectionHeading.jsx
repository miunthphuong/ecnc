export default function SectionHeading({ eyebrow, title, description, align = 'left', tone = 'default' }) {
  const isLight = tone === 'light';

  return (
    <div className={align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      {eyebrow && <p className={`mb-3 text-xs font-bold uppercase tracking-[0.2em] ${isLight ? 'text-amber-300' : 'text-ember'}`}>{eyebrow}</p>}
      <h2 className={`font-display text-3xl font-semibold leading-tight md:text-4xl ${isLight ? 'text-white' : 'text-ink'}`}>{title}</h2>
      {description && <p className={`mt-4 text-base leading-7 ${isLight ? 'text-slate-300' : 'text-steel'}`}>{description}</p>}
    </div>
  );
}
