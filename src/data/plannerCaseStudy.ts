/*
 * Everything the ADHD Planner case study says and shows. Edit text here; the
 * book and its animation (src/components/planner) read from this file and never
 * need touching for a copy change.
 *
 *   TITLE     the name in the top bar
 *   SECTIONS  the row of links under the book
 *   PAGES     the 37 pages in reading order: image, alt text and design notes,
 *             plus the two empty sides at the front of the book
 */

export const TITLE = 'ADHD Planner';

/* ── Sections ───────────────────────────────────────────────────────────── */

export type SectionId =
  | 'cover'
  | 'start'
  | 'calendar'
  | 'daily-pages'
  | 'open-pages'
  | 'colour'
  | 'trace'
  | 'draw'
  | 'back-cover';

export interface PlannerSection {
  /** Also the link hash: /work/adhd-planner#daily-pages. */
  id: SectionId;
  label: string;
  /** Left out of the row of links under the book. */
  unlisted?: boolean;
}

export const SECTIONS: PlannerSection[] = [
  { id: 'cover', label: 'Cover' },
  { id: 'start', label: 'Start' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'daily-pages', label: 'Daily pages' },
  { id: 'open-pages', label: 'Open pages' },
  { id: 'colour', label: 'Colour' },
  { id: 'trace', label: 'Trace' },
  { id: 'draw', label: 'Draw' },
  { id: 'back-cover', label: 'Back cover', unlisted: true },
];

/* ── Design notes ───────────────────────────────────────────────────────── */

/** Why something on a page is the way it is, with an arrow pointing at it. */
export interface DesignNote {
  label: string;
  text?: string;
  /**
   * Where the arrow's tip lands, in % of the page: [from the left, from the
   * top]. Aim just beside the thing, not on it. Leave out for no arrow.
   */
  at?: [number, number];
  /** The margin the note sits in. Default: the page's own side of the book. */
  from?: 'left' | 'right';
  /** A small line under the text. */
  credit?: string;
  links?: { label: string; href: string }[];
}

// Notes that appear on more than one page. If both open pages carry the same
// note, it is shown once.
const deadlines = (at: [number, number]): DesignNote => ({
  label: 'Deadlines',
  text: 'The same box, in the same place, on all 12 pages. You never have to look for it.',
  at,
});
const breathing: DesignNote = {
  label: 'Breathing',
  text: 'A short line at the top guides your breathing.',
  at: [98.2, 6.2],
};
const leastThinking = (at: [number, number]): DesignNote => ({
  label: 'The least thinking of all',
  text: 'On some days even choosing a colour is too much. Here the line is already drawn, and you only follow it.',
  at,
});
const neverBlank = (at: [number, number]): DesignNote => ({
  label: 'Never a blank page',
  text: 'Drawing gives the most freedom, but an empty page can freeze you. So every page starts for you.',
  at,
});

/* ── Pages ──────────────────────────────────────────────────────────────── */

export interface PlannerPage {
  /** File name in src/assets/planner, without .webp. Left out for an empty side. */
  file?: string;
  /** An empty side that is the inside of the hard cover, lined with white paper. */
  hardCover?: boolean;
  section: SectionId;
  alt: string;
  notes?: DesignNote[];
}

const month = (file: string, name: string, side: 'left' | 'right', notes: DesignNote[] = []): PlannerPage => ({
  file,
  section: 'calendar',
  alt: `${name} 2027 calendar: one large square for each date, weeks starting on Monday, with a grey Deadlines box and four writing lines at the bottom.`,
  // The outer margin swaps sides, so the arrow comes in from the outer edge.
  notes: [...notes, deadlines(side === 'left' ? [1.8, 91] : [98.2, 91])],
});

