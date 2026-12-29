import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { AbilityKey, PersonaId } from '../../data/portfolioData';
import { valAudio } from '../../lib/valorantAudio';

/**
 * A four-step guide for first-time visitors: the two agent cards, the tabs,
 * the testimonial chat, then Hire me. The agent step points at the cards and
 * leaves the switch to the visitor. When Next brings in the tabs step, a demo
 * cursor taps through every tab once and lands back on About; the visitor can
 * tap tabs too, which stops the demo.
 * When it closes, the page goes back to the agent and tab the visitor was on,
 * unless they picked one themselves during the tour.
 *
 * The card holds still within a step: tabs differ in height, and a card that
 * slid around would move Next out from under the pointer.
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
type DemoCursor = Point & { pressing: boolean; hidden: boolean; travel: number };

/** How long the demo cursor takes to glide to a tab (ms). */
const TRAVEL = 520;
/** The shorter glide from one tab to the next, and how long each tab stays open. */
const HOP = 380;
const DWELL = 700;
/** The tabs the first step taps through, ending back on About. */
const DEMO_TABS: AbilityKey[] = ['PROJECTS', 'SKILLS', 'EXPERIENCE', 'CONTACT', 'ABOUT'];
/** Which step shows the tabs (and runs the demo). */
const TABS_STEP = 1;

