import '@fontsource-variable/noto-serif-sc';
import '@fontsource/liu-jian-mao-cao/400.css';
import '@fontsource/long-cang/400.css';
import '@fontsource/ma-shan-zheng/400.css';
import '@fontsource/zhi-mang-xing/400.css';
import './ui/styles.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router';
import { App } from './ui/App';

const queries = new QueryClient({
  defaultOptions: { queries: { staleTime: Infinity, gcTime: Infinity, retry: 1 } },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queries}>
      {/* Hash routes need no server rules, so links work on GitHub Pages. */}
      <HashRouter>
        <App />
      </HashRouter>
    </QueryClientProvider>
  </StrictMode>,
);
