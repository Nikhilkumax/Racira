// Run: node --require tsx/cjs scripts/check-finance-admin-policy.cjs
// Auth.getUser() responses are fixtures; the application policy/guards are real.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
globalThis.AsyncLocalStorage = require('node:async_hooks').AsyncLocalStorage;
const originalLoad = Module._load;
const originalResolve = Module._resolveFilename;
const originalFetch = globalThis.fetch;
const originalError = console.error;
const envBefore = {...process.env};
let state;
const results = [];
const record = name => results.push({name,passed:true});
function permitted() {
  return !state.error && state.user?.email && (process.env.ADMIN_EMAILS || '').split(/[,\n]/)
    .map(s=>s.trim().toLowerCase()).filter(Boolean).includes(state.user.email.trim().toLowerCase());
}
function privilegedOperation() {
  assert(permitted() && state.authCalls > 0,'no operation before verified authorization');
  state.operations++;
}
const mockClient = {
  auth: {
    async getUser() { state.authCalls++; return {data:{user:state.user},error:state.error}; },
    getSession() { throw new Error('getSession() must not authorize admins'); },
    async signOut() { return {error:null}; },
  },
  storage: {from() { return {
    async createSignedUploadUrl(path) { privilegedOperation(); return {data:{path,token:'fixture-upload-token'},error:null}; },
    getPublicUrl(path) { privilegedOperation(); return {data:{publicUrl:`https://example.invalid/${path}`}}; },
    async remove() { privilegedOperation(); return {error:null}; },
  }; }},
  from(table) { privilegedOperation(); assert.equal(table,'media'); return {
    insert(row) { return {select() { return {async single() { return {data:{id:'fixture-media',...row},error:null}; }}; }}; },
  }; },
};
Module._resolveFilename = function(request,...args) {
  if (request === 'server-only') request = 'next/dist/compiled/server-only/empty';
  return originalResolve.call(this,request,...args);
};
Module._load = function(request,...args) {
  if (request === '@supabase/ssr') return {createServerClient:()=>mockClient};
  return originalLoad.call(this,request,...args);
};
globalThis.fetch = async () => { throw new Error('No real network requests allowed in policy tests'); };
console.error = () => {};
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.invalid';
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'fixture-public-key';

