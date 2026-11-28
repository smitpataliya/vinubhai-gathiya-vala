import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from '@/App';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import '@/index.css';

const rootContainer = document.getElementById('root');
if (rootContainer) {
  createRoot(rootContainer).render(
    <StrictMode>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </StrictMode>
  );
}
