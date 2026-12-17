import ascentMapImg from '../assets/ascent_map.webp';
import quantelHomeImg from '../assets/Home page Quantel.webp';
import rizenHomeImg from '../assets/HomePage Rizen.webp';
import sanctumHomeImg from '../assets/Sanctum HomePage.webp';
import sideReelsImg from '../assets/side_reels_mockup.webp';
import deAgentSelectImg from '../assets/valorant/build-agent-select.webp';
import deSwordIntroImg from '../assets/valorant/build-sword-intro.webp';
import deUxRunnerImg from '../assets/valorant/build-ux-runner.webp';
import deAimTrainerImg from '../assets/valorant/build-aim-trainer.webp';
import deMediaPipelineImg from '../assets/valorant/build-media-pipeline.webp';

export type PersonaId = 'product-designer' | 'design-engineer';
export type AbilityKey = 'ABOUT' | 'PROJECTS' | 'SKILLS' | 'CONTACT';
export type VideoMode = 'fullbleed' | 'transparent';
export type GameId = 'ux-runner' | 'aim-trainer';

/**
 * Ability slots in display order. `key` is the Valorant-style ability key shown
 * on the tab; the number keys 1–4 also select tabs by position.
 */
export const ABILITY_SLOTS: { id: AbilityKey; key?: string }[] = [
  { id: 'ABOUT' },
  { id: 'PROJECTS', key: 'C' },
  { id: 'SKILLS', key: 'Q' },
  { id: 'CONTACT', key: 'X' },
];

export interface PersonaStat {
  value: string;
  label: string;
}

/** What a project card does when clicked. */
export type ProjectAction =
  | { kind: 'route'; to: string; label: string } // in-app case study / page
  | { kind: 'reload'; to: string; label: string } // full page load (replays the intro)
  | { kind: 'play'; game: GameId; label: string } // opens a playable demo in a modal
  | { kind: 'here'; label: string }; // the page you're on

export interface FeaturedProject {
  id: string;
  title: string;
  /** What kind of work it is, in plain words. */
  category: string;
  /** The one result worth reading first. */
  impactMetric: string;
  description: string;
  action: ProjectAction;
  thumbnail: string;
}

export interface ToolkitItem {
  name: string;
  detail: string;
}

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  summary: string;
  highlights: string[];
}

/**
 * A character video, encoded by scripts/encode-agent-video.sh. VP9 for Chrome /
 * Firefox / Android, HEVC for Safari (both keep transparency); the *Small
 * 480p versions are used on phones.
 */
export interface AgentVideo {
  webm: string;
  mp4: string;
  webmSmall?: string;
  mp4Small?: string;
}

export interface PersonaData {
  id: PersonaId;
  roleLabel: string;
  shortLabel: string;
  /** The Valorant role class the persona plays as. */
  roleClass: string;
  video?: AgentVideo;
  thumbnail: string;
  fallbackCharacterImg: string;
  /** Tall portrait rendered as a coded "hologram" when the persona has no video. */
  stageImage?: string;
  /** Full-body character with a transparent background, for the full profile. */
  profileImage?: { src: string; width: number; height: number };
  /** RGB triplet for the stage glow behind the character. */
  glowRgb: string;
  bio: string;
  stats: PersonaStat[];
  /** `label` sits on the ability tab; `title` heads that section in the full profile. */
  abilityLabels: Record<AbilityKey, { label: string; title: string }>;
  projects: FeaturedProject[];
  toolkit: ToolkitItem[];
  experience: ExperienceEntry[];
  drawerHeadline: string;
  drawerSubhead: string;
}

/**
 * Global configuration for the Valorant Agent Select Portfolio HUD.
 * Switch `videoMode` between 'transparent' (centered foreground video over
 * stylized Ascent sky/platform with mouse parallax) and 'fullbleed'
 * (full-viewport background video with left/right readability vignettes).
 */
