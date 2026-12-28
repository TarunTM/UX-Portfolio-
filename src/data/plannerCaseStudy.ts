/*
 * Everything the ADHD Planner case study says and shows. Edit text here; the
 * book and its animation (src/components/planner) read from this file and never
 * need touching for a copy change.
 *
 *   TITLE     the name in the top bar
 *   SECTIONS  the names on the wheel under the book
 *   PAGES     the pages the book opens at, in reading order: image, alt text and
 *             design notes, plus the two empty sides at the front. More of the
 *             same (months, days, dotted pages) flip past in a `run`.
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

/** How many the printed planner holds, for the line under the book. */
export interface Amount {
  one: string;
  many: string;
  of: number;
  /** Set when front and back are counted as one: how many images make one. */
  sidesEach?: number;
}

const DAYS: Amount = { one: 'Day', many: 'Days', of: 90, sidesEach: 2 };
const OPEN_PAGES: Amount = { one: 'Open page', many: 'Open pages', of: 60, sidesEach: 2 };
/** Colour, trace and draw together: the ones drawn so far. The plan is 30. */
const ACTIVITIES: Amount = { one: 'Activity page', many: 'Activity pages', of: 18 };

export interface PlannerSection {
  /** Also the link hash: /work/adhd-planner#daily-pages. */
  id: SectionId;
  label: string;
  amount?: Amount;
}

