const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const repo=path.resolve(__dirname,'../../../..');
const registry='src/domains/developers/registry';
function fixture(run) {
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'racira-dev-content-'));
 try {
  fs.mkdirSync(path.join(root,registry),{recursive:true});
  fs.cpSync(path.join(repo,registry,'seo'),path.join(root,registry,'seo'),{recursive:true});
  for(const file of ['tool-seo.json','tool-descriptions.json'])fs.copyFileSync(path.join(repo,registry,file),path.join(root,registry,file));
  run(root);
 }finally{
  assert.equal(path.dirname(root),os.tmpdir());assert(path.basename(root).startsWith('racira-dev-content-'));
  fs.rmSync(root,{recursive:true,force:true});
 }
}
function check(root){return spawnSync(process.execPath,[path.join(repo,'scripts/check-developer-content.cjs'),'--public','--static'],{cwd:root,encoding:'utf8'});}
function source(root,mutate){const file=path.join(root,registry,'seo/source/batch-03.json');const data=JSON.parse(fs.readFileSync(file));mutate(data);fs.writeFileSync(file,JSON.stringify(data));}
test('all 34 public entries pass coverage, source parity and repetition checks',()=>fixture(root=>{const result=check(root);assert.equal(result.status,0,result.stderr);}));
test('Windows checkout newlines do not create false generated-content drift',()=>fixture(root=>{for(const file of ['tool-seo.json','tool-descriptions.json']){const target=path.join(root,registry,file);fs.writeFileSync(target,fs.readFileSync(target,'utf8').replace(/\r?\n/g,'\r\n'));}const result=check(root);assert.equal(result.status,0,result.stderr);}));
test('reused tool paragraphs fail the content gate',()=>fixture(root=>{source(root,s=>s.tools[1].overview[0]=s.tools[0].overview[0]);const result=check(root);assert.notEqual(result.status,0);assert.match(result.stderr,/Repeated paragraph/);}));
test('reused FAQ questions fail even with different answers',()=>fixture(root=>{source(root,s=>s.tools[1].faq[0].question=s.tools[0].faq[0].question);const result=check(root);assert.notEqual(result.status,0);assert.match(result.stderr,/Repeated FAQ/);}));
test('metadata drift fails instead of silently publishing stale descriptions',()=>fixture(root=>{const file=path.join(root,registry,'tool-descriptions.json');const data=JSON.parse(fs.readFileSync(file));data['pkce-generator']='Stale metadata';fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');const result=check(root);assert.notEqual(result.status,0);}));
