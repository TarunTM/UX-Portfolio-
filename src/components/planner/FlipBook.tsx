import React, { useLayoutEffect, useRef } from 'react';
import { BACK_COVER } from '../../data/plannerCaseStudy';
import {
  FACE_COUNT,
  facesInView,
  lastView,
  leafCount,
  pageOnFace,
  shownView,
  type BookState,
} from './bookState';
import { imageOnFace } from './pageImages';

/*
 * The book itself: paper leaves turning around a spine in CSS 3D, driven by the
 * Web Animations API so the movement runs off the main thread.
 *
 * Each leaf is hinged on the spine with a page on its front and its back.
 * rotateY(0) lies on the right, rotateY(-180deg) lies on the left. Leaves are
 * stacked with z-index; a turning leaf swaps from its place in the right-hand
 * stack to its place in the left-hand one at the moment it stands upright, when
 * it is only a line on screen, so pages never cut through each other.
 */

const TURN_MS = 700;
/** When more turns are waiting. */
const QUICK_TURN_MS = 420;
const FADE_MS = 110;
/** A jump across many pages lifts at most this many leaves, one after another. */
const MAX_FANNED = 5;
const FAN_GAP_MS = 80;

const EASE_OUT = [0.3, 0.55, 0.35, 1] as const;
const EASING = `cubic-bezier(${EASE_OUT.join(', ')})`;

/** The share of the turn's time at which the leaf stands upright (half its angle). */
const UPRIGHT = (() => {
  const [x1, y1, x2, y2] = EASE_OUT;
  const at = (u: number, a: number, b: number) =>
    3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u ** 2 * b + u ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (at(mid, y1, y2) < 0.5) lo = mid;
    else hi = mid;
  }
  return at(lo, x1, x2);
})();

/** The leaves that visibly turn, in the order they lift. */
const turningLeaves = (from: number, to: number) => {
  const first = Math.min(from, to);
  const count = Math.abs(to - from);
  const shown = Math.min(count, MAX_FANNED);
  const leaves = Array.from({ length: shown }, (_, i) =>
    shown === 1 ? first : first + Math.round((i * (count - 1)) / (shown - 1)),
  );
  return to > from ? leaves : leaves.reverse();
};

/** The book slides so whatever is showing stays centred (share of its own width). */
const slideAt = (view: number, single: boolean) => {
  if (single) return 0;
  if (view === 0) return -25;
  return view === lastView(single) ? 25 : 0;
};

/**
 * How much of the page-edge stack shows on each side, from 0 (no pages there)
 * to 1. The left grows and the right shrinks as you read.
 */
const stackAt = (view: number, single: boolean) => {
  const most = lastView(single) - 1;
  const share = (n: number) => (n < 0 ? 0 : 0.14 + (0.86 * n) / most);
  // The first thing to land on the left is the hard cover, with no pages under it.
  return { left: share(view - 2), right: share(most - view) };
};

/** The book's shadow on the desk, under each side that has something lying on it. */
const shadowAt = (view: number, side: 'left' | 'right', single: boolean) =>
  single || view !== (side === 'left' ? 0 : lastView(single)) ? 1 : 0;

interface FlipBookProps {
  book: BookState;
  /** Width of one page in whole pixels. */
  pageWidth: number;
  reducedMotion: boolean;
  onTurned: () => void;
  onStep: (by: 1 | -1) => void;
}

