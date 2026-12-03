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
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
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
    const play = () => gsap.to(lines, { yPercent: 0, duration: 1.3, ease: EASE, stagger: 0.09, delay });
    if (el.dataset.split === 'load') play();
    else ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: play });
  });

  // Fade/rise reveals, batched so siblings stagger naturally
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 90%',
    once: true,
    onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: EASE, stagger: 0.08, delay: 0.05 }),
  });

  // Clip-path image reveals with a counter-scale on the image
  document.querySelectorAll<HTMLElement>('[data-clip]').forEach((el) => {
    const img = el.querySelector('img');
    const side = el.dataset.clip === 'side';
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
    tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' });
    if (img) tl.fromTo(img, { scale: side ? 1.15 : 1.25 }, { scale: 1, duration: 2, ease: EASE }, 0);
  });

  // Parallax
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const inner = el.querySelector('.media-inner');
    if (!inner) return;
    const amt = parseFloat(el.dataset.parallax || '8');
    gsap.fromTo(inner, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Scroll-lit statement text: words brighten as they cross the viewport
  document.querySelectorAll<HTMLElement>('[data-scrub-words]').forEach((el) => {
    const text = el.textContent || '';
    el.setAttribute('aria-label', text.trim());
    el.innerHTML = text.trim().split(/\s+/).map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    gsap.fromTo(el.querySelectorAll('.w'), { opacity: 0.16 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: 0.6 } });
  });

  // Hairline rules draw in
  document.querySelectorAll<HTMLElement>('[data-rule]').forEach((el) => {
    gsap.fromTo(el, { scaleX: 0, transformOrigin: 'left' }, { scaleX: 1, duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });

  // Magnetic buttons (fine pointers only)
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.22);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }
}

/* Hover image reveal on index lists (desktop, fine pointer) */
document.querySelectorAll<HTMLElement>('[data-hover-reveal]').forEach((list) => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1080px)').matches) return;
  const float = list.querySelector<HTMLElement>('[data-hover-float]');
  if (!float) return;
  const imgs = float.querySelectorAll<HTMLElement>('[data-hover-img]');
  const xTo = gsap.quickTo(float, 'x', { duration: 0.7, ease: 'power3.out' });
  const yTo = gsap.quickTo(float, 'y', { duration: 0.7, ease: 'power3.out' });
  list.addEventListener('pointermove', (e) => {
    const r = list.getBoundingClientRect();
    xTo(e.clientX - r.left - float.offsetWidth / 2);
    yTo(e.clientY - r.top - float.offsetHeight / 2);
  });
  list.querySelectorAll<HTMLElement>('[data-hover-item]').forEach((item) => {
    item.addEventListener('pointerenter', () => {
      const key = item.dataset.hoverItem;
      imgs.forEach((im) => im.classList.toggle('is-active', im.dataset.hoverImg === key));
      float.classList.add('is-visible');
    });
  });
  list.addEventListener('pointerleave', () => float.classList.remove('is-visible'));
});

root.classList.add('motion-ready');
window.addEventListener('load', () => ScrollTrigger.refresh());
