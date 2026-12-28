import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import CaseStudy from './pages/CaseStudy';
import AntigravityBadge from './components/AntigravityBadge';
import { PageReady } from './components/PageReady';
import { valorantCaseStudyLoaders } from './lib/caseStudyLoaders';

// Each page loads only when visited. index.html starts fetching the one the
// address points to alongside this code (see pagePreloads in vite.config.ts).
const loadHome = () => import('./pages/ValorantLanding');
const ValorantLanding = lazy(loadHome);
const Landing = lazy(() => import('./pages/Landing'));

const RouteBadge: React.FC = () => {
  const { pathname } = useLocation();
  // Only the classic pages carry the badge, not the agent-select ones.
  if (pathname === '/') return null;
  const workId = pathname.match(/^\/work\/([^/]+)/)?.[1];
  const pageId = workId === 'side-projects' || workId === 'influencer-agency' ? 'side-quests' : workId;
  if (pageId && pageId in valorantCaseStudyLoaders) return null;
  return <AntigravityBadge />;
};

function App() {
  // Someone who came in on a case study can go back to the agent select without a wait.
  useEffect(() => {
    if (window.location.pathname === '/') return;
    const load = () => window.setTimeout(() => void loadHome().catch(() => {}), 1500);
    if (document.readyState === 'complete') load();
    else window.addEventListener('load', load, { once: true });
  }, []);

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <Suspense fallback={<div className="min-h-screen bg-[#0B131C]" aria-busy="true" />}>
              <ValorantLanding />
            </Suspense>
          }
        />
        <Route
          path="/classic"
          element={
            <Suspense fallback={null}>
              <Landing />
              <PageReady />
            </Suspense>
          }
        />
        <Route path="/work/:id" element={<CaseStudy />} />
        {/* The classic site keeps its own copies of the case studies. */}
        <Route path="/classic/work/:id" element={<CaseStudy classic />} />
      </Routes>
      <RouteBadge />
      <Analytics />
    </Router>
  );
}

export default App;
