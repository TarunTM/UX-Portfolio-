// The banner shows only a thin strip of the map, so it gets a small cropped copy
// (24 KB instead of the 151 KB original, which the mini-game still uses).
import bannerMapImg from '../assets/valorant/banner-map.webp';
// Project media from the classic homepage: the looping mockup videos (with
// their poster frames as stills) and the Side Quests three-device composition.
import quantelVideo from '../assets/Quantel Img/quantel mockup vid.webm';
import quantelPoster from '../assets/Quantel Img/quantel mockup vid.poster.webp';
import rizenVideo from '../assets/Rizen Img/rizen mockup video.webm';
import rizenPoster from '../assets/Rizen Img/rizen mockup video.poster.webp';
import sanctumVideo from '../assets/Sanctum Img:Video/Sanctum Home mockup.webm';
import sanctumPoster from '../assets/Sanctum Img:Video/Sanctum Home mockup.poster.webp';
import sideQuestsThumb from '../assets/valorant/thumb-side-quests.webp';
import adhdPlannerThumb from '../assets/valorant/thumb-adhd-planner.webp';
import deAgentSelectImg from '../assets/valorant/build-agent-select.webp';
import deSwordIntroImg from '../assets/valorant/build-sword-intro.webp';
import deUxRunnerImg from '../assets/valorant/build-ux-runner.webp';
import deAimTrainerImg from '../assets/valorant/build-aim-trainer.webp';
import deMediaPipelineImg from '../assets/valorant/build-media-pipeline.webp';

export type PersonaId = 'product-designer' | 'design-engineer';
export type AbilityKey = 'ABOUT' | 'PROJECTS' | 'SKILLS' | 'EXPERIENCE' | 'CONTACT';
export type GameId = 'ux-runner' | 'aim-trainer';

/**
 * Ability slots in display order. `key` is the Valorant-style ability key shown
 * on the tab; the number keys 1–5 also select tabs by position.
 */
export const ABILITY_SLOTS: { id: AbilityKey; key?: string }[] = [
  { id: 'ABOUT' },
  { id: 'PROJECTS', key: 'C' },
  { id: 'SKILLS', key: 'Q' },
  { id: 'EXPERIENCE', key: 'E' },
  { id: 'CONTACT', key: 'X' },
];

export interface PersonaStat {
  value: string;
  label: string;
}

/** What a project card does when clicked. */
export type ProjectAction =
  | { kind: 'route'; to: string; label: string } // in-app case study / page
  | { kind: 'reload'; to: string; label: string } // replays the intro in place (full load as fallback)
  | { kind: 'play'; game: GameId; label: string } // opens a playable demo in a modal
  | { kind: 'here'; label: string }; // the page you're on

export interface FeaturedProject {
  id: string;
  title: string;
  /** What kind of work it is; shown small above the title in the full profile. */
  category?: string;
  /** Puts a "New" tag on its thumbnail. */
  isNew?: boolean;
  /** The line under the title: what it is, or the result worth reading first. */
  subtitle: string;
  description: string;
  action: ProjectAction;
  /** Still image; also the poster while thumbnailVideo loads. */
  thumbnail: string;
  /** Optional looping mockup video (.webm URL; the MP4 sibling is found automatically). */
  thumbnailVideo?: string;
}

export type ToolId =
  | 'figma'
  | 'figjam'
  | 'framer'
  | 'wix-studio'
  | 'antigravity'
  | 'claude'
  | 'miro'
  | 'notion'
  | 'html5'
  | 'css3'
  | 'javascript'
  | 'react'
  | 'tailwind'
  | 'github';

/**
 * Skills, in the order shown: groups of tools with their logos, or plain lists.
 * Each agent shows its own strengths and a little of the other's, so whichever one
 * a visitor opens, they meet the same person.
 */
export type SkillGroup = { title: string } & (
  | { tools: { id: ToolId; name: string }[]; items?: never }
  | { items: string[]; tools?: never }
);

/** One role at a company. Months are 'YYYY-MM'; no `end` means it's current. */
export interface ExperienceRole {
  title: string;
  type: string;
  start: string;
  end?: string;
}

/** A company and the roles held there, newest first, as on LinkedIn. */
export interface ExperienceEntry {
  company: string;
  location: string;
  workplace: string;
  roles: ExperienceRole[];
}

