export default function SectionHeading({ eyebrow, title, description, align = 'left', tone = 'default', titleClassName = '', containerClassName = '' }) {
  const isLight = tone === 'light';
  const hasMaxW = containerClassName.includes('max-w');
  const alignCls = align === 'center' ? 'mx-auto text-center' : '';
  const containerCls = [hasMaxW ? '' : 'max-w-3xl', alignCls, containerClassName].filter(Boolean).join(' ');

  return (
    <div className={containerCls}>
      {eyebrow && <p className={`eyebrow-label ${isLight ? 'text-sand' : 'text-ember'}`}>{eyebrow}</p>}
      <h2 className={`headline-display ${isLight ? 'text-white' : 'text-ink'} ${titleClassName}`.trim()}>{title}</h2>
      {description && <p className={`lead-copy mt-5 max-w-2xl ${isLight ? 'text-slate-300' : 'text-steel'}`}>{description}</p>}
    </div>
  );
}
