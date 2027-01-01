import Lenis from 'lenis';
import { ink, mark, play } from './marker';

// Smooth wheel scrolling, and smooth jumps to #install and #questions. Touch keeps the phone's own scrolling.
// With reduced motion set, Lenis would still run its loop, so it doesn't start at all.
const still = matchMedia('(prefers-reduced-motion: reduce)');
let lenis: Lenis | undefined;
const glide = () => {
  lenis?.destroy();
  lenis = still.matches ? undefined : new Lenis({ autoRaf: true });
};
still.addEventListener('change', glide);
glide();

// Lenis's own "anchors" option lets the browser jump to the target for one frame before it glides there.
// Keyboard users (a click with detail 0) get the plain jump, which also moves their focus.
document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
  const target = link && document.querySelector<HTMLElement>(link.hash);
  if (!target || !lenis || !e.detail || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  lenis.scrollTo(target);
});

ink(still);
play(still);
mark(still);

// Copy buttons. The status line tells screen readers what the button's own text shows.
const status = document.querySelector<HTMLElement>('[role=status]')!;
const timers = new WeakMap<HTMLElement, number>();
document.addEventListener('click', async (e) => {
  const button = (e.target as Element).closest<HTMLElement>('[data-copy]');
  if (!button) return;
  let text = 'Copied';
  try {
    await navigator.clipboard.writeText(button.dataset.copy!);
  } catch {
    text = 'Select it';
  }
  button.textContent = status.textContent = text;
  clearTimeout(timers.get(button));
  timers.set(
    button,
    window.setTimeout(() => {
      button.textContent = 'Copy';
      status.textContent = '';
    }, 2000),
  );
});

// Install tabs. Without this script every panel shows, under its own heading.
const tools = document.querySelector<HTMLElement>('.tools')!;
const tabs = [...tools.querySelectorAll<HTMLElement>('[role=tab]')];
const panels = [...tools.querySelectorAll<HTMLElement>('.panel')];
const pick = (i: number) => {
  tabs.forEach((t, k) => {
    t.setAttribute('aria-selected', String(k === i));
    t.tabIndex = k === i ? 0 : -1;
    panels[k]!.hidden = k !== i;
  });
};
tabs.forEach((t, i) => {
  t.addEventListener('click', () => pick(i));
  t.addEventListener('keydown', (e) => {
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = (to + tabs.length) % tabs.length;
    pick(next);
    tabs[next]!.focus();
  });
});
tools.classList.add('on');
tools.querySelector<HTMLElement>('.tabs')!.hidden = false;
pick(0);
