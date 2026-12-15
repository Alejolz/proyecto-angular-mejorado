import { defineConfig } from '@playwright/test';

// Pruebas de navegador de la portada.
// Por defecto usan el Chromium de Playwright (`npx playwright install chromium`).
// En local se puede usar un navegador ya instalado: PW_CHANNEL=msedge npm run e2e
const channel = process.env['PW_CHANNEL'];

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4200',
    ...(channel ? { channel } : {}),
  },
  projects: [
    {
      name: 'movil-320x568',
      use: { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true },
    },
    {
      name: 'escritorio-1366x768',
      use: { viewport: { width: 1366, height: 768 } },
    },
  ],
  webServer: {
    command: 'npm run start -- --host 127.0.0.1 --port 4200',
    url: 'http://127.0.0.1:4200',
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000,
  },
});