export const FlipBook: React.FC<FlipBookProps> = ({
  book,
  pageWidth,
  reducedMotion,
  onTurned,
  onStep,
}) => {
  const { single, view, turn } = book;
  const rootRef = useRef<HTMLDivElement>(null);
  const leaves = leafCount(single);
  const zOnRight = (leaf: number) => 2 * (leaves - leaf);
  const zOnLeft = (leaf: number) => 2 * (leaf + 1);

  // With reduced motion, the new pages fade in.
  useLayoutEffect(() => {
    if (!reducedMotion) return;
    const pages = rootRef.current?.querySelector('.pb-pages');
    const fade = pages?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS });
    return () => fade?.cancel();
  }, [view, reducedMotion]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!turn || !root) return;

    const running: Animation[] = [];
    const run = (el: Element | null | undefined, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      const animation = el?.animate(frames, { fill: 'both', ...options });
      if (animation) running.push(animation);
      return animation;
    };
    const stop = () => running.forEach((a) => a.cancel());

    if (reducedMotion) {
      const fade = run(root.querySelector('.pb-pages'), [{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS });
      if (fade) fade.onfinish = onTurned;
      return stop;
    }

    const { from, to, quick } = turn;
    const forward = to > from;
    const duration = quick ? QUICK_TURN_MS : TURN_MS;
    const order = turningLeaves(from, to);
    const lastDelay = (order.length - 1) * FAN_GAP_MS;
    const total = duration + lastDelay;
    /** Three moments of a turn, written as if the leaf goes from right to left. */
    const frames = (right: Keyframe, upright: Keyframe, left: Keyframe): Keyframe[] => [
      { ...(forward ? right : left), offset: 0 },
      { ...upright, offset: UPRIGHT, easing: 'ease-out' },
      { ...(forward ? left : right), offset: 1 },
    ];

    order.forEach((leaf, i) => {
      const el = root.querySelector(`[data-leaf="${leaf}"]`);
      const timing = { duration, delay: i * FAN_GAP_MS };
      const angles = [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }];
      run(el, forward ? angles : angles.reverse(), { ...timing, easing: EASING });

      const z = [zOnRight(leaf), zOnLeft(leaf)];
      if (!forward) z.reverse();
      run(
        el,
        [
          { zIndex: z[0], offset: 0 },
          { zIndex: z[0], offset: UPRIGHT },
          { zIndex: z[1], offset: UPRIGHT },
          { zIndex: z[1], offset: 1 },
        ],
        timing,
      );

      // The soft shadow that crosses the page as it lifts and settles.
      el?.querySelectorAll('.pb-shade').forEach((shade) => {
        run(
          shade,
          frames(
            { opacity: 0, transform: 'translateX(0%)' },
            { opacity: 1, transform: 'translateX(-25%)' },
            { opacity: 0, transform: 'translateX(-50%)' },
          ),
          timing,
        );
      });

      // On phones a turned page has nowhere to land, so it fades past the edge.
      if (single) run(el?.querySelector('.pb-back'), frames({ opacity: 1 }, { opacity: 1 }, { opacity: 0 }), timing);
    });

    // Shadows the turning leaf drops on the page beneath it, on either side.
    run(
      root.querySelector('.pb-cast-right'),
      frames(
        { opacity: 1, transform: 'scaleX(1)' },
        { opacity: 0.5, transform: 'scaleX(0.5)' },
        { opacity: 0, transform: 'scaleX(0.1)' },
      ),
      { duration, delay: forward ? lastDelay : 0 },
    );
    run(
      root.querySelector('.pb-cast-left'),
      frames(
        { opacity: 0, transform: 'scaleX(0.1)' },
        { opacity: 0.5, transform: 'scaleX(0.5)' },
        { opacity: 1, transform: 'scaleX(1)' },
      ),
      { duration, delay: forward ? 0 : lastDelay },
    );

    // Page edges and the shadow on the desk. A side that grows waits for the
    // leaves to land on it, and a side that shrinks goes as they leave. Edges
    // with no page over them (a cover opening or closing) fade near the desk.
    const before = stackAt(from, single);
    const after = stackAt(to, single);
    (['left', 'right'] as const).forEach((side) => {
      const grows = after[side] > before[side];
      const move = (a: Keyframe, b: Keyframe, holdUntil: number, doneBy: number): Keyframe[] => [
        { ...a, offset: 0 },
        { ...a, offset: holdUntil },
        { ...b, offset: doneBy },
        { ...b, offset: 1 },
      ];
      const timing = { duration: total };
      const edge = root.querySelector(`.pb-edge-${side} > div`);
      const shadow = root.querySelector(`.pb-desk-shadow-${side}`);
      const [hold, done] = grows ? [UPRIGHT, 1] : [0, 0.6];
      if (before[side] && after[side]) {
        run(
          edge,
          move({ transform: edgeShift(side, before[side]) }, { transform: edgeShift(side, after[side]) }, hold, done),
          timing,
        );
      } else {
        const transform = edgeShift(side, Math.max(before[side], after[side]));
        const [appear, shown] = grows ? [0.72, 0.92] : [0, 0.08];
        const opacity = (n: number) => ({ transform, opacity: n ? 1 : 0 });
        run(edge, move(opacity(before[side]), opacity(after[side]), appear, shown), timing);
      }
      const [shadowBefore, shadowAfter] = [shadowAt(from, side, single), shadowAt(to, side, single)];
      const lands = shadowAfter > shadowBefore;
      run(
        shadow,
        move({ opacity: shadowBefore }, { opacity: shadowAfter }, lands ? 0.5 : 0, lands ? 0.95 : 0.25),
        timing,
      );
    });

    const slide = run(
      root,
      [{ transform: `translateX(${slideAt(from, single)}%)` }, { transform: `translateX(${slideAt(to, single)}%)` }],
      { duration: total, easing: EASING },
    );
    if (slide) slide.onfinish = onTurned;
    return stop;
    // zOnRight and zOnLeft only depend on `single`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, single, reducedMotion, onTurned]);

  /* Which leaves to draw: the open ones, a few either side so their images are
     ready, and any that are turning. */
  const turning = turn ? turningLeaves(turn.from, turn.to) : [];
  const near = (v: number) => [v - 3, v - 2, v - 1, v, v + 1, v + 2];
  const drawn = [...new Set([...near(view), ...near(shownView(book)), ...turning])]
    .filter((leaf) => leaf >= 0 && leaf < leaves)
    .sort((a, b) => a - b);

  const low = turn ? Math.min(turn.from, turn.to) : view;
  const high = turn ? Math.max(turn.from, turn.to) : view;
  const open = turn ? [] : facesInView(view, single);
  const stack = stackAt(view, single);

  return (
    <div
      ref={rootRef}
      className={`pb-book ${single ? 'pb-single' : ''}`}
      style={
        {
          '--page': `${pageWidth}px`,
          transform: `translateX(${slideAt(view, single)}%)`,
        } as React.CSSProperties
      }
    >
      {(['left', 'right'] as const).map((side) => (
        <React.Fragment key={side}>
          <div className={`pb-desk-shadow pb-desk-shadow-${side}`} style={{ opacity: shadowAt(view, side, single) }} />
          <div className={`pb-edge pb-edge-${side}`}>
            <div style={{ transform: edgeShift(side, stack[side]), opacity: stack[side] ? 1 : 0 }} />
          </div>
        </React.Fragment>
      ))}

      <div className="pb-pages">
        {drawn.map((leaf) => {
          const turned = leaf < view;
          const isTurning = turning.includes(leaf);
          const front = single ? facesInView(leaf, true)[0] : 2 * leaf;
          // Skipped over in a jump, or (on phones) already turned out of sight.
          const hidden = !isTurning && ((leaf >= low && leaf < high) || (single && turned));
          return (
            <div
              key={leaf}
              data-leaf={leaf}
              className="pb-leaf"
              style={{
                zIndex: turned ? zOnLeft(leaf) : zOnRight(leaf),
                transform: `rotateY(${turned ? -180 : 0}deg)`,
                visibility: hidden ? 'hidden' : undefined,
              }}
            >
              <Face face={front} side="front" open={open.includes(front)} {...{ single, onStep }} />
              {single ? (
                <div className="pb-face pb-back" aria-hidden="true">
                  <div className="pb-shade" />
                </div>
              ) : (
                <Face face={front + 1} side="back" open={open.includes(front + 1)} {...{ single, onStep }} />
              )}
            </div>
          );
        })}
        {turn && high < leaves && <div className="pb-cast pb-cast-right" style={{ zIndex: zOnRight(high) + 1 }} />}
        {turn && !single && low > 0 && (
          <div className="pb-cast pb-cast-left" style={{ zIndex: zOnLeft(low - 1) + 1 }} />
        )}
      </div>
    </div>
  );
};

