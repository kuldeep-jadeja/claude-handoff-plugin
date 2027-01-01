// Everything the highlighter does: on the headline, in the chat, and over the safety paragraph.

const root = document.documentElement;
const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (t: number) => t * t * (3 - 2 * t);

/** The pointer is a highlighter on the headline. Strokes fade, like a session does. */
export function ink(still: MediaQueryList) {
  const INKS = ['y', 'g', 'p', 'b'].map((k) => getComputedStyle(root).getPropertyValue(`--${k}`));
  const LIFE = 2600;
  const canvas = $<HTMLCanvasElement>('#ink');
  const g = canvas.getContext('2d')!;
  let points: { x: number; y: number; t: number; pen: number }[] = [];
  let raf = 0;
  let pen = 0;
  let last = 0;
  let dpr = 1;

  new ResizeObserver(() => {
    dpr = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
  }).observe(canvas);

  const draw = (now: number) => {
    points = points.filter((p) => now - p.t < LIFE);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.lineWidth = 1.5;
    const width = Math.min(110, Math.max(44, canvas.clientWidth * 0.07));
    const slant = width * 0.13;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1]!;
      const b = points[i]!;
      if (a.pen !== b.pen) continue;
      // A chisel tip: each step is a slanted slab that thins out as it dries.
      const h = (width / 2) * ease(clamp((LIFE - (now - b.t)) / 900));
      g.fillStyle = g.strokeStyle = INKS[b.pen % INKS.length]!;
      g.beginPath();
      g.moveTo(a.x + slant, a.y - h);
      g.lineTo(b.x + slant, b.y - h);
      g.lineTo(b.x - slant, b.y + h);
      g.lineTo(a.x - slant, a.y + h);
      g.closePath();
      g.fill();
      g.stroke();
    }
    raf = points.length ? requestAnimationFrame(draw) : 0;
  };

  $('.hero').addEventListener('pointermove', (e) => {
    if (still.matches || e.pointerType === 'touch') return;
    const box = canvas.getBoundingClientRect();
    const t = performance.now();
    if (t - last > 260) pen++; // a pause lifts the pen, and the next stroke takes the next colour
    last = t;
    points.push({ x: e.clientX - box.left, y: e.clientY - box.top, t, pen });
    if (!raf) raf = requestAnimationFrame(draw);
  });
}

/** The scene. Scrolling marks four lines, types /clear, drops every other word and carries the lines into the note. */
export function play(still: MediaQueryList) {
  const scene = $('.scene');
  const page = $('.page');
  const talk = $('.talk');
  const typed = $('.typed');
  const sheet = $('.sheet');
  const heads = [...sheet.querySelectorAll<HTMLElement>('.hd')];
  const marks = [...talk.querySelectorAll<HTMLElement>('mark')];
  const slots = marks.map((m) => sheet.querySelector<HTMLElement>(`[data-s="${m.dataset.k}"]`)!);
  const flying = marks.map((m) => {
    const f = document.createElement('div');
    f.className = 'fly hid';
    f.setAttribute('aria-hidden', 'true');
    const copy = m.cloneNode(true) as HTMLElement;
    delete copy.dataset.k;
    f.append(copy);
    page.append(f);
    return f;
  });
  type Spot = { x: number; y: number; w: number; fs: number };
  let live = false;
  let raf = 0;
  let size = '';
  let first = true;
  let from: Spot[] = [];
  let to: Spot[] = [];

  const spot = (el: HTMLElement, type: HTMLElement, origin: DOMRect): Spot => {
    const r = el.getBoundingClientRect();
    return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, fs: parseFloat(getComputedStyle(type).fontSize) };
  };

  function measure() {
    root.classList.add('live');
    const fits = (px: number) => {
      page.style.setProperty('--tf', `${px}px`);
      return talk.scrollHeight <= talk.clientHeight + 1;
    };
    // The largest type at which the whole chat still fits the screen.
    let lo = 14.5;
    let hi = 44;
    const room = fits(lo);
    if (room) {
      while (hi - lo > 0.4) {
        const mid = (lo + hi) / 2;
        if (fits(mid)) lo = mid;
        else hi = mid;
      }
      fits(lo);
    }
    live = room && sheet.offsetHeight < page.offsetHeight - 24 && !still.matches;
    root.classList.toggle('live', live);
    size = shape();
    if (!live) {
      // The short version of the scene moves everything below it up, so a visitor who came for #install goes there again.
      if (first && location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
      first = false;
      return;
    }
    first = false;
    const origin = page.getBoundingClientRect();
    from = marks.map((m) => spot(m, talk, origin));
    to = slots.map((s) => spot(s, s, origin));
    wake();
  }

  function paint() {
    raf = 0;
    const p = clamp(-scene.getBoundingClientRect().top / (scene.offsetHeight - page.offsetHeight));
    marks.forEach((m, i) => m.style.setProperty('--q', ease(clamp((p - 0.04 - i * 0.075) / 0.07)).toFixed(3)));
    const gone = clamp((p - 0.45) / 0.17);
    const move = clamp((p - 0.62) / 0.18);
    typed.textContent = '/clear'.slice(0, Math.round(clamp((p - 0.36) / 0.06) * 6)) || '/';
    typed.style.setProperty('--o', String(p < 0.36 ? 0 : 1 - clamp((p - 0.47) / 0.04)));
    talk.style.setProperty('--c', (gone * 1.12).toFixed(3));
    heads.forEach((h, i) => h.style.setProperty('--o', clamp((p - 0.76 - i * 0.012) / 0.05).toFixed(3)));
    // The marked lines wrap again to the note's width as they travel, so they are set by width and font size, not by scale alone.
    flying.forEach((f, i) => {
      const on = move > 0;
      f.classList.toggle('hid', !on);
      marks[i]!.classList.toggle('off', on);
      if (!on) return;
      const t = ease(clamp(move * 1.35 - i * 0.1));
      const arc = Math.sin(Math.PI * t);
      const a = from[i]!;
      const b = to[i]!;
      const k = a.fs / b.fs;
      f.style.fontSize = `${b.fs}px`;
      f.style.lineHeight = String(1.22 + (1 - t) * 0.2);
      f.style.width = `${Math.max(a.w / k, b.w * 0.3) * (1 - t) + b.w * t}px`;
      f.style.transform = `translate(${a.x + (b.x - a.x) * t}px,${a.y + (b.y - a.y) * t - arc * 24}px) rotate(${arc * (i % 2 ? 2.4 : -2.4)}deg) scale(${k + (1 - k) * t})`;
    });
  }

  const wake = () => {
    if (live && !raf) raf = requestAnimationFrame(paint);
  };
  // A phone's address bar sliding away is also a resize. The scene keeps its height then, so there is nothing to measure.
  const shape = () => `${innerWidth} ${live ? page.offsetHeight : innerHeight}`;
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', () => shape() !== size && measure());
  still.addEventListener('change', measure);
  document.fonts.ready.then(measure);
}

/** The safety paragraph gets marked up once, when you reach it. */
export function mark(still: MediaQueryList) {
  if (still.matches) return;
  root.classList.add('anim');
  const prose = $('.prose');
  new IntersectionObserver(
    (entries, seen) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      prose.classList.add('seen');
      seen.disconnect();
    },
    { threshold: 0.35 },
  ).observe(prose);
}
