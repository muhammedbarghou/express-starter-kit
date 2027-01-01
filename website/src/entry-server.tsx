import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from '@/App';

/** Renders the landing page to static HTML for the production build. */
export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

export { getStructuredData } from '@/lib/seo';
