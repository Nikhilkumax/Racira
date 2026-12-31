import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 14.
 *
 * Skipped from this window:
 *  - daily-color-generator / daily-color-palette-generator — flagged in the audit;
 *    the first renders the plain random-hex grid and the second the random palette
 *    generator, neither of which is day-scoped despite the name.
 *  - deuteranomaly-simulator — flagged, and it renders the identical CVDPreview as
 *    the authored deuteranopia-simulator.
 *  - earth-tone-palette-generator — renders the identical earth palette component as
 *    earth-tone-color-generator (authored here). One of the pair has to lose; the
 *    loser is a good candidate for a differentiating prop on the shared factory.
 *  - emotion-color-finder — the slug promises colour-emotion associations (joy →
 *    yellow), but the component derives its palette from a string hash of the
 *    emotion name, so "Joy" yields arbitrary hues with no relation to the emotion.
 *    Skipped as a slug/behaviour mismatch worth a real Plutchik-style implementation.
 */
export const SEO_BATCH_14: Record<string, ToolSeo> = {
  "dark-mode-palette-generator": {
    privacy: "Dark preset variations are held as the current list in this page. There is no theme-upload request or stored roll history; Copy transfers selected color text to your clipboard.",
    keywords: [
      "dark mode palette generator",
    ],
    intro:
      "Dark Mode Palette Generator explores five low-lightness color requests. It supplies swatches and CSS variables, without selecting text colors or verifying their contrast.",
    content:
      "The dark mode palette generator produces five color candidates from a Dark preset. Its OKLCH hue directions are 220, 240, 260, 200 and 280 degrees, with requested lightness spanning 0.15 to 0.40. Each slot draws chroma between 0.04 and 0.12. This is a set of tinted dark colors, not an automatic conversion of an existing site theme or a complete design system with assigned component roles.\n\nThe visible action is Regenerate. After the initial palette appears, this button changes all five chroma draws and refreshes the swatches and CSS block. Every swatch has Copy for its individual HEX, and the CSS section has Copy for the five declarations. This route supplies only one preset, so there is no Preset menu. It has no input for a light theme, accent color, desired contrast ratio or preferred dark background.\n\nThe shared calculation assigns lightness as 0.15 plus 0.25 times i divided by 4 for positions 0 through 4. That creates requested L values 0.15, 0.2125, 0.275, 0.3375 and 0.40. Chroma is 0.04 plus 0.08 times Math.random(), evaluated independently at each fixed hue. These OKLCH requests are converted to sRGB HEX. The algorithm does not darken a supplied HEX value by a percentage or invert a light-mode palette’s RGB channels.\n\nWorked example: fixing each random draw at 0.5 requests chroma 0.08. Executing the actual buildPalette with the route’s imported Dark parameters returns #001022, #001B39, #0E264E, #004347 and #404272. The CSS begins --color-1: #001022; and its last declaration is --color-5: #404272;. This controlled example checks the recipe’s output; the normal Regenerate control has no seed option to request exactly that sequence.\n\nThe declarations use the names --color-1 through --color-5 and omit a selector. Place them inside an appropriate CSS rule before referencing them. You can choose to use different slots for page and panel surfaces, but those role assignments are your own: the generator does not label a swatch as a hover state, border, shadow or accessible text. It supplies no light text companion, success/error set or media-query rules that switch a site into dark mode.\n\nThe requested lightness ladder does not guarantee a usable elevation scale in the final interface. Hues differ across slots, and sRGB conversion can clip an out-of-gamut request, changing its measured coordinates. Adjacent swatches may be hard to distinguish on a particular display or in a small element. The page has no gamut warning, perceptual-distance measurement or simulation of shadows and overlapping layers to verify those uses.\n\nBefore using a dark color behind text, check the exact HEX foreground/background pair, including muted text and interactive states. Being low in requested lightness does not guarantee a pass with every bright accent, and the tool performs no contrast check. No palette history, locking or undo retains earlier variations. Copy the CSS block to keep a set before regenerating. If you need to transform a particular existing brand color rather than explore these five preset hue directions, this route has no base input to perform that task.",
    howTo: [
      { step: "Wait for the five low-lightness swatches and CSS values to appear." },
      { step: "Use Regenerate to explore new chroma draws inside the fixed Dark preset." },
      { step: "Copy selected HEX colors or the CSS list, then test the text and accents you plan to put on those surfaces." },
    ],
    whenToUse:
      "This preset supplies dark surface candidates. {{light-mode-palette-generator|Light Mode Palette Generator}} is a separate bright recipe, and {{contrast-checker|Contrast Checker}} can test your chosen text against a copied dark value.",
    faqs: [
      {
        q: "Does Dark Mode Palette Generator convert my existing light theme?",
        a: "It has no theme input. It generates its own five preset hue directions with fixed lightness positions and random chroma.",
      },
      {
        q: "Does the Dark CSS include a prefers-color-scheme rule?",
        a: "The output is five custom-property declarations without a selector. Media queries and theme-switching rules are not generated.",
      },
      {
        q: "Are Dark swatches labeled with elevation roles?",
        a: "The labels are HEX values and the CSS variables are positional. Page, panel, hover and other roles must be assigned and evaluated separately.",
      },
      {
        q: "Why can two Dark levels be hard to distinguish?",
        a: "Their final separation depends on differing hues, chroma draws, HEX conversion and the viewing context. The tool does not enforce a minimum contrast or color distance between neighbors.",
      },
    ],
  },

  "design-token-generator": {
    keywords: [
      "design token generator",
      "w3c design tokens",
      "color tokens json",
      "design tokens color",
      "export design tokens",
    ],
    intro:
      "The design token generator exports a palette as a W3C design tokens JSON document, wrapping each colour as a named token with its value and type so it can be fed into a token pipeline.",
    content:
      "The design token generator pairs a palette editor with a JSON output panel, and the document it writes is the W3C design tokens shape that transform pipelines are built to consume. The editor starts with five colours and gives each one a colour field and a delete button, plus an Add color button that appends a randomly seeded swatch. Every edit is reflected immediately in the panel beside it, which renders the full token document, and a copy button takes the whole thing.\n\n- The structure of the output is a single color group whose keys are positional — brand-1 through brand-5 for the default five, extending as you add colours.\n- Each entry is an object carrying the colour in upper-case hex as its value and the string color as its type.\n- That shape is what the design token format is for: the type tells a consuming pipeline that this token is a colour, so it can be transformed into the right output for each target platform rather than being treated as an opaque string.\n\nOne detail is worth checking against your own pipeline before you paste. The emitted keys are the bare value and type pair, whereas the current draft of the format module prefixes these with a dollar sign, using $value and $type. Many toolchains accept both forms, but stricter ones — and the newer releases of the common transform libraries built around the draft — expect the prefixed spelling. If your build complains that a token has no value, that single character is usually the reason.\n\nNames are the other thing to decide rather than accept. Positional keys are excellent for a first pass, because you get a valid document in seconds, and poor for a long-lived token set, because brand-3 tells a future reader nothing. The usual fix is to rename after generation: --primary becomes color.primary or color.brand.primary in the document, and the group structure does most of the work of organising them. Since the type is declared once per token, a rename is safe.\n\nIn use, this fits neatly between a palette and a repository. Generate or paste in the colours, copy the document into a tokens file, and let the build step turn it into CSS variables, platform constants or a theme object. With five colours regenerated per session it is also a quick way to see whether a palette has enough spread: five entries that differ only in lightness will look repetitive in the JSON, which is a useful early signal that the palette needs more range.\n\n- What it does not do is scoped or nested tokens, gradients, numeric scales or the other token types a full design system eventually needs — this is a colour exporter, and every entry has the same type.\n- There is no validation of the output beyond well-formed JSON, and the group name is fixed at color.\n- Within those limits, the fastest way to export design tokens from a palette is right here: build the set, copy the design tokens color document, and adjust the keys to match your naming convention on the way through — and if it is color tokens json you need rather than a broader token set, that narrowing is an advantage, since the document stays small, valid and immediately transformable.",
    howTo: [
      { step: "Edit the five starting colours, or add more with Add color." },
      { step: "Watch the design tokens panel regenerate on every change." },
      { step: "Copy the JSON document into your tokens file." },
      { step: "Rename the positional keys and add the dollar prefix to value and type if your pipeline expects it." },
    ],
    whenToUse:
      "Use this when a palette needs to leave the browser as a machine-readable token document. Use the CSS variables exporter when you only need custom properties, or the SCSS and LESS generators for preprocessor variables. When the keys should be meaningful names you type rather than positional ones, the {{figma-token-generator|figma token generator}} produces that variant of the same document, and a lighter token shape for a smaller job is the {{color-token-generator|color token generator}}'s output.",
    faqs: [
      {
        q: "What token shape does it emit?",
        a: "A single color group whose keys are positional — brand-1, brand-2 and so on — each holding the hexadecimal value and the type color.",
      },
      {
        q: "Why does my token pipeline reject the output?",
        a: "Likely the key spelling. The generator writes value and type; the current draft of the format prefixes them with a dollar sign as $value and $type. Add the prefix if your toolchain expects the newer form.",
      },
      {
        q: "Can the token names be changed?",
        a: "Not inside the tool — keys are generated from position. Rename them in the copied document; the group structure is unchanged by a rename.",
      },
      {
        q: "Does it support token types other than color?",
        a: "No. Every entry is declared as a color, which is the point of the page. Spacing, typography and numeric scales are outside its scope.",
      },
      {
        q: "Is the JSON pretty-printed or minified?",
        a: "Pretty-printed with two-space indentation, so the file can be read and diffed in review. A pipeline can minify it later without any change to the structure.",
      },
    ],
  },

  "deuteranopia-simulator": {
    keywords: [
      "deuteranopia simulator",
      "green cone simulation",
      "deuteranopia hex",
      "cvd deuteranopia",
    ],
    intro:
      "Deuteranopia Simulator shows a color beside the same color as a deuteranopic viewer would see it, using the deuteranopia matrix the tool's engine applies.",
    content:
      "Deuteranopia Simulator takes one color and renders it twice: once untouched, and once as a deuteranopic viewer would see it. The two large swatches sit side by side, so the answer to the only question the page asks is impossible to miss, and the hex value of the simulated result is there when you need to record it.\n\nDeuteranopia is the absence of the medium-wavelength cone, and it is the most common of the complete deficiencies. What it removes is the separation between red and green, which means:\n\n- Reds and greens converge on a similar yellowish tone, and the distinction between them largely disappears.\n- Hues that sit between red and green, such as oranges and browns, shift rather than vanish, because their luminance is still doing work.\n- Blues and yellows are largely unaffected, since they depend on the short-wavelength cone instead.\n- Lightness is preserved throughout, which is why a well-designed palette can survive this deficiency purely on luminance.\n\nThe simulated swatch is produced by a fixed three-by-three matrix applied to the 8-bit red, green and blue channels. Its first row is 0.625 red plus 0.375 green, its second is 0.7 red plus 0.3 green, and its third is 0.3 green plus 0.7 blue. The results are clamped back into the 0 to 255 range, and the output is converted to hex so it can be copied directly. That matrix is an approximation of how deuteranopia is typically modelled, not a measurement of any individual's vision, and it is applied at full strength with no severity control.\n\nBecause the page is built around a single comparison, its boundaries are narrow.\n\n- Only deuteranopia is simulated. Other deficiencies need their own pages or the multi-type simulator.\n- The view is one color at a time. A palette has to be checked color by color.\n- There is no image mode, so a screenshot cannot be run through this matrix here.\n- Full strength only, with no slider for the partial form that deuteranomaly describes.\n- The simulated swatch is what the matrix produces, not a prediction of what a specific person will perceive.\n\nUse this page when red and green are both load-bearing in a design, which is the situation deuteranopia punishes most. Compare the swatch pair, then look at the hex value of the simulated color and ask whether it sits far enough from its neighbours in lightness. If the two swatches differ mainly in hue and barely in lightness, that is the case worth fixing, because lightness is the only channel this deficiency reliably leaves intact.\n\nAs a green cone simulation the page is narrow on purpose: it converts one color once and shows the result, rather than ranking a palette or scoring a design. That makes the deuteranopia hex value printed beneath the swatch the most portable output it produces, and it is worth copying for any color destined for a dark surface or a print run. What the page cannot say is whether the conversion is acceptable in context, since a cvd deuteranopia result that looks fine in isolation can still collapse against a neighbouring color in a real chart.",
    howTo: [
      { step: "Enter the color you want to test in the swatch field." },
      { step: "Read the two large swatches side by side, with the original labelled on the left and the simulated result on the right." },
      { step: "Note the hex value printed under the simulated swatch if you need to record the result." },
      { step: "Compare the lightness of the simulated color with the other colors it will sit next to, since that is the channel deuteranopia leaves working." },
    ],
    whenToUse:
      "Use the deuteranopia simulator when red and green both carry meaning in a design and you want the single most common deficiency checked directly. The partial form is covered by the {{deuteranomaly-simulator|deuteranomaly simulator}}, the other complete deficiency that affects red and green is the {{protanopia-simulator|protanopia simulator}}, all four types together including the image mode are on the {{color-blindness-simulator|color blindness simulator}}, and choosing colors that survive the problem in the first place is the {{color-blind-friendly-color-picker|color blind friendly color picker}}.",
    faqs: [
      {
        q: "How common is deuteranopia?",
        a: "It is the most common complete deficiency, affecting roughly one in a hundred men and a much smaller share of women. The partial form, deuteranomaly, is considerably more common still, which is why the two are often discussed together.",
      },
      {
        q: "Does the simulation account for severity?",
        a: "No. The matrix is applied at full strength, so the result shows a complete absence of the medium-wavelength cone rather than a graded reduction. Someone with a mild anomaly will typically see more color than the swatch suggests.",
      },
      {
        q: "Why do red and green look different after the simulation rather than disappearing?",
        a: "Because they do not vanish, they converge. Both end up nearer a yellowish tone, and what remains of the difference is mainly their luminance. That is why the practical fix is to separate colors in lightness rather than trying to find a hue that survives.",
      },
      {
        q: "Can I paste the simulated hex value into a design file?",
        a: "Yes, the value is printed in hex for that purpose. Treat it as a reference for how the color is modelled rather than as a color to ship, since it describes a simulation rather than a target for your palette.",
      },
      {
        q: "Does this page check whether my interface is usable?",
        a: "No. It converts one color and shows the result. Whether a chart, legend or status indicator still works once that conversion is applied depends on the whole set of colors, which is easier to judge with the multi-type simulator over a real screen.",
      },
    ],
  },

  "dominant-color-finder": {
    privacy: "Dominance is calculated from a locally decoded image sample without a remote color-analysis request. Copy exports the one resulting HEX; analyzed-file history and coverage reports are not stored by this component.",
    keywords: [
      "dominant color finder",
    ],
    intro:
      "Dominant Color Finder counts nearby sampled RGB values into buckets. It returns the mean of the most populated bucket rather than averaging the whole image.",
    content:
      "The dominant color finder returns one representative HEX from an uploaded image. It groups nearby sampled RGB pixels, selects the group with the largest count, and averages only that group’s channels. This distinguishes its result from an average of every image pixel, which can blend unrelated large color regions into a color that represents neither. The output appears as a Dominant swatch with Copy.\n\nChoose a file using Drop an image here, or click to upload. The dropzone validates its type and decodability before processing the first selected image. A successful sample produces the result automatically, without a Generate button. Replace image returns to selecting a source. The page has no color-count slider, region selector, exact-pixel cursor or percentage threshold for dominance. It is a one-color analysis rather than a full palette editor.\n\nThe sampling helper draws the image into a canvas with a longest dimension of at most 100 pixels. Rounded dimensions are kept at least one pixel, and pixels whose alpha is below 128 are omitted. Each retained RGB triplet is assigned to a bucket by shifting each byte right by three bits, giving 32 levels per channel. This groups nearby byte values before counting, rather than requiring exact equality between every pixel.\n\nFor the winning bucket, the helper sums its original red, green and blue bytes and divides each sum by the bucket’s population. It rounds the means and formats them with rgbToHex. The result is not necessarily an exact source pixel, since several nearby values can contribute to a bucket mean. No perceptual OKLCH distance, clustering iteration or color-name database participates in this particular method.\n\nWorked example: use a small opaque image with sampled pixels red #FF0000, red #FF0000 and blue #0000FF. Running dominantColor on those triplets returns [255, 0, 0], and HEX conversion gives #FF0000. The red bucket has two members while blue has one. A whole-image average would instead mix red and blue, demonstrating why this checked result reports the prevalent group rather than the overall arithmetic mean.\n\nIf buckets tie in population, the implementation retains the first bucket encountered with that winning count; it does not apply a brightness, hue or semantic preference to break the tie. Large images can change after downsampling, and antialiased or compressed edges affect the sample. A background covering most of the retained sample can win even when a small foreground object is visually important. There is no object-recognition or background-removal stage.\n\nWhen no retained pixels exist, the tool displays No opaque pixels found in this image. Despite that label, the cutoff retains alpha 128 through 255, so partially transparent samples can contribute alongside fully opaque ones. The component does not report coverage percentage, runner-up buckets, a histogram or contrast. Copy transfers the single result HEX rather than a complete analysis report. Keep the source and chosen use context when adopting the color, because dominance alone does not establish a safe text pairing or a brand’s approved value, and this page retains no history of analyzed files.",
    howTo: [
      { step: "Upload the image whose prevalent sampled color group you want to find." },
      { step: "Read the Dominant swatch, or the empty-sample message for excluded transparent input." },
      { step: "Press Copy for its HEX or Replace image for a different source." },
    ],
    whenToUse:
      "Use dominance for one prevalent group. {{color-histogram|Color Histogram}} shows separate channel distributions, and {{color-palette-extractor|Color Palette Extractor}} supplies several RGB centers rather than one winning bucket.",
    faqs: [
      {
        q: "Is Dominant Color Finder the average of the entire image?",
        a: "It averages only the most populated 5-bit RGB bucket. Other buckets do not contribute to that result.",
      },
      {
        q: "Can a large background win over a small logo or object?",
        a: "All retained pixels are counted without object recognition. A large background region can therefore supply the dominant bucket.",
      },
      {
        q: "How are equally populated dominant buckets resolved?",
        a: "The first encountered bucket with the winning population remains selected. There is no additional hue or brightness tie-breaker.",
      },
      {
        q: "Why is the dominant HEX not always an exact pixel value?",
        a: "The winning bucket can contain nearby RGB values, and its channel means are rounded to create the reported representative.",
      },
    ],
  },

  "duotone-generator": {
    privacy: "Duotone processing decodes the local file into a browser canvas and remaps its RGB bytes there. This component neither uploads the processed image nor saves a treatment history, and it exposes no download or clipboard output.",
    keywords: [
      "duotone generator",
    ],
    intro:
      "Duotone Generator remaps image brightness between two chosen endpoint colors. Shadow and Highlight affect the local canvas without producing a downloadable file.",
    content:
      "The duotone generator recolors a supplied image using Shadow and Highlight endpoints. It calculates one brightness-like value per pixel and interpolates the two selected RGB colors by that fraction. The result appears on a canvas. This is different from placing a CSS overlay over an unchanged image or extracting a palette of its existing colors; the component rewrites canvas RGB channels according to its two-color mapping.\n\nBegin the duotone treatment by selecting a source at Drop an image here, or click to upload. Once it is decoded, choose Shadow and Highlight using complete three- or six-digit HEX values or their native color squares. The canvas updates whenever either accepted endpoint changes. Choose Replace image to select a different duotone input. There is no Apply button, strength slider, endpoint swap control, Copy action or image-download button in this implementation.\n\nThe source is drawn into a canvas with its longest dimension limited to 800 pixels. Each source pixel’s fraction is (0.299 times red plus 0.587 times green plus 0.114 times blue) divided by 255. For each output channel, the method uses shadow channel plus (highlight channel minus shadow channel) times that fraction. Assigning to the clamped byte array rounds the resulting channel values. The original alpha byte is left unchanged.\n\nWorked example: choose Shadow #FF0000 and Highlight #0000FF, and supply a small opaque two-pixel image containing black followed by white. Executing the actual processing effect returns red RGB(255, 0, 0) for the black pixel and blue RGB(0, 0, 255) for the white pixel, with both alpha bytes still 255. Black’s fraction is zero and white’s is one, so this checked input reaches the two requested endpoints directly.\n\nIntermediate source pixels produce mixtures between the endpoint bytes. This weighted encoded-RGB fraction is not the gamma-linearized WCAG relative-luminance method, and the interpolation does not occur in OKLCH. Original hue is not retained: two source colors with the same weighted fraction receive the same mapped color. Choosing a lighter Shadow than Highlight also does not trigger automatic reordering; the names describe which source end is mapped, not a validated ordering of the chosen endpoint brightness.\n\nIf Shadow and Highlight are identical, every visible source pixel maps to that same RGB value while retaining its alpha. Large source images lose detail through downscaling before the mapping. The two chosen endpoints remain the same while the sample detail changes. The page supplies no crop, zoom, profile conversion or histogram to inspect that process. Browser-decodable image input is required; corrupt or unsupported files are rejected by the dropzone.\n\nThe canvas preview is the only processed-image output. It is not saved back to the source file and cannot be downloaded with a built-in control on this route. The tool also does not verify text contrast over the duotone image or choose endpoints for accessibility. Check the intended use across bright and dark regions separately. An incomplete endpoint draft keeps the prior accepted value active, and there is no saved treatment history or undo list. Record the two HEX endpoints if you want to reproduce the settings in another application.",
    howTo: [
      { step: "Upload a decodable source image." },
      { step: "Set Shadow and Highlight to the endpoint HEX colors and inspect the updated canvas." },
      { step: "Use Replace image for another source, recording the endpoints manually if you need to reproduce the treatment." },
    ],
    whenToUse:
      "Use this two-endpoint mapping for a canvas treatment. {{overlay-color-generator|Overlay Color Generator}} previews CSS blending over an image, and {{image-recolor-tool|Image Recolor Tool}} maps brightness toward one tint.",
    faqs: [
      {
        q: "What does Shadow mean if I choose a bright endpoint color?",
        a: "Shadow names the endpoint for source pixels whose weighted fraction is zero. The component does not force that selected color to be darker than Highlight.",
      },
      {
        q: "Does Duotone use the WCAG luminance formula?",
        a: "It uses encoded-RGB weights 0.299, 0.587 and 0.114 for its mapping fraction, without WCAG gamma linearization.",
      },
      {
        q: "Is image transparency preserved in duotone processing?",
        a: "The loop changes only the RGB channels and leaves each source alpha byte unchanged.",
      },
      {
        q: "Can I download the duotone canvas using a built-in control?",
        a: "The route has a preview canvas and Replace image, but no image-download or save action.",
      },
    ],
  },

  "earth-tone-color-generator": {
    keywords: [
      "earth tone color generator",
      "earth tone colors",
      "earth tone palette",
      "muted warm color palette",
      "brown and ochre palette",
    ],
    intro:
      "The earth tone color generator produces a five-color palette from the warm part of the color wheel — terracottas, ochres and olive greens at low saturation — with every swatch written out as a CSS custom property.",
    content:
      "The earth tone color generator returns five swatches at a time with their hex values, plus a CSS panel listing them as numbered custom properties that can be copied in one go. A single Regenerate button produces a new set. There are no other controls, because the point of the tool is a specific band of colour rather than a configurable one.\n\n- That band is defined by two constraints.\n- The hues all fall between roughly ten and eighty degrees on the wheel, which is the arc running from a warm red-orange through terracotta and ochre to a yellowed olive; nothing in this palette is cool.\n- And chroma is held between about 0.06 and 0.14, which is low enough that no swatch reads as vivid.\n- Those two together are what make a colour earthly rather than merely brown: the warmth supplies the clay and pigment character, while the limited saturation keeps the result looking like a material sample rather than a paint chip.\n\nLightness is the third variable and it is a ladder rather than a random draw. The five swatches climb from roughly thirty-five to sixty-five percent in even steps, so the set always contains a deep terracotta at one end and a lighter straw tone at the other, with three intermediate values between them. That even spread is what makes the palette usable without adjustment — there is a dark enough value for text or a border and a light enough one for a surface, and the middle values fill the roles in between. It also means the output is a gradient in all but name, so the swatches sit together naturally.\n\nWhat Regenerate actually re-rolls is only the chroma. The hues of the five positions and their lightness ladder are computed rather than random, so each press keeps the same overall structure — the same warm-to-olive progression at the same tonal spacing — and shifts only how saturated each swatch is. That behaviour is worth knowing, because it makes regeneration predictable: you are choosing a saturation level for the set rather than gambling on a new palette, and a set you like can be nudged without losing what you liked about it.\n\nThe workflow is to regenerate until the palette feels dry enough or rich enough for the material you have in mind, then copy the CSS block. A brown and ochre palette of this kind is best read as a ladder rather than a set of equal colours: since the properties are numbered by position, mapping them onto real tokens is a matter of walking from the darker end, which suits text, borders and shadowed surfaces, up to the lighter end, which suits page backgrounds and highlight fills. Fewer decisions are needed than building an earth tone palette from scratch, because the tonal spacing is already even. Renaming the numbered properties to something semantic is the one manual step, and it is the same step every generated palette needs.\n\n- Being straight about the limits: this is a fixed band, not a configurable one, so there is no way to push the palette greener or paler than the ranges allow, and ten degrees of overlap at the cool end means you cannot get a genuinely neutral grey.\n- There is no contrast checking and no light or dark variant.\n- As a source of earth tone colors to design against, though, it removes the hardest part of building a muted warm color palette — knowing which combinations of hue, lightness and low saturation actually hold together as brown and ochre — and it hands you the syntax already written.",
    howTo: [
      { step: "Press the generate button for a fresh five-colour set drawn from the earth preset." },
      { step: "Press again to reroll within the same hue, lightness and chroma bands." },
      { step: "Copy the hex values you want to keep before the next roll." },
    ],
    whenToUse:
      "Use this when a project needs a warm, muted, natural-material direction — craft, food, ceramics, outdoors, editorial — and you want a five-colour set with usable tonal spread. Use the desert or forest themed generators when the reference is a specific landscape rather than materials. For the neighbouring steps, see the {{daily-color-generator|daily color generator}} and the {{color-of-the-year-browser|color of the year browser}}.",
    faqs: [
      {
        q: "Why are none of the colours vivid?",
        a: "Chroma is capped at about 0.14, which is deliberately low. Muted saturation is what separates an earth tone from a bright orange or a pure yellow.",
      },
      {
        q: "Is the palette different every time?",
        a: "Only in saturation. The five hues and the lightness ladder are computed from fixed bands, so Regenerate gives the same structure with slightly different chroma rather than an entirely new set.",
      },
      {
        q: "Can I make the palette greener or greyer?",
        a: "Not from the interface — the hue and chroma bands are fixed. The result is always a warm palette spanning roughly the ten to eighty degree arc of the wheel.",
      },
      {
        q: "How do the five colours relate to each other?",
        a: "They form a lightness ladder from about thirty-five to sixty-five percent, evenly spaced. The darkest reads as terracotta, the lightest as straw, and the middle three fill the range between.",
      },
      {
        q: "What does the earth tone color generator not do?",
        a: "There is no contrast checking and no light or dark variant. As a source of earth tone colors to design against, though, it removes the hardest part of building a muted warm color palette — knowing which combinations of hue, lightness and low saturation actually hold together as brown and ochre — and it hands you the sy",
      },
    ],
  },
};
