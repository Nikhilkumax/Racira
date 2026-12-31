import fs from "node:fs";
import { PUBLIC_PDF_GUIDES } from "../src/domains/pdf/registry/public-tool-guides";
import { getToolSeo } from "../src/domains/pdf/registry/tool-seo";
import { LIVE_PDF_TOOLS } from "../src/domains/pdf/registry/tools";
const expected=Number(process.argv[2] ?? 31);
const output=process.argv[3] ?? "audit-tmp/pdf-adsense/content-check.json";
const sentences=new Map<string, Set<string>>();
for(const tool of LIVE_PDF_TOOLS){
  const sections=getToolSeo(tool).sections;
  const texts=sections.flatMap(s=>[...(s.paragraphs??[]),...(s.content??[]).flatMap(c=>c.items??[c.text??""])]);
  for(const text of texts)for(const sentence of text.replace(/<[^>]*>/g,"").split(/(?<=[.!?])\s+(?=[A-Z])/)){
    const normalized=sentence.trim().replace(/\s+/g," ").toLowerCase();
    if(normalized.length<25 || /^(input|options|output): none\.?$/.test(normalized))continue;
    sentences.set(normalized,new Set([...(sentences.get(normalized)??[]),tool.slug]));
  }
}
const repeated=[...sentences].filter(([,slugs])=>slugs.size>1).map(([sentence,slugs])=>({sentence,slugs:[...slugs]}));
const authored=Object.keys(PUBLIC_PDF_GUIDES);
const authoredRepeats=repeated.filter(r=>r.slugs.some(slug=>authored.includes(slug)));
const missingSections=authored.filter(slug=>{const g=PUBLIC_PDF_GUIDES[slug];return !g.purpose||!g.steps.length||!g.example||!g.limits||!g.privacy||g.faq.length<2;});
const result={authored:authored.length,expected,totalPublic:LIVE_PDF_TOOLS.length,repeatedAcrossAll31:repeated,authoredRepeats,missingSections};
fs.writeFileSync(output,JSON.stringify(result,null,2));
console.log(`Guides ${authored.length}/${expected}; repeated sentences across all 31: ${repeated.length}; involving new guides: ${authoredRepeats.length}.`);
if(authored.length!==expected||LIVE_PDF_TOOLS.length!==31||missingSections.length||authoredRepeats.length)process.exitCode=1;
