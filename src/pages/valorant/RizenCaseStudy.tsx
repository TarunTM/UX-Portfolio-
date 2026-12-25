import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import ImageLightboxModal, { type LightboxMedia } from '../../components/ImageLightboxModal';
import {
  CaseStudyEnd,
  CaseStudyHero,
  CaseStudyPage,
  Carousel,
  CsSection,
  Decision,
  InfoCard,
  MediaFrame,
  Outcome,
  PhoneStage,
  Prose,
  Quote,
  SubHeading,
  Tag,
  type CarouselItem,
  type CaseStudySection,
  type LoadoutItem,
  type MediaItem,
  type PhoneShot,
} from '../../components/valorant/case-study/CaseStudyKit';
import { personas } from '../../data/portfolioData';

import rizenHeroVideo from '../../assets/Rizen Img/rizen mockup video.webm';
import outcomePrototype from '../../assets/Rizen Img/Outcome Prototype.webm';
import workoutPlanMockup from '../../assets/Rizen Img/Workout Plan Mockup.webp';
import recordWorkoutMockup from '../../assets/Rizen Img/Record Workout Mockup.webp';
import friendsProfileMockup from '../../assets/Rizen Img/Friends Profile Mockup.webp';
import friendsActivityMockup from '../../assets/Rizen Img/Friends Activity Mockup.webp';
import bottomNavImg from '../../assets/Rizen Img/Bottom Navigation.webp';
import rankIron from '../../assets/Rizen Img/Rank-Iron.webp';
import rankBronze from '../../assets/Rizen Img/Rank-Bronze.webp';
import rankSilver from '../../assets/Rizen Img/Rank-Silver.webp';
import rankGold from '../../assets/Rizen Img/Rank-Gold.webp';
import rankDiamond from '../../assets/Rizen Img/Rank-Diamond.webp';
import rankRizenElite from '../../assets/Rizen Img/Rank-RizenElite.webp';
import badgeFirstStep from '../../assets/Rizen Img/Badge-FirstStep.webp';
import badgeMomentum from '../../assets/Rizen Img/Badge-Momentum.webp';
import badgeUnbreakable from '../../assets/Rizen Img/Badge-Unbreakable.webp';
import badgeRecordBreaker from '../../assets/Rizen Img/Badge-RecordBreaker.webp';
import badgeProgressMachine from '../../assets/Rizen Img/Badge-ProgressMachine.webp';
import badgeConsistentPerformer from '../../assets/Rizen Img/Badge-ConsistentPerformer.webp';
import wireframe01 from '../../assets/Rizen Img/01-wireframe home.webp';
import wireframe02 from '../../assets/Rizen Img/02- Wireframe workout plan.webp';
import wireframe03 from '../../assets/Rizen Img/03-Wireframe record.webp';
import wireframe04 from '../../assets/Rizen Img/04-wireframe profile.webp';
import wireframe05 from '../../assets/Rizen Img/05-wireframe Stats.webp';
import splashMockup from '../../assets/Rizen Img/Splash HIFI mockup.webp';
import signupMockup from '../../assets/Rizen Img/Signup HIFI MOCKUpp.webp';
import homeMockup from '../../assets/Rizen Img/Home Mockup.webp';
import analyticsMockup from '../../assets/Rizen Img/Analytics Hifi mockup.webp';
import myProfileMockup from '../../assets/Rizen Img/My profile HIfi Mockup.webp';
import settingsMockup from '../../assets/Rizen Img/Settings HIFI mockup.webp';

const ROLE = 'Product Designer';

const SECTIONS: CaseStudySection[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'outcome', label: 'Outcome' },
  { id: 'context', label: 'Context' },
  { id: 'role', label: 'Role' },
  { id: 'decisions', label: 'Key Decisions' },
  { id: 'decision-1', label: 'Decision 1', nested: true },
  { id: 'decision-2', label: 'Decision 2', nested: true },
  { id: 'decision-3', label: 'Decision 3', nested: true },
  { id: 'decision-4', label: 'Decision 4', nested: true },
  { id: 'wireframes', label: 'Wireframes', nested: true },
  { id: 'decision-5', label: 'Decision 5', nested: true },
  { id: 'screens', label: 'Hi-Fi Screens' },
  { id: 'next', label: 'What’s Next' },
];

