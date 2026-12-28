import {
  BACK_COVER,
  PAGES,
  SECTIONS,
  type DesignNote,
  type PlannerPage,
  type SectionId,
} from '../../data/plannerCaseStudy';

/*
 * Where the book is open, and how it gets from one place to the next.
 *
 * A "face" is one side of a leaf: the 37 pages and the empty sides between them
 * in order, then the back cover.
 * A "view" is what the reader sees at rest. In spread mode view 0 is the closed
 * front cover, the last view is the closed back cover, and every view between
 * shows two faces. In single mode (phones) each face is its own view,
 * leaving out the empty ones.
 *
 * Turns never overlap. Pressing an arrow only moves the destination; when a
 * turn ends, the next one starts until the book reaches it.
 */

export const FACE_COUNT = PAGES.length + 1;

/** The page shown on a face; undefined for the back cover. */
export const pageOnFace = (face: number): PlannerPage | undefined => PAGES[face];

/** The faces worth a view of their own: everything but the empty sides. */
const SINGLE_FACES = Array.from({ length: FACE_COUNT }, (_, face) => face).filter(
  (face) => !PAGES[face] || PAGES[face].file,
);

/** How many of the faces up to and including this one are planner pages. */
const pageNumber = (face: number) => PAGES.slice(0, face + 1).filter((p) => p.file).length;
const PAGE_COUNT = pageNumber(FACE_COUNT);

export const lastView = (single: boolean) => (single ? SINGLE_FACES.length - 1 : FACE_COUNT / 2);

/** One page at a time, the back cover is a sheet of its own that never turns. */
export const leafCount = (single: boolean) => (single ? SINGLE_FACES.length : FACE_COUNT / 2);

export const facesInView = (view: number, single: boolean) =>
  single ? [SINGLE_FACES[view]] : [2 * view - 1, 2 * view].filter((f) => f >= 0 && f < FACE_COUNT);

/** An empty side has no view of its own in single mode; the page after it stands in. */
const viewOfFace = (face: number, single: boolean) =>
  single ? SINGLE_FACES.findIndex((f) => f >= face) : Math.ceil(face / 2);

export const sectionOfView = (view: number, single: boolean) => {
  const id = (pageOnFace(facesInView(view, single)[0]) ?? BACK_COVER).section;
  return SECTIONS.find((s) => s.id === id)!;
};

export const viewOfSection = (id: SectionId, single: boolean) => {
  const page = PAGES.findIndex((p) => p.section === id);
  return viewOfFace(page === -1 ? FACE_COUNT - 1 : page, single);
};

/** A design note, with the page it points at and the side its arrow comes from. */
export interface PlacedNote extends DesignNote {
  face: number;
  side: 'left' | 'right';
}

export const notesInView = (view: number, single: boolean): PlacedNote[] => {
  const labels = new Set<string>();
  return facesInView(view, single)
    .flatMap((face) =>
      ((pageOnFace(face) ?? BACK_COVER).notes ?? []).map((note): PlacedNote => {
        // Alone on screen, a page is reached from its nearest edge.
        const near = single ? (note.at?.[0] ?? 0) < 50 : face % 2 === 1;
        return { ...note, face, side: note.from ?? (near ? 'left' : 'right') };
      }),
    )
    .filter((note) => !labels.has(note.label) && labels.add(note.label));
};

/** The section a link hash names, e.g. "#daily-pages". */
export const sectionFromHash = (hash: string): SectionId | undefined =>
  SECTIONS.find((s) => s.id === hash.replace(/^#/, ''))?.id;

/** Where the reader is, in plain words. */
export const describeView = (view: number, single: boolean) => {
  if (view === 0) return `Front cover, page 1 of ${PAGE_COUNT}`;
  if (view === lastView(single)) return 'Back cover';
  const [a, b] = facesInView(view, single)
    .filter((f) => pageOnFace(f)?.file)
    .map(pageNumber);
  return b ? `Pages ${a} and ${b} of ${PAGE_COUNT}` : `Page ${a} of ${PAGE_COUNT}`;
};

export interface Turn {
  from: number;
  to: number;
  /** More turns are waiting, so this one runs a little faster. */
  quick: boolean;
}

export interface BookState {
  single: boolean;
  /** Where the book is at rest (or was, before the turn now running). */
  view: number;
  turn: Turn | null;
  /** Where the reader has asked to go. */
  destination: number;
  /** Go to the destination in one movement rather than page by page. */
  jump: boolean;
}

export type BookAction =
  | { type: 'step'; by: 1 | -1 }
  | { type: 'go'; section: SectionId }
  | { type: 'turned' }
  | { type: 'layout'; single: boolean };

export const openBook = (single: boolean, section: SectionId = 'cover'): BookState => {
  const view = viewOfSection(section, single);
  return { single, view, turn: null, destination: view, jump: false };
};

/** Starts the next turn if the book is still and not yet where it should be. */
const startNext = (s: BookState): BookState => {
  if (s.turn) return s;
  const left = s.destination - s.view;
  if (left === 0) return s.jump ? { ...s, jump: false } : s;
  const to = s.jump ? s.destination : s.view + Math.sign(left);
  return { ...s, jump: false, turn: { from: s.view, to, quick: !s.jump && Math.abs(left) > 1 } };
};

export const bookReducer = (s: BookState, action: BookAction): BookState => {
  switch (action.type) {
    case 'step': {
      const destination = Math.min(lastView(s.single), Math.max(0, s.destination + action.by));
      return destination === s.destination ? s : startNext({ ...s, destination });
    }
    case 'go':
      return startNext({ ...s, destination: viewOfSection(action.section, s.single), jump: true });
    case 'turned':
      return s.turn ? startNext({ ...s, view: s.turn.to, turn: null }) : s;
    case 'layout': {
      if (action.single === s.single) return s;
      // Keep the same page in front of the reader, without an animation.
      const face = facesInView(s.destination, s.single)[0];
      const view = viewOfFace(face, action.single);
      return { single: action.single, view, turn: null, destination: view, jump: false };
    }
  }
};

/** What the page should describe: the place a running turn is heading to. */
export const shownView = (s: BookState) => s.turn?.to ?? s.view;
