import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight, Mail, Maximize2 } from 'lucide-react';
import { hireMailto, portfolioConfig, type FeaturedProject } from '../../../data/portfolioData';
import { valAudio } from '../../../lib/valorantAudio';
import NewTag from '../NewTag';
import ProjectThumb from '../ProjectThumb';
import LazyVideo from '../../LazyVideo';

/*
 * Building blocks for case studies in the agent-select style. A case study page
 * composes these; the look (navy page, HUD panels, cream condensed headings,
 * gold frame on media, red only for Hire me) lives here so every case study
 * matches.
 */

export interface CaseStudySection {
  id: string;
  label: string;
  /** A sub-item (e.g. "Decision 1" under "Key Decisions"): indented in the rail, left out of the phone tab strip. */
  nested?: boolean;
}

/* ── Page shell ─────────────────────────────────────────────────────────── */

/** Keeps the document behind the page navy (no light bands on overscroll). */
const useNavyDocument = () => {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('val-doc');
    return () => root.classList.remove('val-doc');
  }, []);
};

/** Which section is in view: the last one whose top has passed the bar. */
const useActiveSection = (sections: CaseStudySection[]) => {
  const [active, setActive] = useState(sections[0]?.id ?? '');
  useEffect(() => {
    const onScroll = () => {
      const line = 140;
      let current = sections[0]?.id ?? '';
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top - line <= 0) current = s.id;
      }
      // At the very bottom, the last section is the one being read.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = sections[sections.length - 1]?.id ?? current;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [sections]);
  return active;
};

const goToSection = (id: string) => {
  valAudio.playTabSwitch();
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

/** The site's bar on every case study: back to the agent select, and Hire me. */
export const CaseStudyTopBar: React.FC<{
  title: string;
  roleLabel: string;
  /** No see-through blur, for pages that aren't navy underneath. */
  solid?: boolean;
  /** A second row, e.g. the phone tab strip. */
  children?: React.ReactNode;
}> = ({ title, roleLabel, solid = false, children }) => (
  <header
    className={`sticky top-0 z-40 border-b border-white/10 font-val-body text-white ${
      solid ? 'bg-[#0F1923]' : 'bg-[#0F1923]/85 backdrop-blur-md'
    }`}
  >
    <div className="mx-auto max-w-[1200px] h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
      <Link
        to="/"
        onClick={() => valAudio.playSelect()}
        className="group inline-flex items-center gap-2 min-h-11 font-val-display text-[15px] font-semibold tracking-[0.06em] uppercase text-slate-200 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
        Agent select
      </Link>

      <div className="hidden md:flex items-center gap-2 font-val-label text-sm text-slate-400 min-w-0">
        <span className="truncate">{roleLabel}</span>
        <span aria-hidden="true">/</span>
        <span className="truncate text-[#ECE8B1]">{title}</span>
      </div>

      <a
        href={hireMailto(roleLabel)}
        onClick={() => valAudio.playLockIn()}
        aria-label={`Hire me: email Tarun about the ${roleLabel} role`}
        className="val-lock-glint relative overflow-hidden inline-flex items-center gap-2 h-9 px-4 bg-[#FF4655] hover:bg-[#ff5866] font-val-display text-[17px] font-bold tracking-[0.08em] uppercase text-white transition-colors"
      >
        <Mail className="w-4 h-4" aria-hidden="true" />
        Hire me
      </a>
    </div>
    {children}
  </header>
);

interface CaseStudyPageProps {
  /** Shown in the top bar, e.g. "Quantel AI". */
  title: string;
  /** The role this case study belongs to, e.g. "Product Designer" (email subject too). */
  roleLabel: string;
  sections: CaseStudySection[];
  children: React.ReactNode;
}

export const CaseStudyPage: React.FC<CaseStudyPageProps> = ({ title, roleLabel, sections, children }) => {
  useNavyDocument();
  const active = useActiveSection(sections);
  const topLevel = sections.filter((s) => !s.nested);
  // In the phone strip, a decision being read lights up "Key Decisions".
  const activeTop = (() => {
    const i = sections.findIndex((s) => s.id === active);
    for (let j = i; j >= 0; j--) if (!sections[j].nested) return sections[j].id;
    return active;
  })();

  // Keep the lit tab in view in the phone strip (sideways only, never the page).
  const stripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = stripRef.current;
    const tab = strip?.querySelector<HTMLElement>(`[data-section="${activeTop}"]`);
    if (!strip || !tab || strip.scrollWidth <= strip.clientWidth) return;
    const left = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
    strip.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [activeTop]);

  return (
    <div className="relative min-h-screen bg-[#0F1923] text-white font-val-body">
      {/* A soft sky-blue glow at the top, picking up the helipad stage. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
        style={{
          background:
            'radial-gradient(ellipse 70% 100% at 50% 0%, rgba(43,146,217,0.16) 0%, rgba(15,25,35,0) 70%)',
        }}
        aria-hidden="true"
      />

      <CaseStudyTopBar title={title} roleLabel={roleLabel}>
        {/* Phones and tablets: the sections as a scrolling tab strip. */}
        <nav aria-label="Sections" className="lg:hidden border-t border-white/10">
          <div
            ref={stripRef}
            className="relative mx-auto max-w-[1200px] px-4 sm:px-6 flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {topLevel.map((s) => (
              <button
                key={s.id}
                data-section={s.id}
                type="button"
                onClick={() => goToSection(s.id)}
                aria-current={activeTop === s.id ? 'true' : undefined}
                className={`shrink-0 h-11 px-3 font-val-display text-[14px] font-semibold tracking-[0.08em] uppercase border-b-2 transition-colors cursor-pointer ${
                  activeTop === s.id
                    ? 'border-[#F5C451] text-[#ECE8B1]'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </nav>
      </CaseStudyTopBar>

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:grid lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-12 xl:gap-16">
        {/* Desktop: the sections as a rail, fixed at the middle of the screen as on
            the classic site, so it stays in view the whole way down. */}
        <div className="hidden lg:block">
          <SectionRail sections={sections} active={active} />
        </div>

        <main className="min-w-0 max-w-[800px] pb-24">{children}</main>
      </div>
    </div>
  );
};

/**
 * The classic site's side navigation, in the agent-select style: items further
 * from the one being read blur and fade (sharp again on hover or focus), and
 * the active one sits on a frosted pill with the gold marker.
 */
const SectionRail: React.FC<{ sections: CaseStudySection[]; active: string }> = ({ sections, active }) => {
  const reduceMotion = useReducedMotion();
  const activeIdx = Math.max(0, sections.findIndex((s) => s.id === active));
  return (
    // No left/right set: a fixed box keeps its place in the grid column.
    <nav aria-label="Sections" className="fixed top-1/2 -translate-y-1/2 z-30 w-[180px]">
      <ul className="t-side-nav t-side-nav-panel max-h-[calc(100vh-160px)] overflow-y-auto flex flex-col gap-0.5 py-1">
        {sections.map((s, idx) => {
          const isActive = s.id === active;
          const dist = Math.abs(idx - activeIdx);
          const blur = dist === 0 ? 0 : Math.min(1.7, 0.25 + dist * 0.35);
          const opacity = dist === 0 ? 1 : Math.max(0.42, 1 - dist * 0.14);
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => goToSection(s.id)}
                aria-current={isActive ? 'true' : undefined}
                style={{ '--item-blur': `${blur.toFixed(2)}px`, '--item-opacity': opacity.toFixed(2) } as React.CSSProperties}
                className={`t-side-nav-item group relative w-full text-left cursor-pointer select-none ${
                  s.nested
                    ? 'h-8 pl-8 pr-3 font-val-label text-[14px]'
                    : 'h-9 pl-4 pr-3 font-val-display text-[15px] font-semibold tracking-[0.08em] uppercase'
                } ${isActive ? 'text-[#ECE8B1]' : 'text-slate-300 hover:text-white'}`}
              >
                {isActive && (
                  <motion.span
                    layoutId="valSectionRailPill"
                    transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 36 }}
                    className="absolute inset-0 bg-white/[0.12] backdrop-blur-md border border-white/20"
                    aria-hidden="true"
                  >
                    <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#F5C451]" />
                  </motion.span>
                )}
                {s.nested && (
                  <span
                    className={`absolute left-[18px] top-1/2 -translate-y-1/2 w-1.5 h-1.5 rotate-45 z-10 transition-colors ${
                      isActive ? 'bg-[#F5C451]' : 'bg-white/25 group-hover:bg-white/50'
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 flex h-full items-center truncate">{s.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

/* ── Hero ───────────────────────────────────────────────────────────────── */

export interface LoadoutItem {
  label: string;
  values: string[];
}

interface CaseStudyHeroProps {
  category: string;
  title: string;
  subtitle: string;
  media?: React.ReactNode;
  loadout?: LoadoutItem[];
}

export const CaseStudyHero: React.FC<CaseStudyHeroProps> = ({ category, title, subtitle, media, loadout }) => (
  <section id="overview" className="scroll-mt-32 lg:scroll-mt-20 pt-10 sm:pt-14 flex flex-col gap-7">
    <div>
      <p className="font-val-label text-sm text-slate-400">{category}</p>
      <h1 className="mt-2 font-val-display font-bold uppercase leading-[0.88] tracking-[0.01em] text-[#ECE8B1] text-[clamp(52px,11vw,104px)] drop-shadow-[0_6px_24px_rgba(0,0,0,0.35)]">
        {title}
      </h1>
      <p className="mt-3 text-lg sm:text-xl text-slate-200 max-w-[38ch] leading-snug">{subtitle}</p>
    </div>

    {media}

    {/* The project's "loadout": role, work, team, time, tools. */}
    {loadout && (
      <dl className="val-hud-panel grid grid-cols-2 md:grid-cols-5 divide-white/10 md:divide-x">
        {loadout.map((item, i) => (
          <div
            key={item.label}
            className={`p-4 sm:p-5 ${i >= 2 ? 'border-t border-white/10 md:border-t-0' : ''} ${
              i === loadout.length - 1 && loadout.length % 2 === 1 ? 'col-span-2 md:col-span-1' : ''
            }`}
          >
            <dt className="font-val-display text-[13px] font-semibold tracking-[0.12em] uppercase text-[#ECE8B1]/80">
              {item.label}
            </dt>
            <dd className="mt-2 flex flex-col gap-0.5 font-val-label text-[15px] leading-snug text-slate-100">
              {item.values.map((v) => (
                <span key={v}>{v}</span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    )}
  </section>
);

/* ── Sections and text ──────────────────────────────────────────────────── */

interface CsSectionProps {
  id: string;
  title: string;
  children: React.ReactNode;
  /** A small tag shown above the heading, e.g. "Not shipped". */
  tag?: React.ReactNode;
}

export const CsSection: React.FC<CsSectionProps> = ({ id, title, children, tag }) => (
  <section id={id} className="scroll-mt-32 lg:scroll-mt-20 pt-16 sm:pt-20">
    {tag && <div className="mb-3">{tag}</div>}
    <h2 className="font-val-display font-bold uppercase tracking-[0.02em] leading-none text-[#ECE8B1] text-[36px] sm:text-[44px]">
      {title}
    </h2>
    <div className="mt-6 flex flex-col gap-6">{children}</div>
  </section>
);

/** Body copy: comfortable measure and line height on the navy page. */
export const Prose: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex flex-col gap-4 max-w-[68ch] text-[16px] sm:text-[17px] leading-[1.7] text-slate-300 [&_strong]:font-semibold [&_strong]:text-white">
    {children}
  </div>
);

/** The hexagon badge from the player card, carrying a decision's number. */
export const HexNumber: React.FC<{ n: number }> = ({ n }) => (
  <span className="relative inline-flex items-center justify-center w-[52px] h-[24px] shrink-0" aria-hidden="true">
    <svg viewBox="0 0 58 24" className="absolute inset-0 w-full h-full">
      <path d="M10 1.5H48L56 12L48 22.5H10L2 12Z" fill="#0F1923" stroke="#ECE8B1" strokeWidth="1.5" />
    </svg>
    <span className="relative font-val-display text-[15px] font-bold text-[#ECE8B1] leading-none">{n}</span>
  </span>
);

interface DecisionProps {
  n: number;
  id: string;
  title: string;
  children: React.ReactNode;
}

export const Decision: React.FC<DecisionProps> = ({ n, id, title, children }) => (
  <article id={id} className="scroll-mt-32 lg:scroll-mt-20 flex flex-col gap-6 pt-6 first:pt-0">
    <header className="flex items-start gap-3">
      <span className="mt-1">
        <HexNumber n={n} />
      </span>
      <h3 className="font-val-display font-semibold text-[26px] sm:text-[30px] leading-[1.05] text-white">
        <span className="sr-only">{n}. </span>
        {title}
      </h3>
    </header>
    {children}
  </article>
);

export const SubHeading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h4 className="font-val-display text-[20px] sm:text-[22px] font-semibold uppercase tracking-[0.04em] text-white">
    {children}
  </h4>
);

/** Shipped (green check) or not shipped (muted), like the game's round result. */
export const Outcome: React.FC<{ shipped?: boolean; children: React.ReactNode }> = ({
  shipped = true,
  children,
}) => (
  <div
    className={`flex items-start gap-3 border-l-2 px-4 py-3 text-[16px] leading-snug ${
      shipped
        ? 'border-emerald-400 bg-emerald-400/[0.08] text-emerald-50'
        : 'border-slate-400 bg-white/[0.04] text-slate-200'
    }`}
  >
    {shipped && <Check className="mt-0.5 w-4 h-4 shrink-0 text-emerald-400" strokeWidth={3} aria-hidden="true" />}
    {/* Plain text, or several <p> for a result told in more than one line. */}
    <div className="flex flex-col gap-2">{children}</div>
  </div>
);

/** gold: a kept or chosen item (e.g. "Must have"); plain: everything else. */
export const Tag: React.FC<{ children: React.ReactNode; tone?: 'plain' | 'gold' }> = ({ children, tone = 'plain' }) => (
  <span
    className={`inline-flex items-center h-7 px-2.5 border font-val-display text-[13px] font-semibold tracking-[0.1em] uppercase ${
      tone === 'gold'
        ? 'border-[#F5C451]/60 bg-[#F5C451]/10 text-[#F5E27A]'
        : 'border-white/25 bg-[#0F1923]/80 text-slate-200'
    }`}
  >
    {children}
  </span>
);

/** "Before" / "After" tag with the screen's name, above a before/after pair. */
export const StateLabel: React.FC<{ state: string; children: React.ReactNode }> = ({ state, children }) => (
  <div className="flex flex-wrap items-center gap-3">
    <Tag tone={state === 'After' ? 'gold' : 'plain'}>{state}</Tag>
    <span className="font-val-display text-[19px] sm:text-[21px] font-semibold leading-tight text-white">{children}</span>
  </div>
);

/** A line someone said (or the product's voice), set in the display face. */
export const Quote: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <blockquote className="border-l-2 border-[#F5C451] pl-4 font-val-display text-[24px] sm:text-[28px] font-semibold leading-[1.1] text-[#ECE8B1]">
    “{children}”
  </blockquote>
);

/** A small HUD card: optional tag, title, one line of detail. */
export const InfoCard: React.FC<{ tag?: React.ReactNode; title: string; children: React.ReactNode }> = ({
  tag,
  title,
  children,
}) => (
  <div className="val-hud-panel flex flex-col gap-3 p-5 sm:p-6">
    {tag && <div>{tag}</div>}
    <h4 className="font-val-display text-[22px] sm:text-[24px] font-semibold leading-tight text-white">{title}</h4>
    <p className="text-[15px] leading-relaxed text-slate-300">{children}</p>
  </div>
);

/* ── Media ──────────────────────────────────────────────────────────────── */

export interface MediaItem {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

interface MediaFrameProps {
  item: MediaItem;
  onOpen: (item: MediaItem) => void;
  /** The gold cut corner from the picked agent card; used for hero media. */
  featured?: boolean;
  /** Overlaid tag, e.g. "Concept". */
  tag?: string;
  eager?: boolean;
  /** item.src is a .webm: plays muted on loop while on screen. */
  video?: boolean;
  /** Extra classes for the frame, e.g. rounded corners for a phone recording. */
  frameClassName?: string;
  /** How the media fills the frame, e.g. "object-cover object-top" to crop from the top. */
  objectClassName?: string;
  /** Drawn over the media, e.g. a highlight box (positioned in % of the frame). */
  overlay?: React.ReactNode;
}

/** An image or looping video in a HUD frame that opens full size on click. */
export const MediaFrame: React.FC<MediaFrameProps> = ({
  item,
  onOpen,
  featured = false,
  tag,
  eager = false,
  video = false,
  frameClassName = '',
  objectClassName = 'object-cover',
  overlay,
}) => (
  <figure className="flex flex-col gap-2">
    <button
      type="button"
      onClick={() => onOpen(item)}
      aria-label={`View full size: ${item.alt}`}
      className={`group relative block w-full overflow-hidden border border-white/20 bg-[#0B131C] cursor-zoom-in hover:border-white/45 transition-colors ${frameClassName}`}
      style={{ aspectRatio: `${item.width} / ${item.height}` }}
    >
      {video ? (
        <LazyVideo
          src={item.src}
          aria-label={item.alt}
          className={`absolute inset-0 w-full h-full ${objectClassName}`}
        />
      ) : (
        <img
          src={item.src}
          alt={item.alt}
          width={item.width}
          height={item.height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className={`absolute inset-0 w-full h-full ${objectClassName}`}
        />
      )}
      {overlay}
      {featured && (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute left-0 top-0 w-14 h-14 sm:w-16 sm:h-16 pointer-events-none"
          aria-hidden="true"
        >
          <polygon points="0,0 100,0 0,100" fill="#F5C451" />
        </svg>
      )}
      {tag && (
        <span className="absolute left-3 top-3">
          <Tag>{tag}</Tag>
        </span>
      )}
      <span className="absolute right-3 bottom-3 w-9 h-9 flex items-center justify-center border border-white/25 bg-[#0F1923]/80 text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
        <Maximize2 className="w-4 h-4" aria-hidden="true" />
      </span>
    </button>
    {item.caption && <figcaption className="font-val-label text-sm text-slate-400">{item.caption}</figcaption>}
  </figure>
);

export interface PhoneShot extends MediaItem {
  /** A short line above the phone, e.g. "Plan when you're planning". */
  label?: string;
}

/**
 * Phone mockups standing side by side on a HUD panel, lit from below like the
 * helipad stage. Each opens full size.
 */
export const PhoneStage: React.FC<{ items: PhoneShot[]; onOpen: (index: number) => void }> = ({ items, onOpen }) => (
  <div className="val-hud-panel relative overflow-hidden px-4 py-7 sm:px-8 sm:py-10">
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3"
      style={{ background: 'radial-gradient(ellipse 60% 70% at 50% 100%, rgba(43,146,217,0.18) 0%, rgba(15,25,35,0) 70%)' }}
      aria-hidden="true"
    />
    <div className={`relative grid gap-4 sm:gap-10 justify-items-center items-end ${items.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
      {items.map((item, i) => (
        <figure key={item.src} className="flex w-full flex-col items-center gap-3">
          {item.label && (
            <figcaption className="text-center font-val-display text-[17px] sm:text-[20px] font-semibold leading-tight text-[#ECE8B1]">
              “{item.label}”
            </figcaption>
          )}
          <button
            type="button"
            onClick={() => onOpen(i)}
            aria-label={`View full size: ${item.alt}`}
            className="group relative w-full max-w-[250px] cursor-zoom-in"
            style={{ aspectRatio: `${item.width} / ${item.height}` }}
          >
            <img
              src={item.src}
              alt={item.alt}
              width={item.width}
              height={item.height}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:-translate-y-1"
            />
          </button>
        </figure>
      ))}
    </div>
  </div>
);

export interface CarouselItem extends MediaItem {
  title: string;
  subtitle?: string;
  /** src is a .webm: plays muted on loop while on screen. */
  video?: boolean;
}

interface CarouselProps {
  /** Names the strip for screen readers, e.g. "Wireframes". */
  label: string;
  items: CarouselItem[];
  onOpen: (index: number) => void;
  /** Width of one tile, as Tailwind classes. */
  tileClassName?: string;
  /** White tile behind the image (for wireframes on white). */
  light?: boolean;
  /** Shown on the left of the arrow row, e.g. a SubHeading. */
  heading?: React.ReactNode;
  /** Tile shape, as a Tailwind aspect class (default: a tall phone screen). */
  aspectClassName?: string;
  /** How media fills a tile (default: whole screen shown, padded). */
  objectClassName?: string;
}

/** A sideways strip of screens with square HUD arrows; swipe on touch. */
export const Carousel: React.FC<CarouselProps> = ({
  label,
  items,
  onOpen,
  tileClassName = 'w-[46%] sm:w-[31%] md:w-[24%]',
  light = false,
  heading,
  aspectClassName = 'aspect-[1/2]',
  objectClassName,
}) => {
  const fit = objectClassName ?? (light ? 'object-contain' : 'object-contain p-3');
  const ref = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 8);
  }, []);

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [update]);

  const scroll = (dir: -1 | 1) => {
    const el = ref.current;
    if (!el) return;
    valAudio.playTabSwitch();
    el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: 'smooth' });
  };

  const arrow = 'w-10 h-10 flex items-center justify-center border transition-colors';
  const on = 'border-white/30 text-white hover:border-white/60 hover:bg-white/[0.08] cursor-pointer';
  const off = 'border-white/10 text-white/25 cursor-not-allowed';

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">{heading}</div>
        <div className="flex shrink-0 gap-2">
        <button type="button" onClick={() => scroll(-1)} disabled={!canLeft} aria-label={`Previous: ${label}`} className={`${arrow} ${canLeft ? on : off}`}>
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => scroll(1)} disabled={!canRight} aria-label={`Next: ${label}`} className={`${arrow} ${canRight ? on : off}`}>
          <ChevronRight className="w-5 h-5" aria-hidden="true" />
        </button>
        </div>
      </div>
      <div
        ref={ref}
        onScroll={update}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F5C451]"
      >
        {items.map((item, i) => (
          <figure key={item.src} className={`shrink-0 snap-start flex flex-col gap-2.5 ${tileClassName}`}>
            <button
              type="button"
              onClick={() => onOpen(i)}
              aria-label={`View full size: ${item.alt}`}
              className={`group relative w-full ${aspectClassName} overflow-hidden border cursor-zoom-in transition-colors ${
                light ? 'bg-white border-white/30 hover:border-white' : 'bg-white/[0.03] border-white/15 hover:border-white/45'
              }`}
            >
              {item.video ? (
                <LazyVideo src={item.src} aria-label={item.alt} className={`absolute inset-0 w-full h-full ${fit}`} />
              ) : (
                <img
                  src={item.src}
                  alt={item.alt}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  decoding="async"
                  className={`absolute inset-0 w-full h-full ${fit}`}
                />
              )}
            </button>
            <figcaption className="flex flex-col gap-0.5">
              <span className="font-val-display text-[17px] font-semibold leading-tight text-white">{item.title}</span>
              {item.subtitle && <span className="font-val-label text-[13px] leading-snug text-slate-400">{item.subtitle}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
};

/* ── Result stat ────────────────────────────────────────────────────────── */

interface StatPanelProps {
  value: React.ReactNode;
  statement: string;
  note?: string;
  source?: string;
}

export const StatPanel: React.FC<StatPanelProps> = ({ value, statement, note, source }) => (
  <div className="val-hud-panel flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-10 p-6 sm:p-8">
    <div className="shrink-0 font-val-display font-bold leading-none text-[#F5C451] text-[80px] sm:text-[104px] tracking-[-0.01em]">
      {value}
    </div>
    <div className="flex flex-col gap-2">
      <p className="text-[19px] sm:text-[21px] leading-snug font-semibold text-white">{statement}</p>
      {note && <p className="text-[15px] leading-relaxed text-slate-300">{note}</p>}
      {source && <p className="font-val-label text-sm text-slate-400">Source: {source}</p>}
    </div>
  </div>
);

/* ── Learnings ──────────────────────────────────────────────────────────── */

export interface Learning {
  id: string;
  title: string;
  description: string;
}

export const Learnings: React.FC<{ items: Learning[] }> = ({ items }) => {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  return (
    <div className="flex flex-col gap-2.5">
      {items.map((item) => {
        const isOpen = open === item.id;
        return (
          <div key={item.id} className={`val-hud-panel transition-colors ${isOpen ? 'border-white/35' : ''}`}>
            <button
              type="button"
              onClick={() => {
                valAudio.playTabSwitch();
                setOpen(isOpen ? null : item.id);
              }}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 min-h-14 px-4 sm:px-5 py-3 text-left cursor-pointer"
            >
              <span className="text-[17px] sm:text-[18px] font-semibold leading-snug text-white">{item.title}</span>
              <span
                className={`w-8 h-8 shrink-0 flex items-center justify-center border border-white/25 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 bg-white/10' : ''
                }`}
                aria-hidden="true"
              >
                <ChevronDown className="w-4 h-4 text-slate-200" />
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="px-4 sm:px-5 pb-5 max-w-[68ch] text-[16px] leading-[1.7] text-slate-300">
                    {item.description}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

/* ── Footer ─────────────────────────────────────────────────────────────── */

interface CaseStudyFooterProps {
  next: FeaturedProject;
  roleLabel: string;
}

export const CaseStudyEnd: React.FC<CaseStudyFooterProps> = ({ next, roleLabel }) => {
  const nextTo = next.action.kind === 'route' ? next.action.to : '/';
  return (
    <footer className="pt-20 sm:pt-24 flex flex-col gap-8">
      <Link
        to={nextTo}
        onClick={() => {
          valAudio.playSelect();
          window.scrollTo(0, 0);
        }}
        onMouseEnter={() => valAudio.playHover()}
        className="group val-hud-panel flex items-center gap-4 p-3 sm:p-4 hover:border-white/50 hover:bg-white/[0.06] transition-colors"
      >
        <span className="relative w-[132px] sm:w-[188px] aspect-video shrink-0 overflow-hidden border border-white/15 bg-[#0B131C]">
          <ProjectThumb project={next} />
          {next.isNew && <NewTag />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-val-label text-sm text-slate-400">Next case study</span>
          <span className="mt-1 block font-val-display text-[24px] sm:text-[30px] font-bold uppercase leading-none text-white">
            {next.title}
          </span>
          <span className="mt-1.5 block text-[15px] text-slate-300 truncate">{next.subtitle}</span>
        </span>
        <ArrowUpRight
          className="w-5 h-5 shrink-0 text-[#ECE8B1] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 border-t border-white/10 pt-8">
        <div>
          <p className="font-val-display text-[26px] font-bold uppercase leading-none text-[#ECE8B1]">
            Like what you see?
          </p>
          <p className="mt-2 font-val-label text-[15px] text-slate-300">{portfolioConfig.profile.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/"
            onClick={() => valAudio.playSelect()}
            className="inline-flex items-center gap-2 h-12 px-4 border border-white/25 hover:border-white/60 hover:bg-white/[0.06] font-val-display text-[16px] font-semibold tracking-[0.06em] uppercase text-slate-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Agent select
          </Link>
          <a
            href={hireMailto(roleLabel)}
            onClick={() => valAudio.playLockIn()}
            aria-label={`Hire me: email Tarun about the ${roleLabel} role`}
            className="val-lock-glint relative overflow-hidden inline-flex items-center gap-2 h-12 px-6 bg-[#FF4655] hover:bg-[#ff5866] font-val-display text-[22px] font-bold tracking-[0.08em] uppercase text-white shadow-[0_10px_30px_rgba(255,70,85,0.35)] transition-colors"
          >
            <Mail className="w-5 h-5" aria-hidden="true" />
            Hire me
          </a>
        </div>
      </div>
    </footer>
  );
};
