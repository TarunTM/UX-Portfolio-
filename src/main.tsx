import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// A tab left open while the site was updated asks for page files that are gone.
// Load the new version instead, once, so a real outage can't cause a loop.
window.addEventListener('vite:preloadError', (event) => {
  try {
    const last = Number(sessionStorage.getItem('reloaded-for-update') ?? 0);
    if (Date.now() - last < 60_000) return;
    sessionStorage.setItem('reloaded-for-update', String(Date.now()));
  } catch {
    return;
  }
  event.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

