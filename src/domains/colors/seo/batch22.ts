import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 22.
 *
 * Skipped from this window:
 *  - pixel-color-picker — the registry aliases it to the identical ImageColorPicker
 *    as the already-authored image-color-picker.
 *  - pastel-palette-generator — renders the identical pastel generator as
 *    pastel-color-generator (authored here); one of the pair has to lose.
 *  - random-palette-generator — same screen as random-color-generator with five
 *    swatches instead of ten, so it would be a near-duplicate page.
 */
export const SEO_BATCH_22: Record<string, ToolSeo> = {
  "pastel-color-generator": {
    keywords: [
      "pastel color generator",
      "pastel color palette",
      "soft pastel colors",
      "pastel hex codes",
      "light pastel shades",
    ],
    intro:
      "The pastel color generator produces five soft colors at a fixed high lightness and low saturation, in random hues, with each pastel hex code ready to copy.",
    content:
      "The pastel color generator returns five swatches at a time, each with its hex value and a copy button, and a button that generates a fresh set. Every colour it produces sits at the same high lightness and the same modest saturation, which is the entire specification: pastels are defined by their position at the pale end of the range, not by any particular hue.\n\nBoth of the fixed values matter. Lightness sits around eighty-eight percent, which is high enough that the colour reads as tinted rather than as coloured, and low enough that it has not washed out to white. Saturation is held near 0.08, which is where a colour stops being a vivid mid-tone and becomes a soft one; below that it drifts towards grey. At those two settings, hue is what varies, and it varies across the whole wheel.\n\nThat last point shapes how the set behaves and is worth being clear about. Each of the five swatches is generated independently, drawing its own hue, so the result is five separate pastel colours rather than a coordinated pastel scheme. Sometimes that produces a pleasant spread; sometimes it produces several similar pinks and one stray green. There is no attempt at harmony, because the generator's subject is the tone rather than the relationships.\n\n- The way to use it follows from that.\n- Generate a set, keep the two or three that sit well together, and generate again for the rest — or take a single swatch as a starting point and let a harmony or monochromatic tool derive the related shades from it, which will hold together far better than five independent draws.\n- Copying all five straight into a design is what gives pastel palettes their occasional reputation for looking arbitrary.\n\nOne perceptual quirk is worth anticipating before it surprises you. At a constant chroma, pastels do not look equally saturated across hues: the yellows, greens and oranges at that lightness come out looking paler and closer to cream than the pinks, blues and violets, which keep more of their identity. The measured values are identical; the appearance is not, because the eye is more sensitive to colour difference in some regions than others. If a pastel palette needs to look even, the warm entries usually need a touch more chroma than the cool ones, which can be done by hand after copying.\n\nWhere pastels are appropriate is well established: children's products, wellness and beauty, wedding and celebration material, food and bakery branding, and any interface that should feel gentle rather than urgent. They are also a standard way to colour large background areas without competing with content. The caveat that comes with them is legibility — a pastel is a surface, not a text colour, and text in a pastel tone against white will fail a contrast check almost every time.\n\n- Limits: five colours, no coordination between them, no control over lightness or chroma, no contrast checking, and no history, so regenerating discards the previous set.\n- Used as a pastel color generator, though, it does the hard part of the job reliably — producing light pastel shades at a consistent tonal level, which is genuinely difficult to do by eye because the first colour always looks vivid next to the fourth.\n- Take the two or three that work, and you have soft pastel colors with pastel hex codes attached and a pastel color palette to build on without any mixing by hand.",
    howTo: [
      { step: "Press the generate button to produce five pastel swatches." },
      { step: "Keep the ones that work together and generate again for the rest." },
      { step: "Or take one swatch into a harmony tool to derive related shades from it." },
      { step: "Use the pastels as surfaces and fills, and check any text colour against them separately." },
    ],
    whenToUse:
      "Use this when a design should feel gentle — wellness, celebration, food, children's products — or when a large background area needs colour without competing with content. Use the neon generator for the opposite end of the tonal range. For the neighbouring steps, see the {{daily-color-generator|daily color generator}} and the {{color-of-the-year-browser|color of the year browser}}.",
    faqs: [
      {
        q: "Why are the colours all the same brightness?",
        a: "Lightness is pinned around 88 percent and saturation near 0.08, which is what makes a colour pastel rather than merely light. Only the hue varies between swatches.",
      },
      {
        q: "Are the five colours a coordinated palette?",
        a: "No. Each draws its own hue independently, so the set shares a tone rather than a relationship. Keeping two or three and regenerating usually gives a better result.",
      },
      {
        q: "Why do the yellows look paler than the pinks?",
        a: "At the same measured chroma, some hues appear less saturated than others — warm colours read closer to cream at high lightness. If the set should look even, add a little chroma to the warm entries by hand.",
      },
      {
        q: "Can I use pastels for text?",
        a: "Rarely. A pastel against white fails the 4.5 to 1 requirement for body text almost every time, so treat these as surfaces and fills and choose text colours separately.",
      },
      {
        q: "What does the pastel color generator not do?",
        a: "Used as a pastel color generator, though, it does the hard part of the job reliably — producing light pastel shades at a consistent tonal level, which is genuinely difficult to do by eye because the first colour always looks vivid next to the fourth. Take the two or three that work, and you have soft pastel colors with",
      },
    ],
  },

  "primary-secondary-tertiary-colors": {
    keywords: [
      "primary secondary tertiary colors",
      "color wheel primary colors",
      "secondary colors list",
      "tertiary colors hex",
      "color theory primary secondary tertiary",
    ],
    intro:
      "The primary secondary tertiary colors reference lays out the three groups of the color wheel — red, green and blue, then yellow, magenta and cyan, then the six in-between hues — with hex values for each.",
    content:
      "The primary secondary tertiary colors reference is a fixed set of three cards. The first holds the color wheel primary colors: red, green and blue. The second holds the secondary colors list: yellow, magenta and cyan. The third holds six tertiary colours, the mixtures that sit between a primary and its neighbouring secondary. Every swatch shows its hex value and a copy button, and there is nothing to configure — this is a reference page rather than a tool.\n\nWhat makes it worth reading is which system of colour mixing it describes, because the two familiar systems disagree, and the disagreement is the source of most confusion about primary colours. On a screen the primaries are red, green and blue, because those are the channels a display emits; mixing all three at full strength produces white, and pairs of them produce the secondaries — yellow, magenta and cyan. In pigments the relationship inverts: the primaries are cyan, magenta and yellow, their pairs produce red, green and blue, and the secondaries you learned at school are different again. Both tables are correct, and a page that only showed one would leave the other looking wrong.\n\nThe tertiary row follows the additive system, which is the one this page is built on. Each entry is a half-and-half mixture of two channels, counted as two hundred and fifty-five down to one hundred and twenty-eight: red with half green gives orange, half red with full green gives a yellow-green, half green with full blue gives an azure, half red with full blue gives a violet, full red with half blue gives a rose, and full green with half blue gives a spring green. Those six complete the wheel, sitting between a secondary and a primary.\n\n- A detail that surprises people is that these are not merely the most saturated versions of their hues — two of them are close to the widest colours a screen can produce at all.\n- Pure green sits near the edge of what the display can render, which is why it appears almost unnaturally bright next to its neighbours, and pure blue is markedly darker than the other two at full intensity.\n- Both facts are useful when judging a design that uses them: equal numeric intensity does not mean equal perceived brightness, so a set built from these three values will look unbalanced even though the numbers are symmetrical.\n\nIn use, the page is a reference for explaining and for starting points. When a brief asks for a colour wheel primary colors set, these are the values a screen actually uses, which differ from the pigment set a traditional colour wheel illustrates. When someone needs a tertiary colors hex lookup — the six hues between the primaries and secondaries — the third card supplies them, and the copy buttons make lifting a value into a design file a click. Bring the color theory primary secondary tertiary diagram from a classroom next to this page and the disagreement is immediately visible, in a way that a written explanation rarely makes as clear.\n\nIt does not attempt to be a full colour theory course: there is no subtractive table, no discussion of how pigment mixing differs from light, no named tertiary terminology, and no tool for building a wheel from your own colours. What it does is lay the three groups out accurately for the additive system, with the hex values attached, which is the form most people actually need when working on a screen.",
    howTo: [
      { step: "Read the primaries card for red, green and blue — the channels a display emits." },
      { step: "Read the secondaries card for the pairs: yellow, magenta and cyan." },
      { step: "Use the tertiary card for the six mixtures between a primary and a secondary." },
      { step: "Copy any hex value from its swatch." },
    ],
    whenToUse:
      "Use this as a reference when explaining or checking colour relationships, or when a design needs a wheel-derived starting point. Use the harmony tools when you want a scheme generated from a base colour rather than the textbook sets. For the neighbouring steps, see the {{color-wheel-theory-guide|color wheel theory guide}} and the bezold effect visualizer.",
    faqs: [
      {
        q: "Why are the secondaries yellow, magenta and cyan?",
        a: "Because this page describes additive mixing, where the primaries are red, green and blue. In pigments the primaries are cyan, magenta and yellow and the secondaries come out red, green and blue instead.",
      },
      {
        q: "How are the tertiary colours defined here?",
        a: "As half-and-half mixtures of two channels — red with half green, half red with full green, and so on for the six combinations that fill the gaps in the wheel.",
      },
      {
        q: "Why does the green swatch look so much brighter?",
        a: "Pure green sits near the edge of what a display can render and is perceived as far brighter than pure blue at the same numeric intensity, so a set built from the three primaries will look uneven despite symmetrical values.",
      },
      {
        q: "Is there a subtractive version?",
        a: "No. This reference covers the additive, screen-side system only, which is why its secondaries differ from a traditional painter's colour wheel.",
      },
      {
        q: "What does the primary, secondary & tertiary colors not do?",
        a: "Pure green sits near the edge of what the display can render, which is why it appears almost unnaturally bright next to its neighbours, and pure blue is markedly darker than the other two at full intensity. Both facts are useful when judging a design that uses them: equal numeric intensity does not mean equal perceived",
      },
    ],
  },

  "protanopia-simulator": {
    keywords: [
      "protanopia simulator",
      "red cone simulation",
      "protanopia hex",
      "cvd protanopia",
    ],
    intro:
      "Protanopia Simulator renders a color beside the same color as a protanopic viewer would see it, using the protanopia matrix and printing the resulting hex value.",
    content:
      "Protanopia Simulator shows a color twice: as it is, and as a protanopic viewer would see it. The two swatches are drawn large and side by side, which keeps the comparison to a single glance, and the hex value of the simulated result is printed underneath so the conversion can be recorded.\n\nProtanopia is the absence of the long-wavelength cone that carries red, and it differs from the other red-green deficiency in one respect that matters for design:\n\n- Reds lose saturation and darken noticeably, which means a red that was already dark can become nearly black.\n- Red and green converge toward a similar olive tone, so the hue axis between them largely closes.\n- Blues and yellows stay comparatively intact, since they depend on the short-wavelength cone.\n- Because reds also drop in luminance, a protanopic viewer can find a dark red harder to see than a deuteranopic viewer would, which is the practical difference between the two pages.\n\nThe simulated swatch comes from a fixed three-by-three matrix applied directly to the 8-bit red, green and blue channels. Its first row is 0.567 red plus 0.433 green, its second is 0.558 red plus 0.442 green, and its third is 0.242 green plus 0.758 blue, with the outputs clamped back into the 0 to 255 range and formatted as hex. The matrix is an approximation of how protanopia is usually modelled rather than an exact colorimetric transform, and it is applied at full strength with no way to ask for a partial result.\n\nThe narrowness of the page is worth being explicit about.\n\n- One deficiency only. The other complete type needs its own page, and the image mode lives elsewhere.\n- A single color at a time, so a palette is checked entry by entry.\n- No image or screenshot input.\n- Full-strength conversion, with nothing to represent a mild reduction in red sensitivity.\n- The output describes the model, not any individual viewer.\n\nReach for this page when a design leans on red, and especially when red is used against a dark surface or as a status color. Check the simulated swatch for two properties in particular: whether it has drifted toward the other colors in the set, and whether it has lost enough lightness to disappear against its background. Because this deficiency darkens reds as well as shifting them, a red that reads as vivid to you can be both duller and dimmer here, and that combination is what usually breaks an alert color.\n\nRead the page as a red cone simulation rather than as a palette review, because that is exactly what it is: one input color, one conversion and one printed result. The protanopia hex value below the simulated swatch is the useful artefact, letting you compare the converted color against the rest of your set without leaving the page. What it will not do is tell you whether a cvd protanopia viewer can still tell two colors apart, since that depends on the pair rather than on either color taken alone.",
    howTo: [
      { step: "Set the color you want converted in the swatch field." },
      { step: "Compare the two large swatches, with the original on the left and the protanopic simulation on the right." },
      { step: "Read the hex value under the simulated swatch and note how far it has moved in lightness, not only in hue." },
      { step: "Check that value against the dark surfaces it might sit on, since protanopia darkens reds rather than merely dulling them." },
    ],
    whenToUse:
      "Use the protanopia simulator when red carries meaning and you need to see how far a red moves once the long-wavelength cone is removed, which is the case it handles differently from the other red-green page. For the partial form, see the {{protanomaly-simulator|protanomaly simulator}}; for the other complete red-green deficiency, the {{deuteranopia-simulator|deuteranopia simulator}}; for all four deficiencies and the image simulation in one place, the {{color-blindness-simulator|color blindness simulator}}; and for text colors that survive the same conversion, the {{accessible-color-pair-finder|accessible color pair finder}}.",
    faqs: [
      {
        q: "What is the difference between this and deuteranopia?",
        a: "They remove different cones and their effects are not identical. Protanopia loses the long-wavelength cone, so reds both shift toward olive and darken. Deuteranopia loses the medium-wavelength cone, so hue separation collapses without the same loss of red luminance.",
      },
      {
        q: "Why does my red look almost black after the simulation?",
        a: "Because protanopia reduces red luminance as well as saturation. A dark red has little lightness to spare, so once the red contribution is removed the result sits close to black. Lifting the color's lightness is usually the fix rather than changing its hue.",
      },
      {
        q: "Is a protanopic viewer likely to see exactly this swatch?",
        a: "Not exactly. The matrix models the deficiency in a standard way and applies it at full strength, so the swatch shows a typical complete case rather than any individual's perception, which will vary with severity and with the display being used.",
      },
      {
        q: "Can I test an image on this page?",
        a: "No, this page works on a single color and shows one comparison. The image simulation, which downsamples a picture to a maximum 800 pixels on its longest edge before applying a matrix, is on the multi-type simulator.",
      },
      {
        q: "Does the simulated hex value belong in my palette?",
        a: "No. It is a reference for how the model converts your color, useful for checking separation and lightness. Shipping it as a palette color would mean designing for the simulation rather than for the range of viewers the simulation is trying to represent.",
      },
    ],
  },

  "radial-gradient-generator": {
    privacy: "Radial stop edits are local working state in the page, and random added colors require no lookup service. Copy transfers the declaration to the clipboard rather than storing previous radial designs.",
    keywords: [
      "radial gradient generator",
    ],
    intro:
      "Radial Gradient Generator emits a circular radial-gradient from ordered stops. Its center and shape are fixed by the current implementation rather than controlled by separate inputs.",
    content:
      "The radial gradient generator builds a CSS radial-gradient using the fixed circle shape. Stops determine its colors and percentage positions, and the preview renders the browser’s interpretation. This page does not offer radius, center-position or ellipse controls. The absence of an Angle section is intentional: the shared builder hides that control for radial output because the radial string it emits does not use an angle.\n\nEdit Stop 1 and Stop 2 using complete three- or six-digit HEX values or their native color choosers. Each row’s Position slider spans 0 through 100 percent. The preview and CSS update automatically after accepted changes. Add stop appends a random HEX at Position 50%, and Remove appears for each row when the list has more than two entries. There is no Generate button, drag-to-reorder handle or direct percentage text field in this route.\n\nThe method serializes stops in their existing row order as color plus percentage, joining them into radial-gradient(circle, stops). The CSS section includes a complete background declaration and Copy action. With no explicit center or size keyword beyond circle, browser CSS defaults determine the radial geometry. This is code generation: the tool does not itself sample intermediate pixels, interpolate in a selected perceptual color space or calculate where text would be readable over the result.\n\nWorked example: set Stop 1 to #FF0000 at 0% and Stop 2 to #0000FF at 100%. Running the actual gradientCSS function in radial mode returns radial-gradient(circle, #FF0000 0%, #0000FF 100%). The copied line is background: radial-gradient(circle, #FF0000 0%, #0000FF 100%);. Changing an angle argument in a direct helper call does not alter this radial string, confirming why the page supplies no angle control for it.\n\nThe stop percentages describe the radial gradient’s progression, not horizontal coordinates within the preview. Treating Position 50% as the middle of the page from left to right would describe a different geometry. Equal-position stops can create a ring-like hard transition rather than a soft blend. The serializer does not sort rows by their percentages, so out-of-order positions are passed through and browser CSS fixup can affect the visible result.\n\nAdditional stops are appended after existing rows, even though their default percentage is 50. Set positions deliberately after adding one if the preceding row is still at 100. Two is the minimum visible stop count. The Color fields remain opaque HEX-only controls; there is no alpha setting or repeating-radial-gradient switch. An invalid draft does not replace the last valid stop color, so check the field warning before assuming a new color reached the preview.\n\nCopy writes the declaration without a selector. The route does not download a raster image, export SVG or choose a print resolution. Its current preview box is a way to inspect the CSS rather than a guarantee that the same geometry will look identical at another element size. No contrast badges, saved radial history or undo list accompany the builder. Save the output text before replacing the stops, and evaluate any foreground text across the actual gradient rather than checking only one endpoint.",
    howTo: [
      { step: "Set numbered Stop colors and their radial Position percentages." },
      { step: "Use Add stop or Remove as needed, preserving a deliberate percentage order." },
      { step: "Copy the CSS background declaration and place it inside the intended element’s rule." },
    ],
    whenToUse:
      "Use radial output for a centered circular progression. {{linear-gradient-generator|Linear Gradient Generator}} exposes a direction angle, while {{conic-gradient-generator|Conic Gradient Generator}} sweeps colors around the center.",
    faqs: [
      {
        q: "Why is there no Angle slider in the radial builder?",
        a: "Its output is radial-gradient(circle, …), and the helper does not use an angle for that mode. The shared builder therefore hides Angle.",
      },
      {
        q: "Can I move the radial gradient center with a control?",
        a: "The route has no center or radius input. Browser CSS defaults apply to the emitted circle declaration.",
      },
      {
        q: "Does a radial Position percentage refer to the image’s x coordinate?",
        a: "It refers to progression along the radial gradient, not a left-to-right coordinate in the preview box.",
      },
      {
        q: "Can the radial tool emit an ellipse or repeating rings automatically?",
        a: "It emits the fixed circle form and has no ellipse or repeating-gradient mode. Equal stop positions can still create abrupt transitions in the copied CSS.",
      },
    ],
  },

  "random-color-generator": {
    privacy: "Random Color Generator creates RGB draws in memory and retains only its current ten values. Its swatch Copy action writes the chosen HEX without saving rolls or modifying the separate Color Picker history.",
    keywords: [
      "random color generator",
    ],
    intro:
      "Random Color Generator displays ten independent HEX draws. Generate again replaces all ten without a hue constraint, uniqueness filter or palette harmony rule.",
    content:
      "The random color generator fills a ten-swatch grid from independent RGB draws. Despite the singular tool name, each initial generation and each press of Generate again produces ten entries. The page is useful for inspecting arbitrary solid screen colors, not for obtaining a coordinated five-color harmony, a daily color or a deterministic result derived from personal information.\n\nAn initial set appears after the component mounts. Generate again replaces the full array, while Copy on a swatch transfers that one HEX value. There is no count selector, seed input, hue constraint, per-swatch lock or individual reroll. The colors may wrap into multiple rows according to the layout, but the order is simply the sequence of generated values rather than a ranking by brightness or suitability.\n\nThe source calls Array.from with length ten and randomHex as its generator. That helper uses Culori random() without specifying another mode, so the installed implementation draws normalized red, green and blue channels independently in RGB. HEX formatting rounds those channel values to bytes and joins them as #RRGGBB. The procedure does not choose a random HSL hue with fixed saturation, produce OKLCH presets or filter values by their contrast against white.\n\nWorked example: a controlled execution with every random channel draw set to 0.5 returns ten copies of #808080. The normalized channels become 127.5 before byte rounding, yielding 128 in each position. This checked output uses the same randomHex function as the component and demonstrates that duplicate colors are permitted. The interface does not expose a control for forcing those draws; an ordinary Generate again press uses fresh random values.\n\nDifferent floating-point draws can round to identical byte triplets, and identical or similar swatches can appear in the same generation. No minimum color distance is enforced. A set can also contain no usable dark text, neutral surface or vivid accent for a particular design. It is not a defect when a random set lacks those roles, because this component performs no role assignment or coordinated palette selection.\n\nGenerated values are opaque six-digit HEX rather than alpha colors, named CSS values or downloadable images. The swatches do not include separate decimal RGB labels. Copying a swatch does not copy the whole array or preserve the generator state. The component provides no combined CSS block, JSON export or shareable seed identifier. If you need to keep a set, copy its members before replacing it; Generate again has no previous-set recovery or undo action.\n\nThe preview does not measure accessibility, print reproduction or device calibration. A color that looks attractive in its isolated tile can still fail as text on a chosen background. Use actual pair measurements when adopting a value in a page or chart. This route is also independent of Color Picker’s Recent storage: it does not add generated colors to that history. Reloading creates a new working state rather than looking up an earlier roll, and a repeated result can occur by chance without implying that a daily or cached palette was selected.",
    howTo: [
      { step: "Wait for the initial ten HEX swatches to populate." },
      { step: "Press Generate again to replace the full set of RGB draws." },
      { step: "Copy a chosen swatch before another generation replaces it." },
    ],
    whenToUse:
      "Use this route for ten unconstrained colors. {{random-palette-generator|Random Palette Generator}} supplies a separate five-swatch draw, and {{muted-color-generator|Muted Color Generator}} restricts an OKLCH recipe instead.",
    faqs: [
      {
        q: "Why does Random Color Generator show ten colors?",
        a: "The component requests ten randomHex results both on initialization and on Generate again. There is no count control.",
      },
      {
        q: "Can the random-color grid contain repeated HEX values?",
        a: "It does not deduplicate. Independent draws and byte rounding can produce repeated or nearly matching colors.",
      },
      {
        q: "Does Generate again reroll only one selected tile?",
        a: "The action replaces the complete ten-entry array. The page has no selection or lock mechanism.",
      },
      {
        q: "Are generated colors saved to Color Picker’s Recent list?",
        a: "This component does not read or write racira-recent. Copy a keeper yourself before replacing the random set.",
      },
    ],
  },

  "rgb-channel-adjuster": {
    privacy: "RGB slider values are working state within this page. The Result Copy button writes the encoded HEX to the clipboard without adding it to Color Picker’s separate Recent history.",
    keywords: [
      "rgb channel adjuster",
    ],
    intro:
      "RGB Channel Adjuster exposes three channel sliders and a Result swatch. Each slider changes one eight-bit channel while leaving the other channel values in place.",
    content:
      "The rgb channel adjuster constructs a solid sRGB color from three controls labeled R, G and B. Their current values are printed beside the sliders, and Result displays the corresponding six-digit HEX plus a Copy button. The initial channels are R 59, G 130 and B 246. This is a channel construction tool, not a filter that adjusts an uploaded image or a HEX field that parses an existing palette.\n\nMove a slider within the range 0 to 255. The component uses the shared slider’s integer stepping for these byte values. The other channels do not change when one slider moves, so you can isolate a channel’s contribution. Results update as the values change without a Calculate action. The interface has no direct numerical text inputs, alpha control, channel-lock switches or separate Reset button. Its initial values return when a fresh component state is created.\n\nThe method passes the three current numbers to rgbToHex. That helper rounds each value to an integer, bounds it to 0 through 255, converts it to base sixteen and pads it to two digits. Concatenating red, green and blue produces #RRGGBB. This is encoding of channel values, not HSL hue rotation, gamma correction, contrast enhancement or a conversion into physical paint concentrations. The preview uses the same HEX result as the label.\n\nWorked example: set R to 255, G to 128 and B to 0. Executing the tool’s rgbToHex helper returns #ff8000, shown as #FF8000 in Result. Decimal 255 encodes as FF, 128 as 80 and zero as 00. If you keep red at 255 and blue at zero while moving green to 0, the result becomes #FF0000. Raising green to 255 instead gives #FFFF00, illustrating that the slider edits just that channel.\n\nAll channels at zero yield black #000000, and all at 255 yield white #FFFFFF. Equal nonzero channel values produce a neutral gray, with larger equal values tending toward lighter screen colors. However, equal changes in byte values are not equal changes in linear light or perceived brightness. The generator does not show linearized channels, relative luminance or a measured color-distance value beside its sliders. Use the final numeric result when making a precise comparison.\n\nThere is no field to paste a HEX or RGB expression into this particular page. To reconstruct a known #RRGGBB value, determine its three byte values and set those sliders; do not look for a nonexistent import control. Result is opaque HEX and does not include a CSS rgb() string or an alpha byte. Copy transfers the result only, rather than a saved group of channel settings or a complete stylesheet declaration.\n\nA visible color is not automatically suitable for text on a background. The component provides neither AA/AAA badges nor a chosen background against which to calculate contrast. It also makes no assertion about print output or a display’s calibration. The current slider state is not saved as a recent-color history, and no prior adjustment list or undo stack is available. Record the HEX or channel triplet before changing it if the exact combination matters.",
    howTo: [
      { step: "Move R, G and B to the desired byte values." },
      { step: "Read the updated HEX in Result, checking the printed channel numbers." },
      { step: "Press Copy on the Result swatch to transfer that solid color." },
    ],
    whenToUse:
      "Use these sliders for RGB bytes. {{hsl-channel-adjuster|HSL Channel Adjuster}} exposes hue, saturation and lightness instead, and {{relative-luminance-calculator|Relative Luminance Calculator}} reports linearized channel contributions.",
    faqs: [
      {
        q: "Can I paste an existing HEX into RGB Channel Adjuster?",
        a: "This component exposes only three sliders. It has no Color field or paste input for HEX or RGB expressions.",
      },
      {
        q: "What are the initial RGB slider values?",
        a: "They begin at R 59, G 130 and B 246, corresponding to the initial blue result.",
      },
      {
        q: "Does raising one RGB slider change the other two?",
        a: "The state variables are independent. Only the selected channel is changed by its slider handler.",
      },
      {
        q: "Does RGB Result contain an alpha channel?",
        a: "The helper returns #RRGGBB with six color digits. The component has no alpha slider or transparent output.",
      },
    ],
  },

  "scss-variable-generator": {
    keywords: [
      "scss variable generator",
      "scss variables from colors",
      "sass color variables",
      "generate scss variables",
      "scss color palette code",
    ],
    intro:
      "The SCSS variable generator writes a palette out as Sass variables in the $name form, one declaration per color, ready to paste into a compiled stylesheet.",
    content:
      "- The SCSS variable generator works from a list of name-and-colour rows and produces one Sass variable per row.\n- It starts with two rows, primary and danger, and Add appends another, seeded with a random colour; each row pairs a text field with a colour field and a delete button.\n- The output panel headed SCSS updates as you type, with a copy button for the whole block.\n\nThe syntax is the reason a dedicated page exists. Sass declares variables with a dollar sign, so a name typed as primary comes out as a dollar-prefixed declaration followed by the hex value. It compiles to the same result as the CSS custom properties a browser understands, with the important difference that Sass variables are resolved at build time and then cease to exist, whereas custom properties remain available at runtime. Choosing between them is a real decision: Sass variables are simpler and work everywhere the preprocessor runs, while custom properties can be changed by JavaScript or by a media query without a rebuild.\n\nOne property of Sass naming is worth knowing before you type, and it is the kind of thing that causes confusing bugs. Sass treats hyphens and underscores as equivalent in identifiers, so a variable declared as a hyphenated name and referenced with an underscore is the same variable. That is usually convenient — it means the choice of separator does not matter — but it also means two names that look different in a source file can silently be one variable, which is worth remembering when a value appears to change on its own.\n\nThe output is minimal by design: one declaration per row, no imports, no maps, no comments and no nesting. That makes it easy to splice into an existing variables partial, and it means the block is not a standalone Sass file. Values are written as hex, which also means they can be used with Sass's own colour functions — lightened, darkened, mixed, adjusted — so derived shades can be computed at build time from a single declared value rather than listed individually here.\n\nIn practice the shortest workflow is to name the tokens the way the project already refers to them, set the values, and copy. If the palette lives in a design system with published names, use those names rather than inventing new ones; the whole value of a variable is that the name at the call site is stable. Migrating from another preprocessor is a matter of keeping the names and changing the sigil, which is a mechanical change this generator removes the risk from.\n\n- Limits: it exports colour variables only, with no mixins, functions, maps or control directives, and there is no validation — a blank name produces a declaration with no variable while a duplicate name quietly produces two declarations of the same variable.\n- The values are always hex, with no rgb, hsl or channel-based output.\n- Within those bounds, this is the quickest way to generate scss variables from colors, and for anyone assembling a set of sass color variables as a scss color palette code block it is a list of names and one copy — with the identical row interface driving the LESS and CSS-in-JS outputs, so the same naming decisions carry across if the build tooling changes.",
    howTo: [
      { step: "Replace the default names with the tokens your stylesheet uses." },
      { step: "Set each value with the field beside its name, or add rows with Add." },
      { step: "Copy the block from the SCSS panel into your variables partial." },
      { step: "Use Sass colour functions such as lighten or mix on the values where derived shades are needed." },
    ],
    whenToUse:
      "Use this when a palette has to reach a stylesheet compiled with Sass. Use the CSS variables generator when the tokens should stay available at runtime, or the LESS generator for that preprocessor's syntax. When the values should travel as data rather than as build-time variables, the {{design-token-generator|design token generator}} writes them as a token document, and a palette that already exists elsewhere can come in through the {{palette-importer|palette importer}} instead of being retyped row by row.",
    faqs: [
      {
        q: "How are the variables written?",
        a: "With a dollar sign, in the form Sass expects. Typing primary produces a variable whose name is primary, followed by the hex value.",
      },
      {
        q: "Do hyphens and underscores matter in names?",
        a: "No — Sass treats them as equivalent, so a hyphenated declaration and an underscore reference are the same variable. Convenient, and occasionally confusing when two names turn out to be one.",
      },
      {
        q: "How does this differ from CSS custom properties?",
        a: "Sass variables are resolved at build time and disappear from the output. Custom properties survive into the browser, which is why they can be changed at runtime and Sass variables cannot.",
      },
      {
        q: "Can I use Sass colour functions on the values?",
        a: "Yes. The values are plain hex, so lighten, darken, mix and similar functions can be applied in your own stylesheet rather than generating every shade here.",
      },
      {
        q: "Can I paste an existing SCSS block in and edit it here?",
        a: "No — the rows are the source rather than a parsed stylesheet. Pasting the values into the fields regenerates the block, which is usually slower than editing the copied output directly when the change is a small one.",
      },
    ],
  },
};
