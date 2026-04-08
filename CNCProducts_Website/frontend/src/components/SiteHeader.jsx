import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import LanguageSwitcher from './LanguageSwitcher';

const links = [
  { to: '/', label: 'Home' },
  { to: '/company/about-us', label: 'Company' },
  { to: '/services', label: 'Services' },
  { to: '/work/portfolio', label: 'Our Work' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
];

export default function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        <Link to="/" className="relative font-display text-xl font-semibold tracking-[0.24em] text-ink">
          E-CNC
          <span className="absolute -bottom-1 left-0 h-[2px] w-10 rounded-full bg-ember/70" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-semibold uppercase tracking-[0.14em] transition ${isActive ? 'text-ember' : 'text-steel hover:text-ink'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/admin/login"
            className="rounded-full border border-ink px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-ink transition hover:bg-ink hover:text-white"
          >
            Admin
          </Link>
          <LanguageSwitcher />
        </nav>

        <button className="md:hidden" onClick={() => setIsOpen((value) => !value)}>
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {isOpen && (
        <div className="border-t border-slate-200 bg-white/95 px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} onClick={() => setIsOpen(false)} className="text-sm font-semibold uppercase tracking-[0.12em] text-steel">
                {link.label}
              </NavLink>
            ))}
            <Link to="/admin/login" onClick={() => setIsOpen(false)} className="text-sm font-semibold uppercase tracking-[0.12em] text-ember">
              Admin
            </Link>
            <div className="pt-2">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
