import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
const require=createRequire(import.meta.url);
const source=path.dirname(require.resolve('pdfjs-dist/package.json'));
const version=JSON.parse(fs.readFileSync(path.join(source,'package.json'))).version;
const target=path.resolve('public/pdf-assets/pdfjs',version);
if(version!=='4.10.38')throw Error('Update pdfjs-runtime.ts and its assets when upgrading PDF.js');
const files=[['build/pdf.worker.min.mjs','pdf.worker.min.mjs'],['LICENSE','LICENSE']];
for(const folder of ['standard_fonts','cmaps'])for(const name of fs.readdirSync(path.join(source,folder)))files.push([`${folder}/${name}`,`${folder}/${name}`]);
const hash=b=>createHash('sha256').update(b).digest('hex');
for(const [from,to]of files){const src=path.join(source,from),dst=path.join(target,to);const expected=fs.readFileSync(src);if(process.argv.includes('--check')){if(!fs.existsSync(dst)||hash(fs.readFileSync(dst))!==hash(expected))throw Error(`Missing or stale PDF.js asset: ${to}`);}else{fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,expected);}}
console.log(`${process.argv.includes('--check')?'Verified':'Copied'} ${files.length} PDF.js ${version} assets (including licenses).`);
