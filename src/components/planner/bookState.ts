import {
  BACK_COVER,
  PAGES,
  SECTIONS,
  type DesignNote,
  type PageRun,
  type PlannerPage,
  type SectionId,
} from '../../data/plannerCaseStudy';

/*
 * Where the book is open, and how it gets from one place to the next.
 *
 * A "face" is one side of a leaf: the pages and the empty sides between
 * them in order, then the back cover.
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

/** How long flipping through a run takes, until its last sheet has landed. */
export const runMs = (run: PageRun) => (run.pages ? 1700 : 2200);

/** The run of repeated pages between two neighbouring views, if there is one. */
export const runBetween = (a: number, b: number, single: boolean): PageRun | undefined => {
  if (Math.abs(a - b) !== 1) return undefined;
  return pageOnFace(facesInView(Math.min(a, b), single).at(-1)!)?.run;
};

/** Sheets turned to reach a view, counting the repeated ones the book skips. */
export const sheetsBefore = (view: number, single: boolean) => {
  let sheets = view;
  for (let v = 0; v < view; v++) sheets += runBetween(v, v + 1, single)?.sheets ?? 0;
  return sheets;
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
  const { amount } = sectionOfView(view, single);
  if (!amount) return view === 0 ? 'Front cover' : 'Back cover';
  const { one, many, of, sidesEach = 1 } = amount;
  // Where the open pages come among all those counted together.
  const counted = PAGES.filter((p) => p.file && SECTIONS.find((s) => s.id === p.section)?.amount === amount);
  const places = facesInView(view, single)
    .map((f) => counted.indexOf(PAGES[f]))
    .filter((i) => i >= 0);
  const [a, b] = new Set(places.map((i) => Math.floor(i / sidesEach) + 1));
  if (b) return `${many} ${a} and ${b} of ${of}`;
  const part = sidesEach > 1 && places.length === 1 ? `, side ${(places[0] % sidesEach) + 1} of ${sidesEach}` : '';
  return `${one} ${a} of ${of}${part}`;
};

export interface Turn {
  from: number;
  to: number;
  /** Repeated pages to flip through on the way. */
  run?: PageRun;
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
  /** The run last flipped through, while its caption is up. */
  caption: PageRun | null;
}

export type BookAction =
  /** `held`: a key kept down repeats itself, faster than pages can turn. */
  | { type: 'step'; by: 1 | -1; held?: boolean }
  | { type: 'go'; section: SectionId }
  | { type: 'turned' }
  | { type: 'captionDone' }
  | { type: 'layout'; single: boolean };

export const openBook = (single: boolean, section: SectionId = 'cover'): BookState => {
  const view = viewOfSection(section, single);
  return { single, view, turn: null, destination: view, jump: false, caption: null };
};

/** Turns still to come after the one now running. */
export const turnsWaiting = (s: BookState) => {
  if (!s.turn) return 0;
  const left = Math.abs(s.destination - s.turn.to);
  return s.jump ? Math.min(1, left) : left;
};

/** Starts the next turn if the book is still and not yet where it should be. */
const startNext = (s: BookState): BookState => {
  if (s.turn) return s;
  const left = s.destination - s.view;
  if (left === 0) return s.jump ? { ...s, jump: false } : s;
  const to = s.jump ? s.destination : s.view + Math.sign(left);
  // Someone hurrying past gets a plain turn.
  const hurried = !s.jump && Math.abs(left) > 1;
  const run = hurried ? undefined : runBetween(s.view, to, s.single);
  // A copy, so going back through the same run starts its caption afresh.
  return { ...s, jump: false, turn: { from: s.view, to, run }, caption: run ? { ...run } : null };
};

export const bookReducer = (s: BookState, action: BookAction): BookState => {
  switch (action.type) {
    case 'step': {
      // One turn waiting is enough, or the book runs on after the key is let go.
      if (action.held && turnsWaiting(s) > 0) return s;
      const destination = Math.min(lastView(s.single), Math.max(0, s.destination + action.by));
      return destination === s.destination ? s : startNext({ ...s, destination });
    }
    case 'go':
      return startNext({ ...s, destination: viewOfSection(action.section, s.single), jump: true });
    case 'turned':
      return s.turn ? startNext({ ...s, view: s.turn.to, turn: null }) : s;
    case 'captionDone':
      return s.caption ? { ...s, caption: null } : s;
    case 'layout': {
      if (action.single === s.single) return s;
      // Keep the same page in front of the reader, without an animation.
      const face = facesInView(s.destination, s.single)[0];
      const view = viewOfFace(face, action.single);
      return { single: action.single, view, turn: null, destination: view, jump: false, caption: null };
    }
  }
};

/** What the page should describe: the place a running turn is heading to. */
export const shownView = (s: BookState) => s.turn?.to ?? s.view;
