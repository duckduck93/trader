import { RouterProvider } from 'react-router';
import { ThemeProvider } from './providers/ThemeProvider';
import { I18nProvider } from '@/shared/i18n';
import { router } from './router';
import '@/shared/styles/index.css';

export function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <RouterProvider router={router} />
      </I18nProvider>
    </ThemeProvider>
  );
}
