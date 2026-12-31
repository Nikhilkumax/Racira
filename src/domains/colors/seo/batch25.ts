import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 25.
 *
 * visual-weight-analyzer through wes-anderson-style-palette. Each entry is written
 * against the component the registry wires for that slug: the OKLCH weight display,
 * the warm-band generator, the hue-band temperature verdict, the two fixed-threshold
 * WCAG variants, the 216-swatch cube and the Wes Anderson themed preset.
 */
export const SEO_BATCH_25: Record<string, ToolSeo> = {
  "visual-weight-analyzer": {
    keywords: [
      "visual weight analyzer",
      "color weight comparison",
      "which color is heavier",
      "oklch lightness",
      "palette weight",
    ],
    intro:
      "The visual weight analyzer sorts a palette by OKLCH lightness and sizes each swatch in proportion, so it is obvious at a glance which colors carry more weight.",
    content:
      "The palette editor at the top holds five colours and behaves like every other palette tool in this domain: swatches can be changed, added and removed. The default set is black, a blue, a purple, a green and white. Below the editor, a card titled Heaviest to lightest lays the same colours out as squares, ordered by lightness so that the darker a colour is, the larger its square, with each hex value available in a tooltip.\n\n- The ordering is by oklch lightness and nothing else, which keeps the comparison honest.\n- Hue and chroma cannot influence the order at all, so a vivid yellow and a dull one of the same lightness land in the same place.\n- That matters because visual weight is often read in practice as saturation, and this tool deliberately separates the two questions rather than blending them.\n\nSize encodes the same quantity a second time, and that is what makes the arrangement legible. A square's side is thirty pixels plus eighty scaled by one minus lightness, so white arrives at the floor of about thirty pixels and black at roughly a hundred and ten. The order already said which colour is heavier; the sizing shows how much, so a palette with two colours close in lightness reads as two similar squares while a wide spread reads as a staircase.\n\nIn use this answers questions that come up whenever a palette is assembled without a scheme. Which colour should be the background? Which one is carrying more attention than the area it holds deserves? Will these two mid-tones read as a pair? Turning the comparison into a shape makes those calls quicker, and it is the fastest way to notice that an accent sits at the same weight as the surface it is meant to sit on.\n\nThe default palette is a demonstration in itself. Black sits at the bottom of the lightness range and white at the top, and their squares are the two extremes of the row; the blue, purple and green in between land in a narrow band of sizes because all three are mid-tone. Replacing one of them with a pale tint or a deep shade changes the shape of the row immediately, which is the fastest way to see how much of a palette's apparent balance comes from lightness alone rather than from the hues chosen.\n\n- Some limits follow from the design.\n- Perceptual weight is more than lightness, and the tool does not pretend otherwise: area, saturation, position and surrounding colours all contribute in a real interface and none of them appear here.\n- The default five colours are only a starting point, the sort direction cannot be flipped, and no numbers are printed beyond the hex values in the tooltips.\n\nWithin those bounds the page does one thing cleanly. As a color weight comparison it orders a palette by oklch lightness and renders that gradient as area, which is a good deal more useful than it sounds — a visual weight analyzer answers which color is heavier in a set without arithmetic, and the palette weight view makes the answer readable in a single glance.",
    howTo: [
      { step: "Edit the palette in the top card, or keep the default five as a starting point." },
      { step: "Read the squares in the Heaviest to lightest card — they are ordered by lightness and sized in proportion." },
      { step: "Hover a square to read its hex value if you need the exact colour." },
    ],
    whenToUse:
      "Use this when a palette needs its tonal hierarchy checked — deciding a surface, spotting an accent that is too heavy, or confirming a set has enough spread. Use the palette balance analyzer when the question is the mix of light and dark rather than the order. The {{palette-balance-analyzer|palette balance analyzer}} puts numbers to the same lightness story across a set, and the {{color-hierarchy-analyzer|hierarchy analyzer}} applies the weights to three roles in context.",
    faqs: [
      {
        q: "What decides the order?",
        a: "OKLCH lightness alone. Hue and chroma are ignored, so two colours of the same lightness sit together however different they look.",
      },
      {
        q: "What do the square sizes mean?",
        a: "Side length scales from about thirty pixels for the lightest colour to roughly a hundred and ten for the darkest, so the sizes show the size of the gaps as well as the order.",
      },
      {
        q: "Does saturation affect the result?",
        a: "No. A muted colour and a vivid one with the same lightness are placed identically, which is deliberate — it keeps the measurement to one variable.",
      },
      {
        q: "Can I sort the other way round?",
        a: "No. The display is always heaviest to lightest, and there is no control to reverse it or to sort by chroma instead.",
      },
      {
        q: "Does lightness alone determine visual weight?",
        a: "No. Area, saturation, position and surrounding colours all contribute in a real interface and none of them appear in the measure, so the ordering is a statement about lightness rather than a complete account of weight. The default five colours are a starting point, and the sort direction cannot be flipped.",
      },
    ],
  },

  "warm-color-generator": {
    privacy: "Warm colors are drawn in page memory without a source-file upload or lookup request. The component keeps only its current set and uses Copy for individual HEX values.",
    keywords: [
      "warm color generator",
    ],
    intro:
      "Warm Color Generator samples a fixed warm-oriented OKLCH range. Generate warm palette redraws all coordinates independently for each of five swatches.",
    content:
      "The warm color generator explores a fixed OKLCH hue interval from minus 20 to 80 degrees. Negative hue requests are wrapped into the circular range, so the interval includes directions just below zero as well as positive angles. Lightness is drawn from 0.55 to 0.75 and chroma from 0.12 to 0.20. The Warm label identifies this recipe rather than classifying an image, estimating a physical color temperature or looking up a named color collection.\n\nFive swatches appear after the component initializes. Generate warm palette replaces all five, with Copy available individually. There is no color input, temperature-in-kelvin field, palette count, lock control or adjustable hue boundary. The page does not let you enter a cool color and convert it to a warm equivalent. It selects new requests independently, so the next generation does not preserve the lightness or identity of a previous candidate.\n\nFor each swatch, the code uses separate random draws for h, L and C. Hue is minus 20 plus 100 times its draw, lightness is 0.55 plus 0.20 times another draw, and chroma is 0.12 plus 0.08 times a third. Hue is wrapped before forming the OKLCH string. The shared toHex helper converts that request to sRGB and formats an opaque six-digit result. No HSL saturation control or RGB warmth filter participates.\n\nWorked example: set every draw to 0.5 while executing the actual generation effect. The requested hue is 30 degrees, L 0.65 and C 0.16, producing #E06351 in all five slots. This checked example illustrates the midpoint recipe rather than a fixed palette you can select through the interface. Normal presses use fresh draws; there is no visible seed or coordinate input that forces this particular result.\n\nThe five hues need not form an ordered progression. Because each coordinate is redrawn independently, one slot can be lighter and another darker regardless of its position in the grid. Repeated or similar colors are also possible, with no uniqueness or minimum-distance filter. Warm membership does not imply that the set contains a neutral surface, text companion or semantic warning/success distinction. Decide those roles using the actual colors and the context where they will appear.\n\nSome high-chroma requests may fall outside sRGB, where HEX formatting clips channels. The final measured hue, lightness or chroma can differ from the requested recipe. There is no gamut report, alternate wide-gamut output or print-profile conversion. The values are screen-color candidates, not measured thermal radiation, lighting white balance or guaranteed reproduction of paint, fire or sunlight.\n\nIf a candidate will be used for text, check it against the intended solid background rather than assuming a warm hue meets a contrast requirement. This generator supplies no AA/AAA badges or color-vision result. Copy retains only one HEX on the clipboard, without exporting the generation parameters or a complete palette file. Earlier rolls are not stored, and the date, zodiac or brand name have no role in the drawing process. Save keepers before generating again when you need an exact color for later work.",
    howTo: [
      { step: "Inspect the five warm-recipe swatches after initialization." },
      { step: "Use Generate warm palette to redraw hue, lightness and chroma together." },
      { step: "Copy individual candidates before replacing the set." },
    ],
    whenToUse:
      "Use Warm for this bounded random hue recipe. {{cool-color-generator|Cool Color Generator}} explores another interval, while {{hsl-channel-adjuster|HSL Channel Adjuster}} gives direct control of a different set of coordinates.",
    faqs: [
      {
        q: "Does Warm Color Generator accept a color to warm up?",
        a: "It has no source Color field. Each generated swatch is a new random request inside the fixed OKLCH ranges.",
      },
      {
        q: "Why does the warm hue interval start below zero?",
        a: "Hue is circular. Requests from −20 to 0 degrees wrap into 340 to 360 degrees before conversion.",
      },
      {
        q: "Are the warm swatches sorted from darkest to lightest?",
        a: "They retain their draw order. Lightness is independently randomized rather than sorted after generation.",
      },
      {
        q: "Is this a color-temperature calculator in kelvin?",
        a: "The Warm title refers to a hue recipe. No kelvin input, spectral calculation or lighting calibration is provided.",
      },
    ],
  },

  "warm-cool-analyzer": {
    keywords: [
      "warm cool analyzer",
      "warm vs cool colors",
      "is my color warm or cool",
      "hue based temperature",
      "color temperature classification",
    ],
    intro:
      "The warm cool analyzer classifies a colour as warm or cool from its hue alone, reporting the degrees it used and the family that follows from them.",
    content:
      "Pick a colour and the tool returns a verdict. The card on the right is titled Temperature and shows either Warm or Cool in large type, then a line recording the hue in degrees and a short family description. The rule behind it is fixed: a hue between zero and seventy degrees, or at three hundred and twenty degrees and above, is warm; everything else is cool.\n\n- The line is drawn where it is because of where the warm range sits on the wheel.\n- Orange and red occupy the low degrees, and red continues past the end of the circle into the three-hundreds, where magenta begins, so the classification has to handle the wrap-around at three hundred and sixty.\n- The test compares the hue against two bands joined at that seam and covers the full circle without a gap.\n\nCool is the answer for anything outside those bands, which places mid greens and mid cyans firmly on the cool side. Violet around three hundred degrees is judged cool as well, since the warm band does not begin until three hundred and twenty — arguable to the eye, but consistent, and the boundary is at least stated rather than implied.\n\nThe verdict is about hue only. Lightness and chroma are ignored, so a near-black green and a vivid green are both cool, and a pale yellow and a saturated orange are both warm. That keeps the answer reproducible and narrowly defined, and it explains the cases where the tool disagrees with the eye: near-neutral colours have no meaningful hue, and their verdict follows whatever small hue residue they carry.\n\nThe boundary values are worth remembering, because the two bands are the entire rule. A hue of exactly seventy degrees is warm and seventy-one is cool; three hundred and nineteen is cool and three hundred and twenty is warm. Colours that straddle the line — an orange-yellow, a violet-red — flip their verdict on a single degree, and the hue printed in the card makes it easy to see when a colour is close to an edge rather than comfortably inside one band.\n\nThe honest uses are the ones that depend on the definition rather than on taste. Sorting a library of colours into warm and cool batches, checking that a set is not accidentally all warm, and verifying that a hue written into a specification really is on the warm side are all quick here. The question of whether a palette feels warm is a different one, and this page deliberately does not answer it.\n\n- Limits: one colour, one answer, a fixed threshold, no family naming beyond the warm or cool verdict and its short description, no lightness or saturation input and no palette view.\n- It is a color temperature classification with exactly one input: as a warm cool analyzer it turns warm vs cool colors into a number and a band, and for anyone asking is my color warm or cool, the hue based temperature reading is one pick away.",
    howTo: [
      { step: "Pick the colour to classify." },
      { step: "Read the verdict: Warm for hues from 0 to 70 degrees or from 320 to 360, Cool otherwise." },
      { step: "Note the reported hue if the colour sits near the 70 or 320 degree boundary." },
    ],
    whenToUse:
      "Use this when a colour has to be sorted into a warm or cool group and the definition matters more than the impression — building batch palettes, checking a specification, keeping a set consistent. Use the colour psychology or mood tools when the question is about feeling rather than hue. The {{color-temperature-analyzer|temperature analyzer}} puts a Kelvin figure on a single colour, the {{color-temperature-adjuster|temperature adjuster}} acts on the reading, and the {{warm-to-cool-color-shifter|warm-to-cool shifter}} moves a value across the line.",
    faqs: [
      {
        q: "How is the boundary decided?",
        a: "Hues from 0 to 70 degrees and from 320 to 360 degrees are warm; everything in between is cool. The band wraps across the end of the circle so reds on both sides are treated the same.",
      },
      {
        q: "Why is violet rated cool?",
        a: "Because the warm band stops at 320 degrees. Violet sits below that, so it falls on the cool side even though it neighbours magenta.",
      },
      {
        q: "Is saturation taken into account?",
        a: "No. Only the hue angle is tested, so a desaturated colour's verdict follows the small amount of hue it still carries.",
      },
      {
        q: "Can I check a whole palette?",
        a: "Not on this page — it takes one colour at a time. A palette-wide temperature read is a different tool in this domain.",
      },
      {
        q: "Does it name colour families beyond warm and cool?",
        a: "No. The rule is two bands and a fixed threshold: anything outside the warm hues is cool, so mid greens and mid cyans land firmly on the cool side and there is no family naming beyond the warm or cool verdict. Lightness and chroma are ignored, which means a near-black green and a vivid green return the same answer.",
      },
    ],
  },

  "wcag-21-aa-checker": {
    keywords: [
      "wcag 2.1 aa checker",
      "4.5 to 1 contrast",
      "wcag 2.1 aa contrast",
      "normal text contrast",
    ],
    intro:
      "WCAG 2.1 AA Checker gives a single pass-or-fail verdict against the 4.5 to 1 contrast minimum that WCAG 2.1 AA sets for normal text.",
    content:
      "WCAG 2.1 AA Checker gives one answer to one question: does this pair of colors reach 4.5 to 1, the contrast minimum that WCAG 2.1 AA sets for normal text. Instead of the four badges a general checker shows, this page compares your pair against a single fixed threshold and prints Pass or Fail beside it.\n\nThe AA level of WCAG 2.1 is the one most projects are held to, and it is defined across two conditions rather than one:\n\n- Normal text needs 4.5 to 1, which covers body copy, labels, table cells and anything else read at ordinary size.\n- Large text needs 3 to 1, where large means roughly 24px, or 18.66px when bold.\n\nThe verdict on this page is decided at 4.5 to 1 for every pair you enter, so the large-text allowance is not applied. That is a deliberate simplification for the common case of checking body copy, and it is also the one behaviour to know about before you use the result to sign off a heading.\n\nThe measurement behind the verdict is the standard WCAG 2.x contrast ratio. Both colors are converted to sRGB and linearised, then weighted 0.2126 red, 0.7152 green and 0.0722 blue into a relative luminance. The lighter luminance plus 0.05 is divided by the darker plus 0.05, and the result is rounded to two decimals before the comparison. Because the comparison is a hard boundary rather than a gradient, a pair at 4.49 to 1 fails and a pair at 4.5 to 1 passes, with nothing in between.\n\nRead the result as a WCAG 2.1 AA contrast verdict for the pair, with the 4.5 to 1 contrast minimum as the only line being tested. Normal text contrast is the case the page is built around, which is why it applies that figure regardless of how large the text actually is. The verdict does not grade how far above the bar you land, so a pair at 4.5 to 1 and a pair at 12 to 1 are both simply Pass. When the margin between the two matters, the ratio printed beside the verdict is where that difference shows.\n\nA few things sit outside what a single-threshold check can tell you.\n\n- Large text is judged at the same 4.5 to 1 as body copy here, so a heading pair that only reaches 3 to 1 reports Fail even though WCAG 2.1 AA permits it for large type.\n- AAA is not evaluated at all. A passing pair tells you nothing about whether it reaches the 7 to 1 enhanced level.\n- The check covers text contrast only. Component boundaries, focus indicators and graphical objects are governed by the non-text requirement and are not assessed.\n- Two colors are compared, with no alpha and no third surface behind them.\n- The verdict says nothing about size, weight or how the text is actually rendered.\n\nUse this page when AA is the requirement you have agreed to and you want an unambiguous yes or no rather than a table. If the pair is a heading, check it against the large-text threshold instead, and if the pair is a boundary rather than text, the component and focus checks are the ones that apply.",
    howTo: [
      { step: "Pick the foreground color first, in the field labelled Foreground." },
      { step: "Pick the background color in the second field." },
      { step: "Read the ratio in the panel heading, to two decimal places." },
      { step: "Check the Pass or Fail line beneath it, which compares the ratio against 4.5 to 1 and shows the threshold in the same sentence." },
    ],
    whenToUse:
      "Use the WCAG 2.1 AA checker when AA is the level written into the brief and you want a single verdict for a body-copy pair. Pair it with the {{wcag-21-aaa-checker|WCAG 2.1 AAA checker}} when a project has to satisfy both levels, the {{large-text-contrast-checker|large text contrast checker}} when the pair is a heading rather than body copy, and the {{contrast-checker|contrast checker}} when you want all four thresholds side by side instead of one gate.",
    faqs: [
      {
        q: "Why does my heading pair fail here when it looks acceptable?",
        a: "Because this page applies the 4.5 to 1 normal-text minimum to everything it is given. WCAG 2.1 AA allows 3 to 1 for large text, so a heading pair in the 3 to 1 to 4.5 to 1 range is permitted but will still show as Fail here. Check those pairs against the large-text threshold instead.",
      },
      {
        q: "Is a pass here enough to claim WCAG 2.1 AA conformance?",
        a: "No. It confirms the contrast minimum for one text pair. AA covers many other requirements, and even within contrast it also sets a 3 to 1 requirement for non-text elements, which this check does not look at.",
      },
      {
        q: "What happens if my pair lands exactly on 4.5 to 1?",
        a: "It passes. The comparison is greater than or equal to the threshold, and both the ratio and the threshold are read at two decimal places, so an exact match is a pass rather than a borderline case.",
      },
      {
        q: "Does the checker account for text color over a gradient?",
        a: "No. It measures two solid colors. For text sitting on a gradient, check the lightest and darkest points separately and treat the worst result as the one that governs the pairing.",
      },
      {
        q: "Should I darken the text or lighten the background to reach the threshold?",
        a: "Either changes the ratio, but they are not equivalent in practice. Adjusting the larger area usually costs less visually, so lightening a dark background slightly is often the cheaper fix, while darkening the text is the better choice when the background is locked by a brand palette.",
      },
    ],
  },

  "wcag-21-aaa-checker": {
    keywords: [
      "wcag 2.1 aaa checker",
      "7 to 1 contrast",
      "aaa contrast verdict",
      "enhanced contrast ratio",
    ],
    intro:
      "WCAG 2.1 AAA Checker tests a color pair against the 7 to 1 enhanced contrast level, the stricter of the two thresholds WCAG 2.1 defines.",
    content:
      "WCAG 2.1 AAA Checker tests a pair of colors against 7 to 1, the enhanced contrast level that WCAG 2.1 defines above the ordinary AA minimum. It reports one ratio to two decimal places and one verdict, which makes it the fast way to find out whether a pair is anywhere near the stricter standard before you commit design time to it.\n\nThe AAA level is defined at two sizes, and both are above their AA counterparts:\n\n- Normal text needs 7 to 1, a substantial step up from the 4.5 to 1 that AA requires.\n- Large text needs 4.5 to 1, which is the same figure AA asks of body copy.\n\nThe verdict here is decided at 7 to 1 regardless of the size of the text, so the large-text allowance is not applied and a heading pair that clears AAA for large text will still report Fail.\n\nThe underlying figure is the WCAG 2.x contrast ratio. Each color is converted to sRGB, its channels are linearised, and the three linear values are weighted 0.2126 red, 0.7152 green and 0.0722 blue into relative luminance. The ratio is the lighter luminance plus 0.05 over the darker plus 0.05, rounded to two decimals before it is compared against the threshold. Reaching 7 to 1 usually means one color is very light and the other very dark, which is why AAA layouts tend to look high-contrast and spare rather than rich.\n\nRead the result as the AAA contrast verdict for the pair, with the 7 to 1 contrast threshold as the single line being tested. The page does not report how much headroom a passing pair has, so one that scrapes the threshold and one far beyond it carry the same verdict, and the enhanced contrast ratio printed in the panel heading is where that difference becomes visible. If the figure sits close to the line, treat it as unproven and move a color further before relying on it.\n\nWhat this single gate cannot tell you is as important as what it can.\n\n- Large text is judged at 7 to 1, not the 4.5 to 1 that AAA actually permits, so the check is stricter than the specification for headings.\n- It says nothing about AA. In practice anything that passes 7 to 1 also passes 4.5 to 1, but the page does not confirm that for other pairs in your palette.\n- Non-text contrast is excluded. Component boundaries and focus rings are not evaluated, and they carry their own 3 to 1 requirement.\n- No alpha, no gradients and no third surface behind the pair.\n- Font weight and rendered size are not inputs, so the verdict describes the colors and not the typography.\n\nReach for this page when AAA is a contractual or accessibility-policy requirement rather than a preference, such as public-sector work or a design system that ships an enhanced mode. If the resulting constraint flattens a palette you care about, the honest answer is usually to satisfy AAA in the reading surfaces and use AA elsewhere, rather than compromising the whole scheme.",
    howTo: [
      { step: "Set the foreground color and the background color in the two swatch fields." },
      { step: "Read the ratio shown in the panel heading, accurate to two decimal places." },
      { step: "Check the Pass or Fail line, which compares that figure against 7 to 1." },
      { step: "If it fails, adjust whichever color is easier to move and re-read the ratio, since small lightness changes move the figure sharply near the top of the scale." },
    ],
    whenToUse:
      "Use the WCAG 2.1 AAA checker when a policy, contract or accessibility statement commits you to the enhanced level, most often for long-form reading text that has to hold up for everyone. Use the {{wcag-21-aa-checker|WCAG 2.1 AA checker}} when AA is the agreed bar, the {{wcag-30-apca-checker|WCAG 3.0 APCA checker}} when you are questioning whether a ratio gate reflects perceived contrast at all, and the {{palette-accessibility-checker|palette accessibility checker}} when a whole palette rather than one pair has to be assessed.",
    faqs: [
      {
        q: "How much harder is AAA than AA in practice?",
        a: "Considerably. AA for body copy is 4.5 to 1 and AAA is 7 to 1, so the pair has to be pushed further apart in lightness. On a light background that typically means a text color below roughly a third of the background's luminance, which rules out most mid-tone brand colors for body copy.",
      },
      {
        q: "Does AAA require 7 to 1 for headings too?",
        a: "No. WCAG 2.1 sets 4.5 to 1 for large text at AAA. This page applies the stricter 7 to 1 to everything it is given, so a heading pair in between the two figures is acceptable by the specification but will report Fail here.",
      },
      {
        q: "Is AAA the highest level WCAG defines?",
        a: "For contrast, yes. AAA is the top of the three conformance levels in WCAG 2.1, and contrast is one of the few requirements where meeting it is realistic for an entire site rather than an aspiration.",
      },
      {
        q: "Will AAA contrast make my interface look flat?",
        a: "It can, because it forces a wide separation between text and its surface. The usual way through is to keep AAA for reading surfaces and body copy and let decorative fills, illustrations and non-text elements carry the visual character of the design.",
      },
      {
        q: "Can a mid-tone color ever pass at 7 to 1?",
        a: "Only against a surface at the opposite end of the lightness range. The ratio depends on the difference between the two luminances, so a mid-tone works if the background is much lighter or much darker, but it will not reach the threshold against a surface of similar lightness.",
      },
    ],
  },

  "web-safe-color-palette": {
    privacy: "The web-safe grid is calculated from embedded channel levels without user input or remote lookup. Its swatches have no clipboard handler, saved selection or palette-storage operation.",
    keywords: [
      "web safe color palette",
    ],
    intro:
      "Web Safe Color Palette renders a fixed grid of 216 swatches. Each RGB channel uses one of six levels, and the HEX value is supplied as the swatch’s hover title.",
    content:
      "The web safe color palette is a fixed reference grid rather than a generator with editable inputs. It contains all 216 combinations of six allowed channel levels. The historical Web Safe name identifies that restricted RGB cube; it is not a guarantee of text accessibility, color-vision distinction, print accuracy or identical appearance on every modern display. Nothing in the component tests a selected color against a background.\n\nThere are no Color fields, sliders, filters or generation buttons. The reference has no adjustable backdrop for comparing tile contrast. The page immediately renders small solid tiles with their HEX values in title attributes. On a pointer-based interface, hovering a tile can expose that title. There are no visible text labels, Copy buttons, search input or click-to-select result panel. Merely clicking a tile does not add it to a palette or store it as a recent color through this component.\n\nThe source builds a list using red, green and blue levels 0, 51, 102, 153, 204 and 255. In hexadecimal these levels are 00, 33, 66, 99, CC and FF. Three nested loops enumerate red first, then green, then blue, with the blue loop varying fastest. Each triplet is formatted using rgbToHex. Six choices on each of three axes give 6 times 6 times 6, or 216 entries.\n\nWorked example: channel levels red 51, green 102 and blue 153 encode as #336699. Executing the actual enumeration places that value at zero-based index 51. Its first value is #000000 and its last is #FFFFFF, and the checked list length is 216. This verifies a specific member and the grid’s endpoints without implying that the interface exposes an index selector or a decimal-channel input.\n\nOnly combinations using those six byte values appear. A general HEX such as #123456 is not in the list because its channel values are outside the restricted levels. The component does not calculate the nearest grid member, quantize an uploaded image or interpolate additional shades between tiles. It also has no control for changing the order into hue, lightness or alphabetical color-name sorting; the display preserves nested-loop enumeration order.\n\nThe grid contains opaque sRGB HEX values, not names, alpha colors or wide-gamut coordinates. Adjacent tiles are neighbors in enumeration order rather than guaranteed perceptual matches or readable pairs. Some consecutive values differ only in the blue byte while others cross a loop boundary and change other channels. Do not infer a harmony rule from the visual grid or treat a tile’s position as an accessibility rating.\n\nThe tool supplies no combined palette export, screenshot download, favorite list or selected-swatch history. Its title-based value presentation can be less convenient on devices without a pointer hover interaction; there is no alternate value panel within this component. If you need a precise custom color, a picker or channel editor provides actual entry controls. For text or icon use, measure the chosen HEX pair separately. The term safe here does not mean that two arbitrary members meet a particular contrast threshold.",
    howTo: [
      { step: "Browse the fixed swatch grid; it has no search or generation control." },
      { step: "Hover a tile where pointer titles are available to inspect its HEX value." },
      { step: "Record the value manually and use a separate tool when you need color entry, copying or contrast measurement." },
    ],
    whenToUse:
      "Use this reference to inspect the restricted six-level RGB cube. {{rgb-channel-adjuster|RGB Channel Adjuster}} accepts arbitrary byte settings, and {{css-named-colors-reference|CSS Named Colors Reference}} lists names rather than cube positions.",
    faqs: [
      {
        q: "Why are there exactly 216 web-safe tiles?",
        a: "Each of the red, green and blue channels has six allowed levels, giving 6³ combinations.",
      },
      {
        q: "Does clicking a web-safe tile copy its HEX?",
        a: "The tiles are div elements with title attributes. This component has no click-copy handler or result panel.",
      },
      {
        q: "Can I search this web-safe grid for #123456?",
        a: "There is no search control, and that triplet is outside the allowed channel levels.",
      },
      {
        q: "Does web-safe mean two chosen tiles are accessible together?",
        a: "The component enumerates a restricted RGB cube. It performs no foreground/background contrast check.",
      },
    ],
  },

  "wes-anderson-style-palette": {
    privacy: "This original style preset generates its current list in page memory without fetching a film frame. Copy transfers the selected HEX or CSS text; the component does not retain prior rolls.",
    keywords: [
      "wes anderson style palette",
    ],
    intro:
      "This style palette generates an original five-color preset from OKLCH coordinates. Regenerate varies chroma; the colors are not sampled from a film or an official source.",
    content:
      "The wes anderson style palette is a numerical theme preset with five hue directions: 30, 350, 60, 180 and 20 degrees in OKLCH. The name describes a stylistic prompt for this original recipe, not a palette extracted from a particular film frame or published filmmaker reference. It combines requested lightness levels from 0.50 to 0.80 with independently drawn chroma in the range 0.10 to 0.20.\n\nPress Regenerate to vary the chroma of all five swatches. Their hue order and lightness levels stay fixed. Copy on a swatch transfers one HEX value, and Copy below CSS transfers the five declarations shown there. Because this route contains only one preset, the shared component hides its Preset selector. There is no film selector, uploaded frame, brand-color field or control to choose a decade or production.\n\nThe helper calculates lightness for index i as 0.50 plus 0.30 times i divided by 4. The requested levels are 0.50, 0.575, 0.65, 0.725 and 0.80. Each chroma is 0.10 plus 0.10 times a random draw. Combining the position’s fixed hue with those coordinates produces an OKLCH request, then sRGB HEX conversion produces the actual swatch. The calculation does not use HSL saturation, photograph pixels or a stored list of movie colors.\n\nWorked example: controlling every chroma draw to 0.5 requests C 0.15. Executing the actual buildPalette helper with the registry-selected preset returns #A8372A, #B74D85, #D0750A, #00C4AA and #FF9395. Its CSS begins --color-1: #A8372A; and includes --color-4: #00C4AA;. These outputs were checked under those inputs. Normal Regenerate presses choose fresh draws, and the page has no seed field that requests this exact example again.\n\nThe CSS output contains position-based declarations --color-1 through --color-5 without a selector. Place them inside the rule where the variables should be defined. It does not include a poster design, texture, gradient or complete theme. The variable names do not prescribe which color should be background or text. You can retain just one candidate rather than adopting the whole group; none of the interface’s controls assigns design roles automatically.\n\nRequested OKLCH values can exceed the sRGB gamut. Conversion to HEX clips channels when necessary, which can alter the final color’s measured hue, chroma and lightness. This is why the five swatches need not retain identical chroma even in the controlled example. The page has no gamut warning, gamut-mapping selector or display of the unmodified OKLCH CSS requests. Judge the final HEX values rather than expecting perfect coordinate preservation.\n\nThe style label does not establish color accuracy for a movie, an archive or a brand guide. If a particular frame is your reference, sample that authorized image instead of regenerating this unrelated preset. For interfaces, measure the exact foreground/background pair you intend to use; a cinematic impression provides no accessibility result. Earlier rolls are not saved, and there is no lock, undo or individual reroll. Copy a useful CSS list before replacing it if you need the full combination for later work.",
    howTo: [
      { step: "Wait for the five style-preset swatches to appear." },
      { step: "Select Regenerate to vary chroma while retaining the hue sequence." },
      { step: "Copy a HEX or the CSS declaration list before replacing the current roll." },
    ],
    whenToUse:
      "Use this recipe for an original style-inspired starting set. {{image-color-picker|Image Color Picker}} samples a particular supplied frame, while {{vintage-retro-palette-generator|Vintage & Retro Palette Generator}} uses a different numerical theme.",
    faqs: [
      {
        q: "Are these values sampled from Wes Anderson films?",
        a: "This route generates colors from its own OKLCH preset. It does not select a film, load a frame or consult a published film palette.",
      },
      {
        q: "Which coordinate changes when I press the style palette’s Regenerate?",
        a: "Each slot receives a new chroma within 0.10 to 0.20. Its requested hue and lightness position stay fixed.",
      },
      {
        q: "Can I select a specific film on this page?",
        a: "There is no film selector or image input in this preset generator.",
      },
      {
        q: "Does the style CSS list include a complete poster or theme?",
        a: "It contains five position-based custom-property declarations. Layout, imagery, semantic roles and a surrounding CSS selector are separate work.",
      },
    ],
  },
};
