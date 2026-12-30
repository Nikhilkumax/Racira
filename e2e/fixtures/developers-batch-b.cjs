// Independent audit fixtures. Expected numeric/string results are constructed
// from the fixture data; hashes/signatures use Node's established crypto APIs.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dir=path.resolve('src/domains/developers/registry/seo/source');
const authored=fs.readdirSync(dir).filter(s=>/^batch-\d{2}\.json$/.test(s)).flatMap(s=>JSON.parse(fs.readFileSync(path.join(dir,s),'utf8')).tools);
const textSlugs=[...new Set(authored.map(t=>t.slug).filter(s=>!['pkce-generator','random-password-generator','svg-clip-path-generator'].includes(s)).concat('quoted-printable-encoder'))];
const normal=s=>s.replace(/\r\n/g,'\n');
const hex=(algo,text,key)=>key===undefined?crypto.createHash(algo.toLowerCase().replace('-','')).update(text).digest('hex'):crypto.createHmac(algo.toLowerCase().replace('-',''),key).update(text).digest('hex');
const json=value=>JSON.stringify(value,null,2);
const token=(payload,options)=>{const h=Buffer.from(JSON.stringify({alg:options.algo,typ:'JWT'})).toString('base64url'),p=Buffer.from(payload).toString('base64url'),data=h+'.'+p;return data+'.'+(options.algo==='none'?'':crypto.createHmac('sha256',options.secret).update(data).digest('base64url'));};
const casesFor=slug=>{
 const tool=authored.find(t=>t.slug===slug);
 let variants=[{}];
 const algos=['SHA-1','SHA-256','SHA-384','SHA-512'];
 if(slug==='hash-generator')variants=algos.map(algo=>({algo}));
 if(slug==='hmac-generator')variants=algos.map(algo=>({algo,key:'key'}));
 if(slug==='json-formatter')variants=['2','4','tab','0'].map(indent=>({indent}));
 if(slug==='json-escape-unescape')variants=['escape','unescape'].map(mode=>({mode}));
 if(slug==='base64-encoder-decoder')variants=['encode','decode'].flatMap(mode=>['std','url'].map(variant=>({mode,variant})));
 if(slug==='url-encoder-decoder')variants=['encode','decode'].flatMap(mode=>['component','full'].map(scope=>({mode,scope})));
 if(slug==='quoted-printable-encoder')variants=['encode','decode'].map(mode=>({mode}));
 if(slug==='jwt-generator')variants=['HS256','none'].map(algo=>({algo,secret:'secret'}));
 if(slug==='line-sorter')variants=['asc','desc'].map(order=>({order}));
 if(slug==='esm-commonjs-converter')variants=['to-cjs','to-esm'].map(dir=>({dir}));
 if(slug==='sql-formatter')variants=['sql','mysql','postgresql','sqlite','mariadb','tsql'].map(lang=>({lang}));
 if(slug==='json-to-typescript')variants=['Root','Person','123 demo',''].map(rootName=>({rootName}));
 if(slug==='json-path-finder')variants=['Ada','1.0','missing',''].map(q=>({q}));
 if(slug==='timezone-converter')variants=['UTC','America/New_York','Asia/Kolkata','Bad/Zone',''].map(tz=>({tz}));
 const cases=[];
 for(const options of variants) {
  const add=(kind,input,expected,extra={})=>cases.push({name:JSON.stringify(options)+'/'+kind,kind,input,expected,options,...extra});
  let valid=tool?.examples.find(e=>!e.error && !e.outputPrefix),input=valid?.input||'hello',expected=valid?.output||'';
  const largeText='café 🚀\n'.repeat(12000);
  if(slug==='hash-generator'||slug==='hmac-generator') {
   const key=slug==='hmac-generator'?options.key:undefined;
   for(const [kind,s]of [['valid','abc'],['invalid','<<<not structured data>>>'],['empty',''],['large',largeText]])add(kind,s,hex(options.algo,s,key),{invalidMeaning:kind==='invalid'?'N/A: every text string is accepted':''});
   continue;
  }
  if(slug==='base64-encoder-decoder') {
   const encode=s=>Buffer.from(s).toString(options.variant==='url'?'base64url':'base64');
   if(options.mode==='encode')for(const[k,s]of [['valid','café 🚀'],['invalid','\ud800'],['empty',''],['large',largeText]])add(k,s,encode(s),{invalidMeaning:k==='invalid'?'Unpaired surrogate follows UTF-8 replacement semantics':''});
   else {for(const[k,s]of [['valid','café 🚀'],['empty',''],['large',largeText]])add(k,encode(s),s);add('invalid','%%%',null,{error:true});}
   continue;
  }
  if(slug==='json-escape-unescape') {
   const enc=s=>JSON.stringify(s).slice(1,-1);
   for(const[k,s]of [['valid','Hello "world"\nNext'],['empty',''],['large',largeText]])add(k,options.mode==='escape'?s:enc(s),options.mode==='escape'?enc(s):s);
   if(options.mode==='unescape')add('invalid','\\q',null,{error:true});else add('invalid','\\q','\\\\q',{invalidMeaning:'N/A: Escape accepts raw text'});
   continue;
  }
  if(slug==='quoted-printable-encoder') {
   if(options.mode==='encode') {
    add('valid','café 🚀','caf=C3=A9=20=F0=9F=9A=80');add('empty','','');
    add('invalid','=ZZ','=3DZZ',{invalidMeaning:'N/A: Encode treats literal equals as text'});
    const original='é'.repeat(20000);const tokens=Array(40000).fill(0).map((_,i)=>i%2?'=A9':'=C3');const lines=[];while(tokens.length)lines.push(tokens.splice(0,25).join(''));add('large',original,lines.join('=\r\n'));
   }else {add('valid','caf=c3=a9=20=F0=9F=9A=80','café 🚀');add('empty','','');add('invalid','=ZZ',null,{error:true});add('large','=C3=A9'.repeat(20000),'é'.repeat(20000));}
   continue;
  }
  if(slug==='url-encoder-decoder') {
   const raw='https://example.test/a b?q=café&x=+';
   const safe="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.!~*'()"+(options.scope==='full'?';,/?:@&=+$#':'');
   const enc=s=>[...Buffer.from(s)].map(b=>safe.includes(String.fromCharCode(b))?String.fromCharCode(b):'%'+b.toString(16).toUpperCase().padStart(2,'0')).join('');
   if(options.mode==='encode') {add('valid',raw,enc(raw));add('empty','','');add('large',largeText,enc(largeText));add('invalid','\ud800',null,{error:true,browserExpected:'%EF%BF%BD',invalidMeaning:'Browser insertion normalizes an unpaired surrogate to U+FFFD; the direct transform rejects an actual lone surrogate.'});}
   else {add('valid',enc(raw),raw);add('empty','','');add('large',enc(largeText),largeText);add('invalid','%ZZ',null,{error:true});}
   continue;
  }
  if(slug==='line-sorter'||slug==='duplicate-line-remover') {
   const list=Array.from({length:5000},(_,i)=>String(i).padStart(5,'0'));
   if(slug==='line-sorter'){add('valid','2\n10\n2',options.order==='desc'?'2\n2\n10':'10\n2\n2');add('large',[...list].reverse().join('\n'),(options.order==='desc'?[...list].reverse():list).join('\n'));}
   else {add('valid','b\na\nb\na','b\na');add('large',[...list,...list].join('\r\n'),list.join('\n'));}
   add('empty','','');add('invalid','<<<\n<<<','<<<'+(slug==='line-sorter'?'\n<<<':''),{invalidMeaning:'N/A: arbitrary lines have no invalid grammar'});continue;
  }
  if(slug==='timezone-converter') {
   const stamp='2024-01-15T12:00:00Z',bad=!options.tz||options.tz==='Bad/Zone';
   const zones={UTC:'UTC            1/15/2024, 12:00:00 PM UTC','America/New_York':'America/New_York 1/15/2024, 7:00:00 AM EST','Asia/Kolkata':'Asia/Kolkata   1/15/2024, 5:30:00 PM GMT+5:30'};
   const out='UTC:           2024-01-15T12:00:00.000Z\n'+zones[options.tz];
   add('valid',stamp,bad?null:out,{error:bad,prefix:true});add('large',' '.repeat(150000)+stamp,bad?null:out,{error:bad,prefix:true});add('invalid','not-a-date',null,{error:true});add('empty','',null,{error:bad,check:bad?undefined:'currentDate'});continue;
  }
  if(slug==='json-path-finder') {
   add('valid','{"name":"Ada","n":1}',options.q===''?'Enter a search value above.':options.q==='Ada'?'$.name':options.q==='1.0'?'$.n':'No matches');
   const objects=Array.from({length:5000},()=>({value:'Ada'}));
   add('large',JSON.stringify({items:objects}),options.q===''?'Enter a search value above.':options.q==='Ada'?objects.map((_,i)=>`$.items[${i}].value`).join('\n'):'No matches');
   add('invalid','{',null,{error:true});add('empty','',null,{error:true});continue;
  }
  if(slug==='json-formatter'||slug==='json-validator') {
   const indent=slug==='json-validator'?'  ':options.indent==='tab'?'\t':options.indent==='0'?'':' '.repeat(+options.indent);
   const v={ready:true,items:[1,2]},big={items:Array.from({length:10000},(_,i)=>i)};
   add('valid',JSON.stringify(v),JSON.stringify(v,null,indent));add('large',JSON.stringify(big),JSON.stringify(big,null,indent));add('invalid','{"x":1,"x":2}',null,{error:true});add('empty','',null,{error:true});continue;
  }
  if(slug==='json-diff') {
   add('valid','{"a":1}','$["a"]: 1 → 2',{secondInput:'{"a":2}'});
   const a=Array.from({length:10000},(_,i)=>i),b=[...a];b[9999]=-1;
   add('large',JSON.stringify(a),'$[9999]: 9999 → -1',{secondInput:JSON.stringify(b)});add('invalid','{',null,{secondInput:'{}',error:true});add('empty','',null,{secondInput:'',error:true});continue;
  }
  if(slug==='csv-to-json') {
   const rows=Array.from({length:5000},(_,i)=>({id:String(i),note:'row,'+i}));
   add('valid','id,note\n001,"a,b"',json([{id:'001',note:'a,b'}]));add('large','id,note\n'+rows.map(r=>`${r.id},"${r.note}"`).join('\n'),json(rows));add('invalid','a,b\nx',null,{error:true});add('empty','',null,{error:true});continue;
  }
  if(slug==='json-to-csv') {
   const rows=Array.from({length:5000},(_,i)=>({id:i,note:'row,'+i}));
   add('valid','[{"a":1,"b":"x,y"}]','a,b\r\n1,"x,y"');add('large',JSON.stringify(rows),'id,note\r\n'+rows.map(r=>`${r.id},"${r.note}"`).join('\r\n'));add('invalid','[1]',null,{error:true});add('empty','',null,{error:true});continue;
  }
  if(slug==='js-object-to-json') {
   const v={items:Array.from({length:10000},(_,i)=>i)};add('valid',"{a:1, b:'x',}",json({a:1,b:'x'}));add('large',JSON.stringify(v),json(v));add('invalid','{a: ()=>1}',null,{error:true});add('empty','',null,{error:true});continue;
  }
  if(slug==='json-to-typescript') {
   const root=options.rootName==='Person'?'Person':options.rootName==='123 demo'?'Type123Demo':'Root';
   add('valid','{"id":1}',`export interface ${root} {\n  "id": number;\n}\n`);add('large',JSON.stringify({items:Array.from({length:10000},(_,i)=>i)}),`export interface ${root} {\n  "items": number[];\n}\n`);add('invalid','{',null,{error:true});add('empty','',null,{error:true});continue;
  }
  if(slug==='json-to-yaml') {
   add('valid','{"a":1}','"a": 1\n');add('large',JSON.stringify({items:Array.from({length:10000},(_,i)=>i)}),'"items":\n'+Array.from({length:10000},(_,i)=>'  - '+i).join('\n')+'\n');add('invalid','{',null,{error:true});add('empty','',null,{error:true});continue;
  }
  if(slug==='yaml-to-json'||slug==='yaml-validator') {
   const v={items:Array.from({length:10000},(_,i)=>i)},yaml='items:\n'+v.items.map(i=>' - '+i).join('\n');
   add('valid','a: 1',slug==='yaml-validator'?'✓ Valid YAML':json({a:1}));add('large',yaml,slug==='yaml-validator'?'✓ Valid YAML':json(v));add('invalid','a: [',null,{error:true});add('empty','',slug==='yaml-validator'?'✓ Valid YAML':null,{error:slug!=='yaml-validator'});continue;
  }
  if(slug==='jwt-generator'||slug==='jwt-decoder') {
   const small='{"sub":"demo"}',large=JSON.stringify({text:'x'.repeat(150000)}),opts=slug==='jwt-generator'?options:{algo:'none',secret:'secret'};
   for(const[k,payload]of [['valid',small],['large',large]])add(k,slug==='jwt-generator'?payload:token(payload,opts),slug==='jwt-generator'?token(payload,opts):json({header:{alg:'none',typ:'JWT'},payload:JSON.parse(payload),signature:'(unsigned)'}));
   add('invalid',slug==='jwt-generator'?'[]':'not-a-token',null,{error:true});add('empty','',slug==='jwt-generator'?token('{}',opts):null,{error:slug!=='jwt-generator'});continue;
  }
  if(slug==='markdown-previewer'||slug==='markdown-to-html') {
   add('valid','# Hello\n\n**bold**','<h1>Hello</h1>\n<p><strong>bold</strong></p>\n');add('large',Array.from({length:2000},(_,i)=>`# Section ${i}\n\nParagraph ${i}.`).join('\n\n'),Array.from({length:2000},(_,i)=>`<h1>Section ${i}</h1>\n<p>Paragraph ${i}.</p>\n`).join(''));add('empty','','');add('invalid','[unclosed','<p>[unclosed</p>\n',{invalidMeaning:'N/A: incomplete Markdown renders as text'});continue;
  }
  if(slug==='sql-formatter') {
   const query=Array.from({length:1000},(_,i)=>`select ${i} as id`).join(' union all ');
   const small=authored.find(t=>t.slug===slug).examples.find(e=>e.options.lang===options.lang&&!e.error&&e.input);
   add('valid',small.input,small.output);add('large',query,query,{check:'sqlTokens'});add('invalid',"select 'unterminated",null,{error:true});add('empty','','');continue;
  }
  if(slug==='esm-commonjs-converter') {
   const sample=tool.examples.find(e=>!e.error&&e.options.dir===options.dir);
   add('valid',sample.input,sample.output);
   const pad=Array.from({length:3000},(_,i)=>`const value${i} = ${i};`).join('\n')+'\n';
   add('large',pad+sample.input,options.dir==='to-cjs'?sample.output.replace('const answer = 42;',pad+'const answer = 42;'):pad+sample.output);
   add('invalid',options.dir==='to-cjs'?'export let counter = 0;':'module.exports = ;',null,{error:true});add('empty','',options.dir==='to-cjs'?'"use strict";\nObject.defineProperty(exports, "__esModule", { value: true });\nObject.defineProperty(exports, Symbol.toStringTag, { value: "Module" });\n':'const __raciraModule0 = {};\n\nexport default __raciraModule0;');continue;
  }
  if(slug==='prisma-schema-formatter') {
   const sample=tool.examples[0];add('valid',sample.input,sample.output);add('large',Array.from({length:1000},(_,i)=>sample.input.replace('Cat','C'+String(i).padStart(3,'0'))).join('\n'),Array.from({length:1000},(_,i)=>sample.output.replace('Cat     {','C'+String(i).padStart(3,'0')+'    {')).join('\n'),{check:'prismaTokens'});add('invalid','not a schema','not a schema',{invalidMeaning:'N/A: this is not a validator'});add('empty','','');continue;
  }
  if(slug==='source-map-decoder') {
   const sample=tool.examples[0];add('valid',sample.input,sample.output);
   const report=JSON.parse(sample.output),map=JSON.parse(sample.input);map.mappings=Array(3000).fill('CAAA').join(',');report.mappings=Array.from({length:3000},(_,i)=>({generatedLine:1,generatedColumn:i+1,generatedPosition:`1:${i+1}`,source:'src/a.ts',originalLine:1,originalColumn:0,originalPosition:'1:0',name:null}));
   add('large',JSON.stringify(map),json(report));add('invalid','{"version":2}',null,{error:true});add('empty','',null,{error:true});continue;
  }
  if(slug==='swagger-to-postman-collection') {
   const sample=tool.examples[0],spec=JSON.parse(sample.input),out=JSON.parse(sample.output),paths={};
   for(let i=0;i<500;i++)paths['/pets'+i]=spec.paths['/pets'];
   const big={...spec,paths};const collection={...out,item:Array.from({length:500},(_,i)=>({...out.item[0],request:{...out.item[0].request,url:{...out.item[0].request.url,raw:`https://api.example.test/v1/pets${i}?limit=2`,path:['v1','pets'+i]}}}))};
   add('valid',sample.input,sample.output);add('large',JSON.stringify(big),json(collection));add('invalid','{"openapi":"3.0.0"}',null,{error:true});add('empty','',null,{error:true});continue;
  }
  throw Error('Missing independent matrix for '+slug);
 }
 if(slug==='hmac-generator')cases.push({name:'empty Secret key',input:'abc',options:{algo:'SHA-256',key:''},error:true});
 if(slug==='jwt-generator')for(const algo of ['HS256','none'])cases.push({name:algo+' / blank Secret',input:'{}',options:{algo,secret:''},error:algo==='HS256',expected:algo==='none'?token('{}',{algo:'none',secret:''}):null});
 return cases;
};
module.exports={casesFor,textSlugs,normal,authored};
