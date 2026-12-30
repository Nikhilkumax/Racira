// Developer editorial source is JSON. Regenerate the runtime content and small
// metadata map from the reviewed batch; never hand-patch generated entries.
const fs = require('node:fs');
const path = require('node:path');
const batch = process.argv[2];
if (!/^\d{2}$/.test(batch || '')) throw Error('Usage: node scripts/apply-developer-content-batch.cjs 03');
const base = 'src/domains/developers/registry';
const source = JSON.parse(fs.readFileSync(`${base}/seo/source/batch-${batch}.json`, 'utf8'));
const contentPath = `${base}/tool-seo.json`;
const descriptionsPath = `${base}/tool-descriptions.json`;
const content = JSON.parse(fs.readFileSync(contentPath, 'utf8'));
const descriptions = fs.existsSync(descriptionsPath) ? JSON.parse(fs.readFileSync(descriptionsPath, 'utf8')) : {};
const paragraph = text => ({type:'paragraph',text});
for (const tool of source.tools) {
  const sections = [
    {heading:`What ${tool.name} does`,content:tool.overview.map(paragraph)},
    {heading:`Using ${tool.name}`,content:[{type:'list',items:tool.steps}]},
  ];
  for (const example of tool.examples) {
    const blocks = [paragraph(example.explanation)];
    if (example.options && Object.keys(example.options).length) blocks.push(paragraph(`${tool.name} settings for this example:`),{type:'code',text:JSON.stringify(example.options,null,2)});
    if (example.input !== undefined && example.input !== '') blocks.push(paragraph(`${tool.name} sample input:`),{type:'code',text:example.input});
    if (example.secondInput !== undefined) blocks.push(paragraph('Second JSON value for this comparison:'),{type:'code',text:example.secondInput});
    blocks.push(paragraph(example.error ? `Expected ${tool.name} error:` : `Expected ${tool.name} result:`),{type:'code',text:example.error || example.output});
    sections.push({heading:example.title,content:blocks});
  }
  sections.push({heading:`Common errors and limits in ${tool.name}`,content:tool.errors.map(paragraph)});
  if(tool.details?.length) sections.push({heading:`Practical notes for ${tool.name}`,content:tool.details.map(paragraph)});
  sections.push({heading:`Questions about ${tool.name}`,content:tool.faq.flatMap(f=>[paragraph(`<h3>${f.question}</h3>`),paragraph(f.answer)])});
  sections.push({heading:`Data handling in ${tool.name}`,content:[paragraph(tool.privacy)]});
  content[tool.slug] = {sections};
  descriptions[tool.slug] = tool.description;
}
for(const [slug,description] of Object.entries(source.metadata || {})) descriptions[slug]=description;
for(const amendment of source.amendments || []) {
  for(const replacement of amendment.replacements) {
    const index=content[amendment.slug].sections.findIndex(s=>s.heading===replacement.heading && (!replacement.subHeading || s.subHeading===replacement.subHeading));
    if(index<0) throw Error(`Missing amendment section ${amendment.slug}/${replacement.heading}`);
    content[amendment.slug].sections[index]=replacement;
  }
}
const nextContent=JSON.stringify(content)+'\n';
const nextDescriptions=JSON.stringify(descriptions,null,2)+'\n';
if(process.argv.includes('--check')) {
  const normalized=file=>fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
  if(normalized(contentPath)!==nextContent || normalized(descriptionsPath)!==nextDescriptions) throw Error(`Batch ${batch} generated content drift; regenerate`);
} else {
  fs.writeFileSync(contentPath,nextContent);
  fs.writeFileSync(descriptionsPath,nextDescriptions);
}
console.log(`Batch ${batch}: ${source.tools.length} editorial entries ${process.argv.includes('--check')?'checked':'generated'}`);
