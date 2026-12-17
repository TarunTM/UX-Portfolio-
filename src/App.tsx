import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import ValorantLanding from './pages/ValorantLanding';
import CaseStudy from './pages/CaseStudy';
import AntigravityBadge from './components/AntigravityBadge';
import { signalAppReady } from './lib/swordIntro';

// The classic portfolio is no longer the home page; load it only when visited.
const Landing = lazy(() => import('./pages/Landing'));

const RouteBadge: React.FC = () => {
  const { pathname } = useLocation();
  if (pathname === '/') return null;
  return <AntigravityBadge />;
};

function App() {
  // Lets the sword-pull intro know the page has rendered and can be revealed.
  useEffect(() => {
    signalAppReady();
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
      </Routes>
      <RouteBadge />
      <Analytics />
    </Router>
  );
}

export default App;
