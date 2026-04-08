import { Link } from 'react-router-dom';

export default function SiteFooter() {
  return (
    <footer className="mt-20 bg-ink text-white">
      <div className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-10 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.26em] text-sand">Start Your Project</p>
            <h2 className="mt-3 font-display text-4xl font-semibold uppercase tracking-[0.03em] text-white">Talk to E-CNC About Your Next Build</h2>
          </div>
          <Link to="/contact" className="cta-button bg-white text-ink">
            Contact Us
          </Link>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 lg:grid-cols-[1.2fr_0.8fr_0.8fr] lg:px-10">
        <div>
          <p className="font-display text-3xl font-semibold tracking-[0.1em] text-sand">E-CNC</p>
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">
            Precision CNC milling for prototype validation, engineering investigation, and dependable production execution.
          </p>
          <p className="mt-6 text-xs uppercase tracking-[0.2em] text-slate-400">Industrial Quality · Reliable Delivery</p>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sand">Quick Links</p>
          <div className="mt-5 grid gap-3 text-sm uppercase tracking-[0.12em]">
            <Link className="footer-link" to="/company/about-us">About Us</Link>
            <Link className="footer-link" to="/services">Services</Link>
            <Link className="footer-link" to="/work/portfolio">Our Work</Link>
            <Link className="footer-link" to="/blog">Blog</Link>
            <Link className="footer-link" to="/contact">Contact</Link>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sand">Connect</p>
          <div className="mt-5 grid gap-3 text-sm text-slate-300">
            <p>Manufacturing reviews for prototypes, production runs, and engineering support.</p>
            <Link className="footer-link uppercase tracking-[0.12em]" to="/contact">Request a Consultation</Link>
            <Link className="footer-link uppercase tracking-[0.12em]" to="/admin/login">Admin Access</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-5 text-xs uppercase tracking-[0.16em] text-slate-400 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <p>© 2026 E-CNC</p>
          <p>Precision Milling · Engineering Investigation · Production</p>
        </div>
      </div>
    </footer>
  );
}
