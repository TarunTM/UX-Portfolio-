import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import ValorantLanding from './pages/ValorantLanding';
import CaseStudy from './pages/CaseStudy';
import AntigravityBadge from './components/AntigravityBadge';
import { signalAppReady } from './lib/swordIntro';
import { valorantCaseStudyLoaders } from './lib/caseStudyLoaders';

// The classic portfolio is no longer the home page; load it only when visited.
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
  // Lets the sword-pull intro know the page has rendered and can be revealed.
  // The agent select sends this itself, once its images have loaded.
  useEffect(() => {
    if (window.location.pathname !== '/') signalAppReady();
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<ValorantLanding />} />
        <Route
          path="/classic"
          element={
            <Suspense fallback={null}>
              <Landing />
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
