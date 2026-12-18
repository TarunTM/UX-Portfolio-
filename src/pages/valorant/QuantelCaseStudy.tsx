import React, { useState } from 'react';
import ImageLightboxModal, { type LightboxImage } from '../../components/ImageLightboxModal';
import SpinningCounter from '../../components/SpinningCounter';
import {
  CaseStudyEnd,
  CaseStudyHero,
  CaseStudyPage,
  CsSection,
  Decision,
  Learnings,
  MediaFrame,
  Outcome,
  Prose,
  StatPanel,
  SubHeading,
  Tag,
  type CaseStudySection,
  type Learning,
  type LoadoutItem,
  type MediaItem,
} from '../../components/valorant/case-study/CaseStudyKit';
import { personas } from '../../data/portfolioData';

import heroQuantel from '../../assets/Quantel Img/Quantel hero.webp';
import assetsQuantel from '../../assets/Quantel Img/Assets Quantel.webp';
import lightmodeDashboard from '../../assets/Quantel Img/Quantel LightMode Dashboard.webp';
import capital1Quantel from '../../assets/Quantel Img/Capital 1.webp';
import capital2Quantel from '../../assets/Quantel Img/Capital 2.webp';
import adviseQuantel from '../../assets/Quantel Img/Advice.webp';
import referralQuantel from '../../assets/Quantel Img/Quantel referal Screen.webp';

const ROLE = 'Product Designer';

const SECTIONS: CaseStudySection[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'context', label: 'Context' },
  { id: 'decisions', label: 'Key Decisions' },
  { id: 'decision-1', label: 'Decision 1', nested: true },
  { id: 'decision-2', label: 'Decision 2', nested: true },
  { id: 'decision-3', label: 'Decision 3', nested: true },
  { id: 'concept', label: 'Concept' },
  { id: 'results', label: 'Results' },
  { id: 'learnings', label: 'Learnings' },
];

const LOADOUT: LoadoutItem[] = [
  { label: 'My role', values: ['UI/UX Intern', '@The Social Slate'] },
  {
    label: 'What I did',
    values: ['Production UI Screens', 'Mobile Adaptation', 'Design System Tokens', 'Prototyping'],
  },
  { label: 'Team', values: ['Me', 'Design Lead', 'Agency Lead', 'Project Manager', '6 Engineers'] },
  { label: 'Timeline', values: ['3 Months'] },
  { label: 'Tools', values: ['Figma', 'FigJam', 'Jira', 'Asana', 'Google Meet'] },
];

const MEDIA = {
  hero: { src: heroQuantel, width: 1722, height: 1147, alt: 'Quantel AI on a laptop and a phone', caption: undefined },
  lightDashboard: {
    src: lightmodeDashboard,
    width: 1920,
    height: 1112,
    alt: 'Quantel dashboard in light mode',
    caption: 'Production light-mode dashboard',
  },
  capital1: { src: capital1Quantel, width: 3840, height: 2160, alt: 'Quantel Capital mobile flow, part 1' },
  capital2: { src: capital2Quantel, width: 3840, height: 2160, alt: 'Quantel Capital mobile flow, part 2' },
  advise: { src: adviseQuantel, width: 3840, height: 2160, alt: 'Quantel Advise mobile flow' },
  assets: {
    src: assetsQuantel,
    width: 1920,
    height: 1024,
    alt: 'Quantel Assets dashboard',
    caption: 'Account value, health status and the path to Advise',
  },
  referral: {
    src: referralQuantel,
    width: 3840,
    height: 2280,
    alt: 'Quantel Points and Rewards concept screen',
    caption: 'Points & Rewards concept. Every value on screen is a placeholder.',
  },
} satisfies Record<string, MediaItem>;

interface ColorVariable {
  name: string;
  hex: string;
}

