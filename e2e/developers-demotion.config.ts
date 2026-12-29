import {defineConfig} from '@playwright/test';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
export default defineConfig({
  testDir:'.',testMatch:['developers-batch1.test.ts','developers-batch2.test.ts','developers-batch2b.test.ts','developers-batch3.test.ts','developers-demotion.test.ts'],
  workers:1,timeout:120000,expect:{timeout:10000},reporter:'list',
  outputDir:process.env.RACIRA_TEST_OUTPUT??join(tmpdir(),'racira-developers-demotion-playwright'),
  use:{baseURL:process.env.RACIRA_TEST_BASE_URL??'http://127.0.0.1:3224',viewport:{width:375,height:812},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true,screenshot:'only-on-failure'},
});
