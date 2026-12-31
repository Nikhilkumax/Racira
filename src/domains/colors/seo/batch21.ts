import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 21.
 *
 * Skipped from this window:
 *  - opacity-layering-calculator — flagged; it renders the identical OpacityCalculator
 *    as opacity-calculator (authored here), which composites a colour over a
 *    background rather than layering several translucent surfaces.
 *  - palette-locker — flagged; it renders the palette shuffler with no locking.
 *
 * Code fixed in this batch: palette-comparison rendered two independent editors with
 * no comparative output at all. It now reports colour counts, average lightness and
 * average chroma for each palette, plus any colours the two share.
 */
export const SEO_BATCH_21: Record<string, ToolSeo> = {
  "ocean-beach-palette-generator": {
    privacy: "The Beach preset creates its current colors locally in page memory without a photo-upload workflow. Its Copy actions transfer either a single HEX or the displayed CSS declarations to the clipboard.",
    keywords: [
      "ocean beach palette generator",
    ],
    intro:
      "The Ocean & Beach preset combines cool and warm hue requests in a fixed order. Regenerate redraws chroma while keeping the five requested lightness levels.",
    content:
      "The ocean beach palette generator uses the Beach preset attached to this route. Its five hue angles are 200, 180, 50, 30 and 220 degrees. That order includes two warm directions between cooler ones, so the result is not an all-blue ocean scale. It is a themed numerical recipe, with no image sampling and no attempt to identify the colors of a specific coastline or beach photograph.\n\nRegenerate is the control for a fresh variation. The first set is created after initialization; the button replaces all five swatches and updates the CSS block underneath them. Copy on a swatch transfers one HEX value, while the CSS block’s Copy transfers five custom-property declarations. This single-preset route does not show the shared component’s Preset selector. There is no upload area, base-color input, beach-location field or count setting.\n\nThe calculations take place in OKLCH. Requested lightness follows 0.55 plus 0.30 times i divided by 4 for the five positions i equals 0 through 4. That gives 0.55, 0.625, 0.70, 0.775 and 0.85. Chroma is drawn separately for each position as 0.08 plus 0.08 times Math.random(). Each request combines those coordinates with its fixed hue, then converts the result to sRGB HEX. Hue angles are not randomized by this preset.\n\nWorked example: controlling all five random draws to 0.5 makes requested chroma 0.12. Executing the tool’s buildPalette function with its imported Beach parameters returns #00858D, #009F8A, #DA8757, #F99888 and #64E0FF. The middle two outputs show the warm part of the sequence. Its copied CSS begins --color-1: #00858D; and includes --color-3: #DA8757;. The example is checked under controlled draws; ordinary Regenerate presses have no seed control to replay it.\n\nThe CSS panel emits positional variables --color-1 through --color-5. It does not emit a gradient or a selector around the declarations. To use them in a stylesheet, insert them inside an appropriate rule and reference the variables from your own properties. If you want a gradient, choose stops deliberately in a gradient tool; simply placing these five declarations in CSS does not paint one. The generator also does not export an image of a sea or sand texture.\n\nSome requested OKLCH coordinates can exceed sRGB, especially when chroma rises at a particular lightness and hue. HEX conversion clips RGB channels, potentially changing the final color’s measured hue and lightness. Consequently, a rising requested L sequence is not a promise that the visible swatches form a perfectly uniform perceptual ramp. There is no gamut indicator or automatic correction that keeps every coordinate of the requests intact.\n\nA beach-themed set supplies candidates rather than accessible foreground/background roles. Warm and cool membership alone does not identify a readable pair or guarantee distinguishable chart categories. Test the final HEX values against the intended backgrounds, and retain labels or other distinctions where color carries meaning. No history, per-slot lock or undo keeps a previous shore-inspired roll. Copy any values worth retaining before regenerating; for a palette anchored to your own photo, this preset has no way to incorporate the file.",
    howTo: [
      { step: "Review the initial cool and warm swatches on the Ocean & Beach page." },
      { step: "Press Regenerate to vary chroma without changing the five preset hue directions." },
      { step: "Copy an individual HEX or the CSS block, then add a selector when using its declarations in a stylesheet." },
    ],
    whenToUse:
      "This preset is useful for its built-in beach sequence. For colors from an actual scene, use {{color-palette-extractor|Color Palette Extractor}}; for CSS made from selected stops, use {{linear-gradient-generator|Linear Gradient Generator}}.",
    faqs: [
      {
        q: "Is this Ocean & Beach page the all-blue Ocean preset?",
        a: "Its registry component is the Beach preset, with hue angles 200, 180, 50, 30 and 220. Two warm slots are part of the recipe.",
      },
      {
        q: "Can I enter a beach photograph here?",
        a: "The preset generator has no file input. It generates colors from fixed OKLCH hue and lightness settings with random chroma.",
      },
      {
        q: "Does the beach CSS output paint a gradient?",
        a: "It defines five color variables only, without a selector. Gradient direction, stop positions and the gradient declaration must be created separately.",
      },
      {
        q: "What stays fixed between Beach regenerations?",
        a: "The hue sequence and lightness values 0.55, 0.625, 0.70, 0.775 and 0.85 stay fixed; each chroma draw can change.",
      },
    ],
  },

  "oklch-color-playground": {
    privacy: "OKLCH coordinates are converted in this component’s memory without a color-submission request. Copy exports the final HEX result, and the playground does not save a sequence of coordinate adjustments.",
    keywords: [
      "oklch color playground",
    ],
    intro:
      "OKLCH Color Playground converts three slider coordinates into a HEX Result. It shows the resulting sRGB swatch rather than a copyable oklch() CSS expression.",
    content:
      "The oklch color playground lets you vary Lightness, Chroma and Hue directly. Result shows the resulting solid HEX with a Copy button. This is an OKLCH coordinate experiment rather than an HSL editor, a contrast checker or a theme generator. The component has no source HEX field for loading an existing color and no control for choosing a different output gamut or formatting model.\n\nLightness spans 0 through 100 in the interface, Chroma spans 0 through 40, and Hue spans 0 through 360 degrees. The first two labels display a percent sign. Internally, the code divides the first two slider numbers by 100, so Lightness 60 and Chroma 20 request L 0.60 and C 0.20. The chroma label is a scaling convention for this UI, not a promise that 20 means twenty percent of the maximum chroma possible at that hue.\n\nEach accepted slider change updates the conversion immediately, without a Calculate action. Integer slider steps correspond to increments of 0.01 in requested L and C, and one degree in h. The initial values are Lightness 60, Chroma 20 and Hue 260. There is no direct numerical text entry, alpha option, gamut-warning indicator, saved-coordinate preset or Reset button in the component.\n\nWorked example: leave those initial settings at 60, 20 and 260. Executing the actual conversion expression requests oklch(0.6 0.2 260) and returns #2E79F5. This checked HEX is displayed as the Result swatch. The tool’s Copy control transfers that HEX string rather than the OKLCH expression used internally. If you need the coordinates later, record the printed slider values as well as the color you copied.\n\nThe shared toHex helper converts the OKLCH request into sRGB and formats eight-bit channels. Coordinates outside sRGB are clipped at channel boundaries during HEX formatting. Consequently, the final color can have measured lightness, chroma or hue different from the request. Raising Chroma does not guarantee that every step produces a distinct or more colorful HEX; multiple requests can reach similar clipped channel combinations. The page provides no fitted-chroma algorithm or alternate wide-gamut output to preserve those requests.\n\nHue is circular, so 0 and 360 represent the same direction when other coordinates allow visible color. At zero chroma, hue changes have little or no visible effect. Extreme lightness settings can also collapse distinctions after conversion, especially when combined with nonzero chroma. The generator does not remove duplicate results or measure a perceptual distance between successive slider positions. Visual similarity alone therefore does not establish that an input control failed.\n\nOKLCH lightness is not WCAG relative luminance, and chroma is not HSL saturation. This page computes neither a contrast ratio nor a safe text/background companion, so test a selected HEX in its intended pairing before use. It does not import images, name colors, emit a palette ramp or save an adjustment history. The preview represents a solid screen color; it is not a measurement of physical brightness, printing accuracy or another device’s rendering. Copy keepers before moving on, and distinguish requested coordinates from the final sRGB bytes when comparing this playground with another tool.",
    howTo: [
      { step: "Move Lightness, Chroma and Hue while reading their printed values." },
      { step: "Inspect Result, remembering that out-of-sRGB requests are clipped during HEX conversion." },
      { step: "Copy the HEX swatch and record the coordinate values separately if you need the original request." },
    ],
    whenToUse:
      "Use this playground for direct OKLCH requests. {{hsl-channel-adjuster|HSL Channel Adjuster}} uses another coordinate model, and {{relative-luminance-calculator|Relative Luminance Calculator}} measures the WCAG luminance of a resulting HEX.",
    faqs: [
      {
        q: "What does Chroma 20% mean in this playground?",
        a: "The UI number is divided by 100, requesting C 0.20. It is not a measured percentage of the hue’s available sRGB gamut.",
      },
      {
        q: "Does Copy give me oklch() code?",
        a: "The component exposes a HEX Result swatch. Copy transfers that HEX, not the internal OKLCH expression.",
      },
      {
        q: "Why can increased chroma stop changing the result much?",
        a: "Out-of-sRGB requests can clip channels during conversion. Different requested coordinates can then produce similar or identical final HEX values.",
      },
      {
        q: "Can I paste an existing HEX to initialize these sliders?",
        a: "There is no source-color text field. The component begins from its fixed coordinates and exposes the three sliders directly.",
      },
    ],
  },

  "opacity-calculator": {
    privacy: "The opacity inputs and both representations are computed in page state. Copy on Effective solid color writes that flattened HEX value; this calculator does not store a calculation history.",
    keywords: [
      "opacity calculator",
    ],
    intro:
      "Opacity Calculator separates a blended solid result from a translucent CSS color. Choose Background, Foreground and Opacity to inspect both representations.",
    content:
      "The opacity calculator reports how an opaque foreground color blended at a selected fraction with an opaque background becomes one solid HEX. Its Blended result contains an Effective solid color swatch. Below that, CSS shows an eight-digit HEX background declaration for the original foreground with an encoded alpha byte. These are distinct outputs: one already includes the chosen background’s contribution, while the other remains a translucent foreground color.\n\nSet Background and Foreground using their Color fields, which accept complete three- or six-digit HEX or the adjacent native chooser. Move Opacity between 0 and 100 percent in one-percent steps. Results update directly; there is no Calculate button. The Effective solid color swatch has Copy, while the CSS line has no separate Copy button. Select that line manually if you need the declaration rather than the flattened swatch value.\n\nFor each RGB channel, the blended calculation is background plus (foreground minus background) times a, where a is Opacity divided by 100. The helper rounds the result to an eight-bit byte. It uses encoded RGB interpolation rather than linear-light or OKLCH mixing. The CSS alpha byte is calculated independently by rounding 255 times a and formatting it as two hexadecimal digits. Appending that byte to foreground #RRGGBB creates #RRGGBBAA.\n\nWorked example: choose Background #FF0000, Foreground #FFFFFF and Opacity 50 percent. Running the tool’s mix function returns Effective solid color #FF8080. The CSS expression produces background: #FFFFFF80; because 127.5 rounds to alpha byte 128, or hexadecimal 80. This checked declaration is white with alpha, not the flattened pink. Its eight-bit alpha corresponds to 128/255, which is slightly above exactly one-half, so it is a quantized approximation of the slider fraction.\n\nAt zero percent, the solid result equals Background and the CSS color ends in 00. At 100 percent, the solid result equals Foreground and its CSS alpha ends in FF. When the two inputs are identical, the flattened result stays unchanged across opacity settings, although the CSS alpha byte still changes. The fields do not accept preexisting alpha values, so this is not a general compositor for two translucent layers or arbitrary multiple backgrounds.\n\nThe declaration sets a background color, not the CSS opacity property for an entire element. Applying opacity to a whole element can also affect its content and children, which is a different use. The generated line contains no selector, gradient or text-color assignment. When placed over a different underlying surface, its visible appearance can differ from Effective solid color because the tool’s selected Background is not encoded into that translucent foreground declaration.\n\nFor accessibility, check the actual flattened colors used in the final layout. This calculator provides no contrast threshold badge and does not evaluate text on images, layered filters or blend modes. Incomplete HEX drafts leave the previous accepted inputs active beside the validation message. The current two inputs and opacity setting are not saved as a sequence of calculations. Copy the solid swatch or record the CSS text before changing them, taking care to preserve which representation you intend to reuse.",
    howTo: [
      { step: "Enter the underlying Background and the desired Foreground as solid HEX colors." },
      { step: "Move Opacity to the foreground percentage." },
      { step: "Copy Effective solid color or manually select the CSS declaration, according to whether you need a flattened or translucent color." },
    ],
    whenToUse:
      "Use this calculator for a foreground/background blend with alpha output. {{color-mixer-2|Color Mixer}} compares two-color RGB mixtures without an alpha declaration; {{overlay-color-generator|Overlay Color Generator}} previews image overlays with blend modes.",
    faqs: [
      {
        q: "Why are Effective solid color and CSS different HEX values?",
        a: "The solid swatch includes the selected background. CSS retains the foreground channels and adds an alpha byte, leaving composition to its later background.",
      },
      {
        q: "Is hexadecimal alpha 80 exactly 50%?",
        a: "It represents 128/255, about 50.196%. The tool rounds the slider fraction to one of 256 alpha-byte levels.",
      },
      {
        q: "Does the CSS line set the opacity of an entire element?",
        a: "It sets a translucent background color. It does not emit the element-wide opacity property.",
      },
      {
        q: "Where is the opacity CSS Copy button?",
        a: "Only the solid swatch has Copy in this component. The CSS line must be selected and copied manually.",
      },
    ],
  },

  "palette-accessibility-checker": {
    keywords: [
      "palette accessibility checker",
      "palette contrast checker",
      "check palette against white",
      "palette aa contrast",
    ],
    intro:
      "Palette Accessibility Checker measures every color in a palette against a single white surface and marks each one as passing or failing AA at 4.5 to 1.",
    content:
      "Palette Accessibility Checker takes a palette and measures every color in it against white, reporting the ratio for each and marking it pass or fail at 4.5 to 1. It is the reviewer's view of a palette rather than the designer's: one column of swatches, one fixed surface, and a tick or a cross for each entry.\n\nThe palette is editable and starts populated, so the page is useful immediately and can be pointed at a real set:\n\n- Five colors are seeded to begin with, covering a blue, a purple, a red, a green and an amber.\n- Each entry can be replaced by picking a new color in its row.\n- Entries can be removed individually with the button beside each row.\n- Additional colors can be added, each one generated at random and then editable in place.\n\nEvery measurement is taken against white, which is fixed rather than configurable, and each row prints the hex value in upper case alongside the ratio to two decimal places and a tick or cross for the 4.5 to 1 AA line. The arithmetic is the standard WCAG 2.x contrast ratio: each color is converted to sRGB, its channels are linearised, the linear values are weighted 0.2126 red, 0.7152 green and 0.0722 blue into a relative luminance, and the lighter plus 0.05 is divided by the darker plus 0.05 before rounding to two decimals.\n\nBecause the surface never changes, the results have to be read with the page's assumption in mind.\n\n- White is hardcoded. Every ratio describes a color on white, so a dark-theme palette will show almost everything failing, which says nothing about how those colors behave on a dark surface.\n- One surface only. The matrix of every color against every other color is not produced, so text-on-brand combinations still need their own check.\n- AA at 4.5 to 1 is the only threshold. There is no large-text allowance, so a color intended for headings is judged at the stricter figure, and AAA is not reported at all.\n- The tick is binary. A color at 4.51 to 1 and one at 15 to 1 look identical in the list.\n- Results are not exported, so anything you want to keep has to be copied out by hand.\n- The palette has no fixed size, which means a long one has to be scrolled rather than summarised.\n\nUse this page to sweep a light-theme palette in one pass and find the entries that cannot carry text on white. For text on a dark surface, reverse the roles and check the pairs individually, and for a boundary rather than text, the component check applies the right threshold.\n\nAs a palette contrast checker the page is fast by design: a fixed surface, one threshold and a binary verdict per color. That combination makes it a sound first pass over a light theme and a poor one over a dark theme, and the distinction is worth holding on to. A palette aa contrast sweep against white answers exactly one question, which is which of these colors can carry text on a light surface, so the fastest way to use it is to check palette against white once, replace the failures, and hand the surviving colors to the pair checks for the surfaces they will really sit on.",
    howTo: [
      { step: "Review the seeded palette of five colors, replacing any entry whose row does not match your own set." },
      { step: "Add colors with the add button when your palette is longer than five, then edit each new entry in place." },
      { step: "Read the contrast against white column, where every color shows its hex value, its ratio to two decimal places and a tick or cross for 4.5 to 1." },
      { step: "Remove the entries you have already dealt with using the button beside each row, so the remaining failures are the only thing on screen." },
    ],
    whenToUse:
      "Use the palette accessibility checker to sweep a whole light-theme palette in one pass and find which colors cannot carry text on white. A single pair belongs with the {{contrast-checker|contrast checker}}, the components built from those palette colors belong with the {{ui-component-contrast-checker|UI component contrast checker}}, finding replacements for the entries that fail is the {{accessible-color-pair-finder|accessible color pair finder}}, and confirming that a passing color reads well as text is the {{text-readability-checker|text readability checker}}.",
    faqs: [
      {
        q: "Why is everything failing in my dark palette?",
        a: "Because every measurement is taken against white. A palette built for a dark interface is deliberately low in lightness, so most of its colors will be close to white and fail the 4.5 to 1 requirement. The results are correct for a white surface and irrelevant to a dark one.",
      },
      {
        q: "How many colors can the palette hold?",
        a: "There is no cap. It starts with five seeded colors, and you can add or remove entries freely, which is why a long palette ends up as a scroll rather than a summary view.",
      },
      {
        q: "Does a tick mean the color is safe for text?",
        a: "It means the color reaches 4.5 to 1 against white, which is the requirement for ordinary text on that surface. It says nothing about the color as a background for other text, or about its use as a component boundary.",
      },
      {
        q: "Can I check my palette against a color other than white?",
        a: "Not on this page, because the surface is fixed. Move the pair to the contrast checker or the ratio calculator instead, where both colors are inputs, and use this page as the quick sweep it is designed to be.",
      },
      {
        q: "What is the difference between this and the pair finder?",
        a: "Direction. This page audits colors you already have and reports which ones fail. The pair finder starts from one fixed color and proposes neutral text colors that pass, which is the tool to reach for once the audit has told you a replacement is needed.",
      },
    ],
  },

  "palette-balance-analyzer": {
    keywords: [
      "palette balance analyzer",
      "palette average lightness",
      "check palette balance",
      "palette chroma average",
      "analyze color palette weight",
    ],
    intro:
      "The palette balance analyzer reports the average lightness and average chroma of a palette in perceptual terms, giving two numbers that describe how heavy and how vivid the set is.",
    content:
      "- The palette balance analyzer places a palette editor beside a summary card.\n- The editor holds five colours with fields to change them, removal buttons and an Add color button.\n- The card reports two figures: the average lightness of the palette and its average chroma, both to two decimal places, recalculating as the palette changes.\n\nBoth numbers are computed in a perceptual colour model, which is what makes them worth reading. The palette average lightness is the mean of each colour's perceived brightness on a scale from zero to one, so a palette of four mid-tones and one near-black reports slightly below the middle, and a palette of pale tints reports high. The palette chroma average — the mean distance from grey on the same scale — tells you how colourful the set is, so a group of muted colours reports low and a group of vivid ones reports high. To analyze color palette weight, those two numbers are the summary that matters most. Together they characterise a palette on its two most important global axes: how light it is, and how colourful it is.\n\nThe practical use is comparison, and it is also the answer to how to check palette balance across a set of candidates. Read the two figures for a palette, write them down, load the next one, and read them again. Two palettes with a similar average lightness and chroma will feel like siblings even when their hues differ completely, and a palette that has been refined by eye across several sessions can be checked against a reference to see whether it has drifted towards brighter or more saturated colours — which it will have, because the eye recalibrates as you work and small individual adjustments accumulate. Since the figures are means of a perceptual measure, they also travel between palettes of different sizes, so a five-colour set and a nine-colour one are comparable.\n\n- What the tool deliberately does not do is offer a verdict.\n- There is no ideal average, no target band and no warning, because what counts as balanced depends on the brief: a muted editorial palette and a vivid game palette are both balanced on their own terms.\n- It is a measurement, not an assessment, and the judgement stays with whoever is looking at the two numbers.\n\nThe corollary is the main limitation, and it is a real one. A mean hides its distribution completely. Two near-black colours and two near-white ones average to a comfortable mid lightness, as does a palette of four mid-tones — and those two palettes will behave nothing alike in a design, one being a high-contrast pair with no middle and the other a low-contrast set with no extremes. Averages also cannot tell you whether a palette has the range a design needs, whether its colours are related to each other, or anything at all about hue, since hue is the axis the tool ignores entirely. Reading the two figures as a whole-palette summary rather than as a description of its colours is the correct use.\n\nWithin those limits, as a palette balance analyzer it does one thing usefully: it puts a number on the two properties that are hardest to judge by eye and easiest to drift on. For checking that a palette has a defensible average lightness and chroma — or for comparing several candidates against each other — the summary card is quick, and it is a useful sanity check before a palette is handed to someone else.",
    howTo: [
      { step: "Load the palette into the editor, editing or adding colours as needed." },
      { step: "Read the average lightness figure to see how heavy the set is overall." },
      { step: "Read the average chroma figure to see how vivid it is." },
      { step: "Compare the two numbers across palettes to tell whether they feel like siblings." },
    ],
    whenToUse:
      "Use this when comparing candidate palettes or checking that one has drifted. Use the accessibility or contrast tools when the question is whether particular colours are usable rather than how the palette weighs overall. The {{visual-weight-analyzer|visual weight analyzer}} shows how a palette's lightness orders on screen, and the {{contrast-checker|contrast checker}} supplies the pairing verdict the summary deliberately withholds.",
    faqs: [
      {
        q: "What are the two figures measuring?",
        a: "Average perceived lightness and average chroma across the palette, both in a perceptual colour model. Lightness describes how heavy the set is; chroma describes how far its colours sit from grey.",
      },
      {
        q: "Is there a target value for a balanced palette?",
        a: "No. The tool reports measurements rather than a score, because what counts as balanced depends on the brief — a muted palette and a vivid one are both balanced in their own terms.",
      },
      {
        q: "What does it miss?",
        a: "Distribution, entirely. Four mid-tones and a mix of near-black and near-white can share an average lightness while behaving completely differently, and hue is not measured at all.",
      },
      {
        q: "Can I compare two palettes?",
        a: "By recording the numbers for each — the figures are comparable between palettes of different sizes because they are means. The comparison tool shows two palettes at once.",
      },
      {
        q: "Is there an ideal average lightness to aim for?",
        a: "No. There is no ideal average, no target band and no warning, because what counts as balanced depends on the surface and the intent. A mean also hides its distribution, so a palette with extremes and a palette of mid-tones can report the same figure.",
      },
    ],
  },

  "palette-comparison": {
    keywords: [
      "palette comparison",
      "compare two palettes",
      "average lightness and chroma",
      "shared colors",
    ],
    intro:
      "The palette comparison puts two editable palettes side by side and reports the numbers that actually differ between them: counts, average lightness, average chroma and any shared colours.",
    content:
      "Two palettes side by side do not explain themselves, which is why this page adds a summary underneath. The palette comparison gives each palette its own editor — add, remove and edit rows independently — and then reports four facts about the pair: how many colours each contains, each palette's average lightness, its average chroma, and which values appear in both.\n\n- Colour count per palette, which is usually the first thing to differ and the least important.\n- Average lightness, computed in OKLCH across each palette, so two sets can be compared for weight rather than for colour.\n- Average chroma, which answers whether one palette is quieter than the other and by how much.\n- Shared colours, listed by hex value when the two palettes contain exactly the same string, with an explicit message when nothing is shared.\n\nThe metrics are deliberately few, because the useful comparisons are few. Average lightness settles the most common argument in a palette review — whether a proposed set is broadly lighter or darker than the one in use — and average chroma settles its twin, whether the new palette is louder. The shared-colour check is exact-match only, which makes it a duplicate detector rather than a similarity test: two values one channel apart are reported as different, and that is the correct behaviour for spotting a copy of a token that should have been reused.\n\n- Averages describe a palette's centre, not its range. A set with one near-black and one near-white can average out to the same figure as a set of mid-tones.\n- No per-colour comparison: the summary says nothing about which specific value in A resembles which in B.\n- Exact matches only for the shared list, so near-duplicates pass silently.\n- No export and no persistence; the two palettes start from defaults each visit.\n\nReading the summary is a matter of knowing which figure settles which argument. When someone asks whether a new palette is too heavy, compare two palettes on average lightness alone; when the complaint is that it shouts, read average lightness and chroma together, because a set can be dark and quiet at the same time. The shared colors line answers a different question — whether the proposal is genuinely new or partly a copy of the palette already in use — and it is the fastest way to catch a token that was redefined instead of reused. A proposal that shares three of six values with the palette already in use is an iteration rather than a new direction, and that judgement is much harder to make from two strips side by side.\n\nThe page is most useful in a review: paste the palette in use into one side, the proposal into the other, and the summary turns an argument about taste into two numbers and a duplicate list. Where the question is perceptual rather than statistical — how far apart two specific colours are — the distance calculator answers it directly, and where the question is readability, the palette accessibility checker tests the values against a real background rather than against each other.",
    howTo: [
      { step: "Load the palette in use into the left editor." },
      { step: "Load the proposed palette into the right editor." },
      { step: "Compare the average lightness and chroma figures first — they settle most review arguments." },
      { step: "Check the shared list to catch values that should be reused rather than redefined." },
    ],
    whenToUse:
      "Use this during a palette review, when two sets have to be judged against each other rather than on their own. The {{palette-balance-analyzer|palette balance analyzer}} reports the same averages for one palette, the {{color-distance-calculator|colour distance calculator}} measures specific pairs, and the {{palette-accessibility-checker|palette accessibility checker}} tests whether either set works against a background.",
    faqs: [
      {
        q: "What does the summary compare?",
        a: "Four things: the colour count of each palette, average OKLCH lightness, average OKLCH chroma, and the values that appear in both. Nothing else is measured.",
      },
      {
        q: "How are shared colours detected?",
        a: "By exact hex match. A value one channel away from another is not reported as shared, which makes the list a duplicate detector rather than a similarity test.",
      },
      {
        q: "Do the averages describe a palette's range?",
        a: "No. An average describes the centre: a palette holding one near-black and one near-white can produce the same figure as one made entirely of mid-tones.",
      },
      {
        q: "Can I compare more than two palettes?",
        a: "Not at once. The page holds two editors, so a third palette means a second run with one side replaced.",
      },
      {
        q: "Are the two palettes saved when I leave?",
        a: "No. Both start from default sets on every visit, so paste the values again or keep them in a document for reference.",
      },
    ],
  },

  "palette-importer": {
    keywords: [
      "palette importer",
      "paste hex colors",
      "import json palette",
      "color list to swatches",
    ],
    intro:
      "The palette importer turns a pasted list of colours into swatches: paste a JSON array or a comma-separated string, press import, and the palette appears as a strip.",
    content:
      "Bringing colours into a tool is the step that usually costs the most effort, so the palette importer keeps it deliberately blunt. One field takes a paste, one button loads it, and the result is a row of swatches. Type or paste a JSON array such as [\"#3B82F6\",\"#A855F7\",\"#EF4444\"] and the parser keeps the string entries; paste a plain list separated by commas, spaces or newlines and it splits on those instead.\n\n- Accepted input: a JSON array of colour strings, or a loose list separated by whitespace, commas or newlines.\n- The loader tries JSON first and falls back to splitting, so both a copied export and a hand-typed list work.\n- Output: a swatch strip that runs two columns wide on a phone and six across on a desktop.\n- Nothing is stored: the imported palette lasts for the session and has to be pasted again to return.\n\nThe decision to accept loose input rather than insisting on JSON is what makes the tool practical for a colour list to swatches conversion. Values lifted from a design file, a spreadsheet column or a chat message arrive in whatever punctuation the source used, and the splitter handles all of it rather than rejecting the paste. That flexibility has a cost, though, and it is worth being explicit about: entries are not validated as colours. A stray word or a malformed hex string passes through as a string and renders as a swatch with no colour behind it, so a mostly empty strip usually means the paste contained something that was not a colour.\n\n- No validation: entries that are not colours still count as entries, and nothing reports them.\n- No names or roles. Order is the only structure, so a token file has to be mapped afterwards.\n- No export, no editing after import, and no sorting — the sorter is a separate tool.\n- Long lists render as one long strip with no pagination or wrapping controls.\n\nUse it as the entry point for any palette that exists somewhere else: a client's brand list, a measured sample, a JSON export from another tool, or the values you copied out of a random roll worth keeping. Once the colours are in, the sorters and comparators take over, and the CSS variable tools turn a settled list into named declarations. Before trusting an imported set, run the entries through the format validator if anything looks off — it will tell you which value is not a colour, which is faster than counting swatches. Both routes into the strip cover the two things people actually do — paste hex colors lifted from a design file, or import json palette exports from another tool — and the job is a color list to swatches conversion rather than an edit, so cleaning values up belongs to the tools downstream. Where the list has to become code rather than swatches, the CSS variable tools finish the job. Keeping the source list somewhere safe is the only discipline the page asks for, since nothing here survives the session.",
    howTo: [
      { step: "Paste the colour list into the field — a JSON array or a plain comma-separated string." },
      { step: "Press import; the loader tries JSON first and falls back to splitting on punctuation." },
      { step: "Check the strip: a missing swatch usually means one entry was not a valid colour." },
      { step: "Sort the imported palette or write it out as tokens with the other palette tools." },
    ],
    whenToUse:
      "Use this whenever a palette already exists outside this site — a brand list, a measured sample or an export from another tool. The {{palette-sorter|palette sorter}} orders what you import, the {{palette-comparison|palette comparison}} tool measures it against another set, and the {{css-color-variables-generator|CSS variables generator}} turns the settled list into named custom properties.",
    faqs: [
      {
        q: "What formats does the field accept?",
        a: "A JSON array of colour strings, or a loose list separated by commas, spaces or newlines. The loader tries JSON first and falls back to splitting, so hand-typed lists work too.",
      },
      {
        q: "Are the imported values checked?",
        a: "No. Entries are taken as strings without validation, so a malformed value appears as an entry with no colour behind it rather than as an error message.",
      },
      {
        q: "Can I name the colours as I import them?",
        a: "Not here — the palette is a list in order, with no roles attached. Naming happens afterwards, usually when the values are written out as custom properties.",
      },
      {
        q: "Is the imported palette saved?",
        a: "No. Nothing persists between visits, so keep the source list somewhere safe and paste it again whenever the palette is needed.",
      },
      {
        q: "How do I find a bad value in a long list?",
        a: "Run the entries through the format validator: it reports which string is not a colour, which is quicker than counting swatches to find the gap.",
      },
    ],
  },
};
