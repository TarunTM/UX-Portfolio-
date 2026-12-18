import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Home,
  Award,
  Mail,
  Sun,
  Moon,
  Layers,
} from 'lucide-react';
import { prefetchCaseStudy } from '../lib/caseStudyLoaders';

const QuantelIcon = ({ className = 'w-4 h-4 sm:w-4.5 sm:h-4.5' }: { className?: string }) => (
  <svg
    className={className}
    viewBox="-64 -20 1064 1064"
    fill="none"
    aria-hidden="true"
  >
    <g fill="currentColor">
      <polygon points="293,0 646,0 361,490 8,490" />
      <polygon points="8,534 349,534 465,765 291,1020" />
      <polygon points="581,534 921,534 638,1020 465,765" />
    </g>
    <polygon fill="#EAB308" points="808,801 680,1020 934,1020" />
  </svg>
);

const RizenIcon = ({ className = 'w-4 h-4 sm:w-4.5 sm:h-4.5' }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 100 100"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M 85 45 C 82 22 65 8 44 10 C 20 12 6 30 7 53 C 8 76 26 92 50 91 C 69 90 82 77 86 58 C 80 73 67 83 50 83 C 31 83 18 70 18 51 C 18 31 31 18 49 17 C 66 16 79 27 85 45 Z" />
    <path d="M 15 56 C 14 34 28 16 50 15 C 64 14 75 20 82 30 C 74 22 63 18 50 19 C 31 20 20 35 21 54 C 22 71 34 83 52 84 C 65 85 75 79 81 70 C 74 78 63 82 51 81 C 30 80 16 70 15 56 Z" opacity="0.7" />
    <path d="M 44 9 C 60 8 73 14 81 25 C 72 17 59 12 44 13 Z" />
    <path d="M 11 66 C 17 82 31 92 50 93 C 33 90 19 80 11 66 Z" />
  </svg>
);

const SanctumIcon = ({ className = 'w-4 h-4 sm:w-4.5 sm:h-4.5' }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 -34 142 142"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M 36 1 L 67 1 C 63 3 62 7 62 14 L 62 60 C 62 67 63 70 67 72 L 36 72 C 41 70 44 66 46 58 L 46 56 L 56 44 L 46 51 L 46 14 C 45 7 41 3 36 1 Z" />
    <path d="M 25 1 C 11 1 1 16 1 37 C 1 58 12 72 28 72 C 36 72 42 67 46 58 L 46 56 C 41 62 35 66 29 66 C 19 66 16 53 16 37 C 16 20 19 7 28 7 C 34 7 40 11 46 21 L 46 15 C 39 6 33 1 25 1 Z" />
    <path
      transform="rotate(180 71 36.5)"
      d="M 36 1 L 67 1 C 63 3 62 7 62 14 L 62 60 C 62 67 63 70 67 72 L 36 72 C 41 70 44 66 46 58 L 46 56 L 56 44 L 46 51 L 46 14 C 45 7 41 3 36 1 Z"
    />
    <path
      transform="rotate(180 71 36.5)"
      d="M 25 1 C 11 1 1 16 1 37 C 1 58 12 72 28 72 C 36 72 42 67 46 58 L 46 56 C 41 62 35 66 29 66 C 19 66 16 53 16 37 C 16 20 19 7 28 7 C 34 7 40 11 46 21 L 46 15 C 39 6 33 1 25 1 Z"
    />
    <path d="M 61 27 L 81 44 L 81 48 L 61 31 Z" />
  </svg>
);

const CASE_STUDY_PROJECTS = [
  { id: 'quantel-ai', path: '/work/quantel-ai', name: 'Quantel AI', icon: QuantelIcon },
  { id: 'rizen', path: '/work/rizen', name: 'RIZEN', icon: RizenIcon },
  { id: 'sanctum', path: '/work/sanctum', name: 'Sanctum', icon: SanctumIcon },
  { id: 'side-quests', path: '/work/side-quests', name: 'Side Quests', icon: Layers },
];

