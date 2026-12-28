import React, { useLayoutEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { FACE_COUNT, type PlacedNote } from './bookState';
import { arrowHead, laneLine, marginLine, stackNotes, type Direction, type Point } from './annotationLayout';

/*
 * The design notes around the book, each with an arrow to the spot it explains.
 *
 * With room beside the book ("margin") the notes sit there, level with their
 * spots where possible. Without it ("below") they are listed under the book: in
 * two columns under an open spread, in one under a single page. Their arrows run
 * up the outer sides of the book, each in a lane of its own.
 *
 * Positions depend on where the pages really are, so they are measured and
 * written straight to the elements before the browser paints.
 */

export type NotesMode = 'margin' | 'below';

/** Between the book and a margin note, where the arrows bend. */
const GAP = 34;
/** Between a note and the edge of the screen. */
const PAD = 20;
const MAX_WIDTH = 300;
const NOTE_GAP = 22;
const MAX_BEND = 150;
/** Arrow lanes beside the book: the nearest, the space between two, the furthest out. */
const FIRST_LANE = 9;
const LANE_GAP = 9;
const LAST_LANE = 6;
/** Half the space between the two columns under the book. */
const HALF_GUTTER = 18;
/** The stacked page edges stick out this share of a page. */
const STACK = 0.04;

interface AnnotationsProps {
  notes: PlacedNote[];
  mode: NotesMode;
  /** A page is turning, so the notes step aside. */
  away: boolean;
  pageWidth: number;
  /** The element the notes are positioned in. It also contains the book. */
  frameRef: React.RefObject<HTMLElement | null>;
  /** Goes under the last note. */
  children?: React.ReactNode;
}

export const Annotations: React.FC<AnnotationsProps> = ({ notes, mode, away, pageWidth, frameRef, children }) => {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const root = rootRef.current;
    if (!frame || !root || away) return;
    const place = () => placeNotes(frame, root, notes, mode, pageWidth);
    place();
    const observer = new ResizeObserver(place);
    observer.observe(frame);
    // Text changes size when the web fonts arrive.
    document.fonts.addEventListener('loadingdone', place);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', place);
    };
  });

  const marks = notes.map(
    (note, i) =>
      note.at && (
        <g key={`${note.face} ${note.label}`} data-mark={i}>
          <path className="pl-line" pathLength={1} />
          <path className="pl-head" />
        </g>
      ),
  );

  return (
    <div ref={rootRef} className="pl-notes" data-away={away || undefined}>
      <svg className="pl-marks" aria-hidden="true">
        <clipPath id="planner-cover">
          <rect />
        </clipPath>
        <g>{marks}</g>
        {/* The same arrows in white, only where they lie on a black cover. */}
        <g clipPath="url(#planner-cover)" className="pl-on-cover">
          {marks}
        </g>
      </svg>
      <ul aria-label="Design notes">
        {notes.map((note, i) => (
          <li key={`${note.face} ${note.label}`} className="pl-note" data-side={note.side}>
            <h2>
              <span>{note.label}</span>
            </h2>
            {note.text && <p>{note.text}</p>}
            {note.credit && <p className="pl-credit">{note.credit}</p>}
            {note.links?.map((link) => <NoteLink key={link.href} {...link} />)}
            {i === notes.length - 1 && children}
          </li>
        ))}
      </ul>
    </div>
  );
};

const NoteLink: React.FC<{ label: string; href: string }> = ({ label, href }) => (
  <a href={href} target="_blank" rel="noreferrer">
    {label}
    <ArrowUpRight aria-hidden="true" />
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
);

