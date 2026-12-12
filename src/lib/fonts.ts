import localFont from 'next/font/local';

export const vazirmatn = localFont({
  src: '../../public/fonts/Vazirmatn-Variable.ttf',
  variable: '--font-vazirmatn',
  weight: '100 900',
  display: 'swap',
  fallback: ['Tahoma', 'Arial', 'sans-serif'],
});

export const inter = localFont({
  src: '../../public/fonts/Inter-Variable.woff2',
  variable: '--font-inter',
  weight: '100 900',
  display: 'swap',
  fallback: ['system-ui', 'Arial', 'sans-serif'],
});

export const jakarta = localFont({
  src: '../../public/fonts/PlusJakartaSans-Variable.woff2',
  variable: '--font-jakarta',
  weight: '200 800',
  display: 'swap',
  fallback: ['system-ui', 'Arial', 'sans-serif'],
});

export const jetbrains = localFont({
  src: '../../public/fonts/JetBrainsMono-Variable.woff2',
  variable: '--font-jetbrains',
  weight: '100 800',
  display: 'swap',
  fallback: ['ui-monospace', 'SFMono-Regular', 'monospace'],
});
