// Run: node --require tsx/cjs scripts/check-finance-admin-actions.cjs
// Exercise real action exports with Next's request storage and no auth cookies.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
globalThis.AsyncLocalStorage = require('node:async_hooks').AsyncLocalStorage;
require('@next/env').loadEnvConfig(process.cwd());

// Match Next's server-only webpack alias outside the webpack runtime.
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) {
  if (request === 'server-only') request = 'next/dist/compiled/server-only/empty';
  return resolve.call(this, request, ...args);
};
const { requestAsyncStorage } = require('next/dist/client/components/request-async-storage.external');
const { RequestCookies } = require('next/dist/compiled/@edge-runtime/cookies');
const uuid = '00000000-0000-4000-8000-000000000000';
const cases = {
  posts:{createPost:[{}],updatePost:[uuid,{}],deletePost:[uuid],getPostById:[uuid],listPostsAdmin:[]},
  taxonomy:{listCategoriesAdmin:[],listTagsAdmin:[],listAuthorsAdmin:[],createCategory:[{}],updateCategory:[uuid,{}],deleteCategory:[uuid],createTag:[{}],deleteTag:[uuid],createAuthor:[{}],updateAuthor:[uuid,{}]},
  media:{listMedia:[],listMediaAdmin:[],addMediaUrl:['https://example.com/test.png'],deleteMedia:[uuid]},
};
const results = [];
const originalFetch = globalThis.fetch;
const originalError = console.error;
let networkCalls = 0;
globalThis.fetch = async () => { networkCalls++; throw new Error('Unexpected network call before authorization'); };
console.error = () => {};
(async () => {
  try {
    await requestAsyncStorage.run({cookies:new RequestCookies(new Headers()), headers:new Headers()}, async () => {
      for (const [file,actions] of Object.entries(cases)) {
        const mod = require(`../src/domains/finance/data/${file}.ts`);
        for (const [name,args] of Object.entries(actions)) {
          let error;
          try {
            const result = await mod[name](...args);
            error = result?.error;
          } catch (err) { error = err.message; }
          assert.equal(error,'Unauthorized',`${name} must reject before validation/database access`);
          results.push({name,passed:true,error});
        }
      }
      const layout = require('../src/app/admin/finance/(protected)/layout.tsx').default;
      await assert.rejects(layout({children:null}), err => err.digest?.includes('/admin/finance/login'));
      results.push({name:'protected layout independently redirects signed-out request',passed:true});
      const { verifyAdminSession } = require('../src/domains/finance/data/admin-session.ts');
      assert.equal(await verifyAdminSession(),false);
      results.push({name:'login verification action denies signed-out request',passed:true});
      const { POST } = require('../src/app/api/admin/finance/uploads/route.ts');
      const { NextRequest } = require('next/server');
      for (const operation of ['prepare','complete','discard']) {
        const response = await POST(new NextRequest('http://localhost:3100/api/admin/finance/uploads', {
          method:'POST', body:JSON.stringify({operation}), headers:{'content-type':'application/json'},
        }));
        assert.equal(response.status,401);
        results.push({name:`upload API ${operation} independently denies signed-out request`,passed:true});
      }
    });
    assert.equal(networkCalls,0);
    fs.mkdirSync('audit-tmp',{recursive:true});
    fs.writeFileSync('audit-tmp/final-url-action-results.json',JSON.stringify({results,networkCalls},null,2));
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalError;
    Module._resolveFilename = resolve;
  }
  console.log(`${results.length} independent action/layout authorization checks passed; no network/database calls.`);
})().catch(err => { console.error(err); process.exitCode=1; });
