import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { CaseStudyTopBar } from '../../components/valorant/case-study/CaseStudyTopBar';
import Annotations, { type NotesMode } from '../../components/planner/Annotations';
import FlipBook from '../../components/planner/FlipBook';
import RunCaption from '../../components/planner/RunCaption';
import SectionWheel from '../../components/planner/SectionWheel';
import {
  bookReducer,
  describeView,
  facesInView,
  lastView,
  notesInView,
  openBook,
  sectionFromHash,
  sectionOfView,
  shownView,
  viewOfSection,
} from '../../components/planner/bookState';
import { imageOf, isFaceReady, warmFace, warmImage } from '../../components/planner/pageImages';
import { PAGES, TITLE, type SectionId } from '../../data/plannerCaseStudy';
import { personas } from '../../data/portfolioData';
import { prefetchCaseStudy } from '../../lib/caseStudyLoaders';
import { valAudio } from '../../lib/valorantAudio';
import '../../components/planner/planner.css';

/*
 * The ADHD Planner case study: the planner fills the screen, and notes around it
 * point at the design decisions on the open pages. The notes and the page list
 * live in src/data/plannerCaseStudy.ts.
 */

const ROLE = 'Product Designer';
const ONE_PAGE = '(max-width: 699px)';
/** Enough room to put the notes on both sides of an open book. */
const MARGINS = '(min-width: 1200px) and (min-height: 650px)';
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const PAGE_RATIO = 595 / 420;

const matches = (query: string) => window.matchMedia(query).matches;

const useMatches = (query: string) =>
  useSyncExternalStore(
    useCallback(
      (onChange) => {
        const list = window.matchMedia(query);
        list.addEventListener('change', onChange);
        return () => list.removeEventListener('change', onChange);
      },
      [query],
    ),
    () => matches(query),
  );

