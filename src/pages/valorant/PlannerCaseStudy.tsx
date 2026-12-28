import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CaseStudyTopBar } from '../../components/valorant/case-study/CaseStudyKit';
import Annotations, { type NotesMode } from '../../components/planner/Annotations';
import FlipBook from '../../components/planner/FlipBook';
import RunCaption from '../../components/planner/RunCaption';
import {
  FACE_COUNT,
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
import { isFaceReady, warmFace } from '../../components/planner/pageImages';
import { SECTIONS, TITLE, type SectionId } from '../../data/plannerCaseStudy';
import { personas } from '../../data/portfolioData';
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

/** Loads the rest of the pages, nearest first, once the first view is in. */
const useLoadRemainingPages = (startFace: number) => {
  useEffect(() => {
    let stopped = false;
    const queue = Array.from({ length: FACE_COUNT }, (_, f) => f).sort(
      (a, b) => Math.abs(a - startFace) - Math.abs(b - startFace),
    );
    const loadNext = async () => {
      while (!stopped && queue.length) await warmFace(queue.shift()!, 'low');
    };
    // The book itself asks for the open pages and their neighbours. Hold the
    // others back until those are in.
    void Promise.all(queue.splice(0, 6).map((f, i) => warmFace(f, i < 2 ? 'high' : 'low'))).then(() => {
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
  const [startFace] = useState(() => facesInView(book.view, book.single)[0]);
  const [stageRef, pageWidth] = usePageWidth(book.single);
  const mainRef = useRef<HTMLElement>(null);
  useLoadRemainingPages(startFace);

  const { single } = book;
  const view = shownView(book);
  const section = sectionOfView(view, single);

  const step = useCallback((by: 1 | -1) => dispatch({ type: 'step', by }), []);
  const turned = useCallback(() => dispatch({ type: 'turned' }), []);
  const captionDone = useCallback(() => dispatch({ type: 'captionDone' }), []);

  /** Opens the book at a section, waiting briefly if its pages are still loading. */
  const goTo = useCallback(
    (id: SectionId) => {
      const faces = facesInView(viewOfSection(id, single), single);
      const go = () => dispatch({ type: 'go', section: id });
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
      step(e.key === 'ArrowRight' ? 1 : -1);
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
  const notes = useMemo(() => {
    const inView = notesInView(book.view, single);
    return book.view === lastView(single) ? inView.map((n) => ({ ...n, links: [nextCaseStudy()] })) : inView;
  }, [book.view, single]);
  // Where one note shows at a time, each new view starts again at its first.
  const [picked, setPicked] = useState({ view: book.view, note: 0 });
  const current = picked.view === book.view && picked.note < notes.length ? picked.note : 0;

  const noun = single ? 'page' : 'pages';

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
              {...{ notes, mode, current, pageWidth }}
              away={book.turn !== null}
              frameRef={mainRef}
            />
          )}

          <div className="pl-controls">
            <ArrowButton
              side="prev"
              label={`Previous ${noun}`}
              off={book.destination === 0}
              onClick={() => step(-1)}
            />
            <div>
              <p className="pl-position">{describeView(view, single)}</p>
              {mode === 'below' && notes.length > 1 && (
                <button
                  type="button"
                  className="pl-next-note"
                  onClick={() => setPicked({ view: book.view, note: (current + 1) % notes.length })}
                >
                  Next note <span>({`${current + 1} of ${notes.length}`})</span>
                </button>
              )}
            </div>
            <ArrowButton
              side="next"
              label={`Next ${noun}`}
              off={book.destination === lastView(single)}
              onClick={() => step(1)}
            />
          </div>
        </section>

        <nav className="pl-links" aria-label="Sections of the book">
          {SECTIONS.filter((s) => !s.unlisted).map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              data-label={s.label}
              aria-current={s.id === section.id ? 'true' : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                goTo(s.id);
              }}
            >
              {s.label}
            </a>
          ))}
        </nav>
      </main>
    </div>
  );
};

/** Closes the last note, so the end of the book leads somewhere. */
const nextCaseStudy = () => {
  const { projects } = personas['product-designer'];
  const next = projects[(projects.findIndex((p) => p.id === 'adhd-planner') + 1) % projects.length];
  return { label: `Next case study: ${next.title}`, href: next.action.kind === 'route' ? next.action.to : '/' };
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