const LOADOUT: LoadoutItem[] = [
  { label: 'My role', values: ['Product Designer', '(PG Austin UX Project)'] },
  { label: 'What I did', values: ['Product Design', 'User Research', 'Prototyping', 'Product Thinking'] },
  { label: 'Team', values: ['Team of 6 UX learners'] },
  { label: 'Timeline', values: ['1 Month'] },
  { label: 'Tools', values: ['Figma', 'FigJam', 'Balsamiq', 'Google Meet'] },
];

const MEDIA = {
  hero: { src: rizenHeroVideo, width: 1200, height: 676, alt: 'Rizen app screens in motion', caption: 'Rizen — Social Gamified Fitness App' },
  prototype: {
    src: outcomePrototype,
    width: 898,
    height: 1792,
    alt: 'Rizen interactive prototype',
    caption: 'Rizen — Outcome Interactive Prototype',
  },
  bottomNav: {
    src: bottomNavImg,
    width: 1170,
    height: 288,
    alt: 'Rizen bottom navigation with 5 destinations',
    caption: 'Bottom Navigation Bar (5 destinations)',
  },
} satisfies Record<string, MediaItem>;

const SOCIAL_SHOTS: PhoneShot[] = [
  { src: friendsActivityMockup, width: 316, height: 625, alt: 'Friends activity feed', caption: 'Decision 2: Friends Activity Feed' },
  { src: friendsProfileMockup, width: 317, height: 625, alt: 'Friend’s profile with routine sharing', caption: 'Decision 2: Friends Profile & Routine Sharing' },
];

const PLAN_SHOTS: PhoneShot[] = [
  { src: workoutPlanMockup, width: 349, height: 686, alt: 'Workout Plans screen', label: 'Plan when you’re planning', caption: 'Decision 4: Workout Plans Mode' },
  { src: recordWorkoutMockup, width: 350, height: 675, alt: 'Record Workout screen', label: 'Execute when you’re training', caption: 'Decision 4: Record Workout Mode' },
];

const MUST_HAVES = [
  { title: 'Workout Tracking', desc: 'Set, rep & rest timer logging' },
  { title: 'Progress Tracking', desc: 'PRs, volume & consistency logs' },
  { title: 'Social & Accountability', desc: 'Friends feed & routine sharing' },
  { title: 'Lightweight Gamification', desc: 'XP, rank tiers, streaks & badges' },
];

const DEFERRED = [
  { title: 'Public Leaderboards', desc: 'Removed to prevent comparison anxiety', tag: 'Moved out' },
  { title: 'AI Workout Assistance', desc: 'Deferred to a future subscription tier', tag: 'Phase 2' },
  { title: 'Trainer Booking', desc: 'Deferred to validate retention first', tag: 'Phase 2' },
];

const WIREFRAMES: CarouselItem[] = [
  { src: wireframe01, width: 697, height: 1505, alt: 'Home wireframe', title: 'Home & Feed', caption: 'Home & Feed · Wireframe' },
  { src: wireframe02, width: 726, height: 1505, alt: 'Workout plan wireframe', title: 'Workout Plans', caption: 'Workout Plans · Wireframe' },
  { src: wireframe03, width: 728, height: 1505, alt: 'Record workout wireframe', title: 'Record Workout', caption: 'Record Workout · Wireframe' },
  { src: wireframe04, width: 724, height: 1505, alt: 'Profile wireframe', title: 'Profile & Social', caption: 'Profile & Social · Wireframe' },
  { src: wireframe05, width: 742, height: 1506, alt: 'Stats wireframe', title: 'Stats & Consistency', caption: 'Stats & Consistency · Wireframe' },
];