(async () => {
  try {
    const {requestAsyncStorage} = require('next/dist/client/components/request-async-storage.external');
    const {RequestCookies} = require('next/dist/compiled/@edge-runtime/cookies');
    const {NextRequest} = require('next/server');
    const {requireAdmin} = require('../src/domains/finance/data/auth.ts');
    const {verifyAdminSession} = require('../src/domains/finance/data/admin-session.ts');
    const {middleware} = require('../src/middleware.ts');
    const layout = require('../src/app/admin/finance/(protected)/layout.tsx').default;
    const {POST} = require('../src/app/api/admin/finance/uploads/route.ts');
    const context = {cookies:new RequestCookies(new Headers({cookie:'email=admin@example.com'})),headers:new Headers()};
    const scenarios = [
      {name:'signed out despite claimed cookie email',allow:'admin@example.com',user:null,status:401},
      {name:'empty allowlist denies a signed-in user',allow:'',user:{email:'admin@example.com'},status:403},
      {name:'blank entries deny everyone',allow:' , \n , ',user:{email:'admin@example.com'},status:403},
      {name:'unlisted email with admin metadata denied',allow:'admin@example.com',user:{email:'other@example.com',app_metadata:{role:'admin'}},status:403},
      {name:'email suffix does not match',allow:'admin@example.com',user:{email:'admin@example.com.attacker.invalid'},status:403},
      {name:'wildcard is not an allowlist',allow:'*',user:{email:'admin@example.com'},status:403},
      {name:'missing verified email denied',allow:'admin@example.com',user:{id:'user-without-email'},status:403},
      {name:'getUser error overrides supplied user',allow:'admin@example.com',user:{email:'admin@example.com'},error:{message:'Auth failed'},status:401},
      {name:'listed email allowed without metadata role',allow:'admin@example.com',user:{email:'admin@example.com'},status:200},
      {name:'case, whitespace, and multiple emails supported',allow:' first@example.com, ADMIN@EXAMPLE.COM \n last@example.com ',user:{email:'Admin@Example.com'},status:200},
    ];
    await requestAsyncStorage.run(context,async()=>{
      for (const scenario of scenarios) {
        process.env.ADMIN_EMAILS=scenario.allow;
        state={user:scenario.user,error:scenario.error||null,authCalls:0,operations:0};
        if (scenario.status===200) assert.equal(await requireAdmin(),scenario.user);
        else await assert.rejects(requireAdmin(),err=>err.status===scenario.status);
        assert.equal(state.authCalls,1);
        record(`${scenario.name}: server guard uses getUser`);
        assert.equal(await verifyAdminSession(),scenario.status===200);
        record(`${scenario.name}: login server verification`);
        if (scenario.status===200) assert.equal(await layout({children:'protected'}),'protected');
        else await assert.rejects(layout({children:'protected'}),err=>err.digest?.includes('/admin/finance/login'));
        record(`${scenario.name}: protected layout`);
        const response=await middleware(new NextRequest('http://localhost:3100/admin/finance/posts'));
        assert.equal(response.status,scenario.status===200?200:307);
        if (scenario.status!==200) assert.equal(new URL(response.headers.get('location')).pathname,'/admin/finance/login');
        assert.match(response.headers.get('cache-control'),/no-store/);
        record(`${scenario.name}: middleware`);
        const login=await middleware(new NextRequest('http://localhost:3100/admin/finance/login'));
        assert.equal(login.status,scenario.status===200?307:200);
        record(`${scenario.name}: login does not loop`);
        const loginAction=await middleware(new NextRequest('http://localhost:3200/admin/finance/login',{
          method:'POST',headers:{'next-action':'fixture-verify-admin-session'},
        }));
        assert.equal(loginAction.status,200, 'login verification POST must reach its server action');
        assert.equal(loginAction.headers.get('location'),null);
        assert.equal(loginAction.headers.get('x-middleware-next'),'1');
        assert.match(loginAction.headers.get('cache-control'),/no-store/);
        record(`${scenario.name}: login verification POST reaches the independent action guard`);
        for (const operation of ['prepare','complete','discard']) {
          const api=await POST(new NextRequest('http://localhost:3100/api/admin/finance/uploads',{
            method:'POST',body:JSON.stringify({operation}),headers:{'content-type':'application/json'},
          }));
          assert.equal(api.status,scenario.status===200?400:scenario.status);
          record(`${scenario.name}: upload API ${operation}`);
        }
        assert.equal(state.operations,0);
      }
      const uuid='00000000-0000-4000-8000-000000000000';
      const actions={
        posts:{createPost:[{}],updatePost:[uuid,{}],deletePost:[uuid],getPostById:[uuid],listPostsAdmin:[]},
        taxonomy:{listCategoriesAdmin:[],listTagsAdmin:[],listAuthorsAdmin:[],createCategory:[{}],updateCategory:[uuid,{}],deleteCategory:[uuid],createTag:[{}],deleteTag:[uuid],createAuthor:[{}],updateAuthor:[uuid,{}]},
        media:{listMedia:[],listMediaAdmin:[],addMediaUrl:['https://example.invalid/image.png'],deleteMedia:[uuid]},
      };
      for (const allow of ['', 'admin@example.com']) {
        process.env.ADMIN_EMAILS=allow;
        state={user:{email:'unlisted@example.com',app_metadata:{role:'admin'}},error:null,authCalls:0,operations:0};
        for (const [file,entries] of Object.entries(actions)) {
          const mod=require(`../src/domains/finance/data/${file}.ts`);
          for (const [name,args] of Object.entries(entries)) {
            let error;
            try { error=(await mod[name](...args))?.error; } catch(err) {error=err.message;}
            assert.equal(error,'Forbidden',name);
            record(`${allow?'unlisted email':'empty allowlist'}: action ${name}`);
          }
        }
        assert.equal(state.operations,0);
      }
      process.env.ADMIN_EMAILS='admin@example.com';
      state={user:{email:'admin@example.com'},error:null,authCalls:0,operations:0};
      async function api(body,origin='http://localhost:3100') {
        return POST(new NextRequest('http://localhost:3100/api/admin/finance/uploads',{
          method:'POST',body:JSON.stringify(body),headers:{'content-type':'application/json',origin},
        }));
      }
      const prepared=await api({operation:'prepare',contentType:'image/webp',size:1024});
      assert.equal(prepared.status,200);
      const upload=await prepared.json();
      assert.equal(upload.token,'fixture-upload-token');
      record('allowed user can prepare a signed upload without role metadata');
      const completed=await api({operation:'complete',path:upload.path,alt:'test',width:100,height:100});
      assert.equal(completed.status,200);
      assert.equal((await completed.json()).id,'fixture-media');
      record('allowed user can register uploaded media');
      assert.equal((await api({operation:'discard',path:upload.path})).status,200);
      record('allowed user can clean up an upload');
      const before=state.operations;
      assert.equal((await api({operation:'complete',path:'../../escape',alt:'',width:1,height:1})).status,400);
      assert.equal((await api({operation:'prepare',contentType:'image/webp',size:1024},'https://untrusted.invalid')).status,403);
      assert.equal(state.operations,before);
      record('invalid paths and cross-origin upload requests rejected before operations');
    });
    fs.mkdirSync('audit-tmp',{recursive:true});
    fs.writeFileSync('audit-tmp/final-url-policy-results.json',JSON.stringify(results,null,2));
  } finally {
    Module._load=originalLoad; Module._resolveFilename=originalResolve;
    globalThis.fetch=originalFetch; console.error=originalError;
    for (const key of ['ADMIN_EMAILS','NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_ANON_KEY']) {
      if (envBefore[key]===undefined) delete process.env[key]; else process.env[key]=envBefore[key];
    }
  }
  console.log(`${results.length} email-allowlist policy, middleware, action, layout, and Finance API checks passed.`);
})().catch(err=>{console.error(err);process.exitCode=1;});