interface SubheadingItem {
  id: string;
  label: string;
  isNested?: boolean;
}

const CASE_STUDY_SUBHEADINGS: Record<string, SubheadingItem[]> = {
  sanctum: [
    { id: 'overview', label: 'Overview' },
    { id: 'outcome', label: 'Outcome' },
    { id: 'context', label: 'Context' },
    { id: 'role', label: 'Role' },
    { id: 'decisions', label: 'Key Decisions' },
    { id: 'decision-1', label: 'Decision 1', isNested: true },
    { id: 'decision-2', label: 'Decision 2', isNested: true },
    { id: 'decision-3', label: 'Decision 3', isNested: true },
    { id: 'constraints', label: 'Constraints' },
    { id: 'learnings', label: 'Learnings' },
  ],
  rizen: [
    { id: 'overview', label: 'Overview' },
    { id: 'outcome', label: 'Outcome' },
    { id: 'context', label: 'Context' },
    { id: 'role', label: 'Role' },
    { id: 'decisions', label: 'Key Decisions' },
    { id: 'decision-1', label: 'Decision 1', isNested: true },
    { id: 'decision-2', label: 'Decision 2', isNested: true },
    { id: 'wireframes', label: 'Wireframes', isNested: true },
    { id: 'decision-3', label: 'Decision 3', isNested: true },
    { id: 'decision-4', label: 'Decision 4', isNested: true },
    { id: 'decision-5', label: 'Decision 5', isNested: true },
    { id: 'screens', label: 'Hi-Fi Screens' },
    { id: 'next', label: "What's Next" },
  ],
  'quantel-ai': [
    { id: 'overview', label: 'Overview' },
    { id: 'context', label: 'Context' },
    { id: 'decisions', label: 'Key Decisions' },
    { id: 'decision-1', label: 'Decision 1', isNested: true },
    { id: 'decision-2', label: 'Decision 2', isNested: true },
    { id: 'decision-3', label: 'Decision 3', isNested: true },
    { id: 'concept', label: 'Concept' },
    { id: 'results', label: 'Results' },
    { id: 'learnings', label: 'Learnings' },
  ],
  'side-quests': [
    { id: 'overview', label: 'Overview' },
    { id: 'instagram', label: 'Instagram' },
    { id: 'flipkart', label: 'Flipkart' },
    { id: 'calculator', label: 'Calculator' },
  ],
};

