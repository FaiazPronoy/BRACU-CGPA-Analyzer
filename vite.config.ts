import react from '@vitejs/plugin-react';
import { defineConfig, Plugin } from 'vite';

// GitHub Pages cannot set headers, so the policy ships as a meta tag. It is added
// to the production build only, because the dev server relies on inline scripts.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "worker-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self' data: blob:",
  "connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

const contentSecurityPolicy = (): Plugin => ({
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
});

export default defineConfig({
  base: './',
  plugins: [react(), contentSecurityPolicy()],
  server: { port: 5180, strictPort: true },
  build: { chunkSizeWarningLimit: 700 },
  test: { exclude: ['node_modules/**', 'dist/**'] },
} as Parameters<typeof defineConfig>[0]);
