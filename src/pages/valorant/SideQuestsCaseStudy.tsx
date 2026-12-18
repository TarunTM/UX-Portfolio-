import React, { useState } from 'react';
import ImageLightboxModal, { type LightboxMedia } from '../../components/ImageLightboxModal';
import {
  CaseStudyEnd,
  CaseStudyHero,
  CaseStudyPage,
  HexNumber,
  MediaFrame,
  Prose,
  StateLabel,
  type CaseStudySection,
  type MediaItem,
} from '../../components/valorant/case-study/CaseStudyKit';
import { personas } from '../../data/portfolioData';

import nothingCalculatorImg from '../../assets/3.Side Project Large.webp';
import instaReelsPrototype from '../../assets/Insta Reels Prototype.webm';
import beforeFlipkartImg from '../../assets/Before Flipkart checkout.webp';
import afterFlipkartImg from '../../assets/After Flipkart Checkout.webp';

/*
 * The classic Side Quests page in the agent-select style. Every word on the
 * page (headings, copy, labels, captions, alt text) is the classic page's.
 */

const ROLE = 'Product Designer';

const SECTIONS: CaseStudySection[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'flipkart', label: 'Flipkart' },
  { id: 'calculator', label: 'Calculator' },
];

/** Media, with the classic page's alt text and full-view captions. */
const MEDIA = {
  insta: {
    src: instaReelsPrototype,
    width: 816,
    height: 1714,
    alt: 'Instagram Reels prototype',
    lightbox: 'Instagram Reels — Shared Reels Prototype',
  },
  before: {
    src: beforeFlipkartImg,
    width: 1162,
    height: 604,
    alt: 'Flipkart Original Payment Screen - Before',
    lightbox: 'Flipkart Checkout — Before',
  },
  after: {
    src: afterFlipkartImg,
    width: 1159,
    height: 604,
    alt: 'Flipkart Redesigned Payment Screen - After',
    lightbox: 'Flipkart Checkout — After',
  },
  calculator: {
    src: nothingCalculatorImg,
    width: 578,
    height: 1190,
    alt: 'Nothing Calculator UI Exploration',
    lightbox: 'Nothing Calculator UI Exploration',
  },
} satisfies Record<string, MediaItem & { lightbox: string }>;

/** One side quest: its number on the hexagon badge, name and one-line goal. */
const Quest: React.FC<{
  id: string;
  n: number;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}> = ({ id, n, title, subtitle, children }) => (
  <section
    id={id}
    className={`scroll-mt-32 lg:scroll-mt-20 flex flex-col gap-7 ${
      n === 1 ? 'pt-16 sm:pt-20' : 'mt-16 sm:mt-20 pt-16 sm:pt-20 border-t border-white/10'
    }`}
  >
    <header className="flex items-start gap-3 sm:gap-4">
      <span className="mt-1.5 sm:mt-2.5">
        <HexNumber n={n} />
      </span>
      <div className="min-w-0">
        <h2 className="font-val-display font-bold uppercase tracking-[0.02em] leading-none text-[#ECE8B1] text-[34px] sm:text-[44px]">
          <span className="sr-only">{n}. </span>
          {title}
        </h2>
        <p className="mt-2.5 text-[17px] sm:text-[19px] font-medium leading-snug text-white">{subtitle}</p>
      </div>
    </header>
    {children}
  </section>
);

/** "The Problem" / "The Solution" panel; the solution carries the gold edge. */
const Brief: React.FC<{ title: string; solution?: boolean; children: React.ReactNode }> = ({
  title,
  solution = false,
  children,
}) => (
  // Inline: the panel's own border rule outranks a utility class.
  <div
    className="val-hud-panel flex flex-col gap-2.5 p-5 sm:p-6"
    style={solution ? { borderLeft: '2px solid #F5C451' } : undefined}
  >
    <h3 className="font-val-display text-[19px] sm:text-[20px] font-semibold uppercase tracking-[0.06em] text-[#ECE8B1]">
      {title}
    </h3>
    <div className="flex flex-col gap-2 text-[15px] sm:text-[16px] leading-[1.7] text-slate-300 [&_strong]:font-semibold [&_strong]:text-white">
      {children}
    </div>
  </div>
);