function placeNotes(frame: HTMLElement, root: HTMLElement, notes: PlacedNote[], mode: NotesMode, page: number) {
  const origin = frame.getBoundingClientRect();
  const measure = (rect: DOMRect) => ({
    left: rect.left - origin.left,
    right: rect.right - origin.left,
    top: rect.top - origin.top,
    height: rect.height,
  });
  const faces = new Map(
    [...frame.querySelectorAll<HTMLElement>('[data-face]:not([inert])')].map((el) => [
      Number(el.dataset.face),
      measure(el.getBoundingClientRect()),
    ]),
  );
  if (!faces.size) return;
  const sheets = [...faces.values()];
  const book = {
    // A page on its own has no stack to its left.
    left: Math.min(...sheets.map((r) => r.left)) - (sheets.length > 1 ? page * STACK : 0),
    right: Math.max(...sheets.map((r) => r.right)) + page * STACK,
  };

  const cover = faces.get(0) ?? faces.get(FACE_COUNT - 1);
  const clip = root.querySelector('clipPath rect')!;
  const area = cover
    ? { x: cover.left, y: cover.top, width: cover.right - cover.left, height: cover.height }
    : { width: 0, height: 0 };
  Object.entries(area).forEach(([name, value]) => clip.setAttribute(name, String(value)));

  const items = [...root.querySelectorAll<HTMLElement>('.pl-note')];
  const targetOf = ({ face, at }: PlacedNote): Point | undefined => {
    const sheet = faces.get(face);
    if (!sheet || !at) return undefined;
    return { x: sheet.left + ((sheet.right - sheet.left) * at[0]) / 100, y: sheet.top + (sheet.height * at[1]) / 100 };
  };
  /** The first line of a note's label, which its arrow starts beside. */
  const labelOf = (i: number) => {
    const line = measure(items[i].querySelector('h2 span')!.getClientRects()[0]);
    return { ...line, middle: line.top + line.height / 2 };
  };
  const draw = (i: number, line: string, tip: Point, dir: Direction) =>
    root.querySelectorAll(`[data-mark="${i}"]`).forEach((mark) => {
      mark.querySelector('.pl-line')!.setAttribute('d', line);
      mark.querySelector('.pl-head')!.setAttribute('d', arrowHead(tip, dir));
    });

  if (mode === 'below') {
    const list = root.querySelector('ul')!;
    const single = !!frame.querySelector('.pb-single');
    const stage = measure(frame.querySelector('.pl-stage')!.getBoundingClientRect());
    const spine = (stage.left + stage.right) / 2;
    // A closed book with one note keeps it in the middle, under the cover.
    const alone = sheets.length === 1 && notes.length === 1;
    const columns = {
      left: { left: spine - page, right: alone ? spine + page : spine - HALF_GUTTER },
      right: { left: alone ? spine - page : spine + HALF_GUTTER, right: spine + page },
    };
    const order = { left: [] as number[], right: [] as number[] };
    notes.forEach((note, i) => order[note.side].push(i));

    if (single) {
      list.style.height = '';
      items.forEach((item) => {
        item.style.cssText = `margin-left:${sheets[0].left}px;margin-right:${origin.width - sheets[0].right}px`;
      });
    } else {
      const top = measure(list.getBoundingClientRect()).top;
      const bottoms = (['left', 'right'] as const).map((side) => {
        const { left, right } = columns[side];
        order[side].sort((a, b) => (notes[a].at?.[1] ?? 100) - (notes[b].at?.[1] ?? 100));
        return order[side].reduce((y, i) => {
          items[i].style.cssText = `position:absolute;left:${left}px;width:${right - left}px;top:${top + y}px`;
          return y + items[i].offsetHeight;
        }, 0);
      });
      list.style.height = `${Math.max(...bottoms)}px`;
    }

    (['left', 'right'] as const).forEach((side) => {
      const dir = side === 'left' ? 1 : -1;
      const pointing = order[side].filter((i) => notes[i].at);
      // Lanes clear both the book and the notes. The first note takes the one
      // furthest out, so the arrows never cross where they reach the page.
      const inner =
        side === 'left'
          ? Math.min(book.left, single ? Infinity : columns.left.left) - FIRST_LANE
          : Math.max(book.right, single ? 0 : columns.right.right) + FIRST_LANE;
      const room = side === 'left' ? inner - LAST_LANE : origin.width - LAST_LANE - inner;
      const gap = Math.min(LANE_GAP, Math.max(0, room) / (pointing.length - 1 || 1));
      pointing.forEach((i, k) => {
        const lane = inner - dir * gap * (pointing.length - 1 - k);
        const target = targetOf(notes[i])!;
        const label = labelOf(i);
        const start = { x: side === 'left' ? label.left - 7 : label.right + 8, y: label.middle };
        draw(i, laneLine(start, lane, target, dir), target, dir);
      });
    });
    return;
  }

  const below = [...frame.querySelectorAll('.pl-controls > *')].map((el) =>
    measure(el.getBoundingClientRect()),
  );

  (['left', 'right'] as const).forEach((side) => {
    const room = side === 'left' ? book.left : origin.width - book.right;
    const width = Math.min(MAX_WIDTH, room - GAP - PAD);
    const left = side === 'left' ? book.left - GAP - width : book.right + GAP;
    const column = notes
      .map((note, i) => ({ i, side: note.side, target: targetOf(note) }))
      .filter((note) => note.side === side)
      .sort((a, b) => (a.target?.y ?? Infinity) - (b.target?.y ?? Infinity));
    if (!column.length) return;

    column.forEach(({ i }) => {
      items[i].style.width = `${width}px`;
      items[i].style.left = `${left}px`;
    });
    const stack = column.map(({ i, target }, k) => {
      const note = measure(items[i].getBoundingClientRect());
      if (target) return { height: note.height, want: target.y - (labelOf(i).middle - note.top) };
      // Notes about nothing in particular come last. On their own they sit level
      // with the middle of the book.
      return { height: note.height, want: k ? undefined : sheets[0].top + (sheets[0].height - note.height) / 2 };
    });
    // Notes stop above any button or link that is under their column.
    const floor = below
      .filter((r) => r.left < left + width + PAD / 2 && r.right > left - PAD / 2)
      .reduce((lowest, r) => Math.min(lowest, r.top - PAD / 2), origin.height - PAD);
    // A full column on a small screen closes up a little.
    const spare = floor - PAD - stack.reduce((sum, note) => sum + note.height, 0);
    const gap = Math.min(NOTE_GAP, Math.max(8, spare / (stack.length - 1 || 1)));
    const tops = stackNotes(stack, gap, PAD, floor);
    column.forEach(({ i }, k) => {
      items[i].style.top = `${tops[k]}px`;
    });

    const dir = side === 'left' ? 1 : -1;
    const edge = side === 'left' ? left + width + 6 : left - 8;
    const bend = Math.min(MAX_BEND, ...column.flatMap(({ target }) => (target ? Math.abs(target.x - edge) : [])));
    column.forEach(({ i, target }) => {
      if (!target) return;
      const label = labelOf(i);
      const start = { x: side === 'left' ? label.right + 8 : edge, y: label.middle };
      draw(i, marginLine(start, edge, bend, target, dir), target, dir);
    });
  });
}

export default Annotations;