/** The largest whole-pixel page that fits the space around the book. */
const usePageWidth = (single: boolean) => {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox({ width, height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  // The edges of the stacked pages add 4% of a page on each side that shows them.
  const across = box.width / (single ? 1.04 : 2.08);
  return [ref, Math.max(0, Math.floor(Math.min(across, box.height / PAGE_RATIO)))] as const;
};

/** Every picture in the book, with the face it is needed on. */
const PICTURES = PAGES.flatMap((page, face) =>
  [page.file, ...(page.run?.pages ?? [])].flatMap((file) => (file ? [{ face, src: imageOf(file) }] : [])),
);

/** Loads the rest of the pages once the first view is in, always the nearest to the reader next. */
const useLoadRemainingPages = (face: number) => {
  const [startFace] = useState(face);
  const here = useRef(face);
  useEffect(() => {
    here.current = face;
  }, [face]);

  useEffect(() => {
    let stopped = false;
    const queue = [...PICTURES];
    const loadNext = async () => {
      while (!stopped && queue.length) {
        // Pages ahead come before pages already passed.
        const distance = (p: { face: number }) => (p.face < here.current ? 2 : 1) * Math.abs(p.face - here.current);
        const next = queue.reduce((best, p, i) => (distance(p) < distance(queue[best]) ? i : best), 0);
        await warmImage(queue.splice(next, 1)[0].src, 'low');
      }
    };
    // The book itself asks for the open pages and their neighbours. Hold the
    // others back until those are in.
    void Promise.all([0, 1, 2, 3].map((n) => warmFace(startFace + n, n < 2 ? 'high' : 'low'))).then(() => {
      const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
      idle(() => {
        void loadNext();
        void loadNext();
      });
    });
    return () => {
      stopped = true;
    };
  }, [startFace]);
};

export const PlannerCaseStudy: React.FC = () => {
  const [book, dispatch] = useReducer(bookReducer, null, () =>
    openBook(matches(ONE_PAGE), sectionFromHash(window.location.hash)),
  );
  const reducedMotion = useMatches(REDUCED_MOTION);
  const mode: NotesMode = useMatches(MARGINS) ? 'margin' : 'below';
  const [stageRef, pageWidth] = usePageWidth(book.single);
  const mainRef = useRef<HTMLElement>(null);

  const { single } = book;
  const view = shownView(book);
  useLoadRemainingPages(facesInView(view, single)[0]);
  const section = sectionOfView(view, single);

  // Counts requests, so a section still loading gives way to whatever is asked for next.
  const request = useRef(0);
  const step = useCallback((by: 1 | -1, held = false) => {
    request.current++;
    dispatch({ type: 'step', by, held });
  }, []);
  const turned = useCallback(() => dispatch({ type: 'turned' }), []);
  const captionDone = useCallback(() => dispatch({ type: 'captionDone' }), []);

  /** Opens the book at a section, waiting briefly if its pages are still loading. */
  const goTo = useCallback(
    (id: SectionId) => {
      const faces = facesInView(viewOfSection(id, single), single);
      const mine = ++request.current;
      const go = () => {
        if (mine === request.current) dispatch({ type: 'go', section: id });
      };
      if (faces.every(isFaceReady)) return go();
      const timeout = new Promise((done) => window.setTimeout(done, 400));
      void Promise.race([Promise.all(faces.map((f) => warmFace(f))), timeout]).then(go);
    },
    [single],
  );

  /* ── Page background and screen size ── */

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('planner-doc');
    const onePage = window.matchMedia(ONE_PAGE);
    const onLayout = () => dispatch({ type: 'layout', single: onePage.matches });
    onePage.addEventListener('change', onLayout);
    return () => {
      root.classList.remove('planner-doc');
      onePage.removeEventListener('change', onLayout);
    };
  }, []);

  /* ── Link hashes ── */

  useEffect(() => {
    const onHash = () => {
      const id = sectionFromHash(window.location.hash);
      if (id) goTo(id);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [goTo]);

  useEffect(() => {
    const current = window.location.hash;
    if (current === `#${section.id}` || (!current && section.id === 'cover')) return;
    window.history.replaceState(window.history.state, '', `#${section.id}`);
  }, [section.id]);

  /* ── Keyboard and swipe ── */

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable]')) return;
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1, e.repeat);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step]);

  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  };

  /* ── Design notes ── */

  // The notes belong to the pages at rest; they step aside while a page turns.
  const notes = useMemo(() => notesInView(book.view, single), [book.view, single]);

  // Someone reading the notes further down comes back up to see the page turn.
  const turning = book.turn !== null;
  useEffect(() => {
    if (turning && window.scrollY > 0) window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
  }, [turning, reducedMotion]);

  const noun = single ? 'page' : 'pages';
  const atEnd = !book.turn && book.view === lastView(single);

  return (
    <div className="planner" data-notes={mode}>
      <CaseStudyTopBar title={TITLE} roleLabel={ROLE} solid />

      <main ref={mainRef}>
        <section className="pl-desk" aria-label={TITLE}>
          {/* The top bar shows the name; this one is for screen readers. */}
          <h1 className="sr-only">{TITLE}</h1>

          <div ref={stageRef} className="pl-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            {pageWidth > 0 && (
              <FlipBook {...{ book, pageWidth, reducedMotion }} onTurned={turned} onStep={step} />
            )}
            {book.caption && <RunCaption run={book.caption} {...{ reducedMotion }} onDone={captionDone} />}
          </div>

          {/* Spoken once the book comes to rest. */}
          <p className="sr-only" role="status">
            {book.turn
              ? ''
              : `${book.caption ? `${book.caption.count} ${book.caption.unit}. ${book.caption.text} ` : ''}${section.label}. ${describeView(view, single)}.`}
          </p>
          {pageWidth > 0 && (
            <Annotations
              key={mode}
              {...{ notes, mode, pageWidth }}
              away={book.turn !== null}
              frameRef={mainRef}
            >
              {atEnd && mode === 'below' && <NextProject />}
            </Annotations>
          )}

          <div className="pl-controls">
            <ArrowButton
              side="prev"
              label={`Previous ${noun}`}
              off={book.destination === 0}
              onClick={() => step(-1)}
            />
            <SectionWheel current={section.id} onGo={goTo} />
            <div className="pl-place">
              <p className="pl-position">{describeView(view, single)}</p>
            </div>
            <ArrowButton
              side="next"
              label={`Next ${noun}`}
              off={book.destination === lastView(single)}
              onClick={() => step(1)}
            />
          </div>
          {atEnd && mode === 'margin' && <NextProject />}
        </section>
      </main>
    </div>
  );
};

/** At the back cover, the way on to the next case study. */
const NextProject: React.FC = () => {
  const { projects } = personas['product-designer'];
  const next = projects[(projects.findIndex((p) => p.id === 'adhd-planner') + 1) % projects.length];
  const to = next.action.kind === 'route' ? next.action.to : '/';
  useEffect(() => prefetchCaseStudy(to), [to]);
  return (
    <Link
      to={to}
      className="pl-next-project"
      onClick={() => {
        valAudio.playSelect();
        window.scrollTo(0, 0);
      }}
    >
      <span>
        Next case study <strong>{next.title}</strong>
      </span>
      <ArrowUpRight aria-hidden="true" />
    </Link>
  );
};

const ArrowButton: React.FC<{ side: 'prev' | 'next'; label: string; off: boolean; onClick: () => void }> = ({
  side,
  label,
  off,
  onClick,
}) => {
  const Icon = side === 'prev' ? ArrowLeft : ArrowRight;
  return (
    // aria-disabled, not disabled: a disabled button drops keyboard focus when
    // the reader reaches the end of the book.
    <button
      type="button"
      className={`pl-arrow pl-arrow-${side}`}
      aria-label={label}
      aria-disabled={off || undefined}
      onClick={off ? undefined : onClick}
    >
      <Icon aria-hidden="true" />
    </button>
  );
};

export default PlannerCaseStudy;
