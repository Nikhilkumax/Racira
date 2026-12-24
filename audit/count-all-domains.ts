import { calculatorRegistry } from "../src/domains/calculator/registry";
import { allTools as cadTools, categories as cadCategories } from "../src/domains/cad/registry";
import { ALL_TOOLS as d3Tools, CATEGORIES as d3Categories } from "../src/domains/3d/registry";
import { ALL_TOOLS as photoTools, CATEGORIES as photoCategories } from "../src/domains/photo/registry";
import { allTools as writingTools, categories as writingCategories } from "../src/domains/writing/registry";
import { tools as devTools, categories as devCategories } from "../src/domains/developers/registry";
import { TOOLS_BY_SLUG as colorToolsMap, toolsByCategory as colorToolsByCategory } from "../src/domains/colors/registry";
import { categories as audioCategories } from "../src/domains/audio/registry";
import { categories as typoCategories } from "../src/domains/typography/registry";
import { tools as pdfTools } from "../src/domains/pdf/registry/tools";
import { TOOLS as videoTools, CATEGORY_ORDER as videoCatOrder } from "../src/domains/video/registry";
import { TOOLS as seoTools, CATEGORIES as seoCategories } from "../src/domains/seo/registry";
import { categories as designCategories, allTools as designAllTools } from "../src/domains/design/registry";
import { categories as imageCategories } from "../src/domains/image/registry";
import { CATEGORIES as gamesCategories, slugify as gameSlugify } from "../src/domains/games/registry";
import { allTools as animatorTools, categories as animatorCategories } from "../src/domains/animator/registry";
import { CATEGORIES as voiceCategories } from "../src/domains/voice/registry";
import { CATEGORIES as productivityCategories } from "../src/domains/productivity/registry";
import { isLiveTool } from "../src/lib/tools/liveToolFilters";

const calcLive = calculatorRegistry.filter(c => c.status === "live").length;
const calcSoon = calculatorRegistry.filter(c => c.status === "soon").length;
console.log("Calculator: total=" + calculatorRegistry.length + " live=" + calcLive + " soon=" + calcSoon);

const cadLive = cadTools.filter(t => isLiveTool(t, "cad")).length;
const cadSoon = cadTools.filter(t => t.status === "soon" || !t.status).length;
console.log("CAD: total=" + cadTools.length + " live=" + cadLive + " soon=" + cadSoon);

const d3Live = d3Tools.filter(t => isLiveTool(t, "3d")).length;
const d3Soon = d3Tools.filter(t => t.status === "soon" || !t.status).length;
console.log("3D: total=" + d3Tools.length + " live=" + d3Live + " soon=" + d3Soon);

const photoLive = photoTools.filter(t => isLiveTool(t, "photo")).length;
const photoSoon = photoTools.filter(t => t.status === "soon" || !t.status).length;
console.log("Photo: total=" + photoTools.length + " live=" + photoLive + " soon=" + photoSoon);

const writingLive = writingTools.filter(t => isLiveTool(t, "writing")).length;
const writingSoon = writingTools.filter(t => t.status === "soon" || !t.status).length;
console.log("Writing: total=" + writingTools.length + " live=" + writingLive + " soon=" + writingSoon);

const devLive = devTools.filter(t => isLiveTool(t, "developers")).length;
const devSoon = devTools.filter(t => t.status === "soon" || !t.status).length;
console.log("Developers: total=" + devTools.length + " live=" + devLive + " soon=" + devSoon);

const colorTools = Object.values(colorToolsMap);
const colorLive = colorTools.filter(t => isLiveTool(t, "colors")).length;
const colorSoon = colorTools.filter(t => t.status === "soon" || !t.status).length;
console.log("Colors: total=" + colorTools.length + " live=" + colorLive + " soon=" + colorSoon);

const audioTools = audioCategories.flatMap(c => c.tools);
const audioLive = audioTools.filter(t => isLiveTool(t, "audio")).length;
const audioSoon = audioTools.filter(t => t.status === "soon" || !t.status).length;
console.log("Audio: total=" + audioTools.length + " live=" + audioLive + " soon=" + audioSoon);

const typoTools = typoCategories.flatMap(c => c.tools);
const typoLive = typoTools.filter(t => isLiveTool(t, "typography")).length;
const typoSoon = typoTools.filter(t => t.status === "soon" || !t.status).length;
console.log("Typography: total=" + typoTools.length + " live=" + typoLive + " soon=" + typoSoon);

const pdfLive = pdfTools.filter(t => isLiveTool(t, "pdf")).length;
const pdfSoon = pdfTools.filter(t => t.status === "soon" || !t.status).length;
console.log("PDF: total=" + pdfTools.length + " live=" + pdfLive + " soon=" + pdfSoon);

const videoLive = videoTools.filter(t => isLiveTool(t, "video")).length;
const videoSoon = videoTools.filter(t => t.status === "soon" || !t.status).length;
console.log("Video: total=" + videoTools.length + " live=" + videoLive + " soon=" + videoSoon);

const seoLive = seoTools.filter(t => isLiveTool(t, "seo")).length;
const seoSoon = seoTools.filter(t => t.status === "soon" || !t.status).length;
console.log("SEO: total=" + seoTools.length + " live=" + seoLive + " soon=" + seoSoon);

const designLive = designAllTools.filter(t => isLiveTool(t, "design")).length;
const designSoon = designAllTools.filter(t => t.status === "soon" || !t.status).length;
console.log("Design: total=" + designAllTools.length + " live=" + designLive + " soon=" + designSoon);

const imageTools = imageCategories.flatMap(c => c.tools || []);
const imageLive = imageTools.filter(t => isLiveTool(t, "image")).length;
const imageSoon = imageTools.filter(t => t.status === "soon" || !t.status).length;
console.log("Image: total=" + imageTools.length + " live=" + imageLive + " soon=" + imageSoon);

const animatorLive = animatorTools.filter(t => isLiveTool(t, "animator")).length;
const animatorSoon = animatorTools.filter(t => t.status === "soon" || !t.status).length;
console.log("Animator: total=" + animatorTools.length + " live=" + animatorLive + " soon=" + animatorSoon);

// Voice - different structure
console.log("Voice: categories=" + voiceCategories.length + " (uses its own catalog)");

const prodTools = productivityCategories.flatMap(c => c.tools || []);
const prodLive = prodTools.filter(t => isLiveTool(t, "productivity")).length;
const prodSoon = prodTools.filter(t => t.status === "soon" || !t.status).length;
const prodTotal = prodTools.length;
console.log("Productivity: total=" + prodTotal + " live=" + prodLive + " soon=" + prodSoon);

// Games - different structure
console.log("Games: uses GAME_LIVE_SLUGS list");
