"use strict";(()=>{var e={};e.id=76717,e.ids=[76717],e.modules={220399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},430517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},77791:(e,t,a)=>{a.r(t),a.d(t,{originalPathname:()=>x,patchFetch:()=>g,requestAsyncStorage:()=>c,routeModule:()=>l,serverHooks:()=>d,staticGenerationAsyncStorage:()=>u});var s={};a.r(s),a.d(s,{GET:()=>n});var r=a(349303),i=a(88716),o=a(60670),p=a(753649),m=a(579973);async function n(){let e="https://racira.com",t=`<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${e}/sitemap-pages.xml</loc>
  </sitemap>
  <sitemap>
    <loc>${e}/sitemap-calculator-categories.xml</loc>
  </sitemap>
${m.yd?`  <sitemap>
    <loc>${e}/sitemap-calculator-subcategories.xml</loc>
  </sitemap>
`:""}  <sitemap>
    <loc>${e}/sitemap-finance.xml</loc>
  </sitemap>
`;return p.K.forEach(a=>{a.getCategorySlugs().forEach(s=>{let r=(0,p.V)(a.getEntriesForCategory(s)).length;for(let i=1;i<=r;i++)t+=`  <sitemap><loc>${e}/sitemaps/${a.key}/${s}/${i}</loc></sitemap>
`})}),new Response(t+="</sitemapindex>",{headers:{"Content-Type":"application/xml"}})}let l=new r.AppRouteRouteModule({definition:{kind:i.x.APP_ROUTE,page:"/sitemap.xml/route",pathname:"/sitemap.xml",filename:"route",bundlePath:"app/sitemap.xml/route"},resolvedPagePath:"C:\\Racira\\racira-nextjs\\src\\app\\sitemap.xml\\route.ts",nextConfigOutput:"",userland:s}),{requestAsyncStorage:c,staticGenerationAsyncStorage:u,serverHooks:d}=l,x="/sitemap.xml/route";function g(){return(0,o.patchFetch)({serverHooks:d,staticGenerationAsyncStorage:u})}}};var t=require("../../webpack-runtime.js");t.C(e);var a=e=>t(t.s=e),s=t.X(0,[38948,21505,71482,81212,70129,98346,21962,84873,41099,22621,62524,61518,41178,69691,22417,86795,57734,62430,65855,5386,61805,82735,7404,95992,75279,34344,4413],()=>a(77791));module.exports=s})();