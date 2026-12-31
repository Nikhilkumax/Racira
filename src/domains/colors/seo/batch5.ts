import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 5 (alphabetical slugs 48-54).
 * Skipped from this window (flagged): color-matching-game, color-memory-game.
 */
export const SEO_BATCH_5: Record<string, ToolSeo> = {
  "color-hierarchy-analyzer": {
    keywords: [
      "color hierarchy analyzer",
      "color hierarchy tool",
      "preview color hierarchy",
      "primary secondary muted color preview",
    ],
    intro:
      "The color hierarchy analyzer is a live preview of how a primary, secondary and muted color behave together on real controls, so you can see the ordering before you build it.",
    content:
      "The color hierarchy analyzer is a live preview of how three coordinated colors behave together. You set a primary, a secondary and a muted supporting color, and the tool renders a sample panel with a primary call to action, a secondary button and muted body text, so the relationship between the three tiers is visible immediately rather than something you have to imagine. It answers a question that palette strips cannot: given these three colors and a real interface, does the eye land on the right one first?\n\n- Color hierarchy is created by relative weight, not by hue alone.\n- The primary color is the one the eye reaches first, usually because it is the most saturated or the most contrasting against the surrounding surface.\n- The secondary sits behind it, close enough in family to feel related but deliberately quieter.\n- The muted tone carries supporting copy, where legibility matters but attention does not.\n- Because those judgements depend on comparison, seeing all three applied at realistic size is the only reliable test; a secondary that looks restrained in isolation can compete with the primary once the two share a screen.\n\nThe preview uses real buttons and paragraphs rather than flat swatches, and that is deliberate. A swatch tells you what a color is; a button tells you what it does. Once the colors are applied to controls at their real size, problems that were invisible in a palette become obvious: a muted tone that is too dark and pulls the eye, a secondary that disappears into the surface behind it, or a primary that looks handsome in isolation but sits too close in luminance to its own background to be readable at all.\n\nTreat it as a color hierarchy tool for the early, fluid stage of a build. Tune the three roles against the preview until the ordering reads correctly, then lock them in and derive interactive states from the same values using the lighten and darken tools. Because only three values drive the whole panel, changing direction is cheap, which makes it an unusually fast primary secondary muted color preview to iterate against: swap the primary and the entire hierarchy re-tests in a second.\n\nTwo limits are worth stating plainly.\n\n- The tool is a preview rather than a measurement, so it will not tell you the contrast ratio of any pairing; run the colors through a contrast checker for that.\n- And a three-level hierarchy is a simplification, since real design systems usually add surfaces, borders and states on top of it.\n- Use it whenever you want to preview color hierarchy quickly, and confirm the extended palette still reads in the intended order once those extra roles exist.\n\nOne more habit makes the tool more useful: change the primary first, then the secondary, then the muted tone, and judge each move against the other two rather than in isolation. Reordering them in that sequence keeps the comparison honest, because a muted tone chosen while the primary is still undecided often turns out too strong once the primary finally lands. It is a small workflow detail, but it is the difference between a hierarchy that survives review and one that has to be rebuilt later.",
    howTo: [
      { step: "Set the primary colour first, then the secondary, then the muted tone." },
      { step: "Read the preview, which applies the three roles to real controls rather than flat swatches." },
      { step: "Change the primary first when tuning, since the other two are read relative to it." },
      { step: "Confirm the ordering still holds once surfaces, borders and states are added." },
    ],
    whenToUse:
      "Use this analyzer to judge the relative weight of a three-color hierarchy on real controls. Use a contrast checker when you need the numeric ratio of a pairing, and the palette balance analyzer when you want aggregate lightness and chroma figures. When you need the numeric ratio of a pairing a {{contrast-checker|contrast checker}} supplies it, and the {{palette-balance-analyzer|palette balance analyzer}} measures lightness and chroma across a whole set.",
    faqs: [
      {
        q: "Does it measure contrast?",
        a: "No. It previews how the three roles look applied to real controls. For numeric ratios, run the specific pairs through a contrast checker.",
      },
      {
        q: "Why use buttons instead of plain swatches?",
        a: "Because a control at its real size shows whether a color recedes or advances in a way a flat swatch hides. The ordering is what a hierarchy is testing.",
      },
      {
        q: "How many colors can I test?",
        a: "Three roles: primary, secondary and muted. They are the backbone of most interfaces; add states on top once the ordering is right.",
      },
      {
        q: "Should light and dark themes use the same values?",
        a: "Often not. Colors can reverse their apparent order between surfaces, so define theme-specific values when the hierarchy flips.",
      },
      {
        q: "Does it report the contrast ratio of the hierarchy?",
        a: "No — it is a preview rather than a measurement, so the ratios have to come from a contrast checker. A three-level hierarchy is also a simplification: real design systems add surfaces, borders and states on top, and the extended palette still has to read in the intended order once those roles exist.",
      },
    ],
  },

  "color-histogram": {
    privacy: "Histogram counts are computed from a browser canvas sample of the selected file. The chart component has no image-upload API, saved histogram history or clipboard/export control.",
    keywords: [
      "color histogram",
    ],
    intro:
      "Color Histogram counts sampled red, green and blue byte values independently. It renders channel bars rather than extracting named colors or a combined hue distribution.",
    content:
      "The color histogram tool displays three channel charts after an image is selected: R channel, G channel and B channel. Each chart has 256 bins corresponding to channel byte values from zero through 255. The charts count channels independently, so they do not directly identify which red, green and blue values occurred together as complete pixel colors. This is a frequency view rather than a palette or a list of HEX swatches.\n\nStart the histogram by choosing a source at Drop an image here, or click to upload. The dropzone checks image type and browser decodability for the first file. The charts appear after sampling, and Replace image returns to choosing a source. There are no bin-count controls, mode selectors, per-channel checkboxes, tooltip inspectors or Copy/download actions. The component does not present a separate Generate button, image editor or color-picker cursor.\n\nThe imageFileToPixels helper reduces the source to at most 200 pixels on the longest dimension, rounding canvas dimensions and keeping each at least one pixel. It omits samples whose alpha is below 128. For every retained pixel [r, g, b], the code increments r[r], g[g] and b[b] in three separate 256-element count arrays. It does not transform into HSL, OKLCH or linear-light luminance before making these channel histograms.\n\nWorked example: provide a small opaque two-pixel image containing red #FF0000 and blue #0000FF. Running the actual histogram effect increments red bins 0 and 255 once each, green bin 0 twice, and blue bins 0 and 255 once each. All other bins remain zero. This checked input shows why a green-channel spike at zero does not mean the image contains a green object: both pixels simply have zero in their green channel.\n\nBar heights share a single denominator equal to the largest count across all three channel arrays, with a minimum of one. Each SVG chart uses height 80 in its coordinate system and sets a bin’s bar height to 80 times its count divided by that shared maximum. In the two-pixel example, green’s bin-zero bar reaches 80 while each populated red and blue bar reaches 40. The component’s responsive layout controls the displayed screen size of those charts.\n\nCounts refer to the reduced retained sample, not necessarily every pixel of the full-resolution original. Resizing and source compression can change the distribution, and transparent pixels below the cutoff do not contribute. If no pixels remain, the arrays contain zeros and the shared denominator stays at least one, yielding empty bars rather than a meaningful color profile. There is no transparent-pixel count, frequency table or percent-coverage readout to supplement the charts.\n\nThe plots do not provide an exposure diagnosis, print profile, white-balance recommendation or accessibility result. A spike at a channel value alone cannot establish a dominant full RGB color because the channel correlation is not shown. Use an actual dominant-color or palette tool for representative HEX values. This route does not store previous histograms, compare two files or export chart data. Keep the source image if you need to reproduce the display later; Replace image changes the working source without a history panel.",
    howTo: [
      { step: "Select a decodable image through the upload area." },
      { step: "Inspect the separate R, G and B bin distributions, remembering that counts share one maximum scale." },
      { step: "Choose Replace image to inspect another source; there is no chart-data export control." },
    ],
    whenToUse:
      "Use histograms for channel distributions. {{dominant-color-finder|Dominant Color Finder}} returns a full RGB representative, while {{color-palette-extractor|Color Palette Extractor}} clusters several representative colors. {{color-replacer|Color Replacer}} is a separate target-matching operation rather than a bin counter.",
    faqs: [
      {
        q: "Do all three histogram charts use independent height scales?",
        a: "They use one maximum count across the combined R, G and B arrays, so bar heights can be compared between channels.",
      },
      {
        q: "Why can the green chart spike at zero in a red-and-blue image?",
        a: "Both red and blue pixels can have a green byte of zero. The chart counts that channel value rather than green-colored objects.",
      },
      {
        q: "Does the histogram count every original-resolution pixel?",
        a: "The helper samples a canvas limited to 200 pixels on its long side and omits alpha values below 128.",
      },
      {
        q: "Can I copy a histogram’s numerical bin table?",
        a: "The component renders SVG bars and Replace image only. It has no count-table, Copy or data-download interface.",
      },
    ],
  },

  "color-inverter": {
    privacy: "Color Inverter calculates from its active HEX within the page. Its Copy buttons transfer individual swatch strings, without creating a stored inversion history.",
    keywords: [
      "color inverter",
    ],
    intro:
      "Color Inverter computes the RGB negative of one accepted HEX value. Its Original and Inverted swatches let you compare and copy the two results.",
    content:
      "The color inverter takes one solid Color and calculates its RGB channel inverse. It displays Original on the input side and Inverted as the larger result swatch. Both have a HEX label and Copy button. This is a numerical negative of channel bytes, not a photographic inversion filter or a harmony calculation based on rotating a perceptual hue coordinate.\n\nEnter a complete three- or six-digit HEX in Color or choose through the native square. The input field accepts an optional hash and either letter case. Once accepted, the result updates immediately, with no Invert button to press. Three-digit shorthand is expanded before inversion, so #F00 follows the same channel calculation as #FF0000 and produces cyan. The page has no file upload, alpha option, inversion amount slider or choice between algorithms. It operates on one opaque color rather than every pixel of an image or an entire website’s theme.\n\nThe method converts the input to red, green and blue bytes and computes 255 minus each one. It passes those three new channel values to rgbToHex, which formats #RRGGBB. There is no gamma decoding, OKLCH conversion or lightness constraint in this inversion. Because the transformation is applied independently to each byte, a high input channel becomes low in the output and a zero channel becomes 255.\n\nWorked example: Color #123456 has channels 18, 52 and 86. Running the tool’s invertColor helper yields 237, 203 and 169, encoded as #EDCBA9. Applying that same helper to #EDCBA9 returns #123456, so the byte operation is reversible. For another endpoint, #FF0000 becomes #00FFFF: red’s 255 becomes zero and its two zero channels become 255. Those checked outputs describe RGB inversion specifically.\n\nBlack and white swap: #000000 inverts to #FFFFFF and white inverts to black. Equal-channel grays remain equal-channel grays after inversion, but integer channels have no exact self-inverse midpoint because solving x equals 255 minus x gives 127.5. For example, #808080 becomes #7F7F7F rather than staying unchanged. This small difference is expected from eight-bit encoding rather than a failed color normalization.\n\nAn inverse is not automatically a readable foreground for its original. Mid-gray inputs and their inverted grays can have very little luminance separation. The component does not calculate contrast, label accessibility or optimize a pair for text. It also does not claim that its RGB negative is the same as an OKLCH complement; a complementary palette tool may return a different opposite hue because it uses another color model and another rule.\n\nThe preview cannot predict physical ink mixtures, a camera negative’s processing or a display’s calibration. It simply renders the accepted HEX and computed HEX as screen swatches. Copying Inverted copies one color string, not a CSS filter declaration or an instruction that inverts an element’s contents. Invalid or unfinished Color drafts leave the preceding valid comparison visible with a field warning. There is no undo list, recent inversion history or combined export on this page, so record the values you need before replacing the input.",
    howTo: [
      { step: "Set Color to the solid HEX whose RGB inverse you want." },
      { step: "Compare Original with Inverted after the automatic calculation." },
      { step: "Use Copy on the desired swatch, checking contrast separately if it will be paired with another color." },
    ],
    whenToUse:
      "Use this inverter for the byte negative. {{complementary-palette-generator|Complementary Palette Generator}} calculates an OKLCH hue opposite, and {{contrast-checker|Contrast Checker}} measures whether an original/inverse pair is readable.",
    faqs: [
      {
        q: "Does RGB inversion guarantee contrast with the original?",
        a: "Near-midpoint grays invert to very similar grays. The operation does not enforce a contrast threshold.",
      },
      {
        q: "Why does #808080 invert to #7F7F7F?",
        a: "Each input byte 128 is subtracted from 255, giving 127. The exact mathematical midpoint 127.5 is not an integer RGB byte.",
      },
      {
        q: "Will applying inversion twice recover the input?",
        a: "For a normalized opaque RGB byte triplet, subtracting each channel from 255 twice restores its original bytes.",
      },
      {
        q: "Can Color Inverter invert an uploaded photograph?",
        a: "This component has one Color field and swatch output. It has no image input or per-pixel inversion workflow.",
      },
    ],
  },

  "color-json-generator": {
    keywords: [
      "color json generator",
      "palette to json",
      "generate json color palette",
      "json color object generator",
    ],
    intro:
      "The color json generator turns an editable list of colors into a keyed JSON object you can paste into a config file, theme module or token pipeline.",
    content:
      "The color json generator turns a working palette into a JSON object you can paste straight into a project. You edit a list of colors, add or remove entries, and the tool produces a keyed object where each color is written under a generated name with its uppercase hex value. It is the quickest way to get a palette out of your head and into a configuration file, a theme module or a design-token pipeline without hand-writing the braces. If you have ever had to convert a palette to json by hand, this replaces the whole chore.\n\nThe shape it produces is deliberately minimal and valid:\n\n- One key per colour, generated positionally as color-1, color-2 and upward.\n- Every value an uppercase six-digit hex string, so the values stay exact and there is no rounding to think about when the file is read back.\n- A pretty-printed object with two-space indentation, so the result reads cleanly in a diff and drops straight into a .json file or a JavaScript module.\n\nThe output is deliberately minimal and valid. Each entry is a string key mapped to a hex string, wrapped in a pretty-printed object with two-space indentation, so the result reads cleanly in a diff and can be dropped into a .json file or a JavaScript module without editing. Because hex is used throughout, the values stay exact and there is no rounding to think about when the file is read back.\n\nUse it when you want to generate a json color palette that downstream code can consume by key rather than by literal. Referencing colors by name is what makes a theme change survivable: updating one value in the JSON updates every consumer, whereas scattered literals have to be hunted down one at a time. Starting that file from a generated object, rather than typing it, also removes the risk of a stray comma that would break the parse.\n\nThe palette editor is live: add a colour, remove one, or change a value, and the object updates as you type. The keys are positional — color-1, color-2 and so on — so the JSON is a scaffold rather than a finished naming scheme. Role-based keys such as surface or danger survive a rebrand, while keys named after position do not, and that renaming happens in the file after the copy.\n\nAs a json color object generator it is intentionally narrow:\n\n- It produces one flat object rather than a full token system with types and descriptions, so the richer shape design tooling expects belongs to the design token generator.\n- The keys are positional, which leaves the naming work to you after the copy.\n- Hex is the only notation in the output — no rgb(), no hsl() and no alpha channel.\n\nWhere it earns its place is in the handoff between design and code. A designer picks colors by eye and a developer needs them as data, and this is the shortest path between the two: paste the palette in, copy the object out, commit it. Because the output is a plain object rather than a component or a build step, it can feed a Tailwind config, a CSS-in-JS theme, a charting library or a snapshot test with no adaptation at all. If a teammate asks how to generate json color palette entries that their code can read by key, this tool produces exactly that in a few seconds, and the result stays readable enough that a reviewer can check it by eye in a pull request.",
    howTo: [
      { step: "Set each colour in the palette rows, adding or removing entries until the list is complete." },
      { step: "Watch the JSON panel update as the list changes." },
      { step: "Copy the object and paste it into a JSON file, a theme module or a config." },
      { step: "Rename the positional keys to the roles the colours serve." },
    ],
    whenToUse:
      "Use this generator for a plain, keyed JSON palette. Use the design token generator when the target tooling needs typed tokens, and the colour token generator when you want hex, rgb and hsl recorded per color. When the target tooling needs typed tokens the {{design-token-generator|design token generator}} is the richer shape, and when each colour should carry hex, rgb and hsl side by side the {{color-token-generator|color token generator}} records all three.",
    faqs: [
      {
        q: "What shape is the output?",
        a: "A pretty-printed JSON object whose keys are generated color names and whose values are uppercase hex strings, ready to paste into a config or module.",
      },
      {
        q: "Can I rename the keys?",
        a: "The editor generates names as you add colors. For role-based naming, treat the output as a starting point and rename in your code, or use the design token generator.",
      },
      {
        q: "Are the values exact?",
        a: "Yes. The tool writes hex throughout, so there is no rounding or precision loss when the file is read back.",
      },
      {
        q: "Does it validate the JSON?",
        a: "The output is generated from the palette and is structurally valid by construction, including correct comma placement, so it will not break on a trailing-comma error.",
      },
      {
        q: "Are the generated keys role-based?",
        a: "No. Keys are positional — color-1, color-2 and so on — because the tool cannot know what each value is for. Renaming them to roles such as surface or danger happens in the file after the copy.",
      },
    ],
  },

  "color-lighten-tool": {
    keywords: [
      "color lighten tool",
      "lighten a color",
      "lighten hex color by percentage",
      "make a color lighter",
    ],
    intro:
      "The color lighten tool raises any color's lightness by a chosen percentage, producing a lighter value that keeps the original hue and saturation intact.",
    content:
      "The color lighten tool raises a color's lightness by a percentage you choose, returning a lighter version that keeps the original hue and saturation. Drag the slider and the tool lifts the color's perceptual lightness by that fraction, then shows the result as a large swatch beside your input. It answers the question that comes up constantly in interface work: what is the light, hover or highlight version of this exact color, written as a value you can paste?\n\n- The lightening is applied in OKLCH rather than by adding to the red, green and blue channels.\n- That choice keeps the result clean.\n- Raising channels independently tends to wash out saturation as the values climb, so a blue lightened enough starts to look pale and grey, and a saturated orange drifts toward yellow.\n- Working on the lightness axis alone means the lighter color is recognisably the same color, only brighter, with hue and chroma preserved by construction.\n\n- The slider spans zero to one hundred percent, which covers everything from no change to very nearly white, but most useful lightening sits in a narrower band.\n- Five to fifteen percent gives a subtle highlight or hover state, twenty to thirty gives a distinctly lighter surface, and beyond that you are usually looking at a genuinely different tone rather than a state.\n- Because the swatch updates live, you can find that band by eye rather than guessing a number and checking it afterwards.\n\nBuilding states from a base color is the primary use. A design system typically needs a base, a hover and a highlight value for every interactive color, and deriving them by lightening keeps the relationships consistent across the whole palette. When the base later changes, the derived states change with it rather than drifting apart, which is the maintenance benefit of deriving rather than hand-picking. If you need to lighten hex color by percentage inside a token pipeline, the result is a plain hex string you can store directly.\n\nTwo things to watch. First, as you lighten a color its contrast against light backgrounds falls, so a hover state that is too light can lose legibility against a pale surface; verify pairings with a contrast checker. Second, if you want a softer rather than simply brighter tone, pair lightening with a chroma adjustment using the saturation tools. Used for states and light variants, though, it is a fast and predictable way to make a color lighter without drifting its hue.\n\nIt is also worth lightening in small steps when you are building a ramp. Rather than asking for one big jump, run the base through the tool several times, feeding each result back in, and you get a sequence of increasingly light tones that share the original hue exactly. That sequence is more dependable than sampling a lightness slider at random positions, because every step derives from the last rather than from the base independently. Record the percentages you used and the ramp can be rebuilt elsewhere, since it is a simple, repeatable rule rather than a set of hand-chosen colors.",
    howTo: [
      { step: "Set the colour in the field." },
      { step: "Drag the slider to the percentage of lightening you want, from zero to one hundred." },
      { step: "Read the result swatch and copy its hex." },
      { step: "Check the contrast if the lighter value will carry text." },
    ],
    whenToUse:
      "Use this tool to derive hover, highlight and light-surface variants from a base color. Use the darken tool for the opposite direction, and the tint generator when you want a whole ramp of lighter steps rather than one value. The {{color-tints-generator|tint generator}} lays out ten lighter steps at once, and the {{color-darken-tool|darken tool}} is the same operation in the other direction.",
    faqs: [
      {
        q: "Does lightening change the hue?",
        a: "No. Lightness is raised in OKLCH while hue and chroma are held, so the result is recognisably the same color, just brighter.",
      },
      {
        q: "How much should I lighten for a hover state?",
        a: "Five to fifteen percent is typical for a subtle state and twenty to thirty for a distinctly lighter one. Judge it on the live swatch rather than a fixed rule.",
      },
      {
        q: "Why not just increase the RGB values?",
        a: "Raising channels independently washes out saturation. Adjusting perceptual lightness keeps the color stable instead of drifting toward grey.",
      },
      {
        q: "Does a lighter colour always reduce contrast?",
        a: "Against light backgrounds, yes. On dark surfaces a lighter color gains contrast, so check the pairing with a contrast checker before using it for text.",
      },
      {
        q: "What happens at one hundred percent?",
        a: "The colour goes to pure white: lightness is raised in OKLCH, so the whole step happens on the lightness axis with hue and chroma preserved. Contrast against light backgrounds falls as the value rises, which is the thing to watch when building a state.",
      },
    ],
  },
};
