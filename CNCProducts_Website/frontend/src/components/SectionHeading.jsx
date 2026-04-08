export default function SectionHeading({ eyebrow, title, description, align = 'left', tone = 'default' }) {
  const isLight = tone === 'light';

  return (
    <div className={align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      {eyebrow && <p className={`eyebrow-label ${isLight ? 'text-sand' : 'text-ember'}`}>{eyebrow}</p>}
      <h2 className={`headline-display ${isLight ? 'text-white' : 'text-ink'}`}>{title}</h2>
      {description && <p className={`lead-copy mt-5 max-w-2xl ${isLight ? 'text-slate-300' : 'text-steel'}`}>{description}</p>}
    </div>
  );
}
