import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { applyFontScale, getUserSettings } from './lib/storage';
import './index.css';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root bulunamadı.');
}

applyFontScale(getUserSettings().fontScale);

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
