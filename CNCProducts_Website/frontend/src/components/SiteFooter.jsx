import { Link } from 'react-router-dom';

export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-white/5 bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 lg:grid-cols-[1.2fr_0.8fr] lg:px-10">
        <div>
          <p className="font-display text-2xl font-semibold tracking-[0.2em] text-sand">E-CNC</p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300">
            Precision CNC milling for prototype validation, engineering investigation, and dependable production execution.
          </p>
          <p className="mt-6 text-xs uppercase tracking-[0.14em] text-slate-400">Industrial Quality · Reliable Delivery</p>
        </div>
        <div className="grid gap-3 text-sm uppercase tracking-[0.12em] text-slate-300">
          <Link className="transition hover:text-white" to="/company/about-us">About Us</Link>
          <Link className="transition hover:text-white" to="/services">Services</Link>
          <Link className="transition hover:text-white" to="/work/portfolio">Our Work</Link>
          <Link className="transition hover:text-white" to="/blog">Blog</Link>
          <Link className="transition hover:text-white" to="/contact">Contact</Link>
        </div>
      </div>
    </footer>
  );
}