interface GuidedTourProps {
  /** Where the visitor is when the guide opens: it starts from the Product
   *  Designer's About, and only presses its way there if they aren't on it. */
  startAbility: AbilityKey;
  startPersona: PersonaId;
  /** The testimonial form is open over the guide. */
  formOpen: boolean;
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
  formOpen,
  onSelectAbility,
  onSelectPersona,
  onClose,
}) => {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const primaryRef = useRef<HTMLButtonElement>(null);


  const steps: Step[] = useMemo(
    () => [
      {
        title: 'Designer who builds',
        spotlight: ['agent-cards'],
        scrollTo: 'agent-cards',
        text: 'I’m a product designer who also prototypes in code. Pick the second card to see what I’ve built.',
        // Points at the cards but leaves the choice to the visitor.
        apply: () => {},
      },
      {
        title: 'All about me',
        spotlight: ['tabs', 'panel'],
        scrollTo: 'tabs',
        text: 'My story, work, skills, experience and contact details are all in these tabs. Tap any tab to open it.',
        // Whichever agent is picked; the demo then taps through its tabs.
        apply: () => onSelectAbility('ABOUT'),
      },
      {
        title: 'Leave a note',
        spotlight: ['chat'],
        scrollTo: 'chat',
        text: 'See what people say about my work. If you like it too, write a note here. It really helps me.',
        // The form opens over the guide, which is still here when it closes.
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
    [onSelectAbility],
  );

  const step = steps[index];
  const isLast = index === steps.length - 1;

  // ── Leaving ── Put the visitor back where they started, unless they tapped
  // a tab or an agent card themselves while the tour was open.
  const userPicked = useRef(false);
  // The props follow the page as the tour changes it; keep where it began.
  const [origin] = useState(() => ({ persona: startPersona, ability: startAbility }));
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest('[role="tab"], [data-tour^="agent-"]')) userPicked.current = true;
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, []);
  const close = useCallback(() => {
    if (!userPicked.current) {
      onSelectPersona(origin.persona);
      // A role change resets the page to About, so the tab follows a frame later.
      requestAnimationFrame(() => onSelectAbility(origin.ability));
    }
    onClose();
  }, [onClose, onSelectAbility, onSelectPersona, origin]);

  const finish = useCallback(() => {
    valAudio.playSelect();
    close();
  }, [close]);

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

  const pressInto = (i: number, from: Point, pressId = steps[i].press, action = steps[i].apply) => {
    const target = pressId ? findEl(pressId) : null;
    const arrive = () => {
      action();
      setIndex(i);
    };
    if (!target || reduceMotion) return arrive();
    setBusy(true);
    setCursor({ ...from, pressing: false, hidden: false, travel: TRAVEL });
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

  // ── Tab demo ── On the first step the cursor taps each tab in turn, so the
  // visitor sees every section open without pressing Next for each. Next, or
  // the visitor tapping a tab, stops it where it is.
  const demoOn = useRef(false);
  const stopDemo = () => {
    if (!demoOn.current) return;
    demoOn.current = false;
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setCursor(null);
  };
  const runDemo = (from: Point) => {
    // Only on the tabs step: the visitor may have gone Back before it began.
    if (reduceMotion || index !== TABS_STEP || !findEl(`tab-${DEMO_TABS[0]}`)) return;
    demoOn.current = true;
    setCursor({ ...from, pressing: false, hidden: false, travel: TRAVEL });
    let t = 30;
    DEMO_TABS.forEach((tab, i) => {
      const travel = i === 0 ? TRAVEL : HOP;
      later(t, () => {
        const el = findEl(`tab-${tab}`);
        if (el) setCursor((c) => c && { ...c, ...centre(el), travel });
      });
      t += travel;
      later(t, () => {
        valAudio.playAbilitySelect();
        setCursor((c) => c && { ...c, pressing: true });
      });
      t += 150;
      later(t, () => {
        onSelectAbility(tab);
        setCursor((c) => c && { ...c, pressing: false });
      });
      if (i < DEMO_TABS.length - 1) t += DWELL;
    });
    later(t + 500, () => setCursor((c) => c && { ...c, hidden: true }));
    later(t + 750, () => {
      demoOn.current = false;
      setCursor(null);
    });
  };

  // The guide starts with the Product Designer picked, so the second card is
  // the one it invites them to try. A visitor on the Design Engineer watches
  // the cursor press the Product Designer card first, after a beat so a phone
  // has scrolled the cards into view.
  const startPress = useRef(startPersona !== 'product-designer' ? 'agent-product-designer' : null);
  const pressRef = useRef(pressInto);
  const onSelectPersonaRef = useRef(onSelectPersona);
  const demoRef = useRef(runDemo);
  const stopRef = useRef(stopDemo);
  useEffect(() => {
    pressRef.current = pressInto;
    onSelectPersonaRef.current = onSelectPersona;
    demoRef.current = runDemo;
    stopRef.current = stopDemo;
  });
  useEffect(() => {
    const pressId = startPress.current;
    if (!pressId) return;
    const id = window.setTimeout(
      () =>
        pressRef.current(0, { x: window.innerWidth / 2, y: window.innerHeight / 2 }, pressId, () =>
          onSelectPersonaRef.current('product-designer'),
        ),
      650,
    );
    return () => window.clearTimeout(id);
  }, []);

  // A visitor tapping a tab themselves takes over from the demo.
  useEffect(() => {
    if (index !== TABS_STEP) return;
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement | null)?.closest('[role="tab"]')) stopRef.current();
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [index]);

  const next = () => {
    stopDemo();
    if (busy) return;
    if (isLast) return finish();
    valAudio.playSelect();
    const from = primaryRef.current ? centre(primaryRef.current) : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    pressInto(index + 1, from);
    // Arriving at the tabs: the demo starts from Next once the card and (on a
    // phone) the scroll have settled.
    if (index + 1 === TABS_STEP) {
      later(650, () => {
        const btn = primaryRef.current;
        demoRef.current(btn ? centre(btn) : from);
      });
    }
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
      if ((e.target as HTMLElement | null)?.closest(sel('hire'))) close();
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [isLast, close]);

  // Esc leaves the guide, unless the testimonial form is open over it: then Esc is the form's.
  useEffect(() => {
    if (formOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [close, formOpen]);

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
  // Within a step the card holds still once the step has settled (after a
  // phone has scrolled it into view): a taller tab opening, or the page
  // shifting under it, would otherwise slide Next out from under the pointer.
  // Resizing the window places it again.
  const livePos = placeCard(hole, cardSize, step.spotlight.includes('panel'));
  const livePosRef = useRef(livePos);
  useEffect(() => {
    livePosRef.current = livePos;
  });
  const [held, setHeld] = useState<{ index: number; top: number; left: number } | null>(null);
  useEffect(() => {
    const hold = () => setHeld({ index, ...livePosRef.current });
    const id = window.setTimeout(hold, 600);
    let resizeId = 0;
    const onResize = () => {
      setHeld(null);
      window.clearTimeout(resizeId);
      resizeId = window.setTimeout(hold, 300);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(id);
      window.clearTimeout(resizeId);
      window.removeEventListener('resize', onResize);
    };
  }, [index]);
  const pos = held?.index === index ? held : livePos;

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
              close();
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
            transition: `transform ${cursor.travel}ms cubic-bezier(0.45, 0, 0.2, 1), opacity 220ms ease-out`,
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
