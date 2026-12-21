import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { AbilityKey, PersonaId } from '../../data/portfolioData';
import { valAudio } from '../../lib/valorantAudio';

/**
 * A step-by-step guide for first-time visitors: About, Projects, Skills,
 * Contact, the Design Engineer portfolio, then Hire me. The tab steps open their tab
 * by themselves, so the visitor only presses Next; the role step points at
 * the agent cards and leaves the switch to them.
 *
 * Targets are found by their data-tour attributes, so the guide works on the
 * desktop and phone layouts alike.
 */

interface Step {
  title: string;
  /** What to spotlight (data-tour values). */
  spotlight: string[];
  /** Scrolled into view on phones. */
  scrollTo: string;
  text: string;
  /** Puts the page in this step's state: the tab open, the role picked. */
  apply: () => void;
  /** The control a demo cursor presses when Next brings this step in (data-tour value). */
  press?: string;
}

type Point = { x: number; y: number };
type DemoCursor = Point & { pressing: boolean; hidden: boolean };

/** How long the demo cursor takes to glide to a tab (ms). */
const TRAVEL = 520;

interface GuidedTourProps {
  /** Where the visitor is when the guide opens: it starts from the Product
   *  Designer's About, and only presses its way there if they aren't on it. */
  startAbility: AbilityKey;
  startPersona: PersonaId;
  onSelectAbility: (key: AbilityKey) => void;
  onSelectPersona: (id: PersonaId) => void;
  onClose: () => void;
}

type Rect = { top: number; left: number; width: number; height: number };

const HOLE_PAD = 6;
const GAP = 14;
const EDGE = 12;

const sel = (id: string) => `[data-tour="${id}"]`;

/** The visible element for a data-tour id (only one layout is mounted, but be safe). */
const findEl = (id: string) =>
  [...document.querySelectorAll<HTMLElement>(sel(id))].find((el) => el.getClientRects().length > 0) ?? null;

const unionRect = (ids: string[]): Rect | null => {
  const rects = ids.map(findEl).filter((el): el is HTMLElement => !!el).map((el) => el.getBoundingClientRect());
  if (!rects.length) return null;
  const top = Math.min(...rects.map((r) => r.top));
  const left = Math.min(...rects.map((r) => r.left));
  const bottom = Math.max(...rects.map((r) => r.bottom));
  const right = Math.max(...rects.map((r) => r.right));
  return { top, left, width: right - left, height: bottom - top };
};

const sameRect = (a: Rect | null, b: Rect | null) =>
  !!a && !!b && Math.abs(a.top - b.top) < 0.5 && Math.abs(a.left - b.left) < 0.5 &&
  Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5;

/** Where the card goes: beside the spotlight on the side with room, else pinned to the screen edge. */
function placeCard(hole: Rect | null, card: { w: number; h: number }, preferSide: boolean) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const clampX = (x: number) => Math.min(Math.max(x, EDGE), vw - card.w - EDGE);
  const clampY = (y: number) => Math.min(Math.max(y, EDGE), vh - card.h - EDGE);
  if (!hole) return { left: clampX((vw - card.w) / 2), top: clampY((vh - card.h) / 2) };

  const t = hole.top - HOLE_PAD;
  const l = hole.left - HOLE_PAD;
  const b = hole.top + hole.height + HOLE_PAD;
  const r = hole.left + hole.width + HOLE_PAD;
  const cx = hole.left + hole.width / 2;
  const cy = hole.top + hole.height / 2;

  const below = { ok: b + GAP + card.h <= vh - EDGE, left: clampX(cx - card.w / 2), top: b + GAP };
  const above = { ok: t - GAP - card.h >= EDGE, left: clampX(cx - card.w / 2), top: t - GAP - card.h };
  const left = { ok: l - GAP - card.w >= EDGE, left: l - GAP - card.w, top: clampY(cy - card.h / 2) };
  const right = { ok: r + GAP + card.w <= vw - EDGE, left: r + GAP, top: clampY(cy - card.h / 2) };

  const order = preferSide ? [left, right, below, above] : [below, above, right, left];
  const fit = order.find((o) => o.ok);
  if (fit) return { left: fit.left, top: fit.top };
  // No room beside it (a tall area on a phone): pin to whichever screen edge it covers less.
  return { left: clampX((vw - card.w) / 2), top: cy > vh / 2 ? EDGE : vh - card.h - EDGE };
}