/** A degree or program. Months are 'YYYY-MM'. */
export interface EducationEntry {
  school: string;
  program: string;
  start: string;
  end: string;
  /** e.g. a final score. */
  note?: string;
  /** Links to the credential when there is one to show. */
  url?: string;
}

/** A certificate; `url` links to the credential when there is one to show. */
export interface CertificationEntry {
  name: string;
  issuer: string;
  url?: string;
}

/**
 * Full-body character art with a transparent background, trimmed so the feet
 * touch the bottom edge. `src` is 1600px tall; `srcSmall` (900px) is for phones.
 */
export interface AgentCharacter {
  src: string;
  width: number;
  height: number;
  srcSmall: string;
  smallWidth: number;
}

export interface PersonaData {
  id: PersonaId;
  roleLabel: string;
  shortLabel: string;
  /** The Valorant role class the persona plays as. */
  roleClass: string;
  /** The agent on the stage and in the full profile. */
  character: AgentCharacter;
  /** Square head-and-shoulders crop of the character, for the agent cards. */
  thumbnail: string;
  /** RGB triplet for the stage glow behind the character. */
  glowRgb: string;
  bio: string;
  stats: PersonaStat[];
  /** `label` sits on the ability tab; `title` heads that section in the full profile. */
  abilityLabels: Record<AbilityKey, { label: string; title: string }>;
  projects: FeaturedProject[];
  skillGroups: SkillGroup[];
  drawerSubhead: string;
}

/** Global configuration for the Valorant Agent Select Portfolio HUD. */
export const portfolioConfig = {
  profile: {
    name: 'TARUN MADAN',
    handle: 'Tarun Madan',
    bannerTitle: 'Pick an agent',
    bannerSubtitle: 'Open to product design roles',
    bannerImage: bannerMapImg,
    avatar: '/avatar-320.webp',
    email: 'tarunmadan2506@gmail.com',
    linkedin: 'https://www.linkedin.com/in/taruntm/',
    resumeUrl:
      'https://drive.google.com/file/d/1nwkM5nIeeueMmuX-m6iA25ozHXhioKss/view?usp=sharing',
    githubUrl: 'https://github.com/TarunTM',
    availability:
      'Open to full-time product designer roles.',
  },
  /** Work history, the same for both agents. */
  experience: [
    {
      company: 'The Social Slate',
      location: 'Nagpur, Maharashtra, India',
      workplace: 'On-site',
      roles: [
        { title: 'UI/UX Designer', type: 'Full-time', start: '2025-09' },
        { title: 'UI/UX Intern', type: 'Internship', start: '2025-03', end: '2025-08' },
      ],
    },
  ] satisfies ExperienceEntry[],
  /** Newest first. Shown under the work history in the Experience tab and the full profile. */
  education: [
    {
      school: 'The University of Texas at Austin, McCombs School of Business',
      program: 'Post Graduate Program in User Experience Design',
      start: '2025-11',
      end: '2026-06',
      note: 'Score: 93.75%',
      url: 'https://la.utexas.edu/texasexeced/digitalVerification.html?key=rgcvdhex',
    },
    {
      school: 'Shri Ramdeobaba College of Engineering and Management',
      program: 'B.Tech, Information Technology',
      start: '2017-07',
      end: '2021-04',
    },
  ] as EducationEntry[],
  certifications: [
    {
      name: 'User Experience: The Beginner’s Guide',
      issuer: 'Interaction Design Foundation',
      url: 'https://ixdf.org/members/tarun-madan/certificate/course/04c7753e-3c85-411b-88c4-68e4c2d1a13e?certificateType=course&r=tarun-madan',
    },
    { name: 'Web Development Bootcamp (MERN)', issuer: 'Code Help' },
  ] as CertificationEntry[],
};

