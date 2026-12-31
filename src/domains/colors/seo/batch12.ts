import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 12 (alphabetical slugs 99-105).
 *
 * Skipped from this window:
 *  - contrast-ratio-calculator — renders the identical ContrastChecker variant as
 *    contrast-checker, so it would duplicate that page. Its search phrasing is
 *    folded into the authored page as a keyword instead.
 */
export const SEO_BATCH_12: Record<string, ToolSeo> = {
  "contrast-checker": {
    privacy: "Text and Background are used for calculations in page state without a pair-submission request. This checker has no result history, report storage or clipboard control.",
    keywords: [
      "contrast checker",
    ],
    intro:
      "Contrast Checker evaluates Text and Background against four fixed text-contrast checks. It compares the raw ratio and truncates only the number shown in the interface.",
    content:
      "The contrast checker evaluates two opaque solid colors entered as Text and Background. Its result section reports one contrast ratio plus four badges: WCAG AA — Normal text, WCAG AA — Large text, WCAG AAA — Normal text and WCAG AAA — Large text. The preview contains a Large heading and smaller body text so you can inspect the pairing, but those preview elements do not change how the mathematical ratio is calculated.\n\nSet either input with its native color square or type a complete three- or six-digit HEX code. Values can include a leading hash, and shorthand expands to a full color. Accepted changes recalculate immediately, with no Check or Generate button. The fields do not accept CSS names, rgb() or hsl() expressions, or alpha-bearing HEX. There are no ratio Copy buttons, font-size inputs or automatic color adjustment controls in this specific checker.\n\nThe method converts each sRGB channel to a normalized value s between zero and one. Linearized channels use s divided by 12.92 for s at or below 0.04045, and ((s plus 0.055) divided by 1.055) raised to 2.4 otherwise. Relative luminance is 0.2126 times linear red plus 0.7152 times linear green plus 0.0722 times linear blue. Contrast is (lighter luminance plus 0.05) divided by (darker luminance plus 0.05).\n\nThe thresholds are 4.5 for AA normal text, 3 for AA large text, 7 for AAA normal text and 4.5 for AAA large text. These comparisons use the unrounded ratio. The displayed number is truncated to at most two decimal places, so a result slightly below a threshold cannot be rounded up to its passing label. Reversing the two colors preserves the numerical ratio, although their roles in an actual design still differ.\n\nWorked example: set Text to #70787D and Background to #FFFFFF. Running the tool’s own wcag function returns raw ratio 4.495179631797214: AA normal fails, AA large passes, AAA normal fails and AAA large fails. The displayed ratio is 4.49:1. This checked boundary example is why displaying 4.5 and using that rounded number for decisions would be misleading. As an endpoint check, black on white has ratio 21:1 and passes all four badges.\n\nThe checker does not inspect a rendered page, photograph, gradient or text layered over several backgrounds. If translucency or blending changes a color in your design, first determine the actual composited colors rather than entering only a nominal foreground HEX. Nor does a passing badge establish keyboard access, readable typography, color-vision distinction or every other accessibility requirement. The tool measures this pair under its solid-color assumptions.\n\nAn invalid draft stays in the input while the preview and badges retain the last accepted pair. Finish editing before recording a new result. The current values are not stored as a comparison history, and there is no one-click swap, save report or screenshot export. Use the badge appropriate to the intended text size; a passing large-text result should not be applied to normal body copy simply because the preview’s large heading looks readable.",
    howTo: [
      { step: "Enter solid HEX colors in Text and Background." },
      { step: "Read the truncated ratio and the four separate AA/AAA normal/large-text badges." },
      { step: "Check the badge matching your intended text use, keeping the accepted HEX pair with the result." },
    ],
    whenToUse:
      "Use this checker for a chosen pair. {{accessible-palette-generator|Accessible Palette Generator}} searches random foreground candidates, while {{relative-luminance-calculator|Relative Luminance Calculator}} exposes the channel and luminance calculation for one color.",
    faqs: [
      {
        q: "Why does #70787D on white show 4.49 instead of 4.5?",
        a: "Its raw ratio is about 4.49518. Display truncation keeps it below 4.5, and the unrounded comparison correctly fails AA normal and AAA large text.",
      },
      {
        q: "Does swapping Text and Background change the contrast ratio?",
        a: "The luminances are ordered before division, so the mathematical ratio is symmetric. The checker has no dedicated swap control.",
      },
      {
        q: "Does a large-text Pass imply normal body text passes?",
        a: "The requirements differ. AA large uses 3, while AA normal uses 4.5; read the appropriate separate badge.",
      },
      {
        q: "Can this checker evaluate an eight-digit transparent HEX?",
        a: "These fields accept three- and six-digit HEX only. Determine the final solid composite first when testing a translucent design.",
      },
    ],
  },

  "cool-color-generator": {
    privacy: "Cool requests are generated within the component from random numbers, with only the current five results retained. Copy sends one HEX to the clipboard and does not update a stored color-history list.",
    keywords: [
      "cool color generator",
    ],
    intro:
      "Cool Color Generator makes five independent requests inside a fixed OKLCH range. Generate cool palette replaces the set rather than adjusting a color you enter.",
    content:
      "The cool color generator draws requested OKLCH hue angles between 180 and 280 degrees. It combines them with independently selected lightness from 0.50 to 0.75 and chroma from 0.10 to 0.20. This produces a bounded recipe of cool-oriented screen colors rather than a measured classification of a material’s temperature, an image’s white balance or a named brand’s palette.\n\nThe page starts with five swatches after initialization. Its action is Generate cool palette, and each result has Copy. There is no Color field for an anchor, hue-boundary slider, count setting or control to keep an individual slot. A press redraws every coordinate for every swatch. The grid’s order follows the generation sequence; it is not sorted into a smooth cyan-to-blue-to-purple scale or a dark-to-light ladder.\n\nThe effect calculates hue as 180 plus 100 times a random draw, lightness as 0.50 plus 0.25 times another draw, and chroma as 0.10 plus 0.10 times a third. After hue wrapping, those values form an OKLCH string for the shared toHex helper. The result is six-digit sRGB HEX. The procedure is distinct from an HSL hue sweep or reducing red bytes in a user-supplied color to make it look cooler.\n\nWorked example: controlling each random call to 0.5 requests hue 230 degrees, L 0.625 and C 0.15. Running the actual makeStyledColor effect in cool mode produces five #0096D0 swatches. They match because the controlled inputs match for each slot; duplicate results are not filtered out. Normal use has no seed field or coordinate inputs for replaying this exact test, and ordinarily the draws vary across slots.\n\nDifferent coordinate requests can round to the same HEX or yield colors close enough to be hard to distinguish. The generator enforces neither a minimum distance nor a balance of pale and dark tones. Five colors in one hue interval are not necessarily five useful adjacent chart categories. There is also no automatic choice of neutral text, surface or state colors to accompany the generated group.\n\nRequested chroma and lightness can exceed what sRGB supports at some hues, causing channel clipping during HEX formatting. The final measured coordinates may therefore move away from the requested range in perceptual terms. The interface does not report that clipping, retain wide-gamut OKLCH strings or provide printing profiles. Judge the actual HEX labels when comparing output with another tool, and compare its color model before expecting identical results from similar numeric angles.\n\nCopy transfers a single result, not the full palette or its random parameters. The component does not save older rolls or add values to Color Picker’s Recent storage, so record keepers before generating again. It has no color-vision simulation or contrast badges. Check any candidate against its real background when using it for text or icons, and use labels or patterns where color conveys meaning. If the aim is to adjust one existing color rather than discover new candidates, choose a channel or hue-adjustment workflow with an explicit base input.",
    howTo: [
      { step: "Wait for the first cool-oriented swatches." },
      { step: "Press Generate cool palette when you want a completely new set of draws." },
      { step: "Use Copy on each HEX candidate you intend to keep." },
    ],
    whenToUse:
      "Use Cool for new candidates inside this fixed interval. {{warm-color-generator|Warm Color Generator}} samples a warmer recipe, and {{rgb-channel-adjuster|RGB Channel Adjuster}} lets you construct a particular color directly.",
    faqs: [
      {
        q: "Does Cool Color Generator convert an entered warm HEX?",
        a: "The page has no input color. It independently draws five new OKLCH requests from fixed ranges.",
      },
      {
        q: "What is the cool recipe’s midpoint example?",
        a: "Controlled draws of 0.5 request h 230, L 0.625 and C 0.15, which the source converts to #0096D0.",
      },
      {
        q: "Can cool candidates repeat within a generation?",
        a: "No uniqueness check is applied, and byte formatting can map different requests to the same HEX result.",
      },
      {
        q: "Can I edit the 180–280° hue range here?",
        a: "The interval is defined in the recipe. The interface exposes generation and swatch Copy, without range controls.",
      },
    ],
  },

  "corporate-palette-generator": {
    privacy: "Corporate’s current colors are computed from preset parameters in page memory. The component has no company-data upload or saved palette history; its Copy actions place chosen output text on the clipboard.",
    keywords: [
      "corporate palette generator",
    ],
    intro:
      "Corporate Palette Generator uses the Business preset’s five hue directions. Regenerate changes chroma without checking brand identity, accessibility or status-color roles.",
    content:
      "The corporate palette generator follows a Business preset with OKLCH hue angles 220, 200, 240, 0 and 30 degrees. It places them along a requested lightness ladder from 0.35 to 0.65 and draws chroma independently between 0.04 and 0.12. The mix contains three cool directions and two warm ones. The Corporate title describes this preset’s theme; it does not certify that the resulting colors suit an industry, organization or audience.\n\nRegenerate is the page’s main control. It replaces all five chroma draws and updates the swatches and CSS declarations together. A Copy action accompanies each HEX swatch, and another copies the CSS block. This single-preset route has no Preset dropdown, brand-name field, image input or anchor-color control. A supplied logo or business name therefore has no influence on the generated group, and the output is not extracted from a company’s official palette.\n\nThe source method assigns lightness 0.35 plus 0.30 times i divided by 4 for positions i equals 0 through 4. That yields 0.35, 0.425, 0.50, 0.575 and 0.65. Chroma follows 0.04 plus 0.08 times a random draw at each fixed hue. Those coordinates are converted from OKLCH to sRGB HEX. There is no statistical model of corporate identity or algorithm that maps an industry label to suitable color meanings.\n\nWorked example: using controlled random draws of 0.5 requests chroma 0.08 throughout. Running buildPalette with the imported Business settings produces #004357, #005B60, #34698C, #A06577 and #BB7D72. Its CSS begins --color-1: #004357; and places --color-4: #A06577; in the fourth slot. These values were checked by executing the actual helper and preset; an ordinary Regenerate press does not expose the controlled draws or a replay seed.\n\nThe copied CSS is a list of five position-based custom properties. It has no selector and no semantic token hierarchy. Insert the declarations into the intended CSS rule, then decide how the values map to your elements. A warmer swatch is not automatically an error color, and a blue-looking swatch is not automatically an information state. The generator supplies no success, warning or disabled-state contract to make those meanings reliable.\n\nModerate requested chroma does not guarantee print accuracy, color-vision distinguishability or text contrast. OKLCH requests can also be clipped during conversion to HEX, altering their final measured coordinates. There is no print-profile selection, gamut report or accessibility pass/fail result on this page. If a company already publishes required brand colors, compare the actual approved source rather than replacing it with a roll from this unrelated theme preset.\n\nFor a working interface, evaluate the copied colors at the sizes and against the backgrounds where they will appear. Check specific foreground/background pairs, and use wording or icons alongside status colors. There is no saved-palette list, undo or lock that preserves one corporate candidate while the others change. Copy a useful CSS block before pressing Regenerate again. If you need a deterministic palette derived from text, a different generator accepts a brand-name input; this preset remains independent of company names and the current date.",
    howTo: [
      { step: "Inspect the Business preset’s initial five swatches on the Corporate page." },
      { step: "Choose Regenerate to redraw chroma within 0.04 to 0.12." },
      { step: "Copy the CSS declarations or a selected HEX and assign any semantic roles separately." },
    ],
    whenToUse:
      "Choose Corporate for this fixed Business recipe. {{brand-palette-generator|Brand Palette Generator}} derives another palette from typed text, and {{contrast-checker|Contrast Checker}} checks a selected pair’s readability.",
    faqs: [
      {
        q: "Is the Corporate output an official company palette?",
        a: "It is generated from fixed numerical preset settings. No company’s brand documentation or logo is consulted.",
      },
      {
        q: "Which controls let me choose an industry here?",
        a: "There is no industry selector. The page exposes Regenerate for its single Business preset.",
      },
      {
        q: "Can I treat Corporate’s warm slots as validated status colors?",
        a: "The variables carry positional names only. The generator does not assign meanings, check color-vision separation or verify contrast for status roles.",
      },
      {
        q: "What changes when I regenerate the Business preset?",
        a: "Each of the five chroma values is redrawn within 0.04 to 0.12. The hue sequence and requested lightness ladder remain the same.",
      },
    ],
  },

  "css-backdrop-filter-generator": {
    privacy: "Backdrop slider values are serialized in the page, without reading an image or sending settings to an effects service. Copy transfers the one CSS declaration, and this component saves no prior filter configurations.",
    keywords: [
      "css backdrop filter generator",
    ],
    intro:
      "CSS Backdrop Filter Generator combines blur and saturation for content behind a layer. It exports one declaration rather than a complete glass-panel design.",
    content:
      "The css backdrop filter generator previews a translucent panel over a fixed colored backdrop. Its two controls are Blur and Saturate. The CSS section shows the resulting backdrop-filter declaration and provides Copy. This route does not expose brightness, contrast, hue rotation, an uploaded image or editable background colors; those belong to other effects or filter tools rather than this two-control component.\n\nMove Blur between 0 and 40 pixels and Saturate between 0 and 200 percent. Initial values are 12 pixels and 120 percent. Each change updates the layer’s backdropFilter style and the CSS text without a Generate action. The preview’s background gradient, white translucent panel, text, dimensions and rounded corners are supplied by the component. None of those visual layout details has its own control on this page.\n\nThe source expression serializes the effects in one fixed order: backdrop-filter: blur(Blurpx) saturate(Saturate%);. It also applies that blur/saturate value to the preview layer. Blur spreads background detail, while Saturate changes the colorfulness of the backdrop content in that filter pipeline. The tool is not calculating a new solid HEX color, and its saturation number is not an OKLCH chroma coordinate or an HSL input.\n\nWorked example: use the initial Blur 12px and Saturate 120%. Running the actual CssBackdropFilter CSS expression returns backdrop-filter: blur(12px) saturate(120%);. This checked declaration is the full output. The semi-transparent white background visible behind the word Backdrop is a separate preview style, rgba(255,255,255,0.15), which is not included in the copied line. Copying the filter alone therefore does not recreate every part of the preview panel.\n\nAt Blur zero, the blur part leaves detail unblurred; Saturate 100 percent is the neutral saturation setting, and zero removes backdrop colorfulness in that effect. The controls can be changed independently, so reducing saturation does not automatically change the blur amount. The component has no reset button, presets, order switch or ability to remove one function from the emitted string; both functions remain printed even at their neutral values.\n\nPaste the copied declaration into the intended layer’s CSS rule and supply an appropriate translucent background and layout yourself. Backdrop filtering concerns what is behind the layer rather than blurring the layer’s own text. Rendering depends on the destination browser and stacking context. This generator does not emit a WebKit-prefixed duplicate, feature-detection block, fallback design or a background image. It also does not write a stylesheet file or install the effect into your project.\n\nReview text readability over the actual background content instead of assuming a blurred panel is accessible. This page has no contrast measurement, opaque fallback selector or reduced-transparency preference control. A uniform background can hide the visual effect of blur because there is little neighboring detail to spread. The current slider values are not stored as an effects history, and Copy transfers only the one declaration. Record any additional panel styling separately when recreating the preview’s overall appearance elsewhere.",
    howTo: [
      { step: "Set Blur in pixels and Saturate as a percentage." },
      { step: "Inspect the effect over the component’s fixed background." },
      { step: "Copy CSS into your target layer’s selector and add the required panel styling and fallback behavior separately." },
    ],
    whenToUse:
      "Use this two-effect route for a backdrop filter declaration. {{glassmorphism-generator|Glassmorphism Generator}} also exports tint, border and radius styling, while {{css-filter-generator|CSS Filter Generator}} filters an element itself with more controls.",
    faqs: [
      {
        q: "Does backdrop Blur blur the layer’s own text?",
        a: "The component uses backdrop-filter for the content behind its layer. It does not emit filter: blur for the text element itself.",
      },
      {
        q: "Why does copying the backdrop line not reproduce the white panel?",
        a: "The preview separately sets a translucent white background and layout styles. Only the backdrop-filter declaration is exported.",
      },
      {
        q: "Can I add brightness or hue rotation here?",
        a: "The exposed controls are Blur and Saturate only. Both stay in a fixed order in the emitted declaration.",
      },
      {
        q: "Does the backdrop export include a prefixed fallback?",
        a: "This component prints one unprefixed backdrop-filter line. It does not generate a compatibility wrapper or alternate fallback design.",
      },
    ],
  },

  "css-background-color-preview": {
    keywords: [
      "css background color preview",
      "preview a css color value",
      "test css background value",
      "check a css color string",
    ],
    intro:
      "The CSS background color preview renders any CSS background value in a large block, so a string you are unsure about either shows up correctly or fails visibly.",
    content:
      "- The CSS background color preview is one input and one output: type or paste a CSS background value into the field, and the block beside it renders using exactly that value.\n- There are no options, no colour wheel and no palette, which makes it a fast way to answer a narrow question — does this string do what I think it does?\n- The value is applied as a background rather than parsed as a single colour, so the tool covers more than colours, and the browser does the rendering, so the answer is authoritative rather than an approximation.\n\nThe reason a dedicated preview earns its place is that CSS fails silently. An invalid or unsupported value is discarded by the browser without an error and without anything appearing in the console; the element simply renders as though the declaration were never written, usually showing whatever was underneath it. That silence is what makes colour problems slow to diagnose, because the symptom is a wrong colour rather than a broken page. Isolating the value in a preview removes the ambiguity: if the block renders, the value is fine and the problem lies elsewhere, and if it stays blank, the value itself is the fault.\n\nWhat you can put in the field is broader than the name suggests. Hex codes work, as do the rgb and rgba functions, hsl and hsla, hwb, and the newer lab, lch and oklch notations, along with every standard named colour. Gradients and other background syntaxes work too, since they are valid backgrounds, which means the same block can confirm that a linear gradient runs in the direction you expected or that a radial gradient's centre lands where you intended. Replacing one value with another is a matter of typing over it.\n\nDay to day it gets used for a handful of things. Checking a token before it ships, especially when the value was generated, copied from a tool, or pasted from a message where a character may have been mangled. Comparing two candidates by overwriting one with the other, which is easier when the sample is large. Verifying unusual syntax, such as a colour function with unexpected units or a gradient with several stops, where reading the string tells you less than looking at the result. And confirming that a declaration survived a refactor, which is the case where a silent failure does the most damage.\n\nThe workflow is intentionally minimal: paste, look, adjust. Because the preview updates as you type, there is no apply step and no state to reset, and a correct value is confirmed in under a second. That makes it something to keep open while editing a theme file rather than a tool you visit for a specific task, since the cost of a check is a paste.\n\nA few boundaries are worth stating.\n\n- Only one value is shown at a time, so it does not composite a colour over a chosen surface — that is a separate two-input tool.\n- Nothing is measured: no contrast ratio and no distance figure, so legibility and similarity questions need their own tools.\n- Nothing is validated explicitly either, which is why an unusable string produces an empty block rather than a message explaining what is wrong.\n\nUsed as a css background color preview, it does one job with no ceremony: render the string, so you can see whether it works. When the task is to preview a css color value quickly, to test css background value syntax you rarely write, or simply to check a css color string that came from somewhere untrusted, pasting it here and looking is faster and more reliable than reasoning about it.",
    howTo: [
      { step: "Type a CSS colour value into the field — rgb(59, 130, 246) opens on screen." },
      { step: "Watch the preview block fill with the value as you type." },
      { step: "Edit the value to compare one notation against another before it goes into a stylesheet." },
    ],
    whenToUse:
      "Use this preview to confirm that a CSS value renders as intended, particularly after a refactor or when the value came from a generator. Use the format validator for an explicit valid-or-invalid verdict, and the two-input preview when you need a color composited over a background. When the value has to carry text, the {{contrast-checker|contrast checker}} measures what the preview only shows, and when it has to match a name rather than a number, the {{css-named-colors-reference|CSS named colors reference}} is the lookup.",
    faqs: [
      {
        q: "Which value formats can I paste?",
        a: "Any valid CSS background: hex, rgb, rgba, hsl, hsla, hwb, lab, lch, oklch and named colors, plus gradients, since the value is applied directly as the background.",
      },
      {
        q: "Why does the block stay empty?",
        a: "Because the browser discarded the value. Invalid or unsupported CSS fails silently with no error message, so an empty block is the signal that the declaration is the problem.",
      },
      {
        q: "Can I compare two values side by side?",
        a: "Not simultaneously. One value is rendered at a time, so comparing candidates means overwriting the field and watching the block change.",
      },
      {
        q: "Does it tell me the contrast ratio?",
        a: "No. It shows the rendering only. Use a contrast checker when you need a ratio, and the format validator when you want an explicit yes or no on the string.",
      },
      {
        q: "Does the field keep a history of what I have tried?",
        a: "No — one value at a time, and a reload returns the default rgb(59, 130, 246). Anything worth keeping has to be copied into your own notes or the stylesheet you are working on.",
      },
    ],
  },

  "css-border-color-generator": {
    keywords: [
      "css border color generator",
      "css border with radius",
      "border style preview",
      "generate border css",
    ],
    intro:
      "The CSS border color generator combines a color, width, radius and style into a live preview and emits the finished border declarations for you to copy.",
    content:
      "The CSS border color generator assembles a border from four decisions and shows you the result immediately. You choose a colour, a width from zero to twenty pixels defaulting to two, a corner radius from zero to forty-eight pixels defaulting to twelve, and a style from solid, dashed, dotted or double, with solid selected to begin with. A preview box renders the combination, and the panel below emits the finished CSS as two declarations with a copy button. It is a small tool that removes a genuinely tedious loop, because a border is one of the few CSS features where the visual result is hard to predict from the values. Treat it as a border style preview as much as a code generator: the box on screen is where the decision actually gets made, and the declarations are a by-product of settling it.\n\nThe output is a border shorthand plus a radius declaration, which is worth noticing. The colour is embedded in the shorthand rather than being written as a separate border-colour property, so what comes out is a complete border rule you can apply to any element, followed by the corner rounding. Both declarations are plain, unminified and in a fixed order, so the result can be pasted into a stylesheet, a styled component or an inline style without editing, and it reads well in a diff.\n\nPredicting the result from the numbers is exactly where the preview pays for itself. A dashed border at one pixel looks like a dotted line because the gaps are proportionally tiny, while the same dash pattern at six pixels reads as a clearly broken rule. A dotted border at a large radius behaves differently again, because the dashes follow the curved corners and their spacing changes around them. Double borders need enough width to show two distinct lines, and a two-pixel double is indistinguishable from a solid. None of that is obvious from a value, and all of it is obvious from a preview.\n\n- The colour is the decision most worth pausing on, because borders are where contrast requirements are most often quietly missed.\n- The boundary of an interface component is expected to reach a contrast ratio of three to one against its surroundings, and a border that is a subtle tint of the surface behind it will fail that test while looking perfectly deliberate to a designer on a calibrated screen.\n- Picking the colour last, once the geometry is settled, makes it easier to judge the border on its own terms rather than as part of the shape, and any pairing that matters should be measured rather than eyeballed.\n\nA sensible order of work runs from the outside in. Corner radius is usually driven by the shape of the interface rather than by the border itself, so settle it first. Width comes next, because it determines how much of the style pattern will actually be visible. Style follows, since dash and double patterns only make sense at a width that can show them. Colour comes last, when the geometry is fixed and the remaining question is purely one of emphasis against the surface.\n\nA few limits are inherent to the approach.\n\n- The tool generates one border applied to all four sides, so asymmetric borders — a bottom rule under a header, say — have to be adapted by hand into their longhand form.\n- There is one colour for the whole border, so a gradient or an image border is out of scope, and no fallback is emitted for browsers that do not support a given style.\n- The preview also shows the border on a neutral card rather than on the surface it will really sit against, so the final judgement of contrast belongs on the page itself.\n\nUsed as a css border color generator, it turns four sliders and a dropdown into a visible result and a pasteable rule, which is the whole value. When you need a css border with radius settled quickly, or you want to generate border css for a component without the edit-and-refresh loop, this removes the guesswork, and the emitted declarations are usually exactly what you would have written by hand.",
    howTo: [
      { step: "Set the border colour with the colour field." },
      { step: "Set the width and radius with the sliders — up to twenty and forty-eight pixels." },
      { step: "Pick a style from the dropdown: solid, dashed, dotted or double." },
      { step: "Copy the declarations from the CSS panel." },
    ],
    whenToUse:
      "Use it to settle a border's colour, width, radius and style together and get pasteable declarations. Use a contrast checker when the border has to distinguish an interface component, since boundaries are expected to reach three to one. The other half of a card's edge treatment is the {{box-shadow-color-tool|box shadow color tool}}, and a border colour that has to travel with a theme is what the {{css-custom-properties-exporter|CSS custom properties exporter}} carries.",
    faqs: [
      {
        q: "What CSS does it produce?",
        a: "Two declarations: a border shorthand carrying the width, style and colour, followed by a border-radius. Both are plain and ready to paste without editing.",
      },
      {
        q: "Why does my dotted border look solid?",
        a: "At small widths the gaps between dots are proportionally tiny and read as a solid line. Increase the width to make the pattern visible, or preview the change before committing.",
      },
      {
        q: "Can I style each side differently?",
        a: "Not here. The tool generates one border applied to all four sides, so asymmetric borders need adapting into their longhand form by hand.",
      },
      {
        q: "Does the border need enough contrast?",
        a: "If it distinguishes an interface component, yes. The boundary is expected to reach a three to one ratio against its surroundings, so measure the pairing rather than judging it by eye.",
      },
      {
        q: "Can I get longhand properties instead of the shorthand?",
        a: "Not from the panel — the output is the shorthand plus a radius declaration. Per-side declarations are a manual expansion of the copied CSS, which is also what asymmetric borders need.",
      },
    ],
  },
};
