import { ReactNode, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import { Menu, X, Phone, Mail, MapPin, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { company } from '../data/company';
import {
  getLenisInstance,
  loadGsap,
  refreshScrollTriggerOnce,
  setLenisInstance,
} from '../lib/gsap';
import { skipActiveViewTransition } from '../lib/transition';
import { parsePhones } from '../lib/phone';
import { SafeImage } from './SafeImage';
import { Button } from './Button';
import { CustomCursor } from './CustomCursor';
import { TransitionLink } from './TransitionLink';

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
  const progressBarRef = useRef<HTMLDivElement>(null);
  const prevPathRef = useRef(pathname);

  // Close mobile menu and handle Back/Forward scroll reset cleanly
  useEffect(() => {
    setMobileOpen(false);
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      getLenisInstance()?.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);
      requestAnimationFrame(() => refreshScrollTriggerOnce());
    }
  }, [pathname]);

  // Cancel any in-flight View Transition immediately on browser Back/Forward (popstate)
  useEffect(() => {
    const onPopState = () => skipActiveViewTransition();
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Refresh ScrollTrigger once after fonts settle on initial mount
  useEffect(() => {
    let active = true;
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    void fontsReady.then(() => {
      if (active) refreshScrollTriggerOnce();
    });
    return () => {
      active = false;
    };
  }, []);

  // Single scroll clock: Lenis (autoRaf: false) driven exclusively by gsap.ticker
  useEffect(() => {
    const updateProgressBar = (scrollY: number) => {
      const bar = progressBarRef.current;
      if (!bar) return;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      const ratio = Math.min(Math.max(scrollY / maxScroll, 0), 1);
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    if (reduceMotion) {
      setLenisInstance(null);
      const onNativeScroll = () => {
        const y = window.scrollY;
        setScrolled((prev) => (prev === (y > 24) ? prev : y > 24));
        updateProgressBar(y);
      };
      onNativeScroll();
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      return () => window.removeEventListener('scroll', onNativeScroll);
    }

    let active = true;
    const lenis = new Lenis({
      duration: 1.0,
      smoothWheel: true,
      autoRaf: false,
    });
    setLenisInstance(lenis);

    let tickerCleanup: (() => void) | null = null;
    let bootRaf = 0;

    const bootLoop = (t: number) => {
      if (!active || tickerCleanup) return;
      lenis.raf(t);
      bootRaf = requestAnimationFrame(bootLoop);
    };
    bootRaf = requestAnimationFrame(bootLoop);

    const onLenisBase = ({ scroll }: { scroll: number }) => {
      const nextScrolled = scroll > 24;
      setScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
      updateProgressBar(scroll);
    };
    lenis.on('scroll', onLenisBase);

    void loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (!active) return;
      cancelAnimationFrame(bootRaf);

      const onLenisScroll = () => ScrollTrigger.update();
      lenis.on('scroll', onLenisScroll);

      const tick = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      tickerCleanup = () => {
        lenis.off('scroll', onLenisScroll);
        gsap.ticker.remove(tick);
      };
    });

    return () => {
      active = false;
      cancelAnimationFrame(bootRaf);
      lenis.off('scroll', onLenisBase);
      tickerCleanup?.();
      setLenisInstance(null);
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
      <CustomCursor />

      {/* Skip link for keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-amber-500 focus:px-4 focus:py-2 focus:font-semibold focus:text-navy-950"
      >
        Skip to main content
      </a>

      {/* Scroll progress bar (pure transform) */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-amber-500"
        style={{ transform: 'scaleX(0)' }}
      />

      {/* Sticky Header: view-transition-name placed on inner bar so fixed mobile drawer is never trapped */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-200 ${
          isHomeTop
            ? 'border-b border-white/10 bg-navy-950/90'
            : 'border-b border-slate-200/90 bg-white/96 shadow-sm'
        }`}
      >
        <div
          style={{ viewTransitionName: 'site-nav' }}
          className="mx-auto flex h-18 max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8"
        >
          <TransitionLink to="/" className="flex items-center gap-3">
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
          </TransitionLink>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => {
              const isActive =
                link.to === '/' ? pathname === '/' : pathname.startsWith(link.to);
              return (
                <TransitionLink
                  key={link.to}
                  to={link.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-3.5 py-2 text-sm font-medium transition-colors duration-150 ${
                    isHomeTop
                      ? isActive
                        ? 'text-amber-400'
                        : 'text-slate-200 hover:text-white'
                      : isActive
                        ? 'text-navy-900 font-semibold'
                        : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-amber-500" />
                  )}
                </TransitionLink>
              );
            })}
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
      </header>

      {/* Full-screen Mobile Drawer (sibling of header so site-nav never creates a containing block) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 bottom-0 top-18 z-50 overflow-y-auto border-t border-slate-200 bg-white lg:hidden"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1 p-4">
              {navLinks.map((link) => {
                const isActive =
                  link.to === '/' ? pathname === '/' : pathname.startsWith(link.to);
                return (
                  <TransitionLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`rounded-xl px-4 py-3 text-base font-medium ${
                      isActive
                        ? 'bg-navy-900 text-amber-400'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {link.label}
                  </TransitionLink>
                );
              })}
              <div className="pt-3">
                <Button
                  to="/enquiry"
                  variant="primary"
                  className="w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  Get a Quote
                </Button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main id="main-content" className="flex-1 pt-18">
        {children}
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
                  <TransitionLink to="/about" className="link-sweep hover:text-amber-400">
                    About Us
                  </TransitionLink>
                </li>
                <li>
                  <TransitionLink to="/leadership" className="link-sweep hover:text-amber-400">
                    Leadership
                  </TransitionLink>
                </li>
                <li>
                  <TransitionLink to="/products" className="link-sweep hover:text-amber-400">
                    Products Portfolio
                  </TransitionLink>
                </li>
                <li>
                  <TransitionLink to="/presence" className="link-sweep hover:text-amber-400">
                    Pan-India Presence
                  </TransitionLink>
                </li>
                <li>
                  <TransitionLink to="/career" className="link-sweep hover:text-amber-400">
                    Careers
                  </TransitionLink>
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
                  <TransitionLink to="/enquiry" className="link-sweep hover:text-amber-400">
                    Request a Quote
                  </TransitionLink>
                </li>
                <li>
                  <TransitionLink to="/contact" className="link-sweep hover:text-amber-400">
                    Branch Contacts
                  </TransitionLink>
                </li>
                {company.csrPolicyAvailable && (
                  <li>
                    <a
                      href={company.csrPolicyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-sweep hover:text-amber-400"
                    >
                      CSR Policy (PDF, {company.csrPolicySizeLabel})
                    </a>
                  </li>
                )}
                <li>
                  <TransitionLink to="/privacy" className="link-sweep hover:text-amber-400">
                    Privacy Policy
                  </TransitionLink>
                </li>
                <li>
                  <TransitionLink to="/terms" className="link-sweep hover:text-amber-400">
                    Terms of Use
                  </TransitionLink>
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
                    {company.headOffice.phones.flatMap(parsePhones).map((phone) => (
                      <a
                        key={`${phone.href}-${phone.label}`}
                        href={phone.href}
                        className="block hover:text-amber-400"
                      >
                        {phone.label}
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
            <TransitionLink to="/privacy" className="font-semibold text-navy-900 underline">
              Privacy Policy
            </TransitionLink>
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
