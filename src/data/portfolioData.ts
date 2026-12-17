import ascentMapImg from '../assets/ascent_map.webp';
// Project media from the classic homepage: the looping mockup videos (with
// their poster frames as stills) and the Side Quests three-device composition.
import quantelVideo from '../assets/Quantel Img/quantel mockup vid.webm';
import quantelPoster from '../assets/Quantel Img/quantel mockup vid.poster.webp';
import rizenVideo from '../assets/Rizen Img/rizen mockup video.webm';
import rizenPoster from '../assets/Rizen Img/rizen mockup video.poster.webp';
import sanctumVideo from '../assets/Sanctum Img:Video/Sanctum Home mockup.webm';
import sanctumPoster from '../assets/Sanctum Img:Video/Sanctum Home mockup.poster.webp';
import sideQuestsThumb from '../assets/valorant/thumb-side-quests.webp';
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
  /** What kind of work it is; shown small above the title in the full profile. */
  category?: string;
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
  | 'asana'
  | 'html5'
  | 'css3'
  | 'javascript'
  | 'react'
  | 'tailwind'
  | 'github';

/** Skills: titled groups of tools shown with their logos, then optionally a titled list. */
export interface SkillGroupsData {
  logoGroups: { title: string; tools: { id: ToolId; name: string }[] }[];
  list?: { title: string; items: string[] };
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
  skillGroups: SkillGroupsData;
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
    handle: 'Tarun Madan',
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
    skillGroups: {
      logoGroups: [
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
        { id: 'asana', name: 'Asana' },
          ],
        },
      ],
      list: {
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
    },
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
      'I design it, then I build it. I work in HTML, CSS, JavaScript, React and Tailwind, with AI coding agents for speed, and keep the details from the Figma file intact. I designed and built this portfolio, from the sword-pull intro to the agent select you’re using, and cut the classic site from about 60\u00a0MB to 7\u00a0MB.',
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
        subtitle: 'Every sound is generated in code',
        description:
          'A two-agent select screen with Web Audio sound effects (no audio files), a parallax stage, ability hotkeys, and its own mobile layout.',
        action: { kind: 'here', label: 'You’re on it' },
        thumbnail: deAgentSelectImg,
      },
      {
        id: 'sword-intro',
        title: 'Sword-pull intro',
        category: 'Preloader in vanilla JS and CSS',
        subtitle: 'A loading screen you can play',
        description:
          'Hides load time behind a game: mash Space or tap to yank swords faster, then the last pull slashes the screen open. Sprite built with a Node script, AVIF with WebP fallback.',
        action: { kind: 'reload', to: '/', label: 'Replay intro' },
        thumbnail: deSwordIntroImg,
      },
      {
        id: 'ux-runner',
        title: 'UX Runner',
        category: 'Canvas game',
        subtitle: 'Playable here',
        description:
          'Jump the UX hurdles as a pixel version of me. Hand-rolled canvas game loop, sprite matrix, particles, and levels that speed up.',
        action: { kind: 'play', game: 'ux-runner', label: 'Play now' },
        thumbnail: deUxRunnerImg,
      },
      {
        id: 'aim-trainer',
        title: 'Spot the Clone',
        category: 'Canvas game with Web Audio',
        subtitle: 'Playable here',
        description:
          'Find the real agent among holographic decoys and shoot. Walking sprites, dissolve particles, and sound effects built with the Web Audio API.',
        action: { kind: 'play', game: 'aim-trainer', label: 'Play now' },
        thumbnail: deAimTrainerImg,
      },
      {
        id: 'media-pipeline',
        title: 'Page weight: 60 MB to 7 MB',
        category: 'Performance, ffmpeg, sharp',
        subtitle: '88% lighter',
        description:
          'Re-encoded the videos (one clip went from 46 MB to 3.2 MB), converted PNGs to WebP, made videos load near the viewport and pause offscreen, and code-split the case studies.',
        action: { kind: 'route', to: '/classic', label: 'See the site' },
        thumbnail: deMediaPipelineImg,
      },
    ],
    skillGroups: {
      logoGroups: [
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
            { id: 'github', name: 'GitHub' },
            { id: 'antigravity', name: 'Antigravity' },
            { id: 'claude', name: 'Claude' },
          ],
        },
      ],
    },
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
          'Designed and coded the portfolio in React: a playable sword-pull intro, two canvas games, this agent select, and a performance pass that cut page weight by 88%.',
        highlights: ['Sound effects in code', 'Keyboard-first UI', 'WebM and AVIF media pipeline'],
      },
    ],
    drawerHeadline: 'Design engineering builds',
    drawerSubhead: 'Things I designed and then coded myself. Two of them you can play right here.',
  },
};
