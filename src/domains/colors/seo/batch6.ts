import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 6 (alphabetical slugs 55-61).
 *
 * Skipped from this window:
 *  - color-memory-test — deferred rather than skipped: it shared the PersonalityQuiz
 *    placeholder, which has since been replaced by a real recall test, so this slug is
 *    authored in a later batch.
 *  - color-monochromatic-finder — renders the identical `Mono` harmony component as
 *    monochromatic-palette-generator (no props, same output), so its copy could not
 *    be honestly differentiated from its sibling.
 *  - color-mood-analyzer — renders the identical `ColorPsychology` component as
 *    color-psychology-reference. Only one of the two can carry unique copy; the
 *    reference slug is authored later because it targets the stronger keyword.
 */
export const SEO_BATCH_6: Record<string, ToolSeo> = {
  "color-mixer-2": {
    privacy: "The two-color mixture and comparison swatches are calculated in component state. Copy writes a single result string; this mixer has no stored mixture history.",
    keywords: [
      "color mixer 2",
    ],
    intro:
      "Color Mixer interpolates the RGB channels of Color A and Color B. Mix ratio specifies the share of B in the main result, with three fixed comparisons below it.",
    content:
      "The color mixer 2 tool combines Color A and Color B into a solid six-digit HEX result. Its Mix ratio label states the percentage of B, making the direction of the control explicit. The Result section also includes fixed 25%, 50% and 75% samples. Those smaller swatches are additional comparisons and do not follow the selected main percentage when you move the slider.\n\nSet each input with its native chooser or type complete three- or six-digit HEX. Move Mix ratio from 0 through 100 percent in one-percent steps. Both color changes and slider changes recalculate immediately. Every result swatch has its own Copy action. There is no mixing-space dropdown, alpha field, image input, ratio text box or Generate button. This page mixes exactly two colors; it does not build a multistop gradient or accept a list of paint pigments.\n\nThe shared mix helper works on decoded eight-bit sRGB channel values. For each channel, output equals A plus (B minus A) times t, where t is the B percentage divided by 100. The interpolated value is rounded to the nearest byte and encoded as HEX. It does not linearize RGB before interpolation, use OKLCH, model subtractive pigment mixing or account for the spectra of physical materials. Different mixing models can produce different middle colors from the same pair.\n\nWorked example: Color A #FF0000 and Color B #0000FF with Mix ratio 50% B gives #800080. Running the actual mix function also confirms the fixed comparisons: 25% gives #BF0040 and 75% gives #4000BF. The midpoint red and blue channels are each 127.5 before rounding, which explains the byte value 128 in #800080. The green channel stays zero because both inputs have a zero green channel.\n\nAt 0% B, the main result equals A; at 100% B, it equals B. Swapping the two entered colors while keeping the same percentage generally changes the result; for the same blend, use the complementary percentage after a swap. There is no dedicated swap control in the component. Identical inputs yield the same HEX at every ratio, and some nearby slider positions can round to the same bytes for colors with small channel differences.\n\nMixing two opaque HEX values is not the same as preserving a translucent foreground. The result is already a solid color and has no alpha byte. If you need a foreground opacity declaration and its appearance on a selected background, use a tool that exposes those distinct outputs. Likewise, copying the 50% result does not create a CSS gradient or set the element’s opacity to 50 percent. It simply copies one completed color value.\n\nThe mixer calculates no accessibility badge, gamut warning or role recommendation. Check any chosen result against the background where it will be used for text or icons. Its input gate leaves incomplete drafts uncommitted, so the preceding accepted result may remain visible while you finish typing. There is no saved mixture history or combined export of all four displayed outputs. Copy the particular main or comparison swatch you need before changing the pair, and keep the chosen percentage with the inputs if you want to reproduce it.",
    howTo: [
      { step: "Set Color A and Color B with complete HEX values." },
      { step: "Move Mix ratio to the desired percentage of B." },
      { step: "Use Copy on the main Result or a labeled fixed comparison swatch." },
    ],
    whenToUse:
      "Use this mixer for byte-space RGB interpolation. {{opacity-calculator|Opacity Calculator}} also supplies a foreground alpha declaration, while {{linear-gradient-generator|Linear Gradient Generator}} blends colors across a surface.",
    faqs: [
      {
        q: "Does the percentage represent Color A or Color B?",
        a: "The Mix ratio label reports percent B. Zero selects A and 100 selects B for the main result.",
      },
      {
        q: "Why is red plus blue at 50% #800080 here?",
        a: "The helper interpolates encoded RGB bytes, producing red and blue channels 127.5 that round to 128. It does not model paint mixing.",
      },
      {
        q: "Do the small 25/50/75 swatches change their ratios with the slider?",
        a: "Their ratios are fixed comparisons. Moving the slider changes the large result while those three stay at their labeled percentages.",
      },
      {
        q: "Does copying a mixture preserve transparency?",
        a: "The output is six-digit opaque HEX. No alpha channel or CSS opacity is included in a copied mixture.",
      },
    ],
  },

  "color-mixer-3plus": {
    keywords: [
      "palette mixer",
      "mix three colors",
      "blend multiple colors",
      "mix multiple colors together",
    ],
    intro:
      "The palette mixer collapses a color list inward by mixing every adjacent pair at the halfway point, so three colors become two and each press of the button thins the set.",
    content:
      "The palette mixer operates on a list rather than a single pair. You keep an editable palette — add entries, remove them, adjust any value — and one action averages each neighbouring pair, replacing the whole list with the midpoints. A three-entry set collapses to two, a five-entry set to four, and pressing the button again keeps folding the palette inward until a single color remains. Where a two-color tool answers what lies between one specific pair, this answers the same question for a whole set in one press.\n\nThere is deliberately no ratio control here.\n\n- Every adjacent pair is averaged at the halfway point, and the result replaces the palette instead of appearing beside it, so each press is a step in a sequence rather than a single lookup.\n- That makes the tool as much a compression device as a blending one: you are not inspecting a mix, you are marching a palette toward its centre one generation at a time.\n\nThe natural workflow starts from a set you already like. Press once and you have the intervening values — handy for building a gradient whose stops need to be evenly spread, or for adapting a five-color scheme to an interface that only has room for three. Because the surviving colors are genuine averages of their neighbours, the thinned palette still reads as a member of the same family; nothing foreign is introduced.\n\nRepeated pressing is where the behaviour becomes interesting. Each pass turns n colors into n minus one, so a five-entry list reaches a single swatch after four presses, and that final value is effectively a weighted average that has been drawn toward the middle of the original set. Watching the list slim down is a quick way to find the palette's centre of gravity, which is useful when you want a single representative tint for a system rather than a full scheme.\n\nUse it when you need to blend multiple colors into a smaller, coherent set, or when you want to mix three colors and inspect what the pairwise results look like before deciding which to keep. The pair blender remains the right choice when only two colors are involved and you want fine control over the ratio; this one is for breadth. Neither tool invents hues — both stay inside the range defined by the colors you supply.\n\n- The same caveat applies as to any channel-space blend: averaging colours that sit opposite each other produces a desaturated result rather than a vivid third colour, so a palette of high-contrast accents will dull noticeably after a pass or two.\n- If that happens, mixing in a perceptual space or curating by hand will serve better.\n- For tidying an over-long palette or generating evenly spaced steps, though, collapsing adjacent pairs is a fast and predictable way to mix multiple colors together.\n\nOne last habit is worth adopting: keep the original list somewhere before you press, since the action overwrites the palette in place and the previous generation is not retained. Undo may not restore it, so duplicating the set first turns a destructive experiment into a reversible one, and lets you compare two generations side by side before choosing which to carry forward.",
    howTo: [
      { step: "Load the list you want to blend — add or remove rows as needed." },
      { step: "Press Mix adjacent pairs; every neighbouring pair is averaged at the half." },
      { step: "Press again to halve the list once more, keeping the original values somewhere safe." },
    ],
    whenToUse:
      "Use this version when the palette is longer than two and you want the midpoint of every adjacent pair at once, or when you want to fold a set inward to a single representative color. The {{color-mixer-2|two-color mixer}} shows one blend at three ratios, and the {{palette-importer|palette importer}} is the way to bring a list in before mixing.",
    faqs: [
      {
        q: "Does it average the whole palette into one color?",
        a: "Not in a single step. It mixes each adjacent pair, so the list shrinks by one each press. Repeat until one color remains if that is the goal.",
      },
      {
        q: "Can I control the mix weight?",
        a: "No. Every pair is averaged at the halfway point. For a custom ratio between two colors, use the two-color mixer instead.",
      },
      {
        q: "Does it replace the palette or add to it?",
        a: "It replaces the palette with the mixed results, which is what makes repeated presses behave like a sequence of generations.",
      },
      {
        q: "Why did my bright palette turn dull?",
        a: "Averaging strongly contrasting hues pulls them toward neutral. The behaviour is expected in channel space; blend perceptually if you need to preserve chroma.",
      },
      {
        q: "What happens when I press the button twice?",
        a: "Each pass turns n colours into n minus one: every adjacent pair is averaged at the half and no ratio control is offered, so a five-colour palette becomes four and then three. Keep the original list somewhere before pressing, because the pass replaces the palette in place.",
      },
    ],
  },

  "color-name-generator": {
    keywords: [
      "color name generator",
      "generate a name for a color",
      "color nickname generator",
      "fun color names",
    ],
    intro:
      "The color name generator gives any color an evocative two-word nickname like Royal Ember, drawn deterministically from its hue and lightness, with a button to roll alternatives.",
    content:
      "The color name generator turns a color into an evocative two-word nickname. Pick a hue and the tool answers with a phrase such as Royal Ember, Quiet Aurora or Electric Mist, presented large beside a swatch of the color it describes. It is a creative naming aid rather than a dictionary: the point is to generate a name for a color that a person will actually remember, which is useful when a palette needs labels for a moodboard, a product, a theme or a writing project.\n\nThe words come from two fixed lists, one of adjectives and one of nouns, each indexed by a number derived from the color itself. Because that index is computed from the color's hue and its lightness, the generator is deterministic on first sight: two people who open the tool with the same hex see the same phrase, and changing the color a little shifts the name in a way that feels related to what changed. This is not a random word machine bolted to a colour picker; the result is repeatable as long as the inputs are.\n\nA roll button advances an extra seed, which is what makes it a usable generator rather than a single lookup. Each press walks through further adjective and noun combinations for the same color, so you can cycle until a phrase lands. In practice people mix the two behaviours: nudge the color until the hue direction feels right, then roll a few times to find wording that suits the project.\n\nTypical uses are naming a design token something friendlier than a hex, labelling swatches in a presentation, and giving brand or campaign colours a working title while the real naming is still undecided. It also works well as a creative prompt, since the pairing of hue and phrase often suggests an image or a mood you had not considered. For those tasks the generator is fast, playful and entirely appropriate.\n\n- It is not an authority, and it is worth being explicit about that.\n- It will not tell you the nearest standardised name for a color, and it does not use any paint, fashion or design-industry nomenclature; the phrases are invented.\n- If what you need is the closest official name — one a browser or stylesheet recognises — the lookup tool is the right one, since it matches against the standard named-color list rather than composing something new.\n\nUsed with that limitation in mind, it is a small tool with a clear job: fun color names on demand, consistent for a given input, with enough variation when you want it. Note that the same color always begins with the same phrase, so if you are naming several colors in one project, roll each one deliberately and record the choices rather than reopening the tool later and hoping the same words appear. Keep a note of the adjectives you like and reuse them as a family prefix, and a set of generated names starts to read like a deliberate naming scheme rather than a collection of coincidences. Think of it as a color nickname generator with a short memory rather than a naming authority, and it will serve exactly that purpose.",
    howTo: [
      { step: "Set the colour with the picker." },
      { step: "Read the generated name beside the swatch." },
      { step: "Press Roll new name for a different pairing drawn from the same colour." },
      { step: "Change the colour to move where the name starts from." },
    ],
    whenToUse:
      "Use it for creative labels, moodboards and working titles on a palette. Use the color name lookup when you need the closest recognised standard name for a value instead of an invented phrase. For the neighbouring steps, see the {{flag-color-extractor|flag color extractor}} and the {{brand-color-library|brand color library}}.",
    faqs: [
      {
        q: "Is the name random every time?",
        a: "No. The first phrase is derived from the color's hue and lightness, so the same color always opens with the same name. The roll button then advances to alternatives.",
      },
      {
        q: "Are these official color names?",
        a: "No. The adjectives and nouns are invented pairings, not paint, fashion or CSS nomenclature. Nothing here is a recognised standard.",
      },
      {
        q: "What if I need the real name of a color?",
        a: "Use the color name lookup, which matches your value against the standard CSS named color list and reports the nearest match.",
      },
      {
        q: "Can I get the same name again later?",
        a: "Yes, for the starting phrase: re-entering the same color reproduces it. Rolled alternatives are not saved, so note down any you intend to keep.",
      },
      {
        q: "What does the color name generator not do?",
        a: "It will not tell you the nearest standardised name for a color, and it does not use any paint, fashion or design-industry nomenclature; the phrases are invented. If what you need is the closest official name — one a browser or stylesheet recognises — the lookup tool is the right one, since it matches against the standa",
      },
    ],
  },

  "color-name-lookup": {
    privacy: "Nearest-name matching searches the embedded CSS color table in the page. The selected HEX and result are not saved as a lookup history; the swatch Copy controls write their respective values to the clipboard.",
    keywords: [
      "color name lookup",
      "name of a color",
      "nearest css named color",
      "rgb distance",
    ],
    intro:
      "The color name lookup finds the CSS name closest to any color you pick, shows that named swatch beside your value, and reports how far apart the two are in RGB distance.",
    content:
      "The color name lookup answers one question — what is this color called? A colour goes in, either picked or typed into the field, and one answer comes back: the nearest css named color, drawn as a labelled swatch, with the rgb distance between your value and that name printed underneath it. The input remains available beside the named result, so you can compare the original HEX with the table value instead of silently substituting a name.\n\n- The table it searches is the 141-name CSS list this domain uses everywhere else, aliceblue through yellowgreen.\n- Matching is nearest-neighbour by RGB distance: the red, green and blue channels are compared, squared and summed, and the smallest total wins.\n- The readout is three things at once — the name, the named colour's own hex value, and the distance rounded to a whole number.\n- The comparison is exhaustive, so the answer is the true nearest entry rather than an approximate one, and it is stable between visits and browsers.\n\nTwo details make the number worth reading. First, the metric is Euclidean in raw RGB, which is cheap but not perceptual: the default blue #3B82F6 snaps to royalblue #4169E1 at a distance of 33, while the pale grey-blue #E0E5EC snaps to lavender #E6E6FA at 15 — a smaller number, and a name that feels less accurate, because RGB distance does not know how eyes work. Second, the input is quantised before the search begins: a colour that arrived from a screenshot or a design export has already been rounded to whole 8-bit channels, so the comparison starts from that rounded value rather than the original.\n\nNaming is also a translation step between teams. A developer reading the name of a color in a ticket has a roughly shared picture of what it means, while the same value written as hex is exact and unreadable at a glance; that trade — shared vocabulary against precise value — is the reason both spellings often end up in the same document, with the name for discussion and the hex for code.\n\n- The distance is a ranking device, not a measure of how different two colours look. Treat small numbers as a hint that the name is close, not as proof.\n- The table holds 141 names. British spellings such as grey and darkslategrey are absent, so a greyish value comes back as a gray-spelled name or as a different colour entirely.\n- Two values carry two names each: aqua and cyan share #00FFFF, fuchsia and magenta share #FF00FF. Equal-distance ties keep the first table entry: aqua precedes cyan, and fuchsia precedes magenta.\n- The Color field accepts complete three- or six-digit HEX rather than CSS names, alpha HEX or functional color strings. Invalid drafts retain the last accepted comparison. Naming performs no readability or print-profile check.\n\nUse it when a colour needs a human name — a ticket, an asset description, a note in a review — and treat the name as shorthand rather than as a value. Where the destination is code, copy the hex; where an exact name matters, read it from the named-colour table instead of trusting a snap; and where the real question is how far apart two chosen colours are, the distance calculator answers it directly rather than as a side effect of naming.\n\nWorked example: Color #FF0000 gives the name red, its HEX #FF0000 and RGB distance 0 when the actual nearestNamed helper is run.",
    howTo: [
      { step: "Set the colour with the picker field, or type a hex value and let the field normalise it." },
      { step: "Read the result card: the named swatch, its label and its hex value." },
      { step: "Check the RGB distance underneath to judge how close the match actually is." },
      { step: "Copy the hex for code, or quote the name when a human-readable label is what is needed." },
    ],
    whenToUse:
      "Choose this lookup when you have a HEX and want a nearby CSS name. {{css-named-colors-reference|CSS Named Colors Reference}} lets you search names directly, while {{relative-luminance-calculator|Relative Luminance Calculator}} reports luminance rather than naming a color.",
    faqs: [
      {
        q: "How is the nearest name chosen?",
        a: "Every entry in the 141-name table is compared against your colour by Euclidean distance in RGB, and the smallest distance wins. The search is exhaustive, so nothing is skipped.",
      },
      {
        q: "Why does the default blue come back as royalblue rather than a closer-sounding name?",
        a: "Because royalblue #4169E1 really is the closest table entry by RGB distance — 33 units away. No name in the list is closer, which is a limit of the table rather than of the match.",
      },
      {
        q: "Is the distance a measure of how different the colours look?",
        a: "No. It is raw RGB arithmetic, which ignores perception: a small distance can still look like a different colour, and a large one across two dark values can be hard to see. Use it to rank candidates.",
      },
      {
        q: "Why do some grey colours come back with a different name?",
        a: "The table carries the gray spelling only, so grey and darkslategrey are not candidates. A greyish value therefore settles on whichever gray-spelled or neighbouring entry is numerically closest.",
      },
      {
        q: "Can it tell me whether the named colour is readable as text?",
        a: "No. Naming and contrast are separate jobs here; send the foreground and background pair through the contrast checker for that answer.",
      },
    ],
  },
};
