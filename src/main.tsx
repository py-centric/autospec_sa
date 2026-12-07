import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { BRAND_CONFIG } from './config/brand.ts';
import { trackCookielessEvent } from './utils/pcAnalytics.ts';

trackCookielessEvent(BRAND_CONFIG.analyticsWebsiteId, 'pageview');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (typeof window !== 'undefined' && 'serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Offline registration failure should never interrupt the UI.
    });
  });
}