export const PAGES: PlannerPage[] = [
  {
    file: '01-cover',
    section: 'cover',
    alt: 'Black cover. White dots are scattered at the top and settle into a neat grid lower down, above the title ADHD Planner and the line “Start any day. Skip any day.”',
    notes: [
      {
        label: 'Scattered, then settled',
        text: 'The dots begin scattered, like a busy mind, and slowly fall into a grid. The same dots return inside the book, on the pages where you empty your head.',
        at: [6.6, 41],
        from: 'left',
      },
      {
        label: 'The only colour is yours',
        text: 'I left out coloured sections. Size, weight and position already show what matters, and one ink keeps printing cheaper. The only colour in the book is what you add.',
        from: 'left',
      },
      {
        label: 'Start any day. Skip any day.',
        text: 'The daily pages have no printed dates, so a missed week never leaves blank pages behind.',
        at: [95.4, 86.8],
        from: 'right',
      },
    ],
  },
  {
    hardCover: true,
    section: 'start',
    alt: 'Inside of the hard cover, lined with an empty white sheet.',
  },
  {
    file: '02-name',
    section: 'start',
    alt: 'Name page: “This planner belongs to” above a single line, and “If found, please call” with a line at the bottom. The rest is empty.',
    notes: [
      {
        label: 'One line, then a push',
        text: 'The first page asks for almost nothing, just your name. Starting is often the hardest part, so the first step is tiny.',
        at: [98.4, 45.2],
      },
    ],
  },
  {
    section: 'start',
    alt: 'Back of the name page, empty.',
  },
  {
    file: '03-quote',
    section: 'start',
    alt: 'Quote page: “Change can only begin when you tear down everything you were before.” Black puzzle pieces break away above it, and outlined pieces fit together below it.',
    notes: [
      {
        label: 'Old pieces',
        text: 'The quote sits in the space left by a broken puzzle. Old black pieces fall away at the top.',
        at: [97.6, 28.4],
      },
      {
        label: 'New pieces',
        text: 'New pieces build up at the bottom. You read it in the order change happens.',
        at: [95, 73],
        credit: 'Quote and puzzle idea inspired by Blue Lock.',
      },
    ],
  },
  month('04-january', 'January', 'left', [
    {
      label: 'Making far-off dates feel real',
      text: 'With ADHD, a deadline two or four months away can feel like it will never come, until it is next week. So the book opens with the whole year.',
      at: [1.8, 5.4],
    },
    {
      label: 'What I dropped',
      text: 'A version where the Deadlines box moved to fit the empty squares each month. It saved space, but people would have had to search for it.',
      at: [9, 20],
    },
  ]),
  month('05-february', 'February', 'right', [
    {
      label: 'A full page each',
      text: 'Each month has room to write in every date.',
      at: [90, 43],
    },
  ]),
  month('06-march', 'March', 'left'),
  month('07-april', 'April', 'right'),
  month('08-may', 'May', 'left'),
  month('09-june', 'June', 'right'),
  month('10-july', 'July', 'left'),
  month('11-august', 'August', 'right'),
  month('12-september', 'September', 'left'),
  month('13-october', 'October', 'right'),
  month('14-november', 'November', 'left'),
  month('15-december', 'December', 'right'),
  {
    file: '16-brain-dump',
    section: 'daily-pages',
    alt: 'Brain dump page: a page of light grey dots with only the title at the top.',
    notes: [
      {
        label: 'Brain dump',
        text: 'For everything: tasks, worries, half ideas. Nothing needs an order.',
        at: [1.8, 5.4],
      },
      {
        label: 'Why dots?',
        text: 'Lines ask you to write neatly. A blank page gives you nothing to hold on to. Dots sit in between.',
        at: [10, 60],
      },
    ],
  },
  {
    file: '17-priorities',
    section: 'daily-pages',
    alt: 'Priorities page: five numbered tasks, each with four tick boxes, an estimated time, five focus circles and an actual time. A grey “One win today” box sits at the bottom.',
    notes: [
      // From the left, so the arrows run across the empty brain dump page: you
      // pick from there and move it here.
      {
        label: 'Priorities',
        text: 'Pick what matters and move it to the right page. Space for up to five. You don’t have to fill them all.',
        at: [7.3, 13],
        from: 'left',
      },
      {
        label: 'Small steps',
        text: 'Four tick boxes turn one big task into small ones.',
        at: [14.2, 20.3],
        from: 'left',
      },
      {
        label: 'Est. time',
        text: 'A guess you make before you begin.',
        at: [97, 13.6],
      },
      {
        label: 'Focus',
        text: 'One circle for each focus session. It shows effort, even when the task isn’t finished.',
        at: [96.8, 20.3],
      },
      {
        label: 'Act. time',
        text: 'You fill this in afterwards. Seeing the two together shows you how long things really take.',
        at: [97, 24],
      },
      {
        label: 'One win today',
        text: 'People with ADHD often feel they have done nothing. One written win a day is proof that they did.',
        at: [98.2, 91],
      },
      {
        label: 'What I dropped',
        text: 'Boxes around each priority, a reward line and an energy rating. Together they made the page feel like a form.',
        from: 'left',
      },
    ],
  },
  {
    file: '18-dotted-left',
    section: 'open-pages',
    alt: 'Open page: light grey dots from edge to edge, with no title.',
    notes: [
      {
        label: 'Half the book is empty on purpose',
        text: 'Ideas don’t wait for the right page. The daily brain dump is for today. These pages are for everything else: notes, plans, sketches and ideas you want to keep.',
        at: [12, 32],
      },
    ],
  },
  {
    file: '19-dotted-right',
    section: 'open-pages',
    alt: 'Open page: light grey dots from edge to edge, with no title.',
    notes: [
      {
        label: 'A detail you can’t see',
        text: 'My first dots were a screen effect, and their spacing changed each time I exported the page. I redrew them as a real 5 mm grid so they print the same every time.',
        at: [90, 60],
      },
    ],
  },
  {
    file: '20-colour-garden',
    section: 'colour',
    alt: 'Colouring page of tall garden flowers and leaves. The line at the top reads “Start with one petal. Breathe out as you fill it in.”',
    notes: [
      {
        label: 'Something for your hands that isn’t a phone',
        text: 'Anxiety is common with ADHD, and the phone is an easy escape. I wanted a break that lives inside the planner.',
        at: [5.6, 62],
        links: [{ label: 'CHADD on ADHD and anxiety', href: 'https://chadd.org/?p=71624' }],
      },
    ],
  },
  {
    file: '21-colour-sea',
    section: 'colour',
    alt: 'Colouring page under the sea, with six fish, a jellyfish, coral, seaweed and shells. The line at the top reads “Pick one fish. Colour it slowly and drop your shoulders.”',
    notes: [
      breathing,
      {
        label: 'Colouring comes first',
        text: 'Because the picture is already there.',
        at: [89.5, 26],
      },
    ],
  },
  {
    file: '22-colour-tiles',
    section: 'colour',
    alt: 'Colouring page of six small tiles, each with its own pattern: scales, flowers, sun rays, hills, a lattice and vines. The line at the top reads “Phone in your hand? Colour one tile, breathing out slowly.”',
    notes: [
      {
        label: 'Small parts',
        text: 'Each page is made of small parts, like one tile, one fish or one leaf, so five minutes still feels finished.',
        at: [1.8, 26],
      },
    ],
  },
  {
    file: '23-colour-mandala',
    section: 'colour',
    alt: 'Colouring page of a round mandala made of rings of petals and dots. The line at the top reads “Start in the centre. Take one slow breath per ring.”',
    notes: [breathing],
  },
  {
    file: '24-colour-balloons',
    section: 'colour',
    alt: 'Colouring page of three hot-air balloons over hills and trees. The line at the top reads “Colour one band at a time. Let each breath out be slow.”',
    notes: [
      {
        label: 'What the research says',
        text: 'In studies with adults, art activities lowered anxiety more than the comparison groups did. One student study found that simply sitting and waiting helped just as much, so part of the benefit may be the break itself.',
        at: [1.8, 50],
        links: [
          { label: 'Review of 14 trials on art and anxiety', href: 'https://hrcak.srce.hr/en/344140' },
          {
            label: 'Study comparing colouring and tracing',
            href: 'https://kb.osu.edu/items/be11f40d-775b-47ae-b113-33055efd14eb',
          },
        ],
      },
    ],
  },
  {
    file: '25-colour-leaves',
    section: 'colour',
    alt: 'Colouring page of twelve different leaves in rows of three. The line at the top reads “Pick one leaf. Loosen your grip and colour slowly.”',
    notes: [
      {
        label: 'Calming, never treatment',
        text: 'I did not find a study that tested this for anxiety in adults with ADHD. So the book calls these pages calming, and never calls them treatment.',
        at: [98.2, 6.2],
      },
    ],
  },
  {
    file: '26-trace-lines',
    section: 'trace',
    alt: 'Tracing page with a large dashed spiral and three dashed wavy and looping lines. The line at the top reads “Follow the line slowly. Make each breath out a long one.”',
    notes: [leastThinking([1.8, 75.2])],
  },
  {
    file: '27-trace-plant',
    section: 'trace',
    alt: 'Tracing page of a leafy plant in a pot, drawn in dashed lines. The line at the top reads “Trace one leaf, then take a slow breath. Wobbly is fine.”',
    notes: [leastThinking([88.5, 43])],
  },
  {
    file: '28-trace-mountains',
    section: 'trace',
    alt: 'Tracing page of mountains, trees, a moon and rows of waves, drawn in dashed lines. The line at the top reads “Breathe in going up. Breathe out coming down.”',
    notes: [leastThinking([1.8, 65.5])],
  },
  {
    file: '29-trace-cat',
    section: 'trace',
    alt: 'Tracing page of a cat sitting at a window at night, seen from behind, drawn in dashed lines. The line at the top reads “Trace slowly and relax your jaw. It need not be exact.”',
    notes: [leastThinking([92.6, 40])],
  },
  {
    file: '30-trace-loops',
    section: 'trace',
    alt: 'Tracing page with a twelve-loop star and a figure of eight, each one line that never ends. The line at the top reads “Go round slowly. Breathe in for one loop, out for the next.”',
    notes: [
      {
        label: 'Lines that never end',
        text: 'There is nothing to finish and nothing to get wrong.',
        at: [4.2, 84.6],
      },
    ],
  },
  {
    file: '31-trace-butterfly',
    section: 'trace',
    alt: 'Tracing page of a large butterfly above three flowers, drawn in dashed lines. The line at the top reads “Trace one wing. Rest your hand. Then trace the other.”',
    notes: [leastThinking([97, 27])],
  },
  {
    file: '32-draw-pattern',
    section: 'draw',
    alt: 'Drawing page with five patterns started on the left and left open to continue: arches, leaves, triangles, circles and squares. The line at the top reads “Keep each pattern going. Listen to the sound of your pen.”',
    notes: [neverBlank([1.8, 23])],
  },
  {
    file: '33-draw-circles',
    section: 'draw',
    alt: 'Drawing page of twelve circles. The first is already an orange slice and the rest are empty. The line at the top reads “Turn each circle into something. Take a slow breath between them.”',
    notes: [{ label: 'Circles waiting to become something', at: [98.2, 42.5] }],
  },
  {
    file: '34-draw-half',
    section: 'draw',
    alt: 'Drawing page with half a butterfly, half a vase, half a leaf and half a house, each beside a dashed fold line. The line at the top reads “Draw the missing half. Look for a moment before each line.”',
    notes: [{ label: 'Half a butterfly', at: [4, 27.5] }],
  },
  {
    file: '35-draw-prompts',
    section: 'draw',
    alt: 'Drawing page with four empty boxes titled “Today as weather”, “A place that feels calm”, “Something you finished” and “Anything at all”. The line at the top reads “Pick one box. Take three slow breaths, then draw.”',
    notes: [neverBlank([98.2, 33])],
  },
  {
    file: '36-draw-jars',
    section: 'draw',
    alt: 'Drawing page of nine jars and bottles on three shelves. The first holds five marbles and the rest are empty. The line at the top reads “Think of something you like. Now put it in a jar.”',
    notes: [{ label: 'A shelf of empty jars', at: [4.6, 60] }],
  },
  {
    file: '37-draw-dots',
    section: 'draw',
    alt: 'Drawing page of dots scattered at random across the page. The line at the top reads “Join any dots. Pause for a breath whenever you change direction.”',
    notes: [neverBlank([97.2, 62.5])],
  },
];

/** The last face of the book. It has no image; the black is drawn in CSS. */
export const BACK_COVER = {
  section: 'back-cover' as SectionId,
  alt: 'Plain black back cover.',
  notes: [
    {
      label: 'What comes next',
      text: 'This is a design I have not yet tested with people who have ADHD. The next step is to print it, give it to a few of them for two weeks, and see which pages they stop using.',
      from: 'left',
    },
  ] as DesignNote[],
};
