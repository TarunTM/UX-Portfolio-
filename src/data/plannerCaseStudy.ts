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
  { id: 'start', label: 'Start', amount: { one: 'Opening page', many: 'Opening pages', of: 6 } },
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
  alt: `${name} 2027 calendar: a short line above each date instead of boxes, weekends in grey, weeks starting on Monday. The days outside the month become dotted space for Goals, and a grey box at the bottom has “This month, I did” and “Next month, I’ll try”.`,
  notes,
});

export const PAGES: PlannerPage[] = [
  {
    file: '01-cover',
    section: 'cover',
    alt: 'Black cover. White dots are scattered at the top and settle into a neat grid lower down, above a small 2027 and the line “Start any day. Skip any day.” There is no title.',
    notes: [
      {
        label: 'Scattered, then settled',
        text: 'The dots begin scattered, like a busy mind, and slowly fall into a grid. The same dots return inside the book, on the pages where you empty your head.',
        at: [6.6, 41],
        from: 'left',
      },
      {
        label: 'No “ADHD” on the cover',
        text: 'It used to say ADHD Planner in big letters. Taking that out in a public place can feel embarrassing. So I removed it, and now only you know what it’s for.',
        at: [6.6, 93],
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
        at: [93, 93],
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
    alt: 'Quote page: “Change is rebuilding yourself, one piece at a time.” Black puzzle pieces break away above it, and outlined pieces fit together below it.',
    notes: [
      {
        label: 'Old pieces fall, new ones fit',
        text: 'A new routine. A missed day. Guilt. Then the fear of trying again. Many people with ADHD know this loop. The puzzle shows a way out: the old pattern breaks at the top, and a new one builds at the bottom.',
        at: [97.6, 28.4],
      },
      {
        label: 'Motivation before method',
        text: 'A planner that opens with tasks adds pressure before you even begin. So I put encouragement first, and let the puzzle show change as rebuilding, not failing.',
        at: [94.5, 50.3],
      },
    ],
  },
  {
    file: 'example-month',
    section: 'start',
    alt: 'Example page: July 2027 filled in by hand. Three goals, a few plans on their dates, “2 weeks to go!” written two weeks before launch day, and the month review answered at the bottom.',
  },
  {
    file: 'example-guide',
    section: 'start',
    alt: 'Guide page titled “One way to use it”. It explains each part of the planner in a line or two, under Every month, Every day and Any time. It opens with “There’s no exact way to use a planner” and ends with “Missed days: There’s nothing to catch up on. Use the next empty page.”',
    notes: [
      {
        label: 'Know why it’s there',
        text: 'Every part of this planner has a reason. This page explains them, because it’s easier to keep doing something when you know how it helps an ADHD mind.',
        at: [61, 5.4],
      },
      {
        label: 'Use it your way',
        text: 'If a part doesn’t help you, skip it. Some people will write one win every day. Others will only sit down once a month and review it. Both are right.',
        at: [84.5, 13.2],
      },
    ],
  },
  {
    file: 'example-brain-dump',
    section: 'start',
    alt: 'Example page: a brain dump filled in by hand with 18 thoughts, from work tasks to “that song is stuck in my head”. Three are circled and numbered.',
    notes: [
      {
        label: 'An example brain dump',
        text: 'I filled in this page to show how you can use it. Write down everything in your head, work or not. Then circle what matters today.',
        at: [1.8, 5.4],
      },
    ],
  },
  {
    file: 'example-priorities',
    section: 'start',
    alt: 'Example page: the three circled thoughts copied into Priorities, each split into three small steps with times and focus circles filled in. One task is unfinished and two are left empty. One win today reads “I sent the screens, even though they weren’t perfect. And I was home for dinner.”',
    notes: [
      {
        label: 'An example day',
        text: 'The three circled thoughts move here, each split into small steps. One isn’t finished and two spaces are empty, and it’s still a good day. Yours can look different.',
        at: [98.2, 11.9],
      },
    ],
  },
  month('04-january', 'January', [
    {
      label: 'Designing for time blindness',
      text: 'Many people with ADHD can’t easily feel how much time is left. So I made time something you can see. The whole year comes before your first daily page.',
      at: [1.8, 5.4],
    },
    {
      label: 'Goals, not deadlines',
      text: 'I first had a box for deadlines. But a deadline can go on its own date. So I gave the space to goals, and you can look back at any month to see what you completed.',
      at: [1.8, 14.7],
    },
  ]),
  {
    ...month('05-february', 'February', [
      {
        label: '“Next month” can be next week',
        text: 'On 28 January, a deadline on 3 February sounds a month away. It is six days. So each month fills one page and two sit side by side, to show how close they really are.',
        at: [38, 19],
      },
      {
        label: 'Proof that you’re on track',
        text: 'Months can pass and feel like you did nothing. Writing down what you did shows you’re moving. “Next month, I’ll try” is left open: a new habit, something to improve, anything.',
        at: [98.2, 85.6],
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
    alt: 'Priorities page: five numbered tasks, each with three small steps to tick off. Under each one is a row with an estimated time, five focus circles and an actual time. A grey “One win today” box sits at the bottom.',
    run: { count: 90, unit: 'days', text: 'One planner covers 90 days.', sheets: 90 },
    notes: [
      // From the left, so the arrows run across the empty brain dump page: you
      // pick from there and move it here.
      {
        label: 'Then choose five',
        text: 'Once it’s all on paper, it’s easier to choose. Up to five things move across, in order.',
        at: [7.3, 11.5],
        from: 'left',
      },
      {
        label: 'Make starting easy',
        text: '“Work on portfolio” is hard to start. “Open the file” is not. So every priority breaks into three small steps.',
        at: [13.6, 16.8],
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
        at: [98.2, 22.4],
      },
      {
        label: 'Unfinished still counts',
        text: 'Other work comes in. Tasks run long. One circle for each focus session still shows what you did.',
        at: [68.3, 24.6],
      },
      {
        label: 'Stop and feel the win',
        text: 'People with ADHD can finish something big and feel nothing. One written win, that night or next morning, gives them a reason to keep going.',
        at: [98.2, 92.4],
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
    alt: 'Colouring page of three tall flowers, one large and two smaller, with a few big leaves. The line at the top reads “Start with one petal. Breathe out as you fill it in.”',
    notes: [
      {
        label: 'Something for your hands that isn’t a phone',
        text: 'Anxiety is common with ADHD, and social media is an easy escape that’s hard to leave. These pages are a break between tasks, with no screen.',
        at: [3.4, 53.2],
        links: [{ label: 'CHADD on ADHD and anxiety', href: 'https://chadd.org/?p=71624' }],
      },
    ],
  },
  {
    file: '21-colour-sea',
    section: 'colour',
    alt: 'Colouring page under the sea, with one large striped fish, one small one, seaweed and bubbles. The line at the top reads “Pick one fish. Colour it slowly and drop your shoulders.”',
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
    alt: 'Colouring page of 35 small square tiles, each with a simple pattern of circles, arcs, petals or diagonals. The line at the top reads “Phone in your hand? Colour one tile, breathing out slowly.”',
    notes: [
      {
        label: 'Small parts',
        text: 'Each page is made of small parts, like one tile, one fish or one leaf, so five minutes still feels finished.',
        at: [1.8, 29],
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
    alt: 'Colouring page of one large hot-air balloon and one small one, with clouds and hills. The line at the top reads “Colour one band at a time. Let each breath out be slow.”',
    notes: [
      {
        label: 'What the research says',
        text: 'In studies with adults, colouring, tracing and drawing all lowered anxiety. In one of them, sitting and waiting helped just as much. So part of the benefit may be the break itself.',
        at: [2.6, 35.5],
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
    alt: 'Colouring page of one tall branch with long leaves on both sides. The line at the top reads “Pick one leaf. Loosen your grip and colour slowly.”',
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
    alt: 'Tracing page of eight dotted lines. The first has tall, busy waves, each one below is calmer, and the last is flat. The line at the top reads “Follow the line slowly. Make each breath out a long one.”',
    notes: [
      {
        label: 'The least thinking of all',
        text: 'On some days even choosing a colour is too much. Here the line is already drawn, and you only follow it.',
        at: [2.4, 72.9],
      },
    ],
  },
  {
    file: '27-trace-plant',
    section: 'trace',
    alt: 'Tracing page of a plant with five large leaves in a pot, drawn in dotted lines. The line at the top reads “Trace one leaf, then take a slow breath. Wobbly is fine.”',
    notes: [
      {
        label: 'Somewhere else to put your mind',
        text: 'When life feels like too much, “stop thinking about it” doesn’t work. One line to follow gives your attention somewhere else to be.',
        at: [94.8, 52.5],
      },
    ],
  },
  {
    file: '28-trace-mountains',
    section: 'trace',
    alt: 'Tracing page of two mountains, a moon and three rows of waves, drawn in dotted lines. The line at the top reads “Breathe in going up. Breathe out coming down.”',
    notes: [
      {
        label: 'The mountain sets the pace',
        text: 'Breathe in on the way up and out on the way down. The shape of the line guides your breath.',
        at: [14.6, 55],
      },
    ],
  },
  {
    file: '29-trace-cat',
    section: 'trace',
    alt: 'Tracing page of a large cat sitting under a crescent moon, seen from behind, drawn in dotted lines. The line at the top reads “Trace slowly and relax your jaw. It need not be exact.”',
  },
  {
    file: '30-trace-loops',
    section: 'trace',
    alt: 'Tracing page of eight overlapping loops in a ring, drawn as one dotted line that never ends. The line at the top reads “Go round slowly. Breathe in for one loop, out for the next.”',
    notes: [
      {
        label: 'A line that never ends',
        text: 'There is nothing to finish and nothing to get wrong.',
        at: [2.1, 54],
      },
    ],
  },
  {
    file: '31-trace-butterfly',
    section: 'trace',
    alt: 'Tracing page of a large butterfly, drawn in dotted lines. The line at the top reads “Trace one wing. Rest your hand. Then trace the other.”',
  },
  {
    file: '32-draw-pattern',
    section: 'draw',
    alt: 'Drawing page with five patterns started on the left and left open to continue: arches, leaves, triangles, circles and a wave. The next shape in each is dotted. The line at the top reads “Keep each pattern going. Listen to the sound of your pen.”',
    notes: [
      {
        label: 'One break, three ways',
        text: 'Colouring, tracing and drawing all do the same job: calm you down and take your mind off work. There are three because everyone is different.',
        at: [1.8, 19.5],
      },
    ],
  },
  {
    file: '33-draw-circles',
    section: 'draw',
    alt: 'Drawing page of twelve circles. The first is already an orange slice and the rest are empty. The line at the top reads “Turn each circle into something. Breathe out slowly.”',
    notes: [{ label: 'Circles waiting to become something', at: [98.2, 42.8] }],
  },
  {
    file: '34-draw-half',
    section: 'draw',
    alt: 'Drawing page with half a butterfly and half a vase, one above the other, beside a dotted fold line. The line at the top reads “Draw the missing half. Look for a moment before each line.”',
    notes: [{ label: 'Half a butterfly', at: [11.2, 20.5] }],
  },
  {
    file: '35-draw-prompts',
    section: 'draw',
    alt: 'Drawing page with four empty spaces titled “Today as weather”, “A place that feels calm”, “Something you finished” and “Anything at all”. The line at the top reads “Pick one space. Take three slow breaths, then draw.”',
  },
  {
    file: '36-draw-jar',
    section: 'draw',
    alt: 'Drawing page of one large, empty jar. The line at the top reads “Think of something you like. Now put it in the jar.”',
    notes: [{ label: 'An empty jar', at: [6.8, 60] }],
  },
  {
    file: '37-draw-dots',
    section: 'draw',
    alt: 'Drawing page of dots, scattered at the top and settling into a grid lower down, like the cover. The line at the top reads “Join any dots. Take a breath when you change direction.”',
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
