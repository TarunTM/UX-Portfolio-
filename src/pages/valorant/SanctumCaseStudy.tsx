import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import ImageLightboxModal, { type LightboxMedia } from '../../components/ImageLightboxModal';
import SpinningCounter from '../../components/SpinningCounter';
import { valAudio } from '../../lib/valorantAudio';
import {
  CaseStudyEnd,
  CaseStudyHero,
  CaseStudyPage,
  Carousel,
  CsSection,
  Decision,
  Learnings,
  MediaFrame,
  Outcome,
  Prose,
  StateLabel,
  SubHeading,
  type CarouselItem,
  type CaseStudySection,
  type Learning,
  type LoadoutItem,
  type MediaItem,
} from '../../components/valorant/case-study/CaseStudyKit';
import { personas } from '../../data/portfolioData';

import heroVideo from '../../assets/Sanctum Img:Video/Hero Video.webm';
import homeSanctum from '../../assets/Sanctum Img:Video/Home Sanctum.webp';
import juhuSanctum from '../../assets/Sanctum Img:Video/Juhu Sanctum.webp';
import andheriOldSanctum from '../../assets/Sanctum Img:Video/Andheri Page old.webp';
import groupxSanctum from '../../assets/Sanctum Img:Video/GroupX Sanctum.webp';
import trainingScrollVideo from '../../assets/Sanctum Img:Video/Training Scroll video.webm';
import trainingRecoveryIterationVideo from '../../assets/Sanctum Img:Video/Training Recovery Iteration.webm';
import recoveryIteration2Img from '../../assets/Sanctum Img:Video/Recovery iteration 2.webp';
import recoveryIteration3Img from '../../assets/Sanctum Img:Video/Recovery iteration 3.webp';

/*
 * The classic Sanctum case study in the agent-select style. Every word on the
 * page (headings, copy, labels, captions, alt text) is the classic page's.
 */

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
  { id: 'constraints', label: 'Constraints' },
  { id: 'learnings', label: 'Learnings' },
];

const LOADOUT: LoadoutItem[] = [
  { label: 'MY ROLE', values: ['UI/UX Designer', '@The Social Slate'] },
  { label: 'WHAT I DID', values: ['Product Design,', 'Product Thinking,', 'Prototyping,', 'Product Development'] },
  { label: 'TEAM', values: ['Me', '2 Designers', 'Brand Manager', 'Agency Lead'] },
  { label: 'TIMELINE', values: ['3 Months'] },
  { label: 'TOOLS', values: ['Figma', 'FigJam', 'Wix Studio', 'Google Meet', 'Asana'] },
];

/** Media, with the classic page's alt text and full-view captions. */
const MEDIA = {
  hero: { src: heroVideo, width: 1200, height: 622, alt: 'Sanctum — Hero Video', lightbox: 'Sanctum — Hero Video' },
  andheri: {
    src: andheriOldSanctum,
    width: 3840,
    height: 2556,
    alt: 'Sanctum Club Page - Before (Andheri)',
    lightbox: 'Initial Club Page (Andheri)',
  },
  juhu: {
    src: juhuSanctum,
    width: 3840,
    height: 2556,
    alt: 'Sanctum Redesigned Club Page with Direct Actions - After (Juhu)',
    lightbox: 'Redesigned Club Page with Direct Actions (Juhu)',
  },
  groupx: {
    src: groupxSanctum,
    width: 3388,
    height: 1758,
    alt: 'Sanctum GroupX Class Experience with Location Filtering',
    lightbox: 'GroupX Class Experience with Location Filtering',
  },
  trainingScroll: {
    src: trainingScrollVideo,
    width: 1200,
    height: 676,
    alt: 'Final: names only, revealed on scroll',
    lightbox: 'Sanctum — Final: Revealed on scroll',
  },
} satisfies Record<string, MediaItem & { lightbox: string }>;

const OUTCOME_SLIDES = [
  { img: homeSanctum, alt: 'Sanctum Home Page', title: 'Home Experience' },
  { img: juhuSanctum, alt: 'Sanctum Juhu Club Page', title: 'Club Location Page' },
  { img: groupxSanctum, alt: 'Sanctum GroupX Classes', title: 'GroupX Experience' },
];