export const portfolioConfig = {
  videoMode: 'transparent' as VideoMode,
  profile: {
    name: 'TARUN MADAN',
    handle: 'revenVL',
    bannerTitle: 'Pick an agent',
    bannerSubtitle: 'Open to full-time roles',
    bannerImage: ascentMapImg,
    avatar: '/avatar-320.webp',
    email: 'tarunmadan2506@gmail.com',
    linkedin: 'https://www.linkedin.com/in/taruntm/',
    resumeUrl:
      'https://drive.google.com/file/d/1tpcvZ6VKyebz2Gnq154fXAiTy3ZZwHAj/view?usp=sharing',
    githubUrl: 'https://github.com/TarunTM',
    availability:
      'Open to full-time Product Designer and Design Engineer roles, and to early-stage teams.',
  },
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
    video: {
      webm: '/videos/product-designer.webm?v=5',
      mp4: '/videos/product-designer.mp4?v=5',
      webmSmall: '/videos/product-designer-480.webm?v=5',
      mp4Small: '/videos/product-designer-480.mp4?v=5',
    },
    thumbnail: '/videos/product-designer-thumb.webp?v=4',
    fallbackCharacterImg: '/videos/product-designer-thumb.webp?v=4',
    profileImage: { src: '/videos/product-designer-full.webp?v=1', width: 494, height: 1000 },
    glowRgb: '236,232,177',
    bio:
      'I design products from the first user interview to the shipped screen, mostly for fintech, fitness and marketing clients at The Social Slate. I work in UX, UI and prototyping, and use AI-assisted workflows to get from an idea to a working product fast.',
    stats: [
      { value: '1.5+', label: 'Years in design' },
    ],
    abilityLabels: {
      ABOUT: { label: 'About', title: 'About' },
      PROJECTS: { label: 'Projects', title: 'Case studies' },
      SKILLS: { label: 'Skills', title: 'Skills and tools' },
      CONTACT: { label: 'Contact', title: 'Contact' },
    },
    projects: [
      {
        id: 'sanctum',
        title: 'Sanctum House of Wellness',
        category: 'Fitness website',
        impactMetric: '3× enquiries in 3 weeks',
        description:
          'Turned static contact info into one-tap WhatsApp, Call, and Directions actions and restructured Wix Bookings discovery around local clubs.',
        action: { kind: 'route', to: '/work/sanctum', label: 'Read case study' },
        thumbnail: sanctumHomeImg,
      },
      {
        id: 'rizen',
        title: 'Rizen habit companion',
        category: 'Health and fitness app',
        impactMetric: 'Built on 37 surveys and 5 interviews',
        description:
          'End-to-end gamified fitness app separating calm home planning from high-focus gym execution, with friend pods and a 6-tier XP ladder.',
        action: { kind: 'route', to: '/work/rizen', label: 'Read case study' },
        thumbnail: rizenHomeImg,
      },
      {
        id: 'quantel-ai',
        title: 'Quantel AI',
        category: 'Wealth management, web and mobile',
        impactMetric: 'Light mode at 6.3:1 contrast',
        description:
          'Adapted dark-first financial dashboards to an accessible light mode with 12 role-based tokens, and translated the Capital and Advise flows for mobile.',
        action: { kind: 'route', to: '/work/quantel-ai', label: 'Read case study' },
        thumbnail: quantelHomeImg,
      },
      {
        id: 'side-quests',
        title: 'Side Quests',
        category: 'Concept fixes for popular apps',
        impactMetric: '3 friction fixes',
        description:
          'Instagram Reels shared queues, a Flipkart checkout order-review card, and a Nothing OS-style dot-matrix calculator.',
        action: { kind: 'route', to: '/work/side-quests', label: 'Read case study' },
        thumbnail: sideReelsImg,
      },
    ],
    toolkit: [
      { name: 'Figma', detail: 'Interfaces and systems' },
      { name: 'User research', detail: 'Interviews, surveys, SUS' },
      { name: 'Design systems', detail: 'Tokens and variants' },
      { name: 'Prototyping', detail: 'Figma and Framer' },
      { name: 'Conversion UX', detail: 'Funnels and CRO' },
      { name: 'Wix Studio', detail: 'Production websites' },
      { name: 'FigJam and Miro', detail: 'Flows, IA, workshops' },
      { name: 'Accessibility', detail: 'WCAG 2.2 AA contrast' },
    ],
    experience: [
      {
        id: 'ss-ft',
        role: 'UI/UX Designer',
        company: 'The Social Slate',
        period: 'Sept 2025 – present',
        summary:
          'Promoted to full-time after a 6-month internship. I own 0→1 product design, responsive web systems and conversion UX for fintech, wellness and consumer brands.',
        highlights: ['5+ digital products shipped', '3× enquiries on Sanctum', 'Day-to-day handoff with engineers'],
      },
      {
        id: 'ss-int',
        role: 'UI/UX Design Intern',
        company: 'The Social Slate',
        period: 'Mar – Aug 2025',
        summary:
          'Built component libraries, multi-screen mobile flows and high-intent client landing pages.',
        highlights: ['Quantel AI light-mode tokens', 'Capital and Advise on mobile', 'Converted to full-time'],
      },
    ],
    drawerHeadline: 'Product design case studies',
    drawerSubhead:
      'Research-led products, design systems and client work, measured by what they changed for the business.',
  },
  'design-engineer': {
    id: 'design-engineer',
    roleLabel: 'DESIGN ENGINEER',
    shortLabel: 'Design Engineer',
    roleClass: 'Duelist',
    // To replace the hologram with a character video, run
    //   scripts/encode-agent-video.sh [--green] <master> design-engineer
    // and add a `video` entry here like the product designer's.
    thumbnail: '/videos/design-engineer-thumb.webp',
    fallbackCharacterImg: '/videos/design-engineer-thumb.webp',
    stageImage: '/videos/design-engineer-stage.webp',
    glowRgb: '56,189,248',
    bio:
      'I design it, then I build it. I work in React, TypeScript and Tailwind, with AI coding agents for speed, and keep the details from the Figma file intact. I designed and built this portfolio, from the sword-pull intro to the agent select you’re using, and cut the classic site from about 60\u00a0MB to 7\u00a0MB.',
    stats: [
      { value: '6', label: 'Months of experience' },
    ],
    abilityLabels: {
      ABOUT: { label: 'About', title: 'About' },
      PROJECTS: { label: 'Builds', title: 'Live builds' },
      SKILLS: { label: 'Stack', title: 'Stack and tools' },
      CONTACT: { label: 'Contact', title: 'Contact' },
    },
    projects: [
      {
        id: 'agent-select',
        title: 'Agent select portfolio',
        category: 'React 19, TypeScript, Framer Motion',
        impactMetric: 'Every sound is generated in code',
        description:
          'A two-agent select screen with Web Audio sound effects (no audio files), a parallax stage, ability hotkeys, and its own mobile layout.',
        action: { kind: 'here', label: 'You’re on it' },
        thumbnail: deAgentSelectImg,
      },
      {
        id: 'sword-intro',
        title: 'Sword-pull intro',
        category: 'Preloader in vanilla JS and CSS',
        impactMetric: 'A loading screen you can play',
        description:
          'Hides load time behind a game: mash Space or tap to yank swords faster, then the last pull slashes the screen open. Sprite built with a Node script, AVIF with WebP fallback.',
        action: { kind: 'reload', to: '/', label: 'Replay intro' },
        thumbnail: deSwordIntroImg,
      },
      {
        id: 'ux-runner',
        title: 'UX Runner',
        category: 'Canvas game',
        impactMetric: 'Playable here',
        description:
          'Jump the UX hurdles as a pixel version of me. Hand-rolled canvas game loop, sprite matrix, particles, and levels that speed up.',
        action: { kind: 'play', game: 'ux-runner', label: 'Play now' },
        thumbnail: deUxRunnerImg,
      },
      {
        id: 'aim-trainer',
        title: 'Spot the Clone',
        category: 'Canvas game with Web Audio',
        impactMetric: 'Playable here',
        description:
          'Find the real agent among holographic decoys and shoot. Walking sprites, dissolve particles, and sound effects built with the Web Audio API.',
        action: { kind: 'play', game: 'aim-trainer', label: 'Play now' },
        thumbnail: deAimTrainerImg,
      },
      {
        id: 'media-pipeline',
        title: 'Page weight: 60 MB to 7 MB',
        category: 'Performance, ffmpeg, sharp',
        impactMetric: '88% lighter',
        description:
          'Re-encoded the videos (one clip went from 46 MB to 3.2 MB), converted PNGs to WebP, made videos load near the viewport and pause offscreen, and code-split the case studies.',
        action: { kind: 'route', to: '/classic', label: 'See the site' },
        thumbnail: deMediaPipelineImg,
      },
    ],
    toolkit: [
      { name: 'React and TypeScript', detail: 'Components and state' },
      { name: 'Tailwind CSS v4', detail: 'Tokens and layout' },
      { name: 'Framer Motion', detail: 'Animation and gestures' },
      { name: 'HTML5 Canvas', detail: 'Games and sprites' },
      { name: 'Web Audio API', detail: 'UI sound in code' },
      { name: 'AI coding agents', detail: 'Claude Code, Antigravity' },
      { name: 'Vite and Git', detail: 'Build and version control' },
      { name: 'ffmpeg and sharp', detail: 'Video and image pipelines' },
    ],
    experience: [
      {
        id: 'de-studio',
        role: 'UI/UX Designer, shipping to production',
        company: 'The Social Slate',
        period: 'Sept 2025 – present',
        summary:
          'I take designs past handoff: building responsive sites in Wix Studio, setting up role-based design tokens, and prototyping in code with AI tools.',
        highlights: ['Responsive production builds', 'Role-based token systems', 'AI-assisted prototyping'],
      },
      {
        id: 'de-lab',
        role: 'Design Engineer, independent',
        company: 'This portfolio',
        period: '2025 – present',
        summary:
          'Designed and coded the portfolio in React and TypeScript: a playable sword-pull intro, two canvas games, this agent select, and a performance pass that cut page weight by 88%.',
        highlights: ['Sound effects in code', 'Keyboard-first UI', 'WebM and AVIF media pipeline'],
      },
    ],
    drawerHeadline: 'Design engineering builds',
    drawerSubhead: 'Things I designed and then coded myself. Two of them you can play right here.',
  },
};
