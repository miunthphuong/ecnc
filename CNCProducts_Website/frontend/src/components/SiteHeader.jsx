import { Clock3, Mail, Menu, Phone, X } from 'lucide-react';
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
    <header className="sticky top-0 z-40">
      <div className="top-utility-bar">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.16em] lg:px-10">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2"><Phone size={13} /> Production Support</span>
            <span className="inline-flex items-center gap-2"><Clock3 size={13} /> Mon - Fri: 9:00am - 5:00pm</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/contact" className="utility-link inline-flex items-center gap-2"><Mail size={13} /> Contact Us</Link>
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      <div className="site-header-shell">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link to="/" className="site-brand-mark">
            E-CNC
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `site-nav-link ${isActive ? 'site-nav-link-active' : ''}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link
            to="/admin/login"
            className="cta-button-secondary"
          >
            Admin
          </Link>
        </nav>

          <button className="md:hidden text-ink" onClick={() => setIsOpen((value) => !value)}>
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="border-t border-slate-200 bg-[#fffdf9] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} onClick={() => setIsOpen(false)} className="text-sm font-semibold uppercase tracking-[0.12em] text-steel">
                {link.label}
              </NavLink>
            ))}
            <Link to="/contact" onClick={() => setIsOpen(false)} className="text-sm font-semibold uppercase tracking-[0.12em] text-ink">
              Contact Us
            </Link>
            <Link to="/admin/login" onClick={() => setIsOpen(false)} className="text-sm font-semibold uppercase tracking-[0.12em] text-ember">
              Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