function edgeShift(side: 'left' | 'right', share: number) {
  return `translateX(calc(var(--stack) * ${((side === 'left' ? 1 : -1) * (1 - share)).toFixed(4)}))`;
}

interface FaceProps {
  face: number;
  side: 'front' | 'back';
  /** In front of the reader now, so it is read out and takes clicks. */
  open: boolean;
  single: boolean;
  onStep: (by: 1 | -1) => void;
}

/** One printed side: the page image, the shade near the spine and the edges that turn it. */
const Face: React.FC<FaceProps> = ({ face, side, open, single, onStep }) => {
  const page = pageOnFace(face);
  const src = imageOnFace(face);
  const isFrontCover = face === 0;
  const isBackCover = face === FACE_COUNT - 1;
  const isCover = isFrontCover || isBackCover;

  return (
    <div
      data-face={face}
      className={`pb-face pb-${side} ${isCover ? 'pb-cover' : ''} ${page?.hardCover ? 'pb-lined' : ''}`}
      aria-hidden={!open || undefined}
      inert={!open}
    >
      {src && page ? (
        <img
          src={src}
          alt={page.alt}
          width={420}
          height={595}
          draggable={false}
          decoding="async"
          fetchPriority={open ? 'high' : 'low'}
        />
      ) : (
        <span role="img" aria-label={(page ?? BACK_COVER).alt} />
      )}
      {page?.hardCover && <div className="pb-endpaper" />}
      <div className="pb-gutter" />

      {/* The outer edge turns the page; a closed cover opens from anywhere.
          Pointer only: the arrow buttons and arrow keys do the same job. */}
      {isCover ? (
        <div className="pb-hit pb-hit-all" onClick={() => onStep(isFrontCover ? 1 : -1)} />
      ) : (
        <>
          {(single || side === 'front') && <div className="pb-hit pb-hit-right" onClick={() => onStep(1)} />}
          {(single || side === 'back') && <div className="pb-hit pb-hit-left" onClick={() => onStep(-1)} />}
        </>
      )}

      <div className="pb-shade" />
    </div>
  );
};

export default FlipBook;