const ITERATIONS: CarouselItem[] = [
  {
    video: true,
    src: trainingRecoveryIterationVideo,
    width: 1200,
    height: 784,
    alt: 'Sanctum Training and Recovery - Image cards for every service',
    title: 'Image cards for every service',
    caption: 'Image cards for every service',
  },
  {
    src: recoveryIteration2Img,
    width: 1440,
    height: 842,
    alt: 'Sanctum Training and Recovery - Card grid with icon and description',
    title: 'Card grid with icon and description',
    caption: 'Card grid with icon and description',
  },
  {
    src: recoveryIteration3Img,
    width: 1440,
    height: 828,
    alt: 'Sanctum Training and Recovery - Same grid, borders instead of gaps',
    title: 'Same grid, borders instead of gaps',
    caption: 'Same grid, borders instead of gaps',
  },
];

const CONSTRAINTS: Learning[] = [
  {
    id: 'wix-limitations',
    title: 'Wix limitations',
    description:
      'Parts of the experience relied on Wix Forms, Wix Bookings, and native Wix components, which limited customisation in certain areas.',
  },
  {
    id: 'timeline',
    title: 'Timeline',
    description:
      'The website was developed in phases, with each phase working against its own timeline and delivery requirements.',
  },
];

const LEARNINGS: Learning[] = [
  {
    id: 'design-for-outcomes',
    title: 'Design for outcomes, not just aesthetics.',
    description:
      'The 3× increase in enquiries showed me that a small, practical UX improvement can matter more than a visually perfect solution. Sometimes aesthetics can be compromised when it leads to better conversion.',
  },
  {
    id: 'design-with-implementation',
    title: 'Design with implementation in mind.',
    description:
      'Working with a tight timeline taught me to consider the development process while designing. Using responsive, pre-built Wix components where appropriate helped speed up implementation without compromising the overall experience.',
  },
];

