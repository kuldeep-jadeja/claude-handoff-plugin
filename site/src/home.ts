import { ink, mark, play } from './marker';

const still = matchMedia('(prefers-reduced-motion: reduce)');
ink(still);
play(still);
mark(still);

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
