import { ReactNode, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, useScroll, useReducedMotion, AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import { Menu, X, Phone, Mail, MapPin, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { company } from '../data/company';
import { SafeImage } from './SafeImage';
import { Button } from './Button';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/leadership', label: 'Leadership' },
  { to: '/products', label: 'Products' },
  { to: '/presence', label: 'Presence' },
  { to: '/career', label: 'Career' },
  { to: '/contact', label: 'Contact' },
];

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cookieAccepted, setCookieAccepted] = useState(() => {
    try {
      return localStorage.getItem('kml_cookie_ack') === '1';
    } catch {
      return false;
    }
  });
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reduceMotion]);

  const isHomeTop = pathname === '/' && !scrolled;

  const handleAcceptCookie = () => {
    setCookieAccepted(true);
    try {
      localStorage.setItem('kml_cookie_ack', '1');
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* Skip link for keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-amber-500 focus:px-4 focus:py-2 focus:font-semibold focus:text-navy-950"
      >
        Skip to main content
      </a>

      {/* Scroll progress bar */}
      <motion.div
        style={{ scaleX: scrollYProgress, transformOrigin: '0%' }}
        className="fixed inset-x-0 top-0 z-[60] h-0.5 bg-amber-500"
      />

      {/* Sticky Glass Navbar */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          isHomeTop
            ? 'border-b border-white/10 bg-navy-950/35 backdrop-blur-md'
            : 'border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex h-18 max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <SafeImage
              src={company.logo}
              alt={`${company.name} Logo`}
              width={44}
              height={44}
              priority
              className="h-10 w-auto rounded-lg bg-white p-0.5 object-contain"
            />
            <div className="leading-tight">
              <span
                className={`block font-heading text-sm font-bold tracking-wide sm:text-base ${
                  isHomeTop ? 'text-white' : 'text-navy-900'
                }`}
              >
                KOTHARI METALS
              </span>
              <span
                className={`block text-[11px] font-medium tracking-wider uppercase ${
                  isHomeTop ? 'text-amber-400' : 'text-amber-600'
                }`}
              >
                {company.tagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative px-3.5 py-2 text-sm font-medium transition-colors ${
                    isHomeTop
                      ? isActive
                        ? 'text-amber-400'
                        : 'text-slate-200 hover:text-white'
                      : isActive
                        ? 'text-navy-900 font-semibold'
                        : 'text-slate-600 hover:text-navy-900'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-amber-500"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Button to="/enquiry" variant="primary" size="sm" magnetic>
              Get a Quote
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl lg:hidden ${
              isHomeTop ? 'text-white hover:bg-white/10' : 'text-navy-900 hover:bg-slate-100'
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-slate-200 bg-white lg:hidden"
            >
              <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1 p-4">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      `rounded-xl px-4 py-2.5 text-sm font-medium ${
                        isActive
                          ? 'bg-navy-900 text-amber-400'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
                <div className="pt-2">
                  <Button to="/enquiry" variant="primary" className="w-full">
                    Get a Quote
                  </Button>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main id="main-content" className="flex-1 pt-18">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Rich Footer */}
      <footer className="bg-metallic-navy border-t border-white/10 text-slate-300">
        <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Brand column */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <SafeImage
                  src={company.logo}
                  alt={company.name}
                  width={44}
                  height={44}
                  className="h-11 w-auto rounded-lg bg-white p-0.5 object-contain"
                />
                <div>
                  <div className="font-heading text-base font-bold text-white">{company.name}</div>
                  <div className="text-xs font-medium text-amber-400">{company.tagline}</div>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-300">{company.heroSubline}</p>
              {company.isoStandard && (
                <div className="inline-flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-400">
                  <ShieldCheck className="h-4 w-4" />
                  {company.isoStandard}
                </div>
              )}
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
                Company
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/about" className="hover:text-amber-400">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/leadership" className="hover:text-amber-400">
                    Leadership
                  </Link>
                </li>
                <li>
                  <Link to="/products" className="hover:text-amber-400">
                    Products Portfolio
                  </Link>
                </li>
                <li>
                  <Link to="/presence" className="hover:text-amber-400">
                    Pan-India Presence
                  </Link>
                </li>
                <li>
                  <Link to="/career" className="hover:text-amber-400">
                    Careers
                  </Link>
                </li>
              </ul>
            </div>

            {/* Support & Legal */}
            <div>
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
                Enquiries &amp; Legal
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/enquiry" className="hover:text-amber-400">
                    Request a Quote
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-amber-400">
                    Branch Contacts
                  </Link>
                </li>
                <li>
                  <a href={company.csrPolicyUrl} download className="hover:text-amber-400">
                    CSR Policy (PDF)
                  </a>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-amber-400">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-amber-400">
                    Terms of Use
                  </Link>
                </li>
              </ul>
            </div>

            {/* Head Office */}
            <div>
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-white">
                Head Office (Kolkata)
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>{company.headOffice.address}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <div className="space-y-1">
                    {company.headOffice.phones.map((p) => (
                      <a
                        key={p}
                        href={`tel:${p.replace(/[^+\d]/g, '')}`}
                        className="block hover:text-amber-400"
                      >
                        {p}
                      </a>
                    ))}
                  </div>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-amber-400" />
                  <a href={`mailto:${company.headOffice.salesEmail}`} className="hover:text-amber-400">
                    {company.headOffice.salesEmail}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-amber-400" />
                  <a href={`mailto:${company.headOffice.hrEmail}`} className="hover:text-amber-400">
                    {company.headOffice.hrEmail}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-400 sm:flex-row">
            <p>
              &copy; {new Date().getFullYear()} {company.name}. All rights reserved.
            </p>
            <p>Non-Ferrous Metals &amp; Ferro Alloys Importer &amp; Supplier · Since 1977</p>
          </div>
        </div>
      </footer>

      {/* Simple Cookie Notice */}
      {!cookieAccepted && (
        <div
          role="region"
          aria-label="Cookie notice"
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"
        >
          <p className="text-xs leading-relaxed text-slate-600">
            We use essential cookies to ensure smooth navigation and remember your preferences. Read
            our{' '}
            <Link to="/privacy" className="font-semibold text-navy-900 underline">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-3 flex justify-end">
            <Button size="sm" variant="secondary" onClick={handleAcceptCookie}>
              Accept
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
