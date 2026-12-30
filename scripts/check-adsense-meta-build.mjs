import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const dist=process.argv[2] || '.next-audit';
const directory=path.join(dist,'server','app');
const files=[];
function walk(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,item.name);if(item.isDirectory())walk(file);else if(file.endsWith('.html'))files.push(file);}}
walk(directory);
const allowlist=fs.readFileSync('src/domains/developers/allowlist.ts','utf8').split('];')[0];
const slugs=[...allowlist.matchAll(/"([a-z0-9-]+)"/g)].map(match=>match[1]);
for(const slug of slugs)assert(files.includes(path.join(directory,'developers',slug+'.html')),`Missing built tool: ${slug}`);
let metaPages=0;
for(const file of files){
  const html=fs.readFileSync(file,'utf8');
  const metas=[...html.matchAll(/<meta\b[^>]*>/g)].map(match=>match[0]).filter(tag=>/name="google-adsense-account"/.test(tag));
  assert.equal(metas.length,1,`${file}: expected one server-rendered account meta tag`);
  assert.match(metas[0],/content="ca-pub-2583149493013973"/);
  const scripts=[...html.matchAll(/<script\b[^>]*>/g)].map(match=>match[0]);
  assert(!scripts.some(tag=>/adsbygoogle|googlesyndication|fundingchoicesmessages/i.test(tag)),`${file}: unexpected advertising/CMP script`);
  metaPages++;
}
assert(metaPages>34,'Expected the built site, not just one fixture');
console.log(JSON.stringify({result:'PASS',builtHtmlPages:metaPages,developerTools:slugs.length,serverMetaTag:'PASS',advertisingScripts:0,cmpScripts:0},null,2));