export const GuidedTour: React.FC<GuidedTourProps> = ({
  startAbility,
  startPersona,
  onSelectAbility,
  onSelectPersona,
  onClose,
}) => {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const primaryRef = useRef<HTMLButtonElement>(null);

  // The page resets to About whenever the role changes, so a step that sets
  // both picks the role first and opens its tab a frame later.
  const onProductDesigner = useCallback(
    (tab: AbilityKey) => {
      onSelectPersona('product-designer');
      requestAnimationFrame(() => onSelectAbility(tab));
    },
    [onSelectAbility, onSelectPersona],
  );

  const steps: Step[] = useMemo(
    () => [
      {
        title: 'About me',
        spotlight: ['tabs', 'panel'],
        scrollTo: 'tabs',
        text: 'Start here: who I am.',
        apply: () => onProductDesigner('ABOUT'),
      },
      {
        title: 'Projects',
        spotlight: ['tabs', 'panel'],
        scrollTo: 'tabs',
        text: 'Here are my case studies. Open any one to read the full story.',
        apply: () => onProductDesigner('PROJECTS'),
        press: 'tab-PROJECTS',
      },
      {
        title: 'Skills',
        spotlight: ['tabs', 'panel'],
        scrollTo: 'tabs',
        text: 'The tools and methods I work with.',
        apply: () => onProductDesigner('SKILLS'),
        press: 'tab-SKILLS',
      },
      {
        title: 'Contact',
        spotlight: ['tabs', 'panel'],
        scrollTo: 'tabs',
        text: 'View my resume, copy my email, or find me on LinkedIn.',
        apply: () => onProductDesigner('CONTACT'),
        press: 'tab-CONTACT',
      },
      {
        title: 'Two portfolios',
        spotlight: ['agent-cards'],
        scrollTo: 'agent-cards',
        text: 'I don’t just design products, I code them too. Pick the Design Engineer card to see what I’ve built.',
        // Points at the cards but leaves the choice to the visitor.
        apply: () => {},
      },
      {
        title: 'Hire me',
        spotlight: ['hire'],
        scrollTo: 'hire',
        text: 'Like what you see? Press Hire me to email me.',
        apply: () => {},
      },
    ],
    [onProductDesigner],
  );

  const step = steps[index];
  const isLast = index === steps.length - 1;

  const finish = useCallback(() => {
    valAudio.playSelect();
    onClose();
  }, [onClose]);

  // ── Demo cursor ── When Next brings in a tab step, a pointer glides from the
  // Next button to that tab and presses it (a ripple and the click sound),
  // and only then does the tab open and the card move on. Skipped for reduced
  // motion; Back always switches straight away.
  const [cursor, setCursor] = useState<DemoCursor | null>(null);
  const [busy, setBusy] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const centre = (el: Element): Point => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  const pressInto = (i: number, from: Point, pressId = steps[i].press) => {
    const target = pressId ? findEl(pressId) : null;
    const arrive = () => {
      steps[i].apply();
      setIndex(i);
    };
    if (!target || reduceMotion) return arrive();
    setBusy(true);
    setCursor({ ...from, pressing: false, hidden: false });
    // A frame later, so the browser has drawn the start point to glide from.
    later(30, () => setCursor((c) => c && { ...c, ...centre(target) }));
    later(30 + TRAVEL, () => {
      valAudio.playAbilitySelect();
      setCursor((c) => c && { ...c, pressing: true });
    });
    later(30 + TRAVEL + 150, () => {
      arrive();
      setBusy(false);
      setCursor((c) => c && { ...c, pressing: false });
    });
    later(30 + TRAVEL + 650, () => setCursor((c) => c && { ...c, hidden: true }));
    later(30 + TRAVEL + 900, () => setCursor(null));
  };

  // The guide starts on the Product Designer's About. A visitor already there
  // just sees the first card. Anyone elsewhere watches the cursor take them
  // there: the Product Designer card if they're on the other role (picking it
  // opens About), else the About tab. It starts from the middle of the screen,
  // after a beat so a phone has scrolled the tabs into view.
  const startPress = useRef(
    startPersona !== 'product-designer' ? 'agent-product-designer' : startAbility !== 'ABOUT' ? 'tab-ABOUT' : null,
  );
  const pressRef = useRef(pressInto);
  useEffect(() => {
    pressRef.current = pressInto;
  });
  useEffect(() => {
    const pressId = startPress.current;
    if (!pressId) return;
    const id = window.setTimeout(
      () => pressRef.current(0, { x: window.innerWidth / 2, y: window.innerHeight / 2 }, pressId),
      650,
    );
    return () => window.clearTimeout(id);
  }, []);

  const next = () => {
    if (busy) return;
    if (isLast) return finish();
    valAudio.playSelect();
    const from = primaryRef.current ? centre(primaryRef.current) : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    pressInto(index + 1, from);
  };
  const back = () => {
    if (busy || index === 0) return;
    valAudio.playSelect();
    steps[index - 1].apply();
    setIndex(index - 1);
  };

  // Using Hire me itself ends the guide (its email opens as usual).
  useEffect(() => {
    if (!isLast) return;
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement | null)?.closest(sel('hire'))) onClose();
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [isLast, onClose]);

  // Esc leaves the guide.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const spotKey = step.spotlight.join(',');

  // Bring the step into view (phones scroll; desktop doesn't).
  useEffect(() => {
    const el = findEl(step.scrollTo);
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 80 || r.bottom > window.innerHeight - 120) {
      el.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }, [step.scrollTo, reduceMotion]);

  // Follow the spotlit area every frame: it moves while the page scrolls or a
  // panel animates open. State only changes when the rectangle does.
  const [hole, setHole] = useState<Rect | null>(null);
  useLayoutEffect(() => {
    let raf = 0;
    const ids = spotKey.split(',');
    const tick = () => {
      let r = unionRect(ids);
      // Keep the spotlight on screen and, on phones, above the fixed Hire me
      // bar (unless Hire me is the step), so the bar stays dimmed and blocked.
      if (r) {
        const bar = ids.includes('hire') ? null : findEl('phone-bar');
        const maxBottom = (bar ? bar.getBoundingClientRect().top : window.innerHeight) - HOLE_PAD - 2;
        const top = Math.max(r.top, HOLE_PAD + 2);
        const bottom = Math.min(r.top + r.height, maxBottom);
        r = bottom > top ? { ...r, top, height: bottom - top } : null;
      }
      setHole((prev) => (sameRect(prev, r) ? prev : r));
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [spotKey]);

  const cardRef = useRef<HTMLDivElement>(null);
  const [cardSize, setCardSize] = useState({ w: 340, h: 180 });
  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const size = { w: el.offsetWidth, h: el.offsetHeight };
    setCardSize((prev) => (prev.w === size.w && prev.h === size.h ? prev : size));
  }, [index]);
  const pos = placeCard(hole, cardSize, step.spotlight.includes('panel'));

  useEffect(() => {
    primaryRef.current?.focus({ preventScroll: true });
  }, [index]);

  const move = reduceMotion ? undefined : 'top 0.3s cubic-bezier(0.16,1,0.3,1), left 0.3s cubic-bezier(0.16,1,0.3,1), width 0.3s cubic-bezier(0.16,1,0.3,1), height 0.3s cubic-bezier(0.16,1,0.3,1)';
  const h = hole && {
    top: hole.top - HOLE_PAD,
    left: hole.left - HOLE_PAD,
    width: hole.width + HOLE_PAD * 2,
    height: hole.height + HOLE_PAD * 2,
  };


  return (
    <div className="fixed inset-0 z-[60] pointer-events-none" aria-live="polite">
      {/* The dimmed page, with a hole over the spotlit control that clicks pass through. */}
      {h ? (
        <>
          <div
            className="absolute pointer-events-none outline outline-2 outline-[#ECE8B1] shadow-[0_0_0_200vmax_rgba(5,9,14,0.66)]"
            style={{ ...h, transition: move }}
          />
          {/* Click blockers around the hole, so the guide's order holds. */}
          <div className="absolute inset-x-0 top-0 pointer-events-auto" style={{ height: Math.max(0, h.top) }} />
          <div className="absolute inset-x-0 bottom-0 pointer-events-auto" style={{ top: h.top + h.height }} />
          <div className="absolute left-0 pointer-events-auto" style={{ top: h.top, height: h.height, width: Math.max(0, h.left) }} />
          <div className="absolute right-0 pointer-events-auto" style={{ top: h.top, height: h.height, left: h.left + h.width }} />
        </>
      ) : (
        <div className="absolute inset-0 bg-[rgba(5,9,14,0.66)] pointer-events-auto" />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="false"
        aria-labelledby="tour-title"
        aria-describedby="tour-text"
        className="absolute pointer-events-auto w-[min(340px,calc(100vw-24px))] val-hud-panel-strong shadow-[0_16px_40px_rgba(0,0,0,0.45)] p-4"
        style={{ top: pos.top, left: pos.left, transition: move }}
      >
        <div className="flex items-center justify-between gap-3 mb-2">
          <span className="font-val-label text-[13px] text-slate-300">
            Step {index + 1} of {steps.length}
          </span>
          <button
            type="button"
            onClick={() => {
              valAudio.playSelect();
              onClose();
            }}
            onMouseEnter={() => valAudio.playHover()}
            className="-mr-2 px-2 h-8 font-val-label text-[13px] text-slate-200 hover:text-white cursor-pointer"
          >
            Skip tour
          </button>
        </div>

        <h2 id="tour-title" className="font-val-display text-2xl font-bold uppercase tracking-[0.04em] leading-none text-[#ECE8B1]">
          {step.title}
        </h2>
        <p id="tour-text" className="mt-2 font-val-body text-[15px] leading-relaxed text-white">
          {step.text}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3">
          {/* Progress: one notch per step, the current one cream. */}
          <div className="flex gap-1" aria-hidden="true">
            {steps.map((s, i) => (
              <span key={s.title} className={`h-1 w-4 ${i <= index ? 'bg-[#ECE8B1]' : 'bg-white/20'}`} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            {index > 0 && (
              <button
                type="button"
                onClick={back}
                aria-disabled={busy}
                onMouseEnter={() => valAudio.playHover()}
                className="px-3 h-10 border border-white/25 font-val-label text-[15px] text-white hover:border-white/60 cursor-pointer"
              >
                Back
              </button>
            )}
            <button
              ref={primaryRef}
              type="button"
              onClick={next}
              aria-disabled={busy}
              onMouseEnter={() => valAudio.playHover()}
              className="px-4 h-10 bg-[#ECE8B1] hover:bg-white text-[#0F1923] font-val-display text-lg font-bold uppercase tracking-[0.06em] cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ECE8B1]"
            >
              {isLast ? 'Finish' : 'Next'}
            </button>
          </div>
        </div>
      </div>

      {cursor && (
        <div
          className="absolute left-0 top-0"
          style={{
            transform: `translate(${cursor.x}px, ${cursor.y}px)`,
            transition: `transform ${TRAVEL}ms cubic-bezier(0.45, 0, 0.2, 1), opacity 220ms ease-out`,
            opacity: cursor.hidden ? 0 : 1,
          }}
          aria-hidden="true"
        >
          {cursor.pressing && <span className="val-tour-ripple" />}
          {/* A plain arrow pointer; its tip is the click point. */}
          <svg
            width="26"
            height="26"
            viewBox="0 0 26 26"
            className="-translate-x-[3px] -translate-y-[2px] drop-shadow-[0_4px_8px_rgba(0,0,0,0.55)]"
            style={{
              transformOrigin: '3px 2px',
              transform: `scale(${cursor.pressing ? 0.82 : 1})`,
              transition: 'transform 120ms ease-out',
            }}
          >
            <path
              d="M3 2L3 21L8.2 16.2L11.6 23.8L15 22.3L11.7 14.9L18.6 14.6Z"
              fill="white"
              stroke="#0F1923"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
};