const HIFI_SCREENS: CarouselItem[] = [
  { src: splashMockup, width: 784, height: 1586, alt: 'Splash screen', title: 'Splash Screen', subtitle: 'Brand Identity' },
  { src: signupMockup, width: 784, height: 1586, alt: 'Sign in screen', title: 'Sign In / Welcome', subtitle: 'Authentication & Onboarding' },
  { src: homeMockup, width: 309, height: 625, alt: 'Home screen', title: 'Home Screen', subtitle: 'Daily Focus, Streaks & Feed' },
  { src: workoutPlanMockup, width: 349, height: 686, alt: 'Workout plan screen', title: 'Workout Plan', subtitle: 'Plan Mode & Custom Splits' },
  { src: analyticsMockup, width: 784, height: 1586, alt: 'Analytics screen', title: 'Analytics & Progress', subtitle: 'PRs & Progressive Overload' },
  { src: myProfileMockup, width: 784, height: 1586, alt: 'My profile screen', title: 'My Profile', subtitle: 'Rank Progression & Badges' },
  { src: friendsActivityMockup, width: 316, height: 625, alt: 'Friends activity screen', title: 'Friends Activity', subtitle: 'Accountability Feed' },
  { src: friendsProfileMockup, width: 317, height: 625, alt: 'Friend’s profile screen', title: 'Friends Profile', subtitle: 'Routine Sharing' },
  { src: settingsMockup, width: 784, height: 1586, alt: 'Settings screen', title: 'Settings', subtitle: 'Preferences & Splits' },
].map((s) => ({ ...s, caption: `${s.title} · ${s.subtitle}` }));

const RANKS = [
  { src: rankIron, name: 'Iron' },
  { src: rankBronze, name: 'Bronze' },
  { src: rankSilver, name: 'Silver' },
  { src: rankGold, name: 'Gold' },
  { src: rankDiamond, name: 'Diamond' },
  { src: rankRizenElite, name: 'Rizen Elite' },
];

const BADGES = [
  { src: badgeFirstStep, name: 'First Step', desc: 'First Workout Completed' },
  { src: badgeMomentum, name: 'Momentum', desc: '7-Day Streak' },
  { src: badgeUnbreakable, name: 'Unbreakable', desc: '30-Day Streak' },
  { src: badgeRecordBreaker, name: 'Record Breaker', desc: 'First Personal Record' },
  { src: badgeProgressMachine, name: 'Progress Machine', desc: 'Achieve 10 PRs' },
  { src: badgeConsistentPerformer, name: 'Consistent Performer', desc: 'Complete 4 weeks of a plan' },
];

const BRAND_COLORS = [
  { role: 'Primary', hex: '#C8FF3D', bg: '#C8FF3D', dark: true },
  { role: 'Streak', hex: '#FF6B35', bg: 'linear-gradient(90deg, #FF6B35, #FF8C42)', dark: false },
  { role: 'Danger', hex: '#FF4D6D', bg: '#FF4D6D', dark: false },
];

const NEUTRALS = [
  { token: 'bg/page', hex: '#0B0F1A' },
  { token: 'bg/surface', hex: '#161B2A' },
  { token: 'bg/raised', hex: '#1F2638' },
  { token: 'border/stroke', hex: '#2A3142' },
  { token: 'text/tertiary', hex: '#5A637B' },
  { token: 'text/secondary', hex: '#9CA3AF' },
  { token: 'text/primary', hex: '#FFFFFF' },
];

const PHASE_2 = [
  {
    title: 'Community',
    desc: 'Build engagement through group challenges, creator workout plans and community features.',
  },
  {
    title: 'Advanced Analytics',
    desc: 'Offer deeper performance, recovery and health insights as a potential premium feature.',
  },
  {
    title: 'Online Coaching Marketplace',
    desc: 'Connect users with certified trainers and explore a booking/commission model.',
  },
  {
    title: 'AI Workout Assistance',
    desc: "AI assistance could also become part of a future subscription, using the user's existing workout and progress data to provide personalised guidance.",
  },
];

const toLightbox = (m: MediaItem): LightboxMedia => ({ src: m.src, alt: m.alt, caption: m.caption });