/** A box drawn over a screenshot to point at one area (position in % of the frame). */
const Highlight: React.FC<{ className: string; delay?: number }> = ({ className, delay = 0 }) => (
  <motion.span
    initial={{ opacity: 0, scale: 0.97 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
    className={`absolute border-2 border-[#FF4655] bg-[#FF4655]/[0.06] shadow-[0_0_18px_rgba(255,70,85,0.4)] pointer-events-none ${className}`}
    aria-hidden="true"
  />
);

/** The three finished pages, cross-fading every 2 seconds. */
const OutcomeSlideshow: React.FC<{ onOpen: (index: number) => void; active: number; setActive: (i: number) => void }> = ({
  onOpen,
  active,
  setActive,
}) => {
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (reduceMotion) return;
    const timer = setInterval(() => setActive((active + 1) % OUTCOME_SLIDES.length), 2000);
    return () => clearInterval(timer);
  }, [active, reduceMotion, setActive]);

  return (
    <div className="relative w-full aspect-[3388/1758] overflow-hidden border border-white/20 bg-[#0B131C]">
      {OUTCOME_SLIDES.map((slide, i) => (
        <button
          key={slide.title}
          type="button"
          onClick={() => onOpen(i)}
          tabIndex={active === i ? 0 : -1}
          aria-hidden={active !== i}
          aria-label={`View full size: ${slide.alt}`}
          className={`absolute inset-0 cursor-zoom-in transition-opacity duration-700 ease-in-out ${
            active === i ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <img
            src={slide.img}
            alt={slide.alt}
            width={3840}
            height={2556}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-top"
          />
        </button>
      ))}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-2 bg-[#0F1923]/75 backdrop-blur-md border border-white/15">
        {OUTCOME_SLIDES.map((slide, i) => (
          <button
            key={slide.title}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Go to slide ${i + 1}`}
            aria-current={active === i ? 'true' : undefined}
            className={`h-1.5 transition-all duration-300 cursor-pointer ${
              active === i ? 'w-6 bg-[#F5C451]' : 'w-1.5 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

/** Link to the live site; the label changes on hover, as on the classic page. */
const LiveSiteLink: React.FC = () => {
  const [hovered, setHovered] = useState(false);
  return (
    <a
      href="https://www.sanctumclub.co/"
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => {
        setHovered(true);
        valAudio.playHover();
      }}
      onMouseLeave={() => setHovered(false)}
      onClick={() => valAudio.playSelect()}
      className="group flex items-center justify-center gap-2.5 w-full h-14 border border-white/25 bg-white/[0.04] hover:border-[#ECE8B1]/70 hover:bg-white/[0.08] font-val-display text-[18px] font-semibold tracking-[0.08em] uppercase text-[#ECE8B1] transition-colors"
    >
      <span>{hovered ? 'Letss gooo..' : 'See it here'}</span>
      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true" />
    </a>
  );
};

type Box = { items: LightboxMedia[]; index: number; onIndex?: (i: number) => void } | null;

export const SanctumCaseStudy: React.FC = () => {
  const [box, setBox] = useState<Box>(null);
  const [slide, setSlide] = useState(0);

  const openMedia = (m: { src: string; alt: string; lightbox: string }, video = false) =>
    setBox({ items: [{ src: m.src, alt: m.alt, caption: m.lightbox, type: video ? 'video' : 'image' }], index: 0 });
  const openOutcome = (index: number) =>
    setBox({
      items: OUTCOME_SLIDES.map((s) => ({ src: s.img, alt: s.alt, caption: `Sanctum Outcome — ${s.title}` })),
      index,
      onIndex: setSlide,
    });
  const openIteration = (index: number) =>
    setBox({
      items: ITERATIONS.map((it) => ({ src: it.src, alt: it.alt, caption: it.caption, type: it.video ? 'video' : 'image' })),
      index,
    });

  const pdProjects = personas['product-designer'].projects;
  const idx = pdProjects.findIndex((p) => p.id === 'sanctum');
  const next = pdProjects[(idx + 1) % pdProjects.length];

  return (
    <CaseStudyPage title="Sanctum House of Wellness" roleLabel={ROLE} sections={SECTIONS}>
      <CaseStudyHero
        category="Website · Fitness & Wellness"
        title="Sanctum House of Wellness"
        subtitle="A digital experience for a premium fitness & wellness brand"
        media={<MediaFrame item={MEDIA.hero} onOpen={() => openMedia(MEDIA.hero, true)} featured video />}
        loadout={LOADOUT}
      />

      <CsSection id="outcome" title="Outcome">
        <div className="val-hud-panel grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] items-center gap-6 sm:gap-10 p-6 sm:p-8">
          <p className="max-w-[52ch] text-[17px] sm:text-[19px] leading-[1.6] text-slate-300 [&_strong]:font-semibold [&_strong]:text-white">
            <strong>3x WhatsApp and phone enquiries within 3 weeks</strong> of adding direct contact actions to the club
            pages, as reported by the client.
          </p>
          <div className="flex flex-col items-start sm:items-center order-first sm:order-none" title="Click to replay spin">
            <SpinningCounter
              value={3}
              suffix="x"
              className="font-val-display font-bold leading-none text-[#F5C451] text-[80px] sm:text-[104px]"
            />
            <span className="mt-1 font-val-display text-[20px] font-semibold uppercase tracking-[0.08em] text-[#ECE8B1]">
              Inquiries
            </span>
          </div>
        </div>
        <OutcomeSlideshow onOpen={openOutcome} active={slide} setActive={setSlide} />
        <LiveSiteLink />
      </CsSection>

      <CsSection id="context" title="Context">
        <Prose>
          <p>
            Sanctum is a premium fitness and wellness brand with multiple locations across Mumbai. I took the website from
            design through implementation, covering the homepage, all club pages and the GroupX experience. The goals were
            to communicate what Sanctum stands for, help users find the right class and location, and make it easy to
            enquire.
          </p>
        </Prose>
      </CsSection>

      <CsSection id="role" title="My Role & Scope">
        <Prose>
          <p>
            I designed the homepage, club pages and GroupX experience in Figma, then built the final site in Wix Studio,
            using Wix Bookings for class scheduling and reservations.
          </p>
        </Prose>
      </CsSection>

      <CsSection id="decisions" title="Key Design Decisions">
        <div className="flex flex-col gap-16">
          <Decision n={1} id="decision-1" title="Turning contact details into actions">
            <Prose>
              <p>
                Meta Ads began sending people straight to specific club pages. These visitors already had a location in
                mind and wanted to ask a question, call or find the club.
              </p>
              <p>
                The club pages showed the phone number and address as plain text. A visitor had to copy the number, switch
                apps or look up the address themselves.
              </p>
            </Prose>

            <div className="flex flex-col gap-3">
              <StateLabel state="Before">Initial Club Page (Andheri)</StateLabel>
              <MediaFrame
                item={MEDIA.andheri}
                onOpen={() => openMedia(MEDIA.andheri)}
                objectClassName="object-cover object-top"
                overlay={<Highlight className="left-[63.0%] top-[27.2%] w-[20.2%] h-[17.2%]" />}
              />
            </div>

            <Prose>
              <p>
                I redesigned the Andheri, Juhu and Khar pages and turned the key information into three tappable actions:
                WhatsApp, Call and Directions. I made them one-tap on purpose, because visitors from ads were ready to act.
              </p>
              <p>A visitor landing from an ad can message, call or get directions in one tap.</p>
            </Prose>

            <div className="flex flex-col gap-3">
              <StateLabel state="After">Redesigned Club Page with Direct Actions (Juhu)</StateLabel>
              <MediaFrame
                item={MEDIA.juhu}
                onOpen={() => openMedia(MEDIA.juhu)}
                objectClassName="object-cover object-top"
                overlay={<Highlight className="left-[62.8%] top-[28.8%] w-[25.0%] h-[14.4%]" delay={0.2} />}
              />
            </div>

            <figure className="val-hud-panel flex flex-col gap-4 p-6 sm:p-8">
              <figcaption className="font-val-display text-[14px] font-semibold tracking-[0.12em] uppercase text-[#ECE8B1]/80">
                CLIENT REPORT
              </figcaption>
              <blockquote className="border-l-2 border-[#F5C451] pl-4 font-val-display text-[26px] sm:text-[32px] font-semibold leading-[1.1] text-[#ECE8B1]">
                “Roughly 3x WhatsApp and phone enquiries within 3 weeks of the change.”
              </blockquote>
            </figure>
          </Decision>

          <Decision n={2} id="decision-2" title="Putting location into the structure, because the cards couldn’t hold it">
            <Prose>
              <p>
                GroupX runs classes across several locations, so users needed to know which classes were offered where
                before they booked. Wix Bookings offers four preset layouts (Side by Side, Overlapping, Strip, Grid), and
                every one shows the same fields: image, name, short description, days, duration and Book Now. There is no
                field for location, I couldn’t change the image sizes and shapes, and the booking flow was fixed. With no
                location on the cards, a combined list of classes couldn’t say where each class runs.
              </p>
              <p>
                I moved location out of the cards and into the structure of the site. A separate “GroupX near you” page
                has a location filter (All Services, Andheri East, Juhu, Khar), and the same class widget sits on every
                club page, where the page already tells the user the location. I used the Wix Bookings widget instead of a
                custom flow because building one would have been a project in itself, and we had a deadline.
              </p>
            </Prose>
            <MediaFrame
              item={MEDIA.groupx}
              onOpen={() => openMedia(MEDIA.groupx)}
              objectClassName="object-cover object-top"
            />
            <Outcome shipped={false}>
              <p>Users pick a location and see only that location’s classes, then book from the card.</p>
              <p>Location discovery works inside Wix’s fixed layouts, with a booking flow users already know how to use.</p>
            </Outcome>
          </Decision>

          <Decision
            n={3}
            id="decision-3"
            title="Giving Training and Recovery equal weight without overloading the homepage"
          >
            <Prose>
              <p>
                Sanctum is built on two pillars with four services each. Shown in full, the homepage section would turn
                into a feature list before visitors reached the club and class pages. I started by giving every service its
                own image card, then moved to a card grid with an icon, name and description for each item.
              </p>
            </Prose>
            <Carousel
              heading={<SubHeading>Iterations</SubHeading>}
              label="Iterations"
              items={ITERATIONS}
              onOpen={openIteration}
              aspectClassName="aspect-[16/10]"
              objectClassName="object-cover object-top"
              tileClassName="w-[84%] sm:w-[72%] md:w-[62%]"
            />
            <Prose>
              <p>
                I dropped the cards and descriptions. Each pillar became a headline with just its service names, either
                side of one image that shows training and recovery together. The names appear as the user scrolls.
              </p>
            </Prose>
            <MediaFrame item={MEDIA.trainingScroll} onOpen={() => openMedia(MEDIA.trainingScroll, true)} video />
            <Outcome shipped={false}>
              <p>The homepage introduces both pillars with equal weight and an uncluttered first screen.</p>
              <p>
                This became the final direction. It suited the homepage, didn’t explain every detail, and looked premium.
              </p>
            </Outcome>
          </Decision>
        </div>
      </CsSection>

      <CsSection id="constraints" title="Constraints">
        <Learnings items={CONSTRAINTS} />
      </CsSection>

      <CsSection id="learnings" title="What I Learnt">
        <Learnings items={LEARNINGS} />
      </CsSection>

      <CaseStudyEnd next={next} roleLabel={ROLE} />

      <ImageLightboxModal
        images={box?.items ?? null}
        initialIndex={box?.index ?? 0}
        isOpen={box !== null}
        onIndexChange={box?.onIndex}
        onClose={() => setBox(null)}
      />
    </CaseStudyPage>
  );
};

export default SanctumCaseStudy;
