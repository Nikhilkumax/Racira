import test, { before } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PDFDocument, StandardFonts, PDFName, PDFDict, PDFStream, decodePDFRawStream } from "pdf-lib";
import JSZip from "jszip";
import { processFiles, type ToolOptions } from "../pdf-tools";
import { svgToPdf } from "../svg";
import { PUBLIC_PDF_GUIDES, publicGuideSeo } from "@/domains/pdf/registry/public-tool-guides";
import SeoContent from "@/domains/pdf/components/tool/SeoContent";
import { PDFJS_ASSET_ROOT } from "../pdfjs-runtime";
const require=createRequire(import.meta.url), canvas=require("@napi-rs/canvas");
let main:Uint8Array, second:Uint8Array, red:Uint8Array, blue:Uint8Array, pdfjs:typeof import("pdfjs-dist");
const file=(bytes:Uint8Array,name="example.pdf",type="application/pdf")=>new File([bytes as BlobPart],name,{type});
const near=(actual:number,expected:number)=>assert(Math.abs(actual-expected)<0.02,`${actual} != ${expected}`);
before(async()=>{
  Object.assign(globalThis,{React,DOMMatrix:canvas.DOMMatrix,Path2D:canvas.Path2D,ImageData:canvas.ImageData});
  const worker="pdfjs-dist/build/pdf.worker.mjs";(globalThis as any).pdfjsWorker=await import(worker);pdfjs=await import("pdfjs-dist");
  (globalThis as any).document={createElement(tag:string){assert.equal(tag,"canvas");const c:any=canvas.createCanvas(1,1);c.toBlob=(fn:any,mime:string)=>fn(new Blob([c.toBuffer(mime||"image/png")]));return c;}};
  globalThis.fetch=async()=>{throw Error("Example tests do not use the network");};
  const d=await PDFDocument.create();for(let i=1;i<=5;i++)d.addPage([400,600]).drawText(`P${i}`,{x:40,y:80,size:12});
  const field=d.getForm().createTextField("name");field.setText("Alex");field.addToPage(d.getPage(0),{x:50,y:200,width:150,height:25});
  d.setTitle("Draft");d.setAuthor("Alex");d.setSubject("Brief");main=await d.save();
  const s=await PDFDocument.create();s.addPage([400,600]).drawText("S1",{x:40,y:80,size:12});second=await s.save();
  const r=canvas.createCanvas(20,30);r.getContext("2d").fillStyle="red";r.getContext("2d").fillRect(0,0,20,30);red=r.toBuffer("image/png");
  const b=canvas.createCanvas(40,10);b.getContext("2d").fillStyle="blue";b.getContext("2d").fillRect(0,0,40,10);blue=b.toBuffer("image/jpeg");
});
async function parse(bytes:Uint8Array){
  const doc=await PDFDocument.load(bytes,{updateMetadata:false}), loaded=await pdfjs.getDocument({data:bytes.slice(),standardFontDataUrl:path.resolve("public"+PDFJS_ASSET_ROOT,"standard_fonts")+path.sep,cMapUrl:path.resolve("public"+PDFJS_ASSET_ROOT,"cmaps")+path.sep,cMapPacked:true}).promise;
  const pages:any[]=[];for(let i=1;i<=loaded.numPages;i++){const t=await(await loaded.getPage(i)).getTextContent();pages.push(t.items.filter((x:any)=>"str"in x));}await loaded.destroy();
  return {doc,pages,texts:pages.map(p=>p.map((i:any)=>i.str).join(" "))};
}
async function run(slug:string,opts:ToolOptions={}){const r=await processFiles(slug,[file(main)],opts);assert(r.data?.length);return r;}
async function out(slug:string,opts:ToolOptions={}){return parse((await run(slug,opts)).data!);}
const labels=(p:{texts:string[]})=>p.texts.map(t=>t.match(/P\d|S1/g)??[]);
const checks:Record<string,()=>Promise<void>>={
  "background-color":async()=>{const p=await out("background-color",{backgroundColor:"#FFF0CC"});assert.equal(p.doc.getPageCount(),5);assert.equal(p.doc.getForm().getTextField("name").getText(),"Alex");const stream=p.doc.context.lookup((p.doc.getPage(0).node.Contents() as any).get(0)) as any;const code=new TextDecoder().decode(decodePDFRawStream(stream).decode());const match=code.match(/([\d.]+) ([\d.]+) ([\d.]+) rg/)!;near(Number(match[1]),1);near(Number(match[2]),240/255);near(Number(match[3]),0.8);},
  "add-initials":async()=>{const p=await out("add-initials",{initials:"AB",initialsPage:2,initialsX:50,initialsY:50});assert(!p.texts[0].includes("AB"));const item=p.pages[1].find((x:any)=>x.str==="AB");near(item.transform[4],50);near(item.transform[5],50);assert(p.texts.slice(2).every(t=>!t.includes("AB")));},
  "n-up-layout":async()=>{const p=await out("n-up-layout",{nup:4});assert.equal(p.doc.getPageCount(),2);assert.deepEqual(labels(p),[["P1","P2","P3","P4"],["P5"]]);for(const page of p.doc.getPages())assert.deepEqual(page.getSize(),{width:595.28,height:841.89});},
  "create-booklet":async()=>{const p=await out("create-booklet");assert.deepEqual(labels(p),[["P1"],["P2"],["P3"],["P4","P5"]]);for(const page of p.doc.getPages())assert.deepEqual(page.getSize(),{width:800,height:600});assert(p.pages[0].find((x:any)=>x.str==="P1").transform[4]>400);assert(p.pages[1].find((x:any)=>x.str==="P2").transform[4]<400);assert(p.pages[2].find((x:any)=>x.str==="P3").transform[4]>400);},
  "uniform-page-size":async()=>{const p=await out("uniform-page-size",{pageSize:"letter"});for(const page of p.doc.getPages())assert.deepEqual(page.getSize(),{width:612,height:792});const item=p.pages[0].find((x:any)=>x.str==="P1");near(item.transform[4],146);near(item.transform[5],176);near(item.transform[0],12);},
  "scale-content":async()=>{const p=await out("scale-content",{scale:50});assert.deepEqual(p.doc.getPage(0).getSize(),{width:400,height:600});const item=p.pages[0].find((x:any)=>x.str==="P1");near(item.transform[4],120);near(item.transform[5],190);near(item.transform[0],6);},
  "view-metadata":async()=>{const json=JSON.parse(new TextDecoder().decode((await run("view-metadata")).data!));assert.equal(json.title,"Draft");assert.equal(json.author,"Alex");assert.equal(json.pageCount,5);assert.deepEqual(json.sizes,Array.from({length:5},()=>({width:400,height:600})));},
  "metadata-editor":async()=>{const p=await out("metadata-editor",{metaTitle:"Release",metaAuthor:"",metaSubject:"",metaKeywords:"",metaCreator:"",metaProducer:""});assert.equal(p.doc.getTitle(),"Release");assert.equal(p.doc.getAuthor(),"Alex");assert.equal(p.doc.getSubject(),"Brief");},
  "remove-metadata":async()=>{const p=await out("remove-metadata");assert.equal(p.doc.getPageCount(),5);assert(!p.doc.context.trailerInfo.Info);assert.equal(p.doc.getTitle(),undefined);assert.equal(p.doc.getAuthor(),undefined);assert.equal(p.doc.getForm().getTextField("name").getText(),"Alex");},
  "flatten-forms":async()=>{const p=await out("flatten-forms");assert.equal(p.doc.getPageCount(),5);assert.equal(p.doc.getForm().getFields().length,0);assert(p.texts[0].includes("Alex"));},
  "pdf-statistics":async()=>{const json=JSON.parse(new TextDecoder().decode((await run("pdf-statistics")).data!));assert.deepEqual([json.pageCount,json.textCharacterCount,json.imageCount,json.formFieldCount,json.annotationCount],[5,10,0,1,1]);},
  "pdf-to-png":async()=>{const z=await JSZip.loadAsync((await run("pdf-to-png")).data!);assert.deepEqual(Object.keys(z.files),[1,2,3,4,5].map(i=>`page-${i}.png`));for(const member of Object.values(z.files)){const image=await canvas.loadImage(await member.async("nodebuffer"));assert.deepEqual([image.width,image.height],[800,1200]);}},
  "pdf-to-text":async()=>{const text=new TextDecoder().decode((await run("pdf-to-text")).data!);for(let i=1;i<=5;i++)assert(text.includes(`P${i}`)&&text.includes(`--- Page ${i} ---`));},
  "pdf-to-markdown":async()=>{const a=await run("pdf-to-text"),b=await run("pdf-to-markdown");assert.deepEqual(a.data,b.data);assert.equal(b.type,"text/markdown");assert(b.filename!.endsWith(".md"));},
  "pdf-to-html":async()=>{const text=new TextDecoder().decode((await run("pdf-to-html")).data!);assert(text.includes("<html")&&text.includes("<br/>"));for(let i=1;i<=5;i++)assert(text.includes(`P${i}`));},
  "add-page-numbers":async()=>{const p=await out("add-page-numbers",{pageNumberPosition:"bottom-right",pageNumberStart:7});for(let i=0;i<5;i++){const item=p.pages[i].find((x:any)=>x.str===String(7+i));assert(item);near(item.transform[5],30);assert(item.transform[4]>300);}},
  "add-watermark":async()=>{const p=await out("add-watermark",{watermarkText:"DRAFT",watermarkOpacity:0.25});for(let i=0;i<5;i++){assert(p.texts[i].includes("DRAFT"));const states=p.doc.getPage(i).node.normalizedEntries().ExtGState;assert(states.values().some(v=>(p.doc.context.lookup(v) as PDFDict).get(PDFName.of("ca"))?.toString()==="0.25"));}},
  "add-text":async()=>{const p=await out("add-text",{addTextContent:"NOTE",addTextSize:14,addTextX:40,addTextY:300});const item=p.pages[0].find((x:any)=>x.str==="NOTE");near(item.transform[4],40);near(item.transform[5],300);near(item.transform[0],14);assert(p.texts.slice(1).every(t=>!t.includes("NOTE")));},
  "add-stamps":async()=>{const p=await out("add-stamps",{addTextContent:"reviewed"});assert(p.texts[0].includes("REVIEWED"));assert(p.texts.slice(1).every(t=>!t.includes("REVIEWED")));},
  "headers-footers":async()=>{const p=await out("headers-footers",{headerText:"ACME",footerText:"Internal"});for(const page of p.pages){near(page.find((x:any)=>x.str==="ACME").transform[5],572);near(page.find((x:any)=>x.str==="Internal").transform[5],18);}},
  "add-margin":async()=>{const p=await out("add-margin",{margin:15});for(const page of p.doc.getPages())assert.deepEqual(page.getSize(),{width:430,height:630});const item=p.pages[0].find((x:any)=>x.str==="P1");near(item.transform[4],55);near(item.transform[5],95);near(item.transform[0],12);},
  "extract-pages":async()=>{const p=await out("extract-pages",{pagesToKeep:"2,4-5"});assert.deepEqual(labels(p),[["P2"],["P4"],["P5"]]);},
  "split-every-n":async()=>{const z=await JSZip.loadAsync((await run("split-every-n",{n:2})).data!);const p=[];for(const f of Object.values(z.files))p.push(await parse(await f.async("uint8array")));assert.deepEqual(p.map(x=>x.doc.getPageCount()),[2,2,1]);assert.deepEqual(p.flatMap(labels),[1,2,3,4,5].map(i=>[`P${i}`]));},
  "split-odd-even":async()=>{const z=await JSZip.loadAsync((await run("split-odd-even")).data!);assert.deepEqual(labels(await parse(await z.file("odd.pdf")!.async("uint8array"))),[["P1"],["P3"],["P5"]]);assert.deepEqual(labels(await parse(await z.file("even.pdf")!.async("uint8array"))),[["P2"],["P4"]]);},
  "insert-pdf-at":async()=>{assert.deepEqual(labels(await out("insert-pdf-at",{insertPdf:second.slice().buffer,atPage:3})),[["P1"],["P2"],["S1"],["P3"],["P4"],["P5"]]);},
  "replace-page":async()=>{assert.deepEqual(labels(await out("replace-page",{sourcePdf:second.slice().buffer,targetPage:2,sourcePage:1})),[["P1"],["S1"],["P3"],["P4"],["P5"]]);},
  "insert-blank-pages":async()=>{assert.deepEqual(labels(await out("insert-blank-pages",{blankPosition:2,blankCount:2})),[["P1"],["P2"],[],[],["P3"],["P4"],["P5"]]);},
  "crop-pages":async()=>{const p=await out("crop-pages",{cropMargins:{top:10,right:10,bottom:10,left:10}});for(const page of p.doc.getPages()){assert.deepEqual(page.getCropBox(),{x:10,y:10,width:380,height:580});assert.deepEqual(page.getMediaBox(),{x:0,y:0,width:400,height:600});}},
  "rotate-custom":async()=>{const p=await out("rotate-custom",{rotateCustomAngle:90,rotateCustomRange:"2,4"});assert.deepEqual(p.doc.getPages().map(p=>p.getRotation().angle),[0,90,0,90,0]);},
  "image-to-pdf":async()=>{const r=await processFiles("image-to-pdf",[file(red,"red.png","image/png"),file(blue,"blue.jpg","image/jpeg")]);const p=await parse(r.data!);assert.deepEqual(p.doc.getPages().map(p=>p.getSize()),[{width:20,height:30},{width:40,height:10}]);},
  "svg-to-pdf":async()=>{const source='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50"><rect width="100" height="50" fill="red"/></svg>';const bytes=await svgToPdf(new File([source],"example.svg"),async p=>{const image=await canvas.loadImage(Buffer.from(p.svg)),c=canvas.createCanvas(p.width,p.height);c.getContext("2d").drawImage(image,0,0);assert.deepEqual(Array.from(c.getContext("2d").getImageData(5,5,1,1).data),[255,0,0,255]);return c.toBuffer("image/png");});const p=await parse(bytes);assert.deepEqual(p.doc.getPage(0).getSize(),{width:100,height:50});},
};
for(const slug of Object.keys(PUBLIC_PDF_GUIDES))test(`published worked example: ${slug}`,async()=>{
  assert(checks[slug],`${slug} needs a known-answer example test`);await checks[slug]();
  const html=renderToStaticMarkup(React.createElement(SeoContent,{seo:publicGuideSeo(slug)!}));
  for(const expected of ["Worked example","Limits and common mistakes","Frequently Asked Questions","data-pdf-guide"])assert(html.includes(expected));
  assert(html.includes("w-full"));assert(!html.includes("border")&&!html.includes("max-w-")&&!html.includes("mx-auto"));
});
