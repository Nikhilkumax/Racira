import { defineConfig } from '@playwright/test';

// Run only against a separately started production server. No copied trees,
// junctions, symlinks, or development fallback.
export default defineConfig({
  testDir: '.',
  testMatch: [
    'developers-audit-batch1.test.ts', 'developers-audit-batch2.test.ts',
    'developers-batch-b.test.ts', 'developers-batch-b-regressions.test.ts',
    'developers-clearing-batch-b.test.ts', 'developers-option-values-batch-b.test.ts',
    'developers-content-batch-a.test.ts', 'developers-quoted-printable-batch-b.test.ts',
    'developers-demotion.test.ts', 'developers-final.test.ts', 'adsense-verification.test.ts',
    'developers-category-guides.test.ts',
  ],
  workers: 1,
  timeout: 120000,
  expect: { timeout: 10000 },
  outputDir: '../test-results/developers-final',
  reporter: [['list'], ['json', { outputFile: '../test-results/developers-final-results.json' }]],
  use: {
    baseURL: process.env.RACIRA_TEST_BASE_URL || 'http://127.0.0.1:3219',
    viewport: { width: 375, height: 812 },
    permissions: ['clipboard-read', 'clipboard-write'],
    acceptDownloads: true,
    screenshot: 'only-on-failure',
  },
});