const VARIABLE_GROUPS: { title: string; variables: ColorVariable[] }[][] = [
  [
    {
      title: 'Surface',
      variables: [
        { name: 'BG - Primary', hex: '#F5F6F6' },
        { name: 'Comp Surface - Primary', hex: '#FFFFFF' },
      ],
    },
    {
      title: 'Stroke',
      variables: [
        { name: 'Stroke', hex: '#DFE5ED' },
        { name: 'Stroke - Light', hex: '#EBEDF0' },
      ],
    },
    {
      title: 'CTA / Link',
      variables: [
        { name: 'Brand - Primary', hex: '#3549EE' },
        { name: 'Brand - Secondary', hex: '#6270D9' },
      ],
    },
  ],
  [
    {
      title: 'Text',
      variables: [
        { name: 'Text - Primary', hex: '#111B21' },
        { name: 'Text - Secondary', hex: '#26353D' },
        { name: 'Text - Tertiary', hex: '#6C7D87' },
        { name: 'Sub-Text', hex: '#53646E' },
        { name: 'Inactive Nav Text', hex: '#71717A' },
        { name: 'Placeholder Search Text', hex: '#A49F9F' },
      ],
    },
  ],
];

const LEARNINGS: Learning[] = [
  {
    id: 'role-based-tokens',
    title: 'Role-based tokens made the light mode possible.',
    description:
      'Organizing color strictly by surface, text, stroke, and brand allowed the entire dashboard to switch themes without modifying a single line of component structure or layout code.',
  },
  {
    id: 'check-contrast',
    title: 'Check contrast while building.',
    description:
      'The lighter text colors sit near the WCAG AA limit. Testing contrast ratios early and continuously as I design is a crucial habit I have integrated into my ongoing workflow.',
  },
];

