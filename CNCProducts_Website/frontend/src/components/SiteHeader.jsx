import { ChevronDown, Clock3, Mail, Menu, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { contentService } from '../services/contentService';
import LanguageSwitcher from './LanguageSwitcher';

const fallbackGroups = [
  {
    key: 'company',
    label: 'Company',
    path: '/company/about-us',
    items: [
      { label: 'About Us', path: '/company/about-us' },
      { label: 'Why E-CNC', path: '/company/why-e-cnc' },
      { label: 'Clients', path: '/company/clients' },
      { label: 'Q&A', path: '/company/qa' },
    ],
  },
  {
    key: 'services',
    label: 'Services',
    path: '/services',
    items: [
      { label: 'New Product Development', path: '/services/new-product-development' },
      { label: 'Engineering Investigation', path: '/services/engineering-investigation' },
      { label: 'Production', path: '/services/production' },
    ],
  },
  {
    key: 'our-work',
    label: 'Our Work',
    path: '/work/portfolio',
    items: [
      { label: 'Expertise', path: '/work/expertise' },
      { label: 'Experience', path: '/work/experience' },
      { label: 'Portfolio', path: '/work/portfolio' },
    ],
  },
];

const primaryLinks = [
  { to: '/', label: 'Home' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
];

export default function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedKey, setExpandedKey] = useState(null);
  const [desktopOpenKey, setDesktopOpenKey] = useState(null);
  const [navigationGroups, setNavigationGroups] = useState(fallbackGroups);

  useEffect(() => {
    contentService.getNavigation().then(setNavigationGroups).catch(() => setNavigationGroups(fallbackGroups));
  }, []);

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
          </div>
        </div>
      </div>

      <div className="site-header-shell">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <Link to="/" className="site-brand-mark">
            E-CNC
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <NavLink
              to="/"
              className={({ isActive }) => `site-nav-link ${isActive ? 'site-nav-link-active' : ''}`}
            >
              Home
            </NavLink>

            {navigationGroups.map((group) => (
              <div
                key={group.key}
                className="group relative"
                onMouseEnter={() => setDesktopOpenKey(group.key)}
                onMouseLeave={() => setDesktopOpenKey((current) => (current === group.key ? null : current))}
                onFocus={() => setDesktopOpenKey(group.key)}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) {
                    setDesktopOpenKey((current) => (current === group.key ? null : current));
                  }
                }}
              >
                <Link
                  to={group.path}
                  aria-expanded={desktopOpenKey === group.key}
                  aria-controls={`desktop-nav-menu-${group.key}`}
                  className="site-nav-link inline-flex items-center gap-2"
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      setDesktopOpenKey(group.key);
                      requestAnimationFrame(() => {
                        const firstItem = document.querySelector(`#desktop-nav-menu-${group.key} a`);
                        firstItem?.focus();
                      });
                    }
                    if (event.key === 'Escape') {
                      setDesktopOpenKey(null);
                    }
                  }}
                >
                  {group.label}
                  <ChevronDown size={15} className={`transition ${desktopOpenKey === group.key ? 'rotate-180' : ''}`} />
                </Link>

                <div
                  id={`desktop-nav-menu-${group.key}`}
                  role="menu"
                  className={`absolute left-0 top-full z-50 pt-5 transition duration-150 ${desktopOpenKey === group.key ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
                >
                  <div className="min-w-[18rem] rounded-[1.4rem] border border-[rgba(15,34,53,0.1)] bg-white p-3 shadow-[0_20px_50px_rgba(15,34,53,0.12)]">
                    {group.items.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        role="menuitem"
                        className="block rounded-[1rem] px-4 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-steel transition hover:bg-[#f7f2ea] hover:text-ink"
                        onKeyDown={(event) => {
                          if (event.key === 'Escape') {
                            event.preventDefault();
                            setDesktopOpenKey(null);
                            requestAnimationFrame(() => {
                              const trigger = document.querySelector(`[aria-controls="desktop-nav-menu-${group.key}"]`);
                              trigger?.focus();
                            });
                          }
                        }}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            {primaryLinks.slice(1).map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `site-nav-link ${isActive ? 'site-nav-link-active' : ''}`}
              >
                {link.label}
              </NavLink>
            ))}

            <div className="flex items-center gap-3">
              <LanguageSwitcher />
            </div>
          </nav>

          <button className="md:hidden text-ink" onClick={() => setIsOpen((value) => !value)}>
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="border-t border-slate-200 bg-[#fffdf9] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            <NavLink to="/" onClick={() => setIsOpen(false)} className="text-sm font-semibold uppercase tracking-[0.12em] text-steel">
              Home
            </NavLink>
            {navigationGroups.map((group) => (
              <div key={group.key} className="rounded-[1.2rem] border border-slate-200 bg-white/70 px-4 py-3">
                <button
                  type="button"
                  onClick={() => setExpandedKey((current) => current === group.key ? null : group.key)}
                  className="flex w-full items-center justify-between text-left text-sm font-semibold uppercase tracking-[0.12em] text-ink"
                >
                  <span>{group.label}</span>
                  <ChevronDown size={16} className={`transition ${expandedKey === group.key ? 'rotate-180' : ''}`} />
                </button>
                {expandedKey === group.key && (
                  <div className="mt-3 grid gap-2 border-t border-slate-200 pt-3">
                    {group.items.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setIsOpen(false)}
                        className="rounded-xl px-3 py-2 text-sm font-semibold uppercase tracking-[0.1em] text-steel transition hover:bg-[#f7f2ea] hover:text-ink"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {primaryLinks.slice(1).map((link) => (
              <NavLink key={link.to} to={link.to} onClick={() => setIsOpen(false)} className="text-sm font-semibold uppercase tracking-[0.12em] text-steel">
                {link.label}
              </NavLink>
            ))}
            <div className="pt-2">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