export const SideQuestsCaseStudy: React.FC = () => {
  const [box, setBox] = useState<LightboxMedia | null>(null);
  const open = (m: (typeof MEDIA)[keyof typeof MEDIA], video = false) =>
    setBox({ src: m.src, alt: m.alt, caption: m.lightbox, type: video ? 'video' : 'image' });

  const pdProjects = personas['product-designer'].projects;
  const idx = pdProjects.findIndex((p) => p.id === 'side-quests');
  const next = pdProjects[(idx + 1) % pdProjects.length];

  return (
    <CaseStudyPage title="Side Quests" roleLabel={ROLE} sections={SECTIONS}>
      <CaseStudyHero
        category="Design Explorations · UI/UX Experiments · Side Projects"
        title="Side Quests"
        subtitle="A collection of small design explorations, interface experiments, and everyday UX problems I wanted to solve."
      />

      <Quest id="instagram" n={1} title="Instagram Reels" subtitle="Making shared reels easier to browse and reply to">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_250px] gap-8 md:gap-10 items-center">
          <div className="flex flex-col gap-4">
            <Brief title="The Problem">
              <p>
                When a friend sends multiple reels in a DM, each reel has to be opened individually. After watching and
                reacting, you have to go back to the chat to open the next one. Repeating this makes the experience
                unnecessarily fragmented.
              </p>
            </Brief>
            <Brief title="The Solution" solution>
              <p>
                I added a section in the Reels tab where users can see all the reels shared by a friend in one place. They
                can scroll through the reels one by one and reply to them directly without going back to the chat each
                time.
              </p>
            </Brief>
          </div>
          <div className="w-full max-w-[250px] mx-auto">
            <MediaFrame item={MEDIA.insta} onOpen={() => open(MEDIA.insta, true)} video frameClassName="rounded-[40px]" />
          </div>
        </div>
      </Quest>

      <Quest id="flipkart" n={2} title="Flipkart Checkout" subtitle="Adding context to the payment step">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Brief title="The Problem">
            <p>
              The payment screen doesn't provide enough visibility into the items being purchased. A user may not be able
              to quickly verify details such as the selected MacBook colour, variant, or whether an extra item was
              accidentally added before completing payment.
            </p>
          </Brief>
          <Brief title="The Solution" solution>
            <p>
              I added an <strong>Order Summary</strong> to the checkout experience, allowing users to quickly review what
              they're purchasing before making the payment.
            </p>
          </Brief>
        </div>
        <div className="flex flex-col gap-3">
          <StateLabel state="Before">Original Payment Screen</StateLabel>
          <MediaFrame item={MEDIA.before} onOpen={() => open(MEDIA.before)} objectClassName="object-contain" />
        </div>
        <div className="flex flex-col gap-3">
          <StateLabel state="After">Redesigned Payment Screen with Order Summary</StateLabel>
          <MediaFrame item={MEDIA.after} onOpen={() => open(MEDIA.after)} objectClassName="object-contain" />
        </div>
      </Quest>

      <Quest id="calculator" n={3} title="Nothing Calculator" subtitle="UI exploration for Nothing Calculator">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_250px] gap-8 md:gap-10 items-center">
          <Prose>
            <p>
              A visual redesign of the calculator experience inspired by Nothing’s minimal, distinctive design language.
              The exploration focused on typography, spacing, hierarchy, and creating a calculator interface that feels
              native to the Nothing ecosystem.
            </p>
          </Prose>
          <button
            type="button"
            onClick={() => open(MEDIA.calculator)}
            aria-label={`View full size: ${MEDIA.calculator.alt}`}
            className="group relative w-full max-w-[250px] mx-auto cursor-zoom-in"
            style={{ aspectRatio: `${MEDIA.calculator.width} / ${MEDIA.calculator.height}` }}
          >
            <img
              src={MEDIA.calculator.src}
              alt={MEDIA.calculator.alt}
              width={MEDIA.calculator.width}
              height={MEDIA.calculator.height}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:-translate-y-1"
            />
          </button>
        </div>
      </Quest>

      <CaseStudyEnd next={next} roleLabel={ROLE} />

      <ImageLightboxModal image={box} onClose={() => setBox(null)} />
    </CaseStudyPage>
  );
};

export default SideQuestsCaseStudy;