export const SECTIONS: PlannerSection[] = [
  { id: 'cover', label: 'Cover' },
  { id: 'start', label: 'Start', amount: { one: 'Opening page', many: 'Opening pages', of: 2 } },
  { id: 'calendar', label: 'Calendar', amount: { one: 'Month', many: 'Months', of: 12 } },
  { id: 'daily-pages', label: 'Daily pages', amount: DAYS },
  { id: 'open-pages', label: 'Open pages', amount: OPEN_PAGES },
  { id: 'colour', label: 'Colour', amount: ACTIVITIES },
  { id: 'trace', label: 'Trace', amount: ACTIVITIES },
  { id: 'draw', label: 'Draw', amount: ACTIVITIES },
  { id: 'back-cover', label: 'End' },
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

/* ── Pages ──────────────────────────────────────────────────────────────── */

/**
 * More pages like the open ones. Turning past them flips a run of sheets, while
 * a caption counts up to the total.
 */
export interface PageRun {
  count: number;
  /** Read after the number: "90 days". */
  unit: string;
  text: string;
  /** Sheets of paper in the printed planner, for how thick each side looks. */
  sheets: number;
  /** The pages that flip past, if they differ from the open ones: an even number of files. */
  pages?: string[];
}

export interface PlannerPage {
  /** File name in src/assets/planner, without .webp. Left out for an empty side. */
  file?: string;
  /** An empty side that is the inside of the hard cover, lined with white paper. */
  hardCover?: boolean;
  section: SectionId;
  alt: string;
  notes?: DesignNote[];
  /** More of the same open pages follow this one. */
  run?: PageRun;
}

const month = (file: string, name: string, notes: DesignNote[]): PlannerPage => ({
  file,
  section: 'calendar',
  alt: `${name} 2027 calendar: one large square for each date, weeks starting on Monday, with a grey Deadlines box and four writing lines at the bottom.`,
  notes,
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
        text: 'With ADHD, one missed day can feel like failure. The blank page brings guilt, and guilt makes it harder to come back. So the daily pages have no printed dates. Skip a week, open the next page, and nothing shows you were gone.',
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
        label: 'Designed for the day it’s lost',
        text: 'Forgetting things is part of ADHD, not carelessness. So I treated losing the planner as something that will happen, not a mistake. One line for a phone number turns a lost planner into a phone call.',
        at: [98.4, 92.1],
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
        label: 'Old pieces fall, new ones fit',
        text: 'A new routine. A missed day. Guilt. Then the fear of trying again. Many people with ADHD know this loop. The puzzle shows a way out: the old pattern breaks at the top, and a new one builds at the bottom.',
        at: [97.6, 28.4],
      },
      {
        label: 'Motivation before method',
        text: 'A planner that opens with tasks adds pressure before you even begin. So I put encouragement first, and let the puzzle show change as rebuilding, not failing.',
        at: [92, 53.8],
        credit: 'Quote and puzzle idea inspired by Blue Lock.',
      },
    ],
  },
  month('04-january', 'January', [
    {
      label: 'Designing for time blindness',
      text: 'Many people with ADHD can’t easily feel how much time is left. So I made time something you can see. The whole year comes first, before a single daily page.',
      at: [1.8, 5.4],
    },
    {
      label: 'What can’t be missed',
      text: 'In a full calendar, a deadline looks like any other note. This box pulls out the few that matter. I tried moving it to fit the empty squares, but you’d have to search for it. So it never moves.',
      at: [1.8, 91],
    },
  ]),
  {
    ...month('05-february', 'February', [
      {
        label: '“Next month” can be next week',
        text: 'On 28 January, a deadline on 3 February sounds a month away. It is six days. So each month fills one page and two sit side by side, to show how close they really are.',
        at: [41, 20],
      },
    ]),
    run: {
      count: 12,
      unit: 'months',
      text: 'The whole year, month by month.',
      sheets: 5,
      pages: [
        '06-march',
        '07-april',
        '08-may',
        '09-june',
        '10-july',
        '11-august',
        '12-september',
        '13-october',
        '14-november',
        '15-december',
      ],
    },
  },
  {
    file: '16-brain-dump',
    section: 'daily-pages',
    alt: 'Brain dump page: a page of light grey dots with only the title at the top.',
    notes: [
      {
        label: 'Empty your head first',
        text: 'With ADHD, everything can feel urgent at once, so nothing looks like a priority. Asking for a list straight away is asking too soon. First, get it all out here.',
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
    run: { count: 90, unit: 'days', text: 'One planner covers 90 days.', sheets: 90 },
    notes: [
      // From the left, so the arrows run across the empty brain dump page: you
      // pick from there and move it here.
      {
        label: 'Then choose five',
        text: 'Once it’s all on paper, it’s easier to choose. Up to five things move across, in order.',
        at: [7.3, 13],
        from: 'left',
      },
      {
        label: 'Make starting easy',
        text: '“Work on portfolio” is hard to start. “Open the file” is not. So every priority breaks into four small steps.',
        at: [14.2, 20.3],
        from: 'left',
      },
      {
        label: 'No date to fall behind',
        text: 'A dated page shows every day you missed. Here you write the date, so a gap leaves no guilt.',
        at: [98.2, 6.1],
      },
      {
        label: 'Guess, then check',
        text: 'Time blindness makes it hard to judge how long a task takes. Write a guess before and the real time after, and you learn the gap over time.',
        at: [97, 13.6],
      },
      {
        label: 'Unfinished still counts',
        text: 'Other work comes in. Tasks run long. One circle for each focus session still shows what you did.',
        at: [96.8, 20.3],
      },
      {
        label: 'Stop and feel the win',
        text: 'People with ADHD can finish something big and feel nothing. One written win, that night or next morning, gives them a reason to keep going.',
        at: [98.2, 91],
      },
    ],
  },
  {
    file: '18-dotted-left',
    section: 'open-pages',
    alt: 'Open page: light grey dots from edge to edge, with no title.',
    notes: [
      {
        label: 'A brain dump for life, not tasks',
        text: 'Some days an ADHD mind is too full to focus, and a task list won’t help. The daily brain dump has room for today. These pages have room for everything else, good or bad. Most people call it journaling.',
        at: [12, 32],
      },
    ],
  },
  {
    file: '19-dotted-right',
    section: 'open-pages',
    alt: 'Open page: light grey dots from edge to edge, with no title.',
    run: { count: 60, unit: 'open pages', text: 'For anything you want to write or draw.', sheets: 60 },
    notes: [
      {
        label: '60 pages I chose not to plan',
        text: 'A journal entry, a wireframe and a business plan each need a different shape. Any layout I printed would be wasted on someone. So I printed none.',
        at: [90, 20],
      },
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
        text: 'Anxiety is common with ADHD, and social media is an easy escape that’s hard to leave. These pages are a break between tasks, with no screen.',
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
      {
        label: 'Breathing',
        text: 'A short line at the top guides your breathing.',
        at: [98.2, 6.2],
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
  },
  {
    file: '24-colour-balloons',
    section: 'colour',
    alt: 'Colouring page of three hot-air balloons over hills and trees. The line at the top reads “Colour one band at a time. Let each breath out be slow.”',
    notes: [
      {
        label: 'What the research says',
        text: 'In studies with adults, colouring, tracing and drawing all lowered anxiety. In one of them, sitting and waiting helped just as much. So part of the benefit may be the break itself.',
        at: [1.8, 50],
        links: [
          { label: 'Review of 14 trials on art and anxiety', href: 'https://hrcak.srce.hr/en/344140' },
          { label: 'Study of colouring and drawing', href: 'https://doi.org/10.1177/0276237420923290' },
          {
            label: 'Study of colouring, tracing and waiting',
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
    notes: [
      {
        label: 'The least thinking of all',
        text: 'On some days even choosing a colour is too much. Here the line is already drawn, and you only follow it.',
        at: [1.8, 75.2],
      },
    ],
  },
  {
    file: '27-trace-plant',
    section: 'trace',
    alt: 'Tracing page of a leafy plant in a pot, drawn in dashed lines. The line at the top reads “Trace one leaf, then take a slow breath. Wobbly is fine.”',
    notes: [
      {
        label: 'Somewhere else to put your mind',
        text: 'When life feels like too much, “stop thinking about it” doesn’t work. One line to follow gives your attention somewhere else to be.',
        at: [88.5, 43],
      },
    ],
  },
  {
    file: '28-trace-mountains',
    section: 'trace',
    alt: 'Tracing page of mountains, trees, a moon and rows of waves, drawn in dashed lines. The line at the top reads “Breathe in going up. Breathe out coming down.”',
    notes: [
      {
        label: 'The mountain sets the pace',
        text: 'Breathe in on the way up and out on the way down. The shape of the line guides your breath.',
        at: [36, 41.5],
      },
    ],
  },
  {
    file: '29-trace-cat',
    section: 'trace',
    alt: 'Tracing page of a cat sitting at a window at night, seen from behind, drawn in dashed lines. The line at the top reads “Trace slowly and relax your jaw. It need not be exact.”',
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
  },
  {
    file: '32-draw-pattern',
    section: 'draw',
    alt: 'Drawing page with five patterns started on the left and left open to continue: arches, leaves, triangles, circles and squares. The line at the top reads “Keep each pattern going. Listen to the sound of your pen.”',
    notes: [
      {
        label: 'One break, three ways',
        text: 'Colouring, tracing and drawing all do the same job: calm you down and take your mind off work. There are three because everyone is different.',
        at: [1.8, 23],
      },
    ],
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
  },
];

/** The last face of the book. It has no image; the black is drawn in CSS. */
export const BACK_COVER = {
  section: 'back-cover' as SectionId,
  alt: 'Plain black back cover.',
  notes: [
    {
      label: 'What comes next',
      text: 'Someone close to me with ADHD has tried the daily pages for about a week. The full book is still untested. Next, I want to print it and see which pages people use and which they skip. There are also more activity pages to draw.',
      from: 'left',
    },
  ] as DesignNote[],
};