/** A pre-filled email to Tarun about hiring for the selected role. */
export const hireMailto = (roleLabel: string, message?: string) => {
  const subject = `Hiring: ${roleLabel}`;
  const body = message ?? 'Hi Tarun,\n\n';
  return `mailto:${portfolioConfig.profile.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
};

export const personas: Record<PersonaId, PersonaData> = {
  'product-designer': {
    id: 'product-designer',
    roleLabel: 'PRODUCT DESIGNER',
    shortLabel: 'Product Designer',
    roleClass: 'Initiator',
    character: {
      src: '/agents/product-designer.webp',
      width: 876,
      height: 1600,
      srcSmall: '/agents/product-designer-sm.webp',
      smallWidth: 494,
    },
    thumbnail: '/agents/product-designer-thumb.webp?v=2',
    glowRgb: '236,232,177',
    bio:
      'I studied Information Technology, learning how apps get built. Then I started making thumbnails for my YouTube channel and got hooked on why people click one thing and scroll past another. That curiosity pulled me into UI/UX. Today I’m a UI/UX designer at an agency, designing web and mobile products for fintech and wellness clients.',
    stats: [
      { value: '1.5+', label: 'Years in design' },
    ],
    abilityLabels: {
      ABOUT: { label: 'About', title: 'About' },
      PROJECTS: { label: 'Projects', title: 'Case studies' },
      SKILLS: { label: 'Skills', title: 'Skills and tools' },
      EXPERIENCE: { label: 'Experience', title: 'Experience' },
      CONTACT: { label: 'Contact', title: 'Contact' },
    },
    projects: [
      {
        id: 'quantel-ai',
        title: 'Quantel AI',
        subtitle: 'AI-led wealth management platform',
        description:
          'Designed key screens across web and mobile for a launched AI investing platform.',
        action: { kind: 'route', to: '/work/quantel-ai', label: 'Read case study' },
        thumbnail: quantelPoster,
        thumbnailVideo: quantelVideo,
      },
      {
        id: 'rizen',
        title: 'Rizen fitness companion',
        subtitle: 'Workout tracking app built for consistency',
        description:
          'Designed a mobile app that makes logging workouts quick and progress easy to see.',
        action: { kind: 'route', to: '/work/rizen', label: 'Read case study' },
        thumbnail: rizenPoster,
        thumbnailVideo: rizenVideo,
      },
      {
        id: 'adhd-planner',
        title: 'ADHD Planner',
        isNew: true,
        category: 'Self-initiated project',
        subtitle: 'A paper planner for minds that hold everything at once',
        description: 'Starts with the mess and helps you find your way out of it.',
        action: { kind: 'route', to: '/work/adhd-planner', label: 'Read case study' },
        thumbnail: adhdPlannerThumb,
      },
      {
        id: 'sanctum',
        title: 'Sanctum House of Wellness',
        subtitle: 'Brand website for lead generation',
        description: 'Tripled enquiries within 3 weeks of the redesign going live.',
        action: { kind: 'route', to: '/work/sanctum', label: 'Read case study' },
        thumbnail: sanctumPoster,
        thumbnailVideo: sanctumVideo,
      },
      {
        id: 'side-quests',
        title: 'Side Quests',
        category: 'Concept fixes for popular apps',
        subtitle: '3 friction fixes',
        description:
          'Instagram Reels shared queues, a Flipkart checkout order-review card, and a Nothing OS-style dot-matrix calculator.',
        action: { kind: 'route', to: '/work/side-quests', label: 'Read case study' },
        thumbnail: sideQuestsThumb,
      },
    ],
    skillGroups: [
      {
        title: 'Tools',
        tools: [
          { id: 'figma', name: 'Figma' },
          { id: 'figjam', name: 'FigJam' },
          { id: 'framer', name: 'Framer' },
          { id: 'wix-studio', name: 'Wix Studio' },
          { id: 'antigravity', name: 'Antigravity' },
          { id: 'claude', name: 'Claude' },
          { id: 'miro', name: 'Miro' },
          { id: 'notion', name: 'Notion' },
          { id: 'github', name: 'GitHub' },
        ],
      },
      // Second, not last, so it shows without scrolling the panel.
      {
        title: 'I can also build',
        tools: [
          { id: 'react', name: 'React.js' },
          { id: 'tailwind', name: 'Tailwind CSS' },
          { id: 'html5', name: 'HTML, CSS' },
          { id: 'javascript', name: 'JavaScript' },
        ],
      },
      {
        title: 'UX and product',
        items: [
          'User research',
          'User flows',
          'Information architecture',
          'Interaction design',
          'Wireframing',
          'Prototyping',
          'Design thinking',
          'Responsive design',
          'Design systems',
          'Visual design',
          'Usability testing',
        ],
      },
    ],
    drawerSubhead:
      'Research-led products, design systems and client work, measured by what they changed for the business.',
  },
  'design-engineer': {
    id: 'design-engineer',
    roleLabel: 'DESIGN ENGINEER',
    shortLabel: 'Design Engineer',
    roleClass: 'Duelist',
    character: {
      src: '/agents/design-engineer.webp',
      width: 888,
      height: 1600,
      srcSmall: '/agents/design-engineer-sm.webp',
      smallWidth: 500,
    },
    thumbnail: '/agents/design-engineer-thumb.webp?v=2',
    glowRgb: '56,189,248',
    bio:
      'I’m a designer first, but my B.Tech in Information Technology helps me understand the technical side of what I design. With AI-assisted coding, I turn my Figma screens into working products in React and Tailwind, so I can test how something feels on a real device, not just how it looks in a mockup.',
    stats: [],
    abilityLabels: {
      ABOUT: { label: 'About', title: 'About' },
      PROJECTS: { label: 'Builds', title: 'Live builds' },
      SKILLS: { label: 'Stack', title: 'Stack and tools' },
      EXPERIENCE: { label: 'Experience', title: 'Experience' },
      CONTACT: { label: 'Contact', title: 'Contact' },
    },
    projects: [
      {
        id: 'agent-select',
        title: 'Agent select portfolio',
        category: 'React 19, TypeScript, Framer Motion',
        subtitle: 'Two sides of me. One portfolio.',
        description:
          'A two-agent select screen with sound effects played through the Web Audio API, ability hotkeys, a guided tour, and its own mobile layout.',
        action: { kind: 'here', label: 'You’re on it' },
        thumbnail: deAgentSelectImg,
      },
      {
        id: 'sword-intro',
        title: 'Sword-pull intro',
        category: 'Preloader in vanilla JS and CSS',
        subtitle: 'A playable preloader while the site loads.',
        description:
          'Hides load time behind a game: mash Space or tap to yank swords faster, then the last pull slashes the screen open. Sprite built with a Node script, AVIF with WebP fallback.',
        action: { kind: 'reload', to: '/', label: 'Play now' },
        thumbnail: deSwordIntroImg,
      },
      {
        id: 'ux-runner',
        title: 'UX Runner',
        category: 'Canvas game',
        subtitle: 'A Chrome Dino-inspired mini-game.',
        description:
          'Jump the UX hurdles as a pixel version of me. Hand-rolled canvas game loop, sprite matrix, particles, and levels that speed up.',
        action: { kind: 'play', game: 'ux-runner', label: 'Play now' },
        thumbnail: deUxRunnerImg,
      },
      {
        id: 'aim-trainer',
        title: 'Spot the Clone',
        category: 'Canvas game with Web Audio',
        subtitle: 'Can you spot the duplicate?',
        description:
          'Find the real agent among holographic decoys and shoot. Walking sprites, dissolve particles, and sound effects built with the Web Audio API.',
        action: { kind: 'play', game: 'aim-trainer', label: 'Play now' },
        thumbnail: deAimTrainerImg,
      },
      {
        id: 'media-pipeline',
        title: 'The lightweight portfolio',
        category: 'Performance, ffmpeg, sharp',
        subtitle: 'From 60 MB to 7 MB. 88% lighter.',
        description:
          'Re-encoded the videos (one clip went from 46 MB to 3.2 MB), converted PNGs to WebP, made videos load near the viewport and pause offscreen, and code-split the case studies.',
        action: { kind: 'route', to: '/classic', label: 'View site' },
        thumbnail: deMediaPipelineImg,
      },
    ],
    skillGroups: [
      {
        title: 'Languages and frameworks',
        tools: [
          { id: 'html5', name: 'HTML5' },
          { id: 'css3', name: 'CSS' },
          { id: 'javascript', name: 'JavaScript' },
          { id: 'react', name: 'React.js' },
          { id: 'tailwind', name: 'Tailwind CSS' },
        ],
      },
      {
        title: 'Tools',
        tools: [
          { id: 'figma', name: 'Figma' },
          { id: 'github', name: 'GitHub' },
          { id: 'antigravity', name: 'Antigravity' },
          { id: 'claude', name: 'Claude' },
        ],
      },
      {
        title: 'Design skills I bring',
        items: ['Prototyping', 'Interaction design', 'Design systems', 'Responsive design'],
      },
    ],
    drawerSubhead: 'Things I designed and then coded myself. Two of them you can play right here.',
  },
};