/** Rank emblems and achievement badges, each opening full size. */
const EmblemGrid: React.FC<{
  items: { src: string; name: string; desc?: string }[];
  size: string;
  onOpen: (index: number) => void;
  /** Off when the artwork already carries the name (the rank emblems). */
  showNames?: boolean;
}> = ({ items, size, onOpen, showNames = true }) => (
  <ul className="val-hud-panel grid grid-cols-3 md:grid-cols-6 gap-x-2 gap-y-6 px-3 py-6 sm:px-5">
    {items.map((item, i) => (
      <li key={item.name}>
        <button
          type="button"
          onClick={() => onOpen(i)}
          aria-label={`View full size: ${item.name}`}
          className="group flex w-full flex-col items-center gap-2 text-center cursor-zoom-in"
        >
          <img
            src={item.src}
            alt=""
            loading="lazy"
            decoding="async"
            className={`${size} object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)] transition-transform duration-300 group-hover:-translate-y-1`}
          />
          {showNames && (
            <span className="font-val-display text-[15px] sm:text-[16px] font-semibold uppercase tracking-[0.04em] leading-tight text-white">
              {item.name}
            </span>
          )}
          {item.desc && <span className="font-val-label text-[12px] sm:text-[13px] leading-snug text-slate-400">{item.desc}</span>}
        </button>
      </li>
    ))}
  </ul>
);

