const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const {webcrypto}=require('node:crypto');
require('tsx/cjs');
require('tsx/esm/api').register();
process.env.TZ='UTC';
const sourceDir='src/domains/developers/registry/seo/source';
const batch=process.argv.find(s=>/^\d{2}$/.test(s));
const files=fs.readdirSync(sourceDir).filter(s=>/^batch-\d{2}\.json$/.test(s) && (!batch||s===`batch-${batch}.json`));
const allFiles=fs.readdirSync(sourceDir).filter(s=>/^batch-\d{2}\.json$/.test(s));
const all=allFiles.flatMap(s=>JSON.parse(fs.readFileSync(path.join(sourceDir,s),'utf8')).tools);
const selected=files.flatMap(s=>JSON.parse(fs.readFileSync(path.join(sourceDir,s),'utf8')).tools);
assert(selected.length>0,'No authored tools selected; missing batch source cannot pass');
const prose=new Map(),questions=new Map();
for(const tool of all) {
 for(const text of [...tool.overview,...tool.steps,...tool.errors,...(tool.details||[]),tool.privacy,...tool.faq.map(f=>f.answer)]) {
  const normalized=text.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim().toLowerCase();
  assert(normalized.length>0,`${tool.slug}: empty prose`);
  assert(!prose.has(normalized)||prose.get(normalized)===tool.slug,`Repeated paragraph: ${tool.slug} and ${prose.get(normalized)}: ${text}`);
  prose.set(normalized,tool.slug);
 }
 for(const faq of tool.faq) {
  const q=faq.question.toLowerCase().replace(/\s+/g,' ').trim();
  assert(!questions.has(q),`Repeated FAQ: ${tool.slug} and ${questions.get(q)}`);questions.set(q,tool.slug);
 }
 assert(tool.examples.length && tool.errors.length && tool.description,`${tool.slug}: incomplete editorial source`);
}
if(process.argv.includes('--public')) {
 const {DEVELOPER_ALLOWLIST}=require('../src/domains/developers/allowlist.ts');
 const content=JSON.parse(fs.readFileSync('src/domains/developers/registry/tool-seo.json','utf8'));
 const descriptions=JSON.parse(fs.readFileSync('src/domains/developers/registry/tool-descriptions.json','utf8'));
 assert.deepEqual(all.map(t=>t.slug).sort(),DEVELOPER_ALLOWLIST.filter(s=>!['css-grid-generator','uuid-generator','quoted-printable-encoder'].includes(s)).sort(),'The 31 Batch A tools must be covered exactly once');
 assert.equal(new Set(DEVELOPER_ALLOWLIST.map(slug=>descriptions[slug])).size,34,'Public descriptions must be unique');
 for(const slug of DEVELOPER_ALLOWLIST)assert(descriptions[slug],`Missing useful metadata for ${slug}`);
 const blocks=new Map(),publicQuestions=new Map();
 const question=(text,slug)=>{
  const normalized=text.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim().toLowerCase();
  assert(!publicQuestions.has(normalized)||publicQuestions.get(normalized)===slug,`Repeated public FAQ question: ${slug} and ${publicQuestions.get(normalized)}`);
  publicQuestions.set(normalized,slug);
 };
 for(const slug of DEVELOPER_ALLOWLIST)for(const section of content[slug].sections) {
  if(section.subHeading?.endsWith('?'))question(section.subHeading,slug);
  for(const block of section.content||[])for(const match of (block.text||'').matchAll(/<h3>(.*?)<\/h3>/gs))question(match[1],slug);
 }
 for(const slug of DEVELOPER_ALLOWLIST) for(const section of content[slug].sections) for(const block of section.content||[]) {
  if(block.type!=='paragraph')continue;
  const text=block.text.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim().toLowerCase();
  if(text.length<25)continue;
  assert(!blocks.has(text)||blocks.get(text)===slug,`Repeated public paragraph/FAQ: ${slug} and ${blocks.get(text)}`);blocks.set(text,slug);
 }
 for(const file of allFiles)require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'apply-developer-content-batch.cjs'),file.slice(6,8),'--check'],{stdio:'pipe'});
}
if(process.argv.includes('--static')) {
 console.log(`PASS: authored coverage, distinct metadata, generated-source parity and unique prose/FAQs (${all.length} rewritten tools; 34 public entries when --public is set)`);
 process.exit(0);
}
(async()=>{
 let count=0;
 for(const tool of selected) {
  const {definition}=require(path.resolve(`src/components/developers/tools/definitions/${tool.slug}.tsx`));
  for(const example of tool.examples) {
   const native=Object.getOwnPropertyDescriptor(globalThis,'crypto');
   if(example.randomBytes || example.randomWords) Object.defineProperty(globalThis,'crypto',{configurable:true,value:{subtle:webcrypto.subtle,getRandomValues(array){array.set(example.randomBytes?Buffer.from(example.randomBytes,'base64url'):example.randomWords);return array;}}});
   try {
    let actual,error;
    try {
     if(tool.slug==='markdown-previewer') {
      const {chromium,expect}=require('@playwright/test');
      const browser=await chromium.launch();
      try {
       const context=await browser.newContext({permissions:['clipboard-read','clipboard-write'],viewport:{width:375,height:812}});
       const page=await context.newPage(),requests=[],errors=[];
       page.on('request',r=>{if(r.url().includes('resource.example.invalid'))requests.push(r.url());});
       page.on('pageerror',e=>errors.push(e.message));
       assert.equal((await page.goto((process.env.DEVELOPER_TEST_BASE_URL||'http://localhost:3105')+'/developers/markdown-previewer',{waitUntil:'domcontentloaded',timeout:180000})).status(),200);
       await page.waitForFunction(()=>{const el=document.querySelector('textarea');return el&&Object.keys(el).some(k=>k.startsWith('__reactProps'));});
       await page.locator('textarea').fill(example.input);
       await expect(page.locator('.racira-page-container.pt-3 div.h-72')).toHaveJSProperty('innerHTML',example.output,{timeout:60000});
       await page.getByRole('button',{name:'Copy output',exact:true}).click();
       const output=(await page.evaluate(()=>navigator.clipboard.readText())).replace(/\r\n/g,'\n');
       assert.deepEqual(requests,[],'Markdown preview requested a pasted resource URL');
       assert.deepEqual(errors,[],'Markdown preview page errors');
       actual={output,html:await page.locator('.racira-page-container.pt-3 div.h-72').innerHTML()};
      } finally {await browser.close();}
     } else actual=await definition.transform({input:example.input||'',secondInput:example.secondInput||'',options:{...definition.defaultOptions,...example.options}});
    }catch(e){error=e.message;}
    if(example.error) assert(error && (example.anyError || (example.errorExact ? error===example.error : error.includes(example.error))),`${tool.slug}/${example.title}: expected error ${example.error}, got ${error||JSON.stringify(actual)}`);
    else {
     assert(!error,`${tool.slug}/${example.title}: ${error}`);
     if(example.normalizeSvgId) {
      const id=/clipPath id="([^"]+)"/.exec(actual.output)?.[1];
      assert(id && actual.output.includes(`clip-path="url(#${id})"`),`${tool.slug}: SVG id/reference mismatch`);
      assert.equal(actual.html,actual.output,'SVG preview and exported SVG differ');
      actual={...actual,output:actual.output.replaceAll(id,'clip-demo'),html:actual.html.replaceAll(id,'clip-demo')};
     }
     if(example.outputPrefix) assert(actual.output.startsWith(example.output),`${tool.slug}: output prefix mismatch: ${actual.output}`);
     else assert.equal(actual.output,example.output,`${tool.slug}/${example.title}`);
     if(example.html!==undefined) assert.equal(actual.html,example.html,`${tool.slug}: preview HTML mismatch`);
     if(tool.slug==='esm-commonjs-converter') {
      if(example.options.dir==='to-cjs') {const exports={};require('node:vm').runInNewContext(actual.output,{exports});assert.equal(exports.answer,42);}
      else {const exported=await import('data:text/javascript;base64,'+Buffer.from(actual.output).toString('base64'));assert.equal(exported.default.answer,42);}
     }
     if(tool.slug==='json-to-typescript') {
      const ts=require('typescript'),file=path.resolve('developer-example.ts').replace(/\\/g,'/');
      const options={noEmit:true,strict:true,skipLibCheck:true,target:ts.ScriptTarget.ES2020,types:[]};
      const host=ts.createCompilerHost(options),read=host.getSourceFile.bind(host);
      host.getSourceFile=(name,version,...rest)=>name.replace(/\\/g,'/')===file?ts.createSourceFile(file,actual.output,version,true):read(name,version,...rest);
      const diagnostics=ts.getPreEmitDiagnostics(ts.createProgram([file],options,host));
      assert.equal(diagnostics.length,0,ts.formatDiagnosticsWithColorAndContext(diagnostics,{getCanonicalFileName:n=>n,getCurrentDirectory:()=>process.cwd(),getNewLine:()=> '\n'}));
     }
    }
    count++;
   }finally{if(native)Object.defineProperty(globalThis,'crypto',native);}
  }
  console.log(`PASS ${tool.slug}: ${tool.examples.length} documented examples executed against actual definition`);
 }
 console.log(`PASS: ${count} examples, ${selected.length} tools; unique authored prose/FAQs across ${all.length} tools`);
})().catch(error=>{console.error(error);process.exitCode=1;});
