import '@fontsource/berkshire-swash/latin-400.css';
import '@fontsource/berkshire-swash/latin-ext-400.css';
import '@fontsource-variable/figtree/index.css';
import { createRoot } from 'react-dom/client';
import { LanguageProvider } from './i18n/language';
import { App } from './ui/App';
import './ui/styles.css';

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>,
);
