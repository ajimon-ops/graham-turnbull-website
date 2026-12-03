/**
 * Site-wide interaction and motion.
 * Content is fully visible without JavaScript; `.js-motion` (set inline in <head>
 * only when the visitor has not requested reduced motion) enables hidden-start states.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const motion = root.classList.contains('js-motion');
const EASE = 'expo.out';

/* ------------------------------------------------------------------ */
/* Smooth scrolling                                                    */
/* ------------------------------------------------------------------ */
let lenis: Lenis | null = null;
if (motion) {
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 });
  ScrollTrigger.config({ ignoreMobileResize: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  // Anchor links scroll smoothly through Lenis
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href')!;
      if (id.length < 2) return;
      const el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      lenis?.scrollTo(el as HTMLElement, { offset: -90 });
      (el as HTMLElement).setAttribute('tabindex', '-1');
      (el as HTMLElement).focus({ preventScroll: true });
    });
  });
}
(window as any).__lenis = lenis;

/* ------------------------------------------------------------------ */
/* Header behaviour                                                    */
/* ------------------------------------------------------------------ */
const header = document.querySelector<HTMLElement>('[data-header]');
const mobileCta = document.querySelector<HTMLElement>('[data-mobile-cta]');
const footer = document.querySelector('.site-footer');
let lastY = window.scrollY;
let footerVisible = false;
if (footer && mobileCta) {
  new IntersectionObserver(([e]) => { footerVisible = e.isIntersecting; onScroll(); }).observe(footer);
}
function onScroll() {
  const y = window.scrollY;
  if (header && !root.classList.contains('menu-open')) {
    header.classList.toggle('is-scrolled', y > 40);
    const goingDown = y > lastY && y > 400;
    header.classList.toggle('is-hidden', goingDown && !header.contains(document.activeElement));
  }
  if (mobileCta) mobileCta.classList.toggle('is-visible', y > window.innerHeight * 0.6 && !footerVisible && !document.body.dataset.noStickyCta);
  lastY = y;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ------------------------------------------------------------------ */
/* Mobile menu                                                         */
/* ------------------------------------------------------------------ */
const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const menu = document.querySelector<HTMLElement>('[data-mobile-menu]');
function setMenu(open: boolean) {
  if (!toggle || !menu) return;
  root.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.querySelector('.sr-only')!.textContent = open ? 'Close menu' : 'Menu';
  menu.toggleAttribute('inert', !open);
  if (open) { lenis?.stop(); document.body.style.overflow = 'hidden'; header?.classList.remove('is-hidden'); setTimeout(() => menu.querySelector<HTMLElement>('a')?.focus({ preventScroll: true }), 400); }
  else { lenis?.start(); document.body.style.overflow = ''; }
}
if (menu) menu.setAttribute('inert', '');
toggle?.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); toggle?.focus(); }
});
menu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
window.matchMedia('(min-width: 1080px)').addEventListener('change', (m) => m.matches && setMenu(false));

/* ------------------------------------------------------------------ */
/* Motion primitives                                                   */
/* ------------------------------------------------------------------ */
if (motion) {
  // Masked line reveals for headings
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    const lines = el.querySelectorAll<HTMLElement>('.split-line > span');
    const delay = parseFloat(el.dataset.delay || '0');
    gsap.set(lines, { yPercent: 105 });
    gsap.set(lines, { rotation: 5, transformOrigin: '0% 100%' });
    const play = () => gsap.to(lines, { yPercent: 0, rotation: 0, duration: 1.3, ease: EASE, stagger: 0.1, delay, force3D: true, clearProps: 'transform' });
    if (el.dataset.split === 'load') play();
    else ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: play });
  });

  // Fade/rise reveals, batched so siblings stagger naturally
  // Reveals are tied to scroll position, so things glide into place as you scroll
  // (and settle back if you scroll up) instead of popping in.
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    const card = el.dataset.reveal === 'card';
    gsap.to(el, {
      opacity: 1, x: 0, y: 0, rotation: 0, scale: 1, ease: 'power2.out', force3D: true,
      scrollTrigger: { trigger: el, start: card ? 'top 100%' : 'top 97%', end: card ? 'top 62%' : 'top 74%', scrub: 0.6 },
    });
  });

  // Giant type band: rows slide in opposite directions with scroll
  document.querySelectorAll<HTMLElement>('[data-type-band]').forEach((band) => {
    band.querySelectorAll<HTMLElement>('.type-row').forEach((row, i) => {
      const dir = i % 2 ? 1 : -1;
      gsap.fromTo(row, { xPercent: dir < 0 ? 0 : -25 }, { xPercent: dir < 0 ? -25 : 0, ease: 'none', force3D: true,
        scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  // Pill marquees: steady drift that speeds up with scroll velocity
  document.querySelectorAll<HTMLElement>('.marquee-track').forEach((track) => {
    const loop = gsap.to(track, { xPercent: -50, duration: 42, ease: 'none', repeat: -1, force3D: true });
    // Press and hold stops the strip; let go and it carries on
    const strip = track.closest<HTMLElement>('.marquee');
    let holding = false;
    strip?.addEventListener('pointerdown', () => { holding = true; gsap.to(loop, { timeScale: 0, duration: 0.35, ease: 'power3.out', overwrite: true }); });
    const resume = () => { if (!holding) return; holding = false; gsap.to(loop, { timeScale: 1, duration: 0.8, ease: 'power2.inOut', overwrite: true }); };
    window.addEventListener('pointerup', resume);
    strip?.addEventListener('pointercancel', resume);
    let boost = gsap.to(loop, { timeScale: 1, duration: 0.1 });
    ScrollTrigger.create({
      trigger: track, start: 'top bottom', end: 'bottom top',
      onUpdate: (self) => {
        if (holding) return;
        const v = Math.min(Math.abs(self.getVelocity()) / 220, 7);
        boost.kill();
        loop.timeScale(1 + v);
        boost = gsap.to(loop, { timeScale: 1, duration: 1.2, ease: 'power2.out' });
      },
    });
  });

  // Scroll-lit statement text: words brighten as they cross the viewport
  document.querySelectorAll<HTMLElement>('[data-scrub-words]').forEach((el) => {
    const text = el.textContent || '';
    el.setAttribute('aria-label', text.trim());
    el.innerHTML = text.trim().split(/\s+/).map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    gsap.fromTo(el.querySelectorAll('.w'), { opacity: 0.16 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });

  // Hairline rules draw in
  document.querySelectorAll<HTMLElement>('[data-rule]').forEach((el) => {
    gsap.fromTo(el, { scaleX: 0, transformOrigin: 'left' }, { scaleX: 1, duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });

}

root.classList.add('motion-ready');
window.addEventListener('load', () => ScrollTrigger.refresh());