/** Rizen's own colour, type and component foundations. */
const RizenDesignSystem: React.FC<{ onOpenBottomNav: () => void }> = ({ onOpenBottomNav }) => (
  <div className="flex flex-col gap-10">
    <div className="flex flex-col gap-4">
      <SubHeading>Color</SubHeading>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {BRAND_COLORS.map((c) => (
          <div
            key={c.role}
            className={`h-24 sm:h-32 p-3 sm:p-4 flex flex-col justify-between ${c.dark ? 'text-black' : 'text-white'}`}
            style={{ background: c.bg }}
          >
            <span className="font-val-display text-[13px] sm:text-[14px] font-semibold tracking-[0.1em] uppercase">{c.role}</span>
            <span className="font-val-display text-[19px] sm:text-[26px] font-bold leading-none">{c.hex}</span>
          </div>
        ))}
      </div>
      <div className="val-hud-panel">
        <div className="flex items-baseline justify-between border-b border-white/10 px-4 py-3 sm:px-5">
          <span className="font-val-display text-[15px] font-semibold tracking-[0.1em] uppercase text-[#ECE8B1]">Neutrals</span>
          <span className="font-val-label text-xs text-slate-400">{NEUTRALS.length}</span>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 sm:divide-x divide-white/10">
          {[NEUTRALS.slice(0, 4), NEUTRALS.slice(4)].map((col, c) => (
            <li key={c} className="divide-y divide-white/10 px-4 sm:px-5">
              {col.map((n) => (
                <div key={n.token} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 shrink-0 border border-white/30" style={{ backgroundColor: n.hex }} aria-hidden="true" />
                    <span className="text-[15px] text-slate-100 truncate">{n.token}</span>
                  </span>
                  <span className="font-val-label text-[14px] text-slate-300 shrink-0">{n.hex}</span>
                </div>
              ))}
            </li>
          ))}
        </ul>
      </div>
    </div>

    <div className="flex flex-col gap-4">
      <SubHeading>Typography</SubHeading>
      <div className="val-hud-panel flex items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <span className="font-val-display text-[15px] font-semibold tracking-[0.1em] uppercase text-[#ECE8B1]">Typeface</span>
        <span className="text-[28px] sm:text-[34px] font-bold tracking-tight text-white" style={{ fontFamily: "'Inter', sans-serif" }}>
          Inter
        </span>
      </div>
    </div>

    <div className="flex flex-col gap-4">
      <SubHeading>Components</SubHeading>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Rizen's own buttons, shown as designed (rounded, neon on dark). */}
        <div className="val-hud-panel flex flex-col">
          <div className="border-b border-white/10 px-4 py-3 sm:px-5">
            <span className="font-val-display text-[15px] font-semibold tracking-[0.1em] uppercase text-[#ECE8B1]">Buttons & states</span>
          </div>
          <div className="flex flex-col gap-4 px-4 py-5 sm:px-5" style={{ fontFamily: "'Inter', sans-serif" }}>
            <div className="flex items-center gap-4">
              <span className="w-40 py-3 rounded-xl bg-[#C8FF3D] text-black font-bold text-[14px] text-center">Start Workout</span>
              <span className="font-val-label text-[14px] text-slate-300">Primary</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="w-40 py-3 rounded-xl bg-[#161B2A] border border-[#2A3142] text-[#9CA3AF] opacity-70 font-bold text-[14px] text-center">
                Start Workout
              </span>
              <span className="font-val-label text-[14px] text-slate-300">Disabled</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="w-11 h-11 rounded-full bg-[#C8FF3D] text-black flex items-center justify-center">
                <Plus size={20} strokeWidth={3} aria-hidden="true" />
              </span>
              <span className="font-val-label text-[14px] text-slate-300">Create Plan</span>
            </div>
          </div>
        </div>

        <div className="val-hud-panel flex flex-col">
          <div className="flex items-baseline justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
            <span className="font-val-display text-[15px] font-semibold tracking-[0.1em] uppercase text-[#ECE8B1]">Bottom navigation</span>
            <span className="font-val-label text-xs text-slate-400">From the IA, 5 destinations</span>
          </div>
          <button
            type="button"
            onClick={onOpenBottomNav}
            aria-label="View full size: bottom navigation"
            className="flex flex-1 items-center justify-center px-4 py-8 cursor-zoom-in group"
          >
            <img
              src={MEDIA.bottomNav.src}
              alt={MEDIA.bottomNav.alt}
              width={MEDIA.bottomNav.width}
              height={MEDIA.bottomNav.height}
              loading="lazy"
              decoding="async"
              className="w-full max-w-md object-contain transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </button>
        </div>
      </div>
    </div>
  </div>
);

export const RizenCaseStudy: React.FC = () => {
  const [box, setBox] = useState<{ items: LightboxMedia[]; index: number } | null>(null);
  const openOne = (m: MediaItem) => setBox({ items: [toLightbox(m)], index: 0 });
  const openSet = (list: MediaItem[]) => (index: number) => setBox({ items: list.map(toLightbox), index });
  const openEmblems = (list: { src: string; name: string; desc?: string }[], kind: string) => (index: number) =>
    setBox({
      items: list.map((e) => ({ src: e.src, alt: e.name, caption: `${kind}: ${e.name}${e.desc ? ` (${e.desc})` : ''}` })),
      index,
    });

  const pdProjects = personas['product-designer'].projects;
  const idx = pdProjects.findIndex((p) => p.id === 'rizen');
  const next = pdProjects[(idx + 1) % pdProjects.length];

  return (
    <CaseStudyPage title="Rizen" roleLabel={ROLE} sections={SECTIONS}>
      <CaseStudyHero
        category="Mobile App · Fitness & Habit Formation"
        title="Rizen"
        subtitle="Fitness Journey Companion to achieve fitness goals."
        media={<MediaFrame item={MEDIA.hero} onOpen={openOne} featured video />}
        loadout={LOADOUT}
      />

      <CsSection id="outcome" title="Outcome">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] gap-8 md:gap-10 items-center">
          <div className="w-full max-w-[260px] sm:max-w-[300px] mx-auto md:mx-0">
            <MediaFrame item={MEDIA.prototype} onOpen={openOne} video frameClassName="rounded-[40px]" />
          </div>
          <div className="flex flex-col gap-6">
            <Prose>
              <p>Rizen evolved from a simple workout-tracking idea into a fitness companion built around</p>
            </Prose>
            <ul className="grid grid-cols-2 border border-white/20" aria-label="Rizen’s four pillars">
              {['Plan', 'Workout', 'Progress', 'Accountability'].map((p, i) => (
                <li
                  key={p}
                  className={`flex items-center justify-center h-14 px-2 font-val-display text-[18px] sm:text-[20px] font-semibold uppercase tracking-[0.04em] text-[#ECE8B1] bg-white/[0.04] border-white/20 ${
                    i % 2 === 1 ? 'border-l' : ''
                  } ${i >= 2 ? 'border-t' : ''}`}
                >
                  {p}
                </li>
              ))}
            </ul>
            <Prose>
              <p>
                The final product brought together workout plans, workout tracking, progress, social features and
                gamification in one mobile experience.
              </p>
            </Prose>
          </div>
        </div>
      </CsSection>

      <CsSection id="context" title="Context">
        <Prose>
          <p>
            Rizen is a fitness companion that helps people stay committed through workout planning, progress tracking
            and social accountability. I worked on it as part of my PG UX Austin course, starting with the question: how
            might we help people stay committed to their fitness goals? The challenge was to move beyond workout tracking
            and help users return after missing a workout. The problem wasn’t starting. It was restarting.
          </p>
        </Prose>
      </CsSection>

      <CsSection id="role" title="My role & scope">
        <Prose>
          <p>
            I worked across the workout experience, social and accountability features, gamification and visual
            direction, and contributed to the information architecture, user flows and high-fidelity UI. I also owned
            the MVP product thinking, including workout sharing and the XP, rank, streak and achievement system.
          </p>
        </Prose>
      </CsSection>

      <CsSection id="decisions" title="Key design decisions">
        <div className="flex flex-col gap-16">
          <Decision n={1} id="decision-1" title="Scoping the MVP with Must Have vs Nice to Have">
            <Prose>
              <p>
                We had a list of good ideas and one month to design them. The ideas on the table included workout
                tracking, progress, social features, gamification, public leaderboards, AI workout assistance and
                trainer booking.
              </p>
              <p>I took the scope to the team using a Must Have vs Nice to Have approach. We kept four must-haves, each with a clear scope:</p>
            </Prose>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MUST_HAVES.map((m) => (
                <InfoCard key={m.title} tag={<Tag tone="gold">Must have</Tag>} title={m.title}>
                  {m.desc}
                </InfoCard>
              ))}
            </div>
            <Prose>
              <p>We deferred AI workout assistance to a future subscription tier and trainer booking until retention was validated:</p>
            </Prose>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DEFERRED.map((d) => (
                <InfoCard key={d.title} tag={<Tag>{d.tag}</Tag>} title={d.title}>
                  {d.desc}
                </InfoCard>
              ))}
            </div>
            <Outcome shipped={false}>
              A focused four-area MVP gave every deferred idea a stated reason. The team designed against one agreed
              scope, and the deferred ideas became the Phase 2 plan at the end of this page.
            </Outcome>
          </Decision>

          <Decision n={2} id="decision-2" title="Replacing public leaderboards with friends-only accountability">
            <Prose>
              <p>
                The biggest cut was public leaderboards. Our first plan leaned on competition, but competition can motivate some people and make others feel
                they’re behind. The initial plan was workout tracking and gamification with ranks and public
                leaderboards.
              </p>
              <p>
                After our survey and 5 interviews, we saw that users preferred competing with friends over everyone. I
                proposed refining the MVP around that. Instead of ranking users against a country or the world, I built
                the social layer around friends: an activity feed, profiles and group rankings, plus shareable routines
                for friends or clients. Public leaderboards were removed to prevent comparison anxiety.
              </p>
            </Prose>
            <Quote>My friend is working out. I should probably show up too.</Quote>
            <PhoneStage items={SOCIAL_SHOTS} onOpen={openSet(SOCIAL_SHOTS)} />
            <Outcome shipped={false}>
              The social experience centers on people the user already knows. Public leaderboards left the MVP, and the
              friends feed and routine sharing became must-haves.
            </Outcome>
          </Decision>

          <Decision n={3} id="decision-3" title="Giving each part of gamification a different job">
            <Prose>
              <p>
                Gamification can make progress feel rewarding or make an app feel like a game, and I wanted the first
                without the second. Gamification began as ranks and public leaderboards. Without public competition, it needed other ways to keep people motivated.
              </p>
              <p>
                I gave each part its own purpose: XP shows progress, ranks show long-term progression, streaks celebrate
                consistency and achievements mark smaller milestones. I chose familiar rank names because our research
                was with Indian users who already knew similar progression systems from games.
              </p>
            </Prose>
            <SubHeading>Rank progression</SubHeading>
            <EmblemGrid items={RANKS} size="w-[84px] h-[84px] sm:w-28 sm:h-28" showNames={false} onOpen={openEmblems(RANKS, 'Rank Badge')} />
            <SubHeading>Achievement badges</SubHeading>
            <EmblemGrid items={BADGES} size="w-16 h-16 sm:w-20 sm:h-20" onOpen={openEmblems(BADGES, 'Achievement Badge')} />
            <Outcome shipped={false}>
              The system includes XP, rank tiers, streaks and six badges: First Step, Momentum, Unbreakable, Record
              Breaker, Progress Machine and Consistent Performer. Streaks and early badges are designed to reward
              returning, which supports the restarting problem.
            </Outcome>
          </Decision>

          <Decision n={4} id="decision-4" title="Separating planning from doing">
            <Prose>
              <p>
                Planning a workout and doing one are different jobs. When planning, users browse, customise and decide.
                When training, they only need to focus on the session. The fitness apps I looked at put planning and
                recording in the same place.
              </p>
              <p>I separated Workout Plans from Record Workout so each could be designed for one purpose.</p>
            </Prose>
            <PhoneStage items={PLAN_SHOTS} onOpen={openSet(PLAN_SHOTS)} />
            <Outcome shipped={false}>
              Planning has room to browse and customise, and recording keeps the screen on the session — two focused
              experiences instead of one crowded one.
            </Outcome>
          </Decision>

          <article id="wireframes" className="scroll-mt-32 lg:scroll-mt-20 flex flex-col gap-6 pt-6">
            <h3 className="font-val-display font-semibold text-[26px] sm:text-[30px] leading-[1.05] text-white">
              Wireframes: Translating Scope into Structure
            </h3>
            <Prose>
              <p>
                With the MVP scope and these decisions locked, we mapped out user flows and explored low-fidelity wireframes to test layout
                clarity, screen density, and navigation hierarchy before committing to visual fidelity.
              </p>
            </Prose>
            <Carousel
              label="Wireframes"
              items={WIREFRAMES}
              onOpen={openSet(WIREFRAMES)}
              light
              tileClassName="w-[44%] sm:w-[30%] md:w-[23%]"
            />
          </article>

          <Decision n={5} id="decision-5" title="Moving from blue and purple to neon green">
            <Prose>
              <p>
                Our first visual direction felt too similar to existing fitness apps. When planning colours, we generated
                AI design explorations, and they came out in blue and purple.
              </p>
              <p>
                I moved to neon green (<strong>#C8FF3D</strong>) on a dark base (<strong>#0B0F1A</strong>), with an
                orange streak accent (<strong>#FF6B35</strong>), for a more energetic and distinctive identity. I created
                the initial system covering colour, typography, buttons, cards, spacing and icons, and chose Inter for its
                readability across workout data, social content and gamification.
              </p>
            </Prose>
            <RizenDesignSystem onOpenBottomNav={() => openOne(MEDIA.bottomNav)} />
            <Outcome shipped={false}>
              The team had one consistent foundation for the high-fidelity screens. Establishing a distinctive identity,
              with Hi-Fi screens built on one shared system.
            </Outcome>
          </Decision>
        </div>
      </CsSection>

      <CsSection id="screens" title="High-fidelity screens">
        <Carousel
          label="High-fidelity screens"
          items={HIFI_SCREENS}
          onOpen={openSet(HIFI_SCREENS)}
          tileClassName="w-[58%] sm:w-[38%] md:w-[31%]"
        />
      </CsSection>

      <CsSection id="next" title="What’s next for Rizen">
        <Prose>
          <p>
            Once the MVP was defined, I also explored opportunities to make Rizen a sustainable business beyond basic
            workout tracking.
          </p>
          <p>
            The <strong>Phase 2</strong> ideas focused on revenue and growth opportunities:
          </p>
        </Prose>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {PHASE_2.map((p) => (
            <InfoCard key={p.title} title={p.title}>
              {p.desc}
            </InfoCard>
          ))}
        </div>
      </CsSection>

      <CaseStudyEnd next={next} roleLabel={ROLE} />

      <ImageLightboxModal
        images={box?.items ?? null}
        initialIndex={box?.index ?? 0}
        isOpen={box !== null}
        onClose={() => setBox(null)}
      />
    </CaseStudyPage>
  );
};

export default RizenCaseStudy;