/** The 12 light-mode color variables, grouped by role, as swatch lists. */
const LightModeVariables: React.FC = () => (
  <div className="flex flex-col gap-4">
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <SubHeading>Variables for light mode</SubHeading>
      <span className="font-val-label text-sm text-slate-400">12 variables</span>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
      {VARIABLE_GROUPS.map((column, c) => (
        <div key={c} className="flex flex-col gap-4">
          {column.map((group) => (
            <div key={group.title} className="val-hud-panel p-4 sm:p-5">
              <div className="flex items-baseline justify-between border-b border-white/10 pb-2.5">
                <span className="font-val-display text-[15px] font-semibold tracking-[0.1em] uppercase text-[#ECE8B1]">
                  {group.title}
                </span>
                <span className="font-val-label text-xs text-slate-400">{group.variables.length}</span>
              </div>
              <ul className="divide-y divide-white/10">
                {group.variables.map((v) => (
                  <li key={v.name} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-6 h-6 shrink-0 border border-white/30"
                        style={{ backgroundColor: v.hex }}
                        aria-hidden="true"
                      />
                      <span className="text-[15px] text-slate-100 truncate">{v.name}</span>
                    </span>
                    <span className="font-val-label text-[14px] text-slate-300 shrink-0">{v.hex}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}
    </div>
  </div>
);

export const QuantelCaseStudy: React.FC = () => {
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null);
  const open = (item: MediaItem) => setLightbox({ src: item.src, alt: item.alt, caption: item.caption });

  const pdProjects = personas['product-designer'].projects;
  const idx = pdProjects.findIndex((p) => p.id === 'quantel-ai');
  const next = pdProjects[(idx + 1) % pdProjects.length];

  return (
    <CaseStudyPage title="Quantel AI" roleLabel={ROLE} sections={SECTIONS}>
      <CaseStudyHero
        category="Web app · Mobile app · Fintech"
        title="Quantel AI"
        subtitle="AI-powered wealth management platform"
        media={<MediaFrame item={MEDIA.hero} onOpen={open} featured eager />}
        loadout={LOADOUT}
      />

      <CsSection id="context" title="Context">
        <Prose>
          <p>
            Quantel AI brings investing, financial advice and AI market insights into one experience. I joined after
            the product direction and design system were set, so every decision had to work inside the existing
            system. My job was to design new production screens and adapt web experiences for mobile.
          </p>
        </Prose>
      </CsSection>

      <CsSection id="decisions" title="Key design decisions">
        <div className="flex flex-col gap-16">
          <Decision n={1} id="decision-1" title="Adapting the dashboard to light mode without redesigning it">
            <Prose>
              <p>
                Quantel was designed dark-first, and late in the project the founder asked for a light-mode dashboard.
                Until then, the dashboard existed only in dark mode.
              </p>
              <p>
                I kept the components, layout and hierarchy and changed only color. I built variables for light mode
                organized by role, so the dashboard could keep its structure.
              </p>
            </Prose>
            <MediaFrame item={MEDIA.lightDashboard} onOpen={open} />
            <LightModeVariables />
            <Prose>
              <p>
                Near-black text on white and <strong>#F5F6F6</strong> surfaces, white cards separated by a light
                stroke, and the brand blue holding <strong>6.3:1</strong> behind white button labels.
              </p>
            </Prose>
            <Outcome>The light-mode dashboard shipped.</Outcome>
          </Decision>

          <Decision n={2} id="decision-2" title="Bringing Capital and Advise to mobile without changing the flows">
            <Prose>
              <p>Both flows already worked on web, and mobile needed the same journeys on a much smaller screen.</p>
              <p>
                My design lead’s direction was to keep the flows and adapt the interface, so I translated instead of
                redesigning. In Capital, each question gets its own screen with a step counter and one primary button.
                In Advise, plans sit in stacked cards with a Recommended tag, and quarterly sessions in a list with
                report downloads.
              </p>
            </Prose>
            <SubHeading>Quantel Capital flow</SubHeading>
            <MediaFrame item={MEDIA.capital1} onOpen={open} />
            <MediaFrame item={MEDIA.capital2} onOpen={open} />
            <SubHeading>Quantel Advise flow</SubHeading>
            <MediaFrame item={MEDIA.advise} onOpen={open} />
            <Prose>
              <p>Both flows run on mobile with the same components and visual language as web.</p>
            </Prose>
            <Outcome>Both mobile flows shipped.</Outcome>
          </Decision>

          <Decision n={3} id="decision-3" title="Turning a portfolio status view into a path to Quantel Advise">
            <Prose>
              <p>
                Users can link investment accounts from other platforms, and the page had to do more than mirror what
                they could already see there. Previously, their portfolio lived on other platforms, with no view of how
                healthy it was or what to improve.
              </p>
              <p>
                The brief asked for a status view that leads into Quantel Advise. I put the account value, a health
                status and six ratings at the top, a “Schedule a free call” bar attached to that status, then the
                performance chart, an overall score and insights on what could improve with Quantel.
              </p>
            </Prose>
            <MediaFrame item={MEDIA.assets} onOpen={open} />
            <Prose>
              <p>A user sees how their portfolio is doing and the next step in the same glance.</p>
            </Prose>
            <Outcome>The Assets Dashboard shipped.</Outcome>
          </Decision>
        </div>
      </CsSection>

      <CsSection id="concept" title="Concept: Points & Rewards" tag={<Tag>Exploration, not shipped</Tag>}>
        <Prose>
          <p>
            A first draft the team discussed in a meeting, showing total, earned, redeemed and expiring points, featured
            rewards and ways to earn. The number of points and the rewards were never confirmed, so every value on
            screen is a placeholder.
          </p>
        </Prose>
        <MediaFrame item={MEDIA.referral} onOpen={open} />
      </CsSection>

      <CsSection id="results" title="Quantel’s results after launch">
        <StatPanel
          value={<SpinningCounter value={50} suffix="%+" duration={1400} />}
          statement="50%+ returns over 18 months across Quantel portfolios."
          note="These reflect Quantel’s investment models and the platform as a whole, not my screens alone."
          source="Quantel’s public YouTube video"
        />
      </CsSection>

      <CsSection id="learnings" title="What I learnt">
        <Learnings items={LEARNINGS} />
      </CsSection>

      <CaseStudyEnd next={next} roleLabel={ROLE} />

      <ImageLightboxModal image={lightbox} onClose={() => setLightbox(null)} />
    </CaseStudyPage>
  );
};

export default QuantelCaseStudy;
