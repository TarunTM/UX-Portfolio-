// Code-split case study pages. Shared by the router (React.lazy) and the
// project cards, which start the download on hover/focus/touch so the page is
// usually ready by the time the click lands.

export const caseStudyLoaders = {
  rizen: () => import('../pages/RizenCaseStudy'),
  sanctum: () => import('../pages/SanctumCaseStudy'),
  'quantel-ai': () => import('../pages/QuantelCaseStudy'),
  'side-quests': () => import('../pages/SideQuestsCaseStudy'),
} as const;

/** Case studies redesigned in the agent-select style, served at /work/:id. */
export const valorantCaseStudyLoaders = {
  'quantel-ai': () => import('../pages/valorant/QuantelCaseStudy'),
  rizen: () => import('../pages/valorant/RizenCaseStudy'),
  sanctum: () => import('../pages/valorant/SanctumCaseStudy'),
  'side-quests': () => import('../pages/valorant/SideQuestsCaseStudy'),
  'adhd-planner': () => import('../pages/valorant/PlannerCaseStudy'),
} as const;

type CaseStudyId = keyof typeof caseStudyLoaders;

type ValorantCaseStudyId = keyof typeof valorantCaseStudyLoaders;

/**
 * Starts loading the case study a /work/:id or /classic/work/:id link points to
 * (the agent-select version for /work/:id when there is one; no-op for anything else).
 */
export function prefetchCaseStudy(to: string) {
  const classic = to.startsWith('/classic');
  const id = to.replace(/^(\/classic)?\/work\//, '');
  const load =
    (!classic && valorantCaseStudyLoaders[id as ValorantCaseStudyId]) || caseStudyLoaders[id as CaseStudyId];
  load?.().catch(() => {});
}
