import { Link } from 'react-router-dom';

export default function SiteFooter() {
  return (
    <footer className="mt-20 bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 lg:grid-cols-[1.3fr_1fr] lg:px-10">
        <div>
          <p className="font-display text-2xl font-semibold tracking-[0.2em] text-sand">E-CNC</p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300">
            Precision CNC milling for prototype validation, engineering investigation, and dependable production execution.
          </p>
        </div>
        <div className="grid gap-3 text-sm uppercase tracking-[0.12em] text-slate-300">
          <Link to="/company/about-us">About Us</Link>
          <Link to="/services">Services</Link>
          <Link to="/work/portfolio">Our Work</Link>
          <Link to="/blog">Blog</Link>
          <Link to="/contact">Contact</Link>
        </div>
      </div>
    </footer>
  );
}
