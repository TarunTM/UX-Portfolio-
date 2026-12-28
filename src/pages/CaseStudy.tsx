import React, { Suspense, lazy, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { caseStudyLoaders, valorantCaseStudyLoaders } from '../lib/caseStudyLoaders';
import { PageReady } from '../components/PageReady';

// Each case study (and its images, videos and footer game) loads only when opened.
const RizenCaseStudy = lazy(caseStudyLoaders.rizen);
const SanctumCaseStudy = lazy(caseStudyLoaders.sanctum);
const QuantelCaseStudy = lazy(caseStudyLoaders['quantel-ai']);
const SideQuestsCaseStudy = lazy(caseStudyLoaders['side-quests']);
const ClassicCaseStudy = lazy(() => import('./ClassicCaseStudy'));
const valorantPages: Record<string, React.LazyExoticComponent<React.ComponentType>> = Object.fromEntries(
  Object.entries(valorantCaseStudyLoaders).map(([key, load]) => [key, lazy(load)]),
);

const PageFallback = () => (
  <div className="min-h-screen" style={{ background: 'var(--bg-base)' }} aria-busy="true" />
);
const withSuspense = (page: React.ReactNode) => (
  <Suspense fallback={<PageFallback />}>
    {page}
    <PageReady />
  </Suspense>
);

/**
 * `classic`: render the classic site's version (served under /classic/work/:id).
 * Otherwise a case study that has an agent-select version gets that one.
 */
export const CaseStudy: React.FC<{ classic?: boolean }> = ({ classic = false }) => {
  const { id } = useParams<{ id: string }>();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  // Old links to the side projects page land on Side Quests.
  const pageId = id === 'side-projects' || id === 'influencer-agency' ? 'side-quests' : id;
  const ValorantPage = !classic && pageId ? valorantPages[pageId] : undefined;
  if (ValorantPage) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#0F1923]" aria-busy="true" />}>
        <ValorantPage />
        <PageReady />
      </Suspense>
    );
  }

  if (id === 'rizen') {
    return withSuspense(<RizenCaseStudy />);
  }

  if (id === 'sanctum') {
    return withSuspense(<SanctumCaseStudy />);
  }

  if (id === 'quantel-ai') {
    return withSuspense(<QuantelCaseStudy />);
  }

  if (id === 'side-quests' || id === 'side-projects' || id === 'influencer-agency') {
    return withSuspense(<SideQuestsCaseStudy />);
  }

  return withSuspense(<ClassicCaseStudy />);
};

export default CaseStudy;
