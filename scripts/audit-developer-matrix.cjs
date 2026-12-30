const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{createHash}=require('node:crypto');
require('tsx/cjs');require('tsx/esm/api').register();
const {casesFor,textSlugs,normal}=require('../e2e/fixtures/developers-batch-b.cjs');
const hash=s=>createHash('sha256').update(normal(s)).digest('hex');
(async()=>{const results=[];
for(const slug of textSlugs){if(slug==='markdown-previewer'){results.push({slug,status:'NOT TESTED',reason:'DOM sanitizer is covered in the browser matrix'});continue;}
const d=require(path.resolve(`src/components/developers/tools/definitions/${slug}.tsx`)).definition;
for(const c of casesFor(slug)){let result,error;try{result=await d.transform({input:c.input,secondInput:c.secondInput||'',options:{...d.defaultOptions,...c.options}});}catch(e){error=e.message;}
let status='PASS',failure;
try{if(c.error)assert(error,'Expected an error');else{assert(!error,error);if(c.check==='currentDate'){const date=new Date(/^UTC:\s+(.*)$/m.exec(result.output)?.[1]);assert(Math.abs(date.getTime()-Date.now())<10000);}else if(c.check==='sqlTokens'||c.check==='prismaTokens')assert.equal(result.output.replace(/\s/g,'').toLowerCase(),c.expected.replace(/\s/g,'').toLowerCase());else if(c.prefix)assert(result.output.startsWith(c.expected));else assert.equal(hash(result.output),hash(c.expected));}}catch(e){status='FAIL';failure=e.message.slice(0,500);}
results.push({slug,case:c.name,kind:c.kind,status,inputLength:c.input.length,outputLength:result?.output?.length,error,failure,expectedPrefix:c.expected?.slice(0,120),actualPrefix:result?.output?.slice(0,120)});
}}
const out=process.env.DEVELOPER_MATRIX_REPORT||path.resolve('test-results/developer-matrix.json');fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(results,null,2));const failures=results.filter(r=>r.status==='FAIL');console.log(JSON.stringify({cases:results.length,failed:failures.length,failures},null,2));process.exitCode=failures.length?1:0;
})().catch(e=>{console.error(e);process.exitCode=1;});
