import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 1.
 *
 * Only tools whose logic is correct (audit verdict "Y") are authored here.
 * Tools flagged "P"/"N" in the functional audit are deliberately excluded.
 */
export const SEO_BATCH_1: Record<string, ToolSeo> = {
  "accessible-color-pair-finder": {
    keywords: [
      "accessible color pair finder",
      "readable color pairs",
      "aa contrast neutrals",
      "text color for background",
    ],
    intro:
      "Accessible Color Pair Finder starts from one color and works outward, proposing neutral text colors that reach AA contrast against it without any further tuning.",
    content:
      "Accessible Color Pair Finder starts from a single color and works outward. You choose the base, and the tool builds a ramp of neutral candidates, keeps only the ones that reach 4.5 to 1 against it, sorts them from strongest to weakest and shows the best eight. It answers the common design question of what to set on top of a given color, without a round of trial and error.\n\nThe candidates are generated rather than looked up, and the way they are built is the important detail behind the results:\n\n- Twenty-one neutral steps, produced by walking lightness from 0 to 1 in fixed 5% increments with chroma held at zero throughout.\n- A single AA contrast filter at 4.5 to 1 against your base, with everything below that discarded before the list is built.\n- Ratio ordering, strongest first, so the top of the list is the most separated pairing rather than the most visually pleasing one.\n- A shortlist of eight, since the passing set is usually longer than a design decision needs.\n\nEach candidate is constructed in OKLCH with zero chroma, then converted to hex, and every ratio is the standard WCAG 2.x contrast figure: channels linearised out of sRGB, weighted 0.2126 red, 0.7152 green and 0.0722 blue into a relative luminance, then the lighter plus 0.05 divided by the darker plus 0.05, rounded to two decimals. The preview draws each candidate as text on your base color, so you can see the pairing rather than infer it.\n\nThe narrowness of the ramp is what keeps the results clean, and it is also the main limitation.\n\n- Every candidate is a pure neutral with no chroma. A warm or cool tinted grey has to be derived from one of these and re-checked, since the hex value will no longer be in the list.\n- Only the AA threshold is applied. There is no way to ask for the 7 to 1 enhanced set, so finding AAA-safe text means working up the list manually.\n- The lightness steps are fixed at 5%, which means a workable value just inside a threshold can be missed entirely.\n- Only the top eight passing candidates are shown, so the list is a shortlist rather than the complete set.\n- The base is always the background. If your base is the text and the neutral is the surface, the ratio is the same but the reading of the results is reversed.\n- No alpha, and no third surface behind the pair.\n\nReach for this page when you have a brand color that has to stay and you need text colors that work on it, which is the reverse of the usual check. For a palette that already exists, a whole-set audit is faster elsewhere, and for a pair that passes on paper but reads poorly, the readability preview is the better next step.\n\nThe list is deliberately a set of AA contrast neutrals rather than a palette generator, so the results read as answers to one question: what text color for background X still works. That framing is why the candidates are ordered by ratio and why the shortlist stops at eight, since a designer choosing readable color pairs is usually looking for the first value that clears the bar with room to spare rather than the widest possible set of options.",
    howTo: [
      { step: "Enter the base color in the swatch field, which is the surface the text will sit on." },
      { step: "Read the grid of candidates, each previewed as text on your base color." },
      { step: "Check the hex value and the ratio printed under each candidate, to two decimal places." },
      { step: "Pick from the top of the list for the strongest separation, or further down when you want a softer pairing, then re-check any tinted variant separately." },
    ],
    whenToUse:
      "Use the accessible color pair finder when a base color is fixed by a brand and you need to know what text colors can safely sit on it. Choosing between two known colors is the job of the {{contrast-checker|contrast checker}}, auditing a whole palette at once belongs with the {{palette-accessibility-checker|palette accessibility checker}}, checking whether a passing pair actually reads well is the {{text-readability-checker|text readability checker}}, and the same is equally true of the {{wcag-21-aa-checker|WCAG 2.1 AA checker}} verdict once a candidate is chosen.",
    faqs: [
      {
        q: "Why are all the suggested colors greys?",
        a: "Because the ramp is built at zero chroma, so the lightness ramp is the only variable being explored. That keeps the results unambiguous, but it means every suggestion is a pure neutral and any tinted alternative has to be checked separately.",
      },
      {
        q: "Can I get AAA-safe colors from this list?",
        a: "The tool only filters at 4.5 to 1, so it does not label which candidates also clear 7 to 1. Since the list is sorted strongest first, the top entries usually do, but the printed ratio is what to go by rather than the position in the list.",
      },
      {
        q: "Why does my exact grey not appear in the results?",
        a: "Because the ramp walks lightness in fixed 5% steps, so the candidate nearest to your grey may sit just on the wrong side of a step. If you need a specific value, check it directly against the base instead of looking for it in the list.",
      },
      {
        q: "Does the ordering tell me which color is best?",
        a: "It tells you which is most separated, which is not the same thing. The strongest pairing is the safest for small text and the least subtle as a surface color, so the right entry is usually the one that clears the threshold with the least contrast you can afford.",
      },
      {
        q: "What if my base color is the text rather than the background?",
        a: "The ratios are unchanged, because contrast is symmetric, but the list becomes a set of surface colors rather than text colors. Read the previews accordingly, and expect the usable range to be narrower, since backgrounds have to be lighter than the text they carry.",
      },
    ],
  },

  "accessible-palette-generator": {
    privacy: "The foreground search uses random draws and the Background value in page memory. This component has no submitted candidate list, saved search history or Copy button.",
    keywords: [
      "accessible palette generator",
    ],
    intro:
      "Accessible Palette Generator filters random RGB colors against the Background field. It displays up to five foreground samples whose unrounded contrast is at least 4.5:1.",
    content:
      "The accessible palette generator searches for foreground colors against one Background value. Its Accessible foreground colors (AA) section shows each accepted candidate as Sample text on that background, together with its HEX label. This is a contrast filter for that one pair relationship, not an evaluation of a full website or a guarantee that all foreground candidates are distinguishable from one another.\n\nChange Background using its native chooser or a complete three- or six-digit HEX value. The component begins a new random search after the background changes and after its initial mount. There is no Regenerate button, target-threshold selector or foreground input. The displayed result tiles have no Copy controls; select their HEX labels manually to transfer them. A candidate that passes for the selected background still needs a new check if you later place it on a different surface.\n\nFor each attempt, randomHex draws a color using Culori’s default RGB random generation and formats it as HEX. The code compares that candidate’s unrounded WCAG contrast against Background with the fixed threshold 4.5. Passing candidates are appended until five have been found or 200 attempts have been made. There is no OKLCH harmony construction, lightness walk or deliberate coordination between the accepted hues. Duplicate accepted colors are allowed.\n\nWorked example: use #FFFFFF as Background and supply the controlled candidate sequence #70787D, #000000, #111111, #222222, #333333 and #444444 while executing the actual search effect. It rejects #70787D because its ratio is 4.495179631797214, then accepts the five darker values in order. This checked example exercises the real filter rather than claiming that the normal random search can be seeded through the interface. The page has no candidate-list or seed field.\n\nThe comparison uses relative luminance from linearized sRGB. For luminances Llight and Ldark, contrast equals (Llight plus 0.05) divided by (Ldark plus 0.05). The raw result must meet 4.5 before a color is accepted. This matters near the boundary: rounding a result below 4.5 for display must not turn it into an accepted pair. The tool does not display each candidate’s numerical ratio, but its filter uses the full value.\n\nFive results are a goal rather than a guaranteed count. The attempt limit can finish with fewer candidates, especially for backgrounds whose passing color region is small. There is no message distinguishing an exhausted search from a temporarily empty result area. If the accepted list has repeated colors, that follows from independent draws without deduplication; the component does not enforce a minimum color distance or a curated balance of warm, cool and neutral choices.\n\nA 4.5:1 pair addresses the normal-text AA contrast threshold and the corresponding large-text AAA threshold. It does not establish every accessibility requirement, a 7:1 normal-text result, or color-vision distinguishability. Translucency, gradients, disabled states and backgrounds behind images are not modeled. Use opaque final HEX values in the exact intended pairing, and retain other cues when color conveys meaning. An invalid Background draft leaves the last accepted background active; there is no saved search history or export of a complete accessible theme.",
    howTo: [
      { step: "Set Background to the solid HEX surface you want to test." },
      { step: "Wait for the search to populate up to five foreground Sample tiles." },
      { step: "Select a candidate’s HEX text manually, keeping its tested background with it." },
    ],
    whenToUse:
      "Use this fixed-threshold search for candidate foregrounds. {{contrast-checker|Contrast Checker}} measures a pair you choose, while {{minimum-contrast-auto-fixer|Minimum Contrast Auto-Fixer}} lists neutral candidates against a base.",
    faqs: [
      {
        q: "Does this foreground search always return five colors?",
        a: "It stops after five acceptances or 200 attempts. Exhausting the attempt limit can leave fewer than five results.",
      },
      {
        q: "Can the accessible foreground list contain duplicates?",
        a: "Accepted draws are appended without a uniqueness check or minimum-distance filter. Duplicate or similar HEX colors are possible.",
      },
      {
        q: "Why is #70787D rejected on white despite rounding near 4.5?",
        a: "Its raw ratio is about 4.49518, below 4.5. Acceptance uses the unrounded value rather than a rounded display.",
      },
      {
        q: "Can I select a 7:1 target in Accessible Palette Generator?",
        a: "The threshold is fixed at 4.5, and the page has no target selector. Use a contrast checker to evaluate a chosen candidate against a stricter threshold.",
      },
    ],
  },

  "achromatopsia-simulator": {
    keywords: [
      "achromatopsia simulator",
      "total color blindness simulation",
      "grayscale conversion",
      "luminance conversion",
    ],
    intro:
      "Achromatopsia Simulator reduces a color to the neutral tone a viewer with no color vision would see, which is the most demanding test a palette can face.",
    content:
      "Achromatopsia Simulator shows a color and the neutral tone it becomes when no color signal is available at all. The comparison is stark by construction, because the simulated side is always a grey: the original and the result differ only in lightness, and every distinction the design was making with hue is gone.\n\nAchromatopsia is the complete absence of color vision, and it is rare, but the simulation is still the most useful stress test in the set:\n\n- The simulated swatch is guaranteed neutral, since the same luminance weight is applied to all three output channels.\n- Only lightness survives, so any two colors that were separated by hue alone will collapse together.\n- It is a stricter test than any of the single-channel deficiencies, because none of the three color axes is available.\n- Designs that pass it are almost always safe for the other deficiencies, since they have been forced to encode information in lightness rather than hue.\n\nThe conversion uses a single luminance formula applied identically to each output channel: 0.299 of the red value, 0.587 of the green and 0.114 of the blue. Those are the recursive luminance weights that standard grayscale conversion uses, and because the same total is written to red, green and blue, the result is neutral by definition. The arithmetic happens on the 8-bit channel values and is clamped into the 0 to 255 range before being written out as hex. Note how much of the total comes from green: a green color converts to a much lighter grey than a blue of the same apparent brightness, which is why two colors that look equally vivid can land at very different greys.\n\nThe page is deliberately minimal, and that is its limitation as much as its strength.\n\n- One color at a time, so a palette has to be worked through entry by entry.\n- No image simulation on this page.\n- The output is a single grey per color, with no intermediate or partial color vision option.\n- It does not tell you whether the resulting greys are distinguishable from each other, which is the question that actually decides whether a palette survives.\n- The grey is a model of how the colors convert, not a claim about any particular viewer's perception.\n\nUse it as the final check on a chart or a status system, after the individual pairs have passed their contrast thresholds. The practical test is to collect the grey values of every color in a set and ask whether they are far enough apart to be told apart at a glance, because that is the only channel left. Where two greys are close, increase the difference in the original colors' lightness rather than changing their hues.\n\nAs a total color blindness simulation the page is the bluntest check available, which is precisely why it is worth running first on a chart. The luminance conversion it applies uses the standard grayscale weights, so the result is also what you would see if the artwork were printed in black and white. That makes it dual-purpose: a palette that survives this check is both more robust for viewers and safer for grayscale reproduction.",
    howTo: [
      { step: "Enter a color in the swatch field to see it beside its grayscale conversion." },
      { step: "Note the hex value of the simulated swatch, which is always a neutral tone." },
      { step: "Repeat for each color in the palette, and compare the resulting greys against each other rather than one at a time." },
      { step: "Where two greys are close, adjust the lightness of the original colors until the neutral versions separate." },
    ],
    whenToUse:
      "Use the achromatopsia simulator as the strictest check on a palette, especially for charts, status colors and anything that has to work in print or in a grayscale reproduction. It pairs well with the {{color-blindness-simulator|color blindness simulator}} when you want all four deficiencies in one row, with the {{palette-accessibility-checker|palette accessibility checker}} when the question is contrast rather than separation, and with the {{text-readability-checker|text readability checker}} when the neutral result needs to be judged as actual text on a surface.",
    faqs: [
      {
        q: "Why is the simulated swatch always a plain grey?",
        a: "Because the conversion writes the same luminance value to all three channels, which makes the output neutral by definition. There is no hue left to show, only the light or dark tone the color carries.",
      },
      {
        q: "Which colors turn into light greys and which into dark ones?",
        a: "It depends mostly on green content, because green carries 0.587 of the luminance weight against 0.299 for red and 0.114 for blue. A saturated green converts to a distinctly light grey, while a blue of similar visual brightness lands much darker.",
      },
      {
        q: "Is a palette that passes this check safe for everyone?",
        a: "It is a strong indication rather than a guarantee. A palette that separates its colors by lightness has removed its dependence on hue, which is the main cause of failure across the deficiencies, but individual pairings still need their own contrast checks.",
      },
      {
        q: "Does the page show whether my greys are distinguishable?",
        a: "No. It gives you one grey per color and leaves the comparison to you. Converting every palette entry and lining the results up is the way to answer that question, since two greys that sit close together are the failure this check is looking for.",
      },
      {
        q: "Can I convert an image here?",
        a: "Not on this page, which works on a single color. The image path, which downsamples a picture to a maximum of 800 pixels on its longest edge and then applies a matrix, is part of the multi-type simulator.",
      },
    ],
  },

  "additive-color-mixer": {
    keywords: [
      "additive color mixer",
      "additive rgb mixing",
      "mix light colors together",
      "additive color calculator",
    ],
    intro:
      "The additive color mixer combines two colors the way emitted light does, summing their red, green and blue channels to show the additive rgb mixing result of overlapping light sources.",
    content:
      "- The additive color mixer combines two colors by adding their channels, which is how light behaves when two beams overlap.\n- You choose two colors and the tool adds the red values together, the green values together and the blue values together, clamping each sum at the maximum of 255.\n- The result is the color you would see where two spotlights of those colors overlap on a dark stage, or how two glowing pixels would combine if their energy were additive.\n\nThis is the model behind every screen. A display draws red, green and blue subpixels, and the viewer's eye integrates their light, so the browser rendering two overlapping translucent colored layers in the additive family behaves the way this tool predicts. Red plus green produces yellow, green plus blue produces cyan, and blue plus red produces magenta, all of which surprise people who are used to thinking in paint. The clamping at 255 is what keeps the sums inside the displayable range: once a channel is already at maximum, adding more light cannot brighten it further.\n\nIt is deliberately the opposite of the subtractive colour mixer in this same section, which multiplies channels instead. Additive mixing describes emitters such as screens, projectors, LEDs and stage lights. Subtractive mixing describes pigments, inks and filters, where each layer removes light rather than contributing it. Knowing which model applies is the single biggest source of confusion when people compare a printed proof against an on-screen design, and the two tools exist to make that distinction concrete.\n\n- A useful property of additive mixing is that it can only brighten.\n- Because every operation is a sum, the result is always at least as bright as the brighter input in each channel, and the mixed color can never be darker than either source.\n- That makes the tool a fast sanity check: if a proposed blend needs to come out darker, additive mixing cannot be the right model and you want the subtractive mixer or a weighted blend instead.\n\nFor practical work, additive mixing is the correct mental model for glow effects, light leaks, particle systems, and layered emissive UI elements. It is not a substitute for a designer-grade colour picker with alpha compositing, which weights the blend rather than simply summing it. When you want to know what two lights produce, or want to confirm that a red and green additive pair will read as yellow rather than brown, this is the calculator to reach for.\n\nAs an additive color calculator it is also a quick way to check a plan before building it. If you want to mix light colors together in a glow layer, a projector overlap or a set of emissive indicators, check the arithmetic here first: the addition of channels tells you immediately whether a pair will read as a distinct third hue or dissolve into white. The same additive rgb mixing model explains why overlapping translucent screens brighten toward white in the middle, which is a common surprise when stacking luminous overlays without controlling their combined intensity.",
    howTo: [
      { step: "Set Light A and Light B." },
      { step: "Read the sum: each channel is added and clamped at two hundred and fifty-five." },
      { step: "Compare the result with the two inputs — additive mixing is the mental model for glow and projection, not for pigment." },
      { step: "Use the subtractive mixer when the two colours are inks or filters rather than lights." },
    ],
    whenToUse:
      "Use additive mixing for anything that emits light: screens, LEDs, projectors, stage lighting and emissive glow effects. Switch to the subtractive mixer for pigments and inks, and to the two-color blend tool when you want a weighted interpolation rather than a pure sum. The {{subtractive-color-mixer|subtractive mixer}} is the pigment-side counterpart, and the {{cmyk-channel-mixer|CMYK channel mixer}} exposes the four ink channels directly.",
    faqs: [
      {
        q: "Why does red plus green give yellow?",
        a: "Because the eyes response to red and green stimuli together is perceived as yellow. Both the red and green channels are boosted, and the combination reads as a bright hue between them.",
      },
      {
        q: "Why does the result sometimes look clipped?",
        a: "Channel sums are clamped at 255, the brightest value a display can show. Once a channel is saturated, adding more of the same light cannot brighten it further.",
      },
      {
        q: "Is this the same as mixing paint?",
        a: "No. Paint follows subtractive mixing, where each pigment removes light and the result gets darker. Use the subtractive mixer for pigment and ink questions.",
      },
      {
        q: "Can additive mixing make a darker color?",
        a: "No. Every operation is a sum, so the result is always at least as bright as the brighter input in each channel. Use a weighted blend when you need to go darker.",
      },
      {
        q: "Can additive mixing make a colour darker?",
        a: "No. Each channel is a sum clamped at two hundred and fifty-five, so the result can only brighten: red and green sum to yellow, and adding a third light moves the answer towards white rather than away from it.",
      },
    ],
  },

  "alpha-color-generator": {
    keywords: [
      "alpha color generator",
      "rgba color generator",
      "8-digit hex",
      "color with transparency",
    ],
    intro:
      "The alpha color generator pairs a colour with an opacity percentage and prints both spellings of the result — an rgba() function and an 8-digit hex value — over a checkerboard that makes the transparency visible.",
    content:
      "Transparency is written two ways in CSS, and the alpha color generator produces both from a single control. Set a colour, drag the alpha slider, and the result panel shows a checkerboard preview with two copy rows beneath it: an rgba color generator value such as rgba(59, 130, 246, 0.50), and the matching 8-digit hex value, #3B82F680, for the same colour at the same half opacity.\n\n- rgba — decimal channels with the alpha as a two-decimal fraction, the form most stylesheets, templates and older linters expect.\n- hex8 — the same colour with its transparency byte appended, which is the color with transparency written as one string and the form design tokens and CSS variables usually prefer.\n- The preview composites the value over a twenty-pixel checkerboard tile of four grey and white quadrants, which is the only honest way to show alpha: a translucent colour painted on plain white is indistinguishable from a lighter opaque one.\n\nThe two outputs are computed differently, and that explains the last digit. The rgba string divides the slider by one hundred and prints two decimals; the hex value multiplies the same percentage by 255, rounds it, and appends the result as a byte. That is why fifty percent is 0x80 rather than 0x50 — the transparency channel counts in the same zero-to-255 range as the colour channels, not in percentages — and why the two strings describe the same intent with slightly different numbers: 0.50 against 128/255, which is 0.5020.\n\nA practical use is building a tint scale from one brand colour. Instead of defining faint, medium and strong variants by hand, generate the steps from the same base so the family stays mathematically consistent and a later brand change updates the whole ladder by moving one value. The catch is that every variant built this way inherits whatever surface it is painted on, which is why such a scale should be reviewed on the darkest and the lightest background it will meet rather than on the checkerboard alone.\n\n- The slider moves in whole percents, so alpha arrives in 101 steps and the rgba string always lands on two decimals.\n- The two notations do not map onto each other exactly. Pick one as the token and note the other beside it rather than treating the strings as interchangeable.\n- The base colour is always opaque. The field normalises input to six-digit hex, so a translucent value cannot be used as the starting point.\n- The preview composites over a checkerboard rather than over the surface the colour will actually sit on, so the final appearance still depends on whatever is behind it in the page.\n\nUse it for overlays, scrims, focus rings, hairlines and layered surfaces, where the colour is meant to composite with what is behind it. Where the value has to stay identical no matter what it is painted on, generate an opaque variation instead — alpha follows its backdrop, a lightened or darkened colour does not. When the alpha is already known and only the flattened result matters, the opacity calculator composites it against a real background and hands back the solid equivalent, which is also the value to quote when a downstream tool cannot render transparency at all.",
    howTo: [
      { step: "Set the base colour with the field at the top of the page." },
      { step: "Drag the alpha slider to the opacity you want; the percentage is shown beside it." },
      { step: "Watch the checkerboard preview for how much of the surface will show through." },
      { step: "Copy the rgba row for functional syntax, or the hex8 row when the value has to be a single token." },
    ],
    whenToUse:
      "Use this when a colour has to composite with what is behind it — overlays, scrims, borders and layered surfaces. The {{opacity-calculator|opacity calculator}} answers the opposite question by flattening a translucent value into the solid colour it produces, the {{color-overlay-generator|overlay generator}} applies alpha over a real image, the {{css-color-formatter|CSS color formatter}} covers the opaque notations, and the {{color-preview-on-background|color-on-background preview}} shows how a finished value reads on a chosen surface.",
    faqs: [
      {
        q: "Why is fifty percent alpha 0x80 instead of 0x50?",
        a: "The final hex pair counts transparency in the same zero-to-255 range as the colour channels. Half of 255 rounds to 128, which is 0x80; 0x50 would be about thirty-one percent.",
      },
      {
        q: "Which of the two strings should I store as a token?",
        a: "Store whichever your tooling reads back more reliably — usually the 8-digit hex in a token file and the rgba string in component code — and note the other beside it so the two are never edited apart.",
      },
      {
        q: "Why does the swatch show a checkerboard?",
        a: "Because a checkerboard is the standard way to reveal transparency. Without it, a translucent colour on a white card looks exactly like a lighter opaque colour, and the alpha is invisible.",
      },
      {
        q: "Can I start from a colour that already has transparency?",
        a: "No. The field normalises what you enter to six-digit hex, so the base is always opaque and the slider is the only source of alpha.",
      },
      {
        q: "Does alpha change the colour itself?",
        a: "The six-digit base colour is unchanged; alpha only decides how much of the surface behind shows through. That is why the same translucent value reads differently on a light and a dark page.",
      },
    ],
  },

  "analogous-palette-generator": {
    privacy: "Analogous neighbors are recomputed in the page from the current HEX input. The generator does not save a comparison history; using a swatch’s Copy button places that result on the clipboard.",
    keywords: [
      "analogous palette generator",
    ],
    intro:
      "Compare a base color with two neighbors requested at minus and plus 30 degrees in OKLCH hue. The three swatches update as you change Color.",
    content:
      "The analogous palette generator places a chosen HEX base between two calculated neighbors. It is a three-position comparison of nearby OKLCH hues, with the supplied base in the middle. The tool does not select colors from a photograph or infer the mood of a project. Its output follows a specific angular rule, so it is reproducible from the same accepted input.\n\nColor is the only input on this page. Enter three or six HEX digits, optionally preceded by a hash, or use the adjacent color square. The dedicated analogous page already fixes the harmony rule; there is no angle control or menu for switching harmonies inside the tool. When the input is complete, the swatches change immediately. Each result has a six-digit HEX label and its own Copy action, which lets you take a single neighbor without exporting the whole group.\n\nFor the calculation, the base is converted to OKLCH lightness L, chroma C and hue h. The shared coordinate helper rounds L and C to four decimal places and h to one decimal place. The left neighbor requests h minus 30 degrees, and the right neighbor requests h plus 30 degrees. Hue wraps around 360 degrees, while the requested lightness and chroma are retained. Those two calculated coordinates are converted back to sRGB HEX, and the middle position retains the original base.\n\nWorked example: use #FF0000 as Color. Running the tool’s harmonyColors function with the analogous rule yields #F50084, #FF0000 and #F04600. The base hue is approximately 29.2 degrees in OKLCH, so the neighbor requests wrap to 359.2 degrees on one side and advance to 59.2 degrees on the other. These are the actual HEX results for this implementation; expecting an HSL wheel’s equally saturated pink and yellow would describe a different calculation.\n\nThe requested 30-degree offsets do not necessarily remain 30 degrees when measured from the final HEX strings. Keeping a saturated base’s lightness and chroma while rotating hue can put a neighbor outside sRGB. The HEX formatter clips channels during conversion, changing the final color’s coordinates. That is why the red example’s orange neighbor may look closer to red than the numerical offset suggests. The tool supplies no gamut report, chroma-reduction choice or alternate wide-gamut CSS output.\n\nA near-gray base presents a different limit: low chroma makes hue differences subtle, and a fully neutral base may provide little visible separation. Rotating hue does not introduce an intentional dark or light step, so the three colors can have insufficient contrast for text or chart boundaries. A harmony relationship is not an accessibility check. If you assign colors to adjacent series or interactive states, use labels, borders or other distinctions and check the actual pairings outside this generator.\n\nRead the order carefully when transferring the set. The first swatch is the negative rotation, not a darker shade; the last is the positive rotation, not a lighter tint. This page offers no locking, shuffle, saved list or palette download. Copy values before changing the base if you want to keep a comparison. An invalid draft such as #12 leaves the last accepted group visible and shows a field warning, while names and rgb() or hsl() expressions are outside the accepted HEX-only field forms.",
    howTo: [
      { step: "Enter the base HEX in Color; the center swatch identifies your starting value." },
      { step: "Compare the left neighbor at minus 30 degrees and the right neighbor at plus 30 degrees of requested OKLCH hue." },
      { step: "Use the desired swatch’s Copy button before trying a different base." },
    ],
    whenToUse:
      "Use adjacent hues when you want nearby color directions without an explicit lightness ramp. {{monochromatic-palette-generator|Monochromatic Palette Generator}} instead changes lightness, and {{complementary-palette-generator|Complementary Palette Generator}} explores an opposite hue.",
    faqs: [
      {
        q: "What is the order of the analogous swatches?",
        a: "The order is the minus-30-degree neighbor, your original base, then the plus-30-degree neighbor. These positions describe requested OKLCH hue, not brightness.",
      },
      {
        q: "Can I widen the analogous spacing to 45 degrees?",
        a: "The dedicated page fixes its offsets at minus and plus 30 degrees. It has no angle setting.",
      },
      {
        q: "Why do analogous colors from gray look nearly the same?",
        a: "The calculation retains the base chroma. A neutral or low-chroma input offers little hue distinction, so angular changes can remain visually subtle.",
      },
      {
        q: "Why is the red analogous example not an HSL red-orange-yellow sequence?",
        a: "This rule rotates OKLCH hue while keeping requested OKLCH lightness and chroma. Its sRGB HEX results differ from an HSL hue rotation and can also be altered by channel clipping.",
      },
    ],
  },

  "android-xml-color-generator": {
    keywords: [
      "android xml color generator",
      "colors.xml generator",
      "android color resource generator",
      "generate colors.xml entries",
    ],
    intro:
      "The Android XML color generator turns a list of named colors into a ready-to-paste colors.xml resource file with correctly formed color elements for your Android project.",
    content:
      "The Android XML color generator converts a working list of named colors into a valid Android color resource file. You add entries by giving each one a name and picking its color, and the tool assembles them into the resources block Android expects, with one color element per entry carrying the name as an attribute and the hex value as its content. The whole file is shown in a copy-ready block so you can paste it straight into the res values folder.\n\nThe output is deliberately plain. Android color resources are simple by design: a resources root element wrapping color children, each identified by a name attribute that your layouts, styles and code refer to. Generating them by hand is error prone because a typo in a color element or a stray character in the hex value produces a build error rather than a warning. Producing the block from a validated list removes that class of mistake entirely.\n\nIn practice you will generate colors.xml entries for a small palette and then reference them by name throughout the app rather than repeating hex literals. That indirection is what makes a theme change survivable: updating the color once in the resource file updates every screen that references it. Starting that resource file from a generated block, instead of typing it, means the names and values are consistent from the first commit.\n\n- The editor lets you rename entries freely, which is where most of the real work happens.\n- Good resource names describe roles rather than appearance, so a color called color_surface or color_danger survives a rebrand while one called light_blue_2 does not.\n- Because the palette editing is live, you can rename while watching the generated file update, and the copy button always reflects the current state.\n\nA few practical notes make the workflow smoother. Android supports six-digit and eight-digit hex, and the eight-digit form places alpha first rather than last, which is the opposite of the CSS convention; if you need transparency it is worth confirming the format matches what your project expects. Also keep an eye on the number of colors: it is easy to accumulate dozens of near-duplicates, and a generated file is a good moment to consolidate. If you want the same palette in other platforms, the iOS and Flutter generators in this section produce the equivalent declarations from the same list.\n\nBecause it is a dedicated colors.xml generator, it also removes the most common source of resource mistakes: a hand-typed hex value or a malformed element that only fails at build time. Treating it as an android color resource generator means you can keep the file generated from a source of truth rather than maintained by hand, so renaming a colour updates every reference deliberately instead of leaving stale duplicates behind. If you maintain several product flavours or a light and dark variant, generating the block separately for each keeps the resource files consistent and makes a diff between them readable rather than a wall of near-identical hex values.",
    howTo: [
      { step: "Add a row for each color you need and give it a resource name." },
      { step: "Pick the color for each row using the color field." },
      { step: "Rename any entry so it describes a role rather than an appearance." },
      { step: "Copy the generated resources block and paste it into res/values/colors.xml." },
    ],
    whenToUse:
      "Use this generator when you are defining Android color resources and want a clean colors.xml to commit. Use the iOS Swift or Flutter generators in the same section when the same palette needs to ship to those platforms. A palette that has to drive several platform files from one place is what the {{design-token-generator|design token generator}} carries, and the {{color-palette-json-exporter|color palette JSON exporter}} is where the palette lives before it becomes resources.",
    faqs: [
      {
        q: "Where does the file go?",
        a: "Paste the generated block into your app's res/values/colors.xml file. Android merges resource files, but keeping one colors.xml is the simplest convention.",
      },
      {
        q: "Does it support alpha channels?",
        a: "You can type any value the field accepts, but be aware Android's eight-digit hex places alpha first while CSS places it last. Confirm the ordering your project expects.",
      },
      {
        q: "How should I name the entries?",
        a: "Prefer role-based names such as color_surface or color_danger over appearance-based names like light_blue. Role names survive rebrands without edits.",
      },
      {
        q: "Can I edit the generated file after copying?",
        a: "Yes, the output is plain XML. Just keep it valid on future edits; that is exactly the kind of typo this generator exists to avoid.",
      },
      {
        q: "Can the output carry comments or groups?",
        a: "No — it is one resources block with one element per row, so comments, groups and resource qualifiers such as a values-night file are manual additions to the copied XML.",
      },
    ],
  },
};