const getCaseStudySlug = (pathname: string): string => {
  const slug = pathname.replace(/^(\/classic)?\/work\//, '').split('/')[0] || '';
  if (slug === 'side-projects' || slug === 'influencer-agency') return 'side-quests';
  return slug;
};

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // On the classic site (/classic and /classic/work/...) every link stays there.
  const base = location.pathname.startsWith('/classic') ? '/classic' : '';
  const homePath = base || '/';
  const isHome = location.pathname === homePath;
  const isCaseStudy = location.pathname.includes('/work/');

  // Default to light theme
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      return 'dark';
    }
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');
    return 'light';
  });

  const [activeSection, setActiveSection] = useState<string>('home');
  const [workMenuOpen, setWorkMenuOpen] = useState(false);
  const [landingWorkCenter, setLandingWorkCenter] = useState<number | null>(null);
  const workMenuCloseTimer = useRef<number | null>(null);
  const lastWorkPointerTypeRef = useRef<string>('mouse');
  const workMenuOpenedByHoverRef = useRef<boolean>(false);
  const navRef = useRef<HTMLElement>(null);

  const openWorkMenu = () => {
    if (workMenuCloseTimer.current) {
      window.clearTimeout(workMenuCloseTimer.current);
      workMenuCloseTimer.current = null;
    }
    const workBtn = landingNavRefs.current['work'];
    if (workBtn) {
      setLandingWorkCenter(workBtn.offsetLeft + workBtn.offsetWidth / 2);
    }
    setWorkMenuOpen(true);
  };

  const closeWorkMenuDelayed = () => {
    if (workMenuCloseTimer.current) window.clearTimeout(workMenuCloseTimer.current);
    workMenuCloseTimer.current = window.setTimeout(() => {
      setWorkMenuOpen(false);
    }, 140);
  };

  useEffect(() => {
    setWorkMenuOpen(false);
    workMenuOpenedByHoverRef.current = false;
  }, [location.pathname]);

  useEffect(() => {
    return () => {
      if (workMenuCloseTimer.current) window.clearTimeout(workMenuCloseTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!workMenuOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setWorkMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [workMenuOpen]);

  useEffect(() => {
    const handleThemeChanged = () => {
      const saved = localStorage.getItem('theme');
      setTheme(saved === 'dark' ? 'dark' : 'light');
    };
    window.addEventListener('theme-changed', handleThemeChanged);
    window.addEventListener('storage', handleThemeChanged);
    return () => {
      window.removeEventListener('theme-changed', handleThemeChanged);
      window.removeEventListener('storage', handleThemeChanged);
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    const root = document.documentElement;
    if (nextTheme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
      localStorage.setItem('theme', 'light');
    } else {
      root.classList.add('dark');
      root.classList.remove('light');
      localStorage.setItem('theme', 'dark');
    }
    window.dispatchEvent(new Event('theme-changed'));
  };

  const handleNav = (target: string) => {
    if (target === 'home') {
      if (isHome) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        navigate(homePath);
        setTimeout(() => window.scrollTo({ top: 0 }), 50);
      }
    } else {
      const sectionMap: Record<string, string> = {
        work: 'selected-work',
        contact: 'contact-section',
      };
      const elementId = sectionMap[target];
      if (isHome) {
        const element = document.getElementById(elementId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        navigate(homePath);
        setTimeout(() => {
          const element = document.getElementById(elementId);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          }
        }, 150);
      }
    }
  };

  // Intersection Observer for scroll tracking on Landing page
  useEffect(() => {
    if (!isHome) return;

    const sections = ['home-section', 'selected-work', 'contact-section'];
    const observerOptions = {
      root: null,
      rootMargin: '-20% 0px -50% 0px',
      threshold: 0.1,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          if (id === 'home-section') setActiveSection('home');
          else if (id === 'selected-work') setActiveSection('work');
          else if (id === 'contact-section') setActiveSection('contact');
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isHome, location.pathname]);

  // Case Study Subheadings Navigation State
  const [activeCaseStudySection, setActiveCaseStudySection] = useState<string>('overview');

  const currentSlug = getCaseStudySlug(location.pathname);
  const currentSubheadings = CASE_STUDY_SUBHEADINGS[currentSlug] || [
    { id: 'overview', label: 'Overview' },
    { id: 'context', label: 'Context' },
    { id: 'outcome', label: 'Outcome' },
    { id: 'decisions', label: 'Decisions' },
  ];

  const scrollToSection = (sectionId: string) => {
    if (sectionId === 'overview') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setActiveCaseStudySection('overview');
      return;
    }
    const element = document.getElementById(sectionId);
    if (element) {
      const yOffset = -96;
      const y = element.getBoundingClientRect().top + (window.pageYOffset || window.scrollY) + yOffset;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      setActiveCaseStudySection(sectionId);
    }
  };

  // Intersection Observer for scroll tracking on Case Study pages
  useEffect(() => {
    if (!isCaseStudy) return;

    const slug = getCaseStudySlug(location.pathname);
    const subheadings = CASE_STUDY_SUBHEADINGS[slug] || [];
    if (subheadings.length === 0) return;

    setActiveCaseStudySection(subheadings[0]?.id || 'overview');

    const observerOptions = {
      root: null,
      rootMargin: '-15% 0px -60% 0px',
      threshold: 0,
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      if (window.scrollY < 200) {
        setActiveCaseStudySection(subheadings[0]?.id || 'overview');
        return;
      }

      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveCaseStudySection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    subheadings.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    const handleScroll = () => {
      if (window.scrollY < 200) {
        setActiveCaseStudySection(subheadings[0]?.id || 'overview');
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [isCaseStudy, location.pathname]);

  // ── Tabs Sliding Animation (transitions.dev) ──
  const landingNavPillRef = useRef<HTMLSpanElement>(null);
  const landingNavRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const moveLandingPill = useCallback((animate: boolean) => {
    const pill = landingNavPillRef.current;
    const targetEl = landingNavRefs.current[activeSection];
    if (!pill || !targetEl) return;

    if (!animate) {
      const prev = pill.style.transition;
      pill.style.transition = 'none';
      pill.style.transform = `translate3d(${targetEl.offsetLeft}px, ${targetEl.offsetTop}px, 0)`;
      pill.style.width = `${targetEl.offsetWidth}px`;
      pill.style.height = `${targetEl.offsetHeight}px`;
      pill.style.opacity = '1';
      void pill.offsetWidth;
      pill.style.transition = prev;
    } else {
      pill.style.transform = `translate3d(${targetEl.offsetLeft}px, ${targetEl.offsetTop}px, 0)`;
      pill.style.width = `${targetEl.offsetWidth}px`;
      pill.style.height = `${targetEl.offsetHeight}px`;
      pill.style.opacity = '1';
    }
  }, [activeSection]);

  useEffect(() => {
    if (!isHome) return;
    moveLandingPill(true);
  }, [activeSection, isHome, moveLandingPill]);

  useEffect(() => {
    if (!isHome) return;
    const frame = requestAnimationFrame(() => moveLandingPill(false));
    const handleResize = () => moveLandingPill(false);
    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', handleResize);
    };
  }, [isHome, moveLandingPill]);

  const renderProjectMenu = () => (
    <div className="flex flex-col-reverse items-center gap-2">
      {CASE_STUDY_PROJECTS.map((project, idx) => {
        const IconComponent = project.icon;
        const isCurrent = isCaseStudy && currentSlug === project.id;
        return (
          <div
            key={project.id}
            className="w-[46px] sm:w-[54px] flex justify-start overflow-visible"
          >
            <motion.button
              role="menuitem"
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: 0.25,
                delay: idx * 0.04,
                ease: [0.22, 1, 0.36, 1],
              }}
              onPointerEnter={() => prefetchCaseStudy(project.path)}
              onClick={() => {
                setWorkMenuOpen(false);
                navigate(base + project.path);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-label={project.name}
              className="group/pill t-pill-btn t-nav-glass shrink-0 p-1 sm:p-1.5 rounded-full flex items-center justify-start cursor-pointer active:scale-95"
            >
              <span
                className={`t-pill-surface h-9 sm:h-10 min-w-9 sm:min-w-10 rounded-full flex items-center border ${
                  isCurrent
                    ? 'bg-[#FFFFFF] dark:bg-[#323232] border-[#D7E1E8]/70 dark:border-[#404040]/70 text-[#000000] dark:text-[#FFFFFF] shadow-[0_2px_8px_rgba(18,24,32,0.06)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.4)] font-semibold'
                    : 'border-transparent text-[#000000]/80 dark:text-[#F0F0F0]/85 group-hover/pill:bg-[#FFFFFF]/70 dark:group-hover/pill:bg-[#3D3D3D]/60 group-hover/pill:text-[#000000] dark:group-hover/pill:text-white font-medium'
                }`}
              >
                <span className="w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] flex items-center justify-center shrink-0">
                  <IconComponent className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2]" />
                </span>
                <span className="t-pill-label text-xs">
                  <span className="inline-block pr-3.5">{project.name}</span>
                </span>
              </span>
            </motion.button>
          </div>
        );
      })}
    </div>
  );

  const contentHalfOffset = currentSlug === 'side-quests' ? 472 : 408;
  const activeSubheadingIdx = Math.max(
    0,
    currentSubheadings.findIndex((item) => item.id === activeCaseStudySection)
  );

  return (
    <>
      {isCaseStudy && (
        <aside
          aria-label="Case study sections"
          className="hidden xl:flex fixed top-1/2 -translate-y-1/2 z-[999] select-none min-w-[164px]"
          style={{
            right: `min(calc(100vw - 200px), calc(50vw + ${contentHalfOffset}px + clamp(24px, 3vw, 64px)))`,
          }}
        >
          <div className="t-side-nav t-side-nav-panel w-full max-h-[calc(100vh-140px)] overflow-y-auto p-1 flex flex-col items-stretch gap-0.5 bg-transparent">
            {currentSubheadings.map((item, idx) => {
              const isActive = activeCaseStudySection === item.id;
              const isNested = Boolean(item.isNested);
              const dist = Math.abs(idx - activeSubheadingIdx);
              const itemBlur = dist === 0 ? 0 : Math.min(1.7, 0.25 + dist * 0.35);
              const itemOpacity = dist === 0 ? 1 : Math.max(0.42, 1 - dist * 0.14);
              return (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  style={
                    {
                      '--item-blur': `${itemBlur.toFixed(2)}px`,
                      '--item-opacity': itemOpacity.toFixed(2),
                    } as React.CSSProperties
                  }
                  className={`t-side-nav-item relative whitespace-nowrap text-left shrink-0 rounded-xl cursor-pointer select-none active:scale-[0.98] group ${
                    isNested
                      ? 'pl-6 pr-3 py-1.5 text-[12px]'
                      : 'px-3 py-1.5 text-[12.5px]'
                  } ${
                    isActive
                      ? 'text-[#000000] dark:text-[#FFFFFF] font-semibold'
                      : isNested
                      ? 'text-[#000000]/65 dark:text-[#A1A1A7] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:bg-white/45 dark:hover:bg-white/[0.05] font-normal'
                      : 'text-[#000000]/80 dark:text-[#C4C4CA] hover:text-[#000000] dark:hover:text-[#FFFFFF] hover:bg-white/45 dark:hover:bg-white/[0.05] font-medium'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sideNavActivePill"
                      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      className="absolute inset-0 rounded-xl bg-[#FFFFFF]/90 dark:bg-[#323232]/95 border border-[#D7E1E8]/70 dark:border-[#444444]/80 shadow-[0_2px_8px_rgba(18,24,32,0.06)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.35)] z-0"
                    />
                  )}
                  {isNested && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-3 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full z-10 transition-colors duration-200 ${
                        isActive
                          ? 'bg-[var(--accent)]'
                          : 'bg-black/20 dark:bg-white/20 group-hover:bg-black/45 dark:group-hover:bg-white/45'
                      }`}
                    />
                  )}
                  <span className="relative z-10 block truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>
      )}

      <nav
        ref={navRef}
        className="t-progressive-blur t-bottom-nav fixed bottom-[70px] sm:bottom-8 left-1/2 -translate-x-1/2 z-[1000] select-none max-w-[calc(100vw-24px)]"
      >
        <div className="t-nav-glass relative flex flex-row items-center gap-1 sm:gap-1.5 lg:gap-2 px-1.5 py-1.5 sm:px-2 sm:py-2 lg:px-2.5 lg:py-2 rounded-full transition-all duration-300">
          {isCaseStudy ? (
            /* ── CASE STUDY BOTTOM NAVBAR (All Viewports: Home + Work Switcher + Theme) ── */
            <div className="relative flex items-center gap-1 sm:gap-1.5 lg:gap-2">
              {/* Home Button */}
              <button
                onClick={() => handleNav('home')}
                className="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full flex items-center justify-center transition-all duration-200 active:scale-90 relative z-10 group cursor-pointer text-[#000000] opacity-75 hover:opacity-100 hover:bg-[#FFFFFF]/70 dark:text-[#F0F0F0] dark:opacity-80 dark:hover:opacity-100 dark:hover:bg-[#3D3D3D]/60 dark:hover:text-white"
                aria-label="Home"
              >
                <Home className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2]" />
                <span className="absolute bottom-12 sm:bottom-14 px-2.5 py-1 rounded-md bg-[#000000] dark:bg-white text-white dark:text-[#000000] text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap shadow-md border border-neutral-800 dark:border-neutral-200 z-50">
                  Home
                </span>
              </button>

              {/* Work Button with Hover & Tap Project Switcher */}
              <div
                className="relative z-20"
                onMouseEnter={() => {
                  if (lastWorkPointerTypeRef.current !== 'touch') {
                    workMenuOpenedByHoverRef.current = true;
                    openWorkMenu();
                  }
                }}
                onMouseLeave={() => {
                  if (lastWorkPointerTypeRef.current !== 'touch') {
                    workMenuOpenedByHoverRef.current = false;
                    closeWorkMenuDelayed();
                  }
                }}
                onPointerEnter={(e) => {
                  lastWorkPointerTypeRef.current = e.pointerType;
                  if (e.pointerType !== 'touch') {
                    workMenuOpenedByHoverRef.current = true;
                    openWorkMenu();
                  }
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType !== 'touch') {
                    workMenuOpenedByHoverRef.current = false;
                    closeWorkMenuDelayed();
                  }
                }}
              >
                {workMenuOpen && (
                  <div
                    className="absolute bottom-[calc(100%-6px)] left-1/2 -translate-x-1/2 pb-3.5 z-50"
                    role="menu"
                    aria-label="Switch project"
                  >
                    {renderProjectMenu()}
                  </div>
                )}

                <button
                  onPointerDown={(e) => {
                    lastWorkPointerTypeRef.current = e.pointerType;
                  }}
                  onClick={() => {
                    if (!workMenuOpen) {
                      workMenuOpenedByHoverRef.current = false;
                      openWorkMenu();
                    } else if (workMenuOpenedByHoverRef.current) {
                      workMenuOpenedByHoverRef.current = false;
                      openWorkMenu();
                    } else {
                      setWorkMenuOpen(false);
                    }
                  }}
                  className="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full flex items-center justify-center transition-all duration-200 active:scale-90 relative z-10 cursor-pointer bg-[#FFFFFF] dark:bg-[#323232] border border-[#D7E1E8]/70 dark:border-[#404040]/70 text-[#000000] dark:text-[#FFFFFF] shadow-[0_2px_8px_rgba(18,24,32,0.06)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.4)]"
                  aria-label="Work"
                  aria-haspopup="menu"
                  aria-expanded={workMenuOpen}
                >
                  <Award className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2]" />
                </button>
              </div>
            </div>
          ) : (
            /* ── LANDING PAGE MODE NAVBAR ── */
            <>
              {/* Sliding Pill for landing navigation (transitions.dev Tabs Sliding) */}
              <span
                ref={landingNavPillRef}
                className="t-nav-pill opacity-0"
                aria-hidden="true"
              />

              {/* Home Button */}
              <button
                ref={(el) => { landingNavRefs.current['home'] = el; }}
                onClick={() => handleNav('home')}
                className="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full flex items-center justify-center relative z-10 group cursor-pointer transition-transform duration-200 active:scale-90"
                aria-label="Home"
              >
                <Home className={`w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2] relative z-10 transition-colors duration-200 ${
                  activeSection === 'home'
                    ? 'text-[#000000] dark:text-[#FFFFFF]'
                    : 'text-[#000000] opacity-75 group-hover:opacity-100 dark:text-[#F0F0F0] dark:opacity-80 dark:group-hover:opacity-100 dark:group-hover:text-white'
                }`} />
                <span className="absolute bottom-12 sm:bottom-14 px-2.5 py-1 rounded-md bg-[#000000] dark:bg-white text-white dark:text-[#000000] text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap shadow-md border border-neutral-800 dark:border-neutral-200 z-50">
                  Home
                </span>
              </button>

              {/* Projects (Work) Button */}
              <button
                ref={(el) => { landingNavRefs.current['work'] = el; }}
                onMouseEnter={openWorkMenu}
                onMouseLeave={closeWorkMenuDelayed}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'touch') openWorkMenu();
                }}
                onClick={() => {
                  setWorkMenuOpen(false);
                  handleNav('work');
                }}
                className="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full flex items-center justify-center relative z-10 group cursor-pointer transition-transform duration-200 active:scale-90"
                aria-label="Work"
                aria-haspopup="menu"
                aria-expanded={workMenuOpen}
              >
                <Award className={`w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2] relative z-10 transition-colors duration-200 ${
                  activeSection === 'work'
                    ? 'text-[#000000] dark:text-[#FFFFFF]'
                    : 'text-[#000000] opacity-75 group-hover:opacity-100 dark:text-[#F0F0F0] dark:opacity-80 dark:group-hover:opacity-100 dark:group-hover:text-white'
                }`} />
              </button>

              {workMenuOpen && (
                <div
                  className="absolute bottom-[calc(100%-8px)] -translate-x-1/2 pb-3.5 z-50"
                  style={{ left: landingWorkCenter ?? '50%' }}
                  onMouseEnter={openWorkMenu}
                  onMouseLeave={closeWorkMenuDelayed}
                  role="menu"
                  aria-label="Switch project"
                >
                  {renderProjectMenu()}
                </div>
              )}

              {/* Contact Button */}
              <button
                ref={(el) => { landingNavRefs.current['contact'] = el; }}
                onClick={() => handleNav('contact')}
                className="w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-full flex items-center justify-center relative z-10 group cursor-pointer transition-transform duration-200 active:scale-90"
                aria-label="Contact"
              >
                <Mail className={`w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2] relative z-10 transition-colors duration-200 ${
                  activeSection === 'contact'
                    ? 'text-[#000000] dark:text-[#FFFFFF]'
                    : 'text-[#000000] opacity-75 group-hover:opacity-100 dark:text-[#F0F0F0] dark:opacity-80 dark:group-hover:opacity-100 dark:group-hover:text-white'
                }`} />
                <span className="absolute bottom-12 sm:bottom-14 px-2.5 py-1 rounded-md bg-[#000000] dark:bg-white text-white dark:text-[#000000] text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap shadow-md border border-neutral-800 dark:border-neutral-200 z-50">
                  Contact
                </span>
              </button>
            </>
          )}

          {/* Divider */}
          <div className="w-[1px] h-4 sm:h-5 bg-[#C8D7DF] dark:bg-[#383838] mx-0.5 sm:mx-1 my-0.5" />

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 sm:w-10 sm:h-10 lg:w-10 lg:h-10 rounded-full flex items-center justify-center self-center transition-all duration-200 active:scale-90 relative group cursor-pointer text-[#000000] dark:text-[#F0F0F0] hover:bg-[#FFFFFF]/70 dark:hover:bg-[#3D3D3D]/60 hover:text-[#000000] dark:hover:text-white"
            aria-label="Toggle Theme"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#000000] opacity-75 group-hover:opacity-100 stroke-[2] transition-colors" />
            ) : (
              <Sun className="w-4 h-4 sm:w-4.5 sm:h-4.5 dark:text-[#F0F0F0] dark:opacity-80 dark:group-hover:opacity-100 dark:group-hover:text-white stroke-[2] transition-colors" />
            )}
            <span className="absolute bottom-12 sm:bottom-14 px-2.5 py-1 rounded-md bg-[#000000] dark:bg-white text-white dark:text-[#000000] text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap shadow-md border border-neutral-800 dark:border-neutral-200 z-50">
              Theme
            </span>
          </button>

        </div>
      </nav>
    </>
  );
};

export default Navbar;
