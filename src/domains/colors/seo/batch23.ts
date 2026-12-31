import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 23.
 *
 * Skipped from this window: none. These seven are the remaining unique, non-flagged
 * slugs with no authored sibling in this part of the alphabet.
 */
export const SEO_BATCH_23: Record<string, ToolSeo> = {
  "color-tints-generator": {
    privacy: "Tint calculations use only the active base in this component. Copy transfers one result string, while previous ramps are not saved as a browser history by this tool.",
    keywords: [
      "color tints generator",
    ],
    intro:
      "Color Tints Generator walks from a base toward higher OKLCH lightness in ten fixed steps. The output is HEX, with gamut clipping possible for saturated requests.",
    content:
      "The color tints generator produces ten lighter-direction requests from one Color input. Its method advances OKLCH lightness toward one while keeping the base’s requested chroma and hue. It does not use the two-color RGB mixer or a percentage of white as its interpolation model. The output is a strip of six-digit HEX colors, with an individual Copy action on each swatch.\n\nEnter a complete three- or six-digit HEX in Color or choose it with the small native color control. The ten results update as soon as the field accepts a value. No Generate or Apply action is needed. Count and spacing are fixed by the component, and there are no editable stop positions, lock controls or combined CSS output. The original base is not inserted into the generated list, so the first swatch is already one step along the requested lightness path.\n\nThe helper obtains rounded base coordinates L, C and h in OKLCH. For index i from zero to nine, requested lightness equals L plus (1 minus L) times (i plus 1) divided by 11. This divides the remaining distance to lightness one into eleven intervals and returns the first ten. Each request retains C and h before conversion to sRGB HEX. The last requested level is one interval short of one, rather than an explicit white endpoint.\n\nWorked example: using Color #FF0000 and running the actual tints function for ten results gives #FF241A, #FF372A, #FF4737, #FF5543, #FF634F, #FF705A, #FF7C66, #FF8971, #FF957C and #FFA187. The helper’s rounded base L is 0.6280, so the requested increments are about 0.03382 per position. These checked final HEX values are not a list of red/white RGB mixtures, and the pale end remains visibly colored.\n\nA strong chroma at high requested lightness may exceed sRGB. Formatting as HEX clips RGB channels, altering the final color’s measured coordinates. Raising L while preserving the request’s C does not guarantee that the resulting HEX is close to white, preserves its original saturation or lies at evenly spaced measured lightness levels. The interface does not show a gamut flag, perform a coordinated chroma reduction or emit the unmodified wide-gamut OKLCH request.\n\nA white base has no remaining lightness distance, so every step requests the same endpoint. A nearly white base offers very little room for ten distinct byte-rounded values. Neutral bases stay neutral in the requested construction because their chroma is zero or very small. Distinct array positions therefore should not be mistaken for ten guaranteed distinguishable surface levels. There is no deduplication or minimum-distance requirement on the output.\n\nIf the colors will sit behind text, test the final selected HEX against the actual foreground instead of relying on the word tint. No contrast ratios, role recommendations or color-vision simulations appear in this page. Alpha input, CSS names and functional color expressions are outside the Color field’s accepted forms. An incomplete draft leaves the last valid ramp in place with a warning. The component remembers only its working base, so copy values you want to retain before trying another color or moving to a different tool.",
    howTo: [
      { step: "Set Color to the base HEX whose lighter direction you want to explore." },
      { step: "Compare the ten higher-lightness requests after their HEX conversion." },
      { step: "Use Copy on a useful tint and measure any foreground/background pairing separately." },
    ],
    whenToUse:
      "Use this tool for higher lightness around a supplied hue. {{color-mixer-2|Color Mixer}} performs RGB mixing with white if that is the method you need; {{color-shades-generator|Color Shades Generator}} explores the darker direction.",
    faqs: [
      {
        q: "Does the tint ramp explicitly end at white?",
        a: "It returns ten of eleven intervals toward lightness one. It does not insert a white endpoint for an ordinary nonwhite base.",
      },
      {
        q: "Why do red’s generated tints remain quite colorful?",
        a: "The requests keep red’s OKLCH chroma rather than reducing it as L rises. High-lightness requests can also be clipped during sRGB conversion.",
      },
      {
        q: "What happens when I generate tints from white?",
        a: "There is no remaining distance to higher lightness, so the requested positions coincide and can all produce white.",
      },
      {
        q: "Can I choose twenty tint steps on this page?",
        a: "The component always calls the helper with ten results and exposes no count control.",
      },
    ],
  },

  "shadow-color-generator": {
    keywords: [
      "shadow color generator",
      "colored box shadow",
      "shadow color from a base color",
      "css shadow color",
      "tinted drop shadow",
    ],
    intro:
      "The shadow color generator derives a shadow tone from a base color by lowering its lightness while keeping the hue and saturation, then writes the CSS box-shadow declaration.",
    content:
      "The shadow color generator derives a shadow color from a base color and writes it out as a ready-to-paste declaration. Choose a base colour and the tool computes a darker version with the same hue and saturation, then writes out a box shadow using that colour at partial opacity. A preview shows a card floating on a background with the shadow applied, so the effect is visible rather than merely described, and the code panel carries the declaration with a copy button.\n\nThe tone is derived rather than chosen, and that is the point of the tool. A shadow in the same hue as the surface reads as light falling on a coloured object, whereas pure black at low opacity reads as a grey smudge — the difference is subtle at low opacity and obvious when the shadow is strong or large. Deriving the tone also means the shadow stays consistent as the base colour changes, which matters in a design system where several surfaces each need their own shadow and the relationship between them should not have to be re-decided each time.\n\nThe derivation lowers lightness by a fixed amount with a floor, so the result is a markedly darker version of the base without collapsing to black. Hue and saturation are untouched, which is what keeps a warm surface producing a warm shadow. Opacity is written into the declaration as an alpha channel on the hex value, at a fixed level — enough for the shadow to be visible on a light page without becoming a hard edge.\n\n- The rest of the declaration is conventional and fixed: a vertical offset, a substantial blur and a negative spread.\n- That combination is the standard recipe for a soft, natural-looking elevation.\n- The negative spread is the detail most hand-written shadows miss — it pulls the shadow inwards so it does not bleed out sideways from under the element, which is what makes a card look lifted rather than sitting in a pool of grey.\n\nWhere this is useful is anywhere elevation is part of the design language: cards, dropdowns, modals, floating action buttons. Deriving each shadow from its own surface colour gives a set of elevations that share a structure while each staying in the right hue family, which is much harder to achieve by mixing a single grey shadow across surfaces of different colours. It also answers a specific question quickly: if the brief says the shadow should be tinted rather than neutral, this is where the tone comes from.\n\n- Offsets, blur and spread are fixed, so only the colour is derived; the geometry has to be edited in the copied declaration.\n- The floor on lightness means a very dark base produces a shadow barely darker than the surface, and dark surfaces usually want a shadow made from a lighter tone instead — the reverse of what this tool produces.\n- There is no inset variant, no multi-layer shadow and no dark-mode counterpart; within those bounds it hands over a tinted drop shadow as an editable css shadow color declaration, with a colored box shadow already matched to the surface.",
    howTo: [
      { step: "Pick the base colour — normally the surface the element will sit on." },
      { step: "Check the preview to see how strong the derived tone looks in place." },
      { step: "Copy the box-shadow declaration and adjust the offsets or blur by hand if the elevation needs to differ." },
    ],
    whenToUse:
      "Use this when a design wants tinted rather than neutral shadows, or when several surfaces each need an elevation that belongs to them. Use the neumorphism generator when the element should appear moulded out of its background rather than lifted above it. When the shadow's geometry needs to be yours rather than fixed, the {{box-shadow-color-tool|box shadow color tool}} exposes offsets, blur and spread alongside the colour, and when the shadow belongs to type rather than to a surface, the {{text-shadow-color-tool|text shadow color tool}} is the same idea one property over.",
    faqs: [
      {
        q: "How is the shadow colour chosen?",
        a: "It is derived from your base colour: lightness is lowered by a fixed amount with a floor, while hue and saturation stay exactly as they were. Nothing is picked by eye.",
      },
      {
        q: "Why is the opacity written into the hex value?",
        a: "The declaration uses an eight-digit hex where the last two digits carry alpha. The level is fixed, which keeps the shadow visible on a light page without turning into a hard edge.",
      },
      {
        q: "Why the negative spread?",
        a: "It pulls the shadow inwards so it does not bleed out sideways from under the element. That is what makes a card read as lifted rather than sitting in a pool of grey.",
      },
      {
        q: "What about dark surfaces?",
        a: "The floor on lightness means a very dark base produces a shadow barely darker than itself, so the effect weakens. Dark themes usually want a shadow built from a lighter tone instead.",
      },
      {
        q: "Can the derived tone be used for anything other than the shadow?",
        a: "Yes — the hex is shown as a swatch of its own, so it can go into a border, a gradient or a second shadow. The box-shadow line is just the default way the tone is handed over.",
      },
    ],
  },

  "simultaneous-contrast-visualizer": {
    keywords: [
      "simultaneous contrast",
      "simultaneous contrast visualizer",
      "why colors look different on different backgrounds",
      "color perception illusion",
      "contrast illusion colors",
    ],
    intro:
      "The simultaneous contrast visualizer shows one color as a circle on both black and white backgrounds, side by side, so the way the surroundings change its appearance can be seen directly.",
    content:
      "- The simultaneous contrast visualizer places a single colour as a circle inside two panels, one filled with black and one with white, next to each other.\n- Choose the colour with the field and both circles update.\n- Nothing is measured and nothing is labelled, because the demonstration is the output: the two circles are rendered from an identical hex value and they will not look identical.\n\nWhat you are seeing is simultaneous contrast, one of the oldest known effects in colour perception. It is the classic color perception illusion, and it explains why contrast illusion colors cannot be judged from a value: the eye does not judge a colour in isolation, it judges it relative to its surroundings, and a small area inside a large area is pulled perceptually away from that surround. On black, the colour appears lighter and more luminous; on white, the same value appears darker and slightly denser. The illusion persists even when you know the two values are the same, which is precisely why it is worth having a page that shows it — knowing about the effect does not switch it off.\n\nWhy colors look different on different backgrounds is not a curiosity either — the practical consequences are everywhere in interface work, and they are the reason this belongs alongside the accessibility tools rather than among the toys. A brand colour chosen from a swatch on a white page will look noticeably lighter when it is applied as text or an icon on a dark header, so a palette signed off in one context can feel different in another. Two surfaces that read as clearly distinct in a mockup can appear nearly identical once they occupy different proportions of a screen. And a mid-tone placed beside a very dark tone will appear brighter than the same mid-tone placed beside a very light one, which is how hierarchy emerges from nothing more than adjacency.\n\nThe choice of the two surrounds is deliberate and worth noting. Black and white are the extremes, so they produce the largest perceptual shift a screen can show; that makes this the clearest version of the effect, and it also means it is not the version you will meet most often. In a real interface, the surrounds are mid-tones and the shift is smaller, though still real. There is no third background option here, so a mid-grey comparison has to be set up elsewhere.\n\nWhat the tool does not provide is any measurement of the effect.\n\n- There is no way to sample the two circles, no calculation of how much lift is applied, and no indication of how large the shift is in any formal colour model — the point is that the shift is perceptual rather than numerical, since the underlying values are identical by construction.\n- It is also purely a demonstration of surrounds, not of the related effects that come from size, motion or contrast with adjacent edges.\n\nUsed as a quick check on a palette, it earns its place in a review. When a colour has been approved on one background and has to work on another, putting it through here shows whether it will still read the same way — and for any interface that mixes light and dark surfaces, that is a question worth answering with the eye rather than with the hex value. As a simultaneous contrast visualizer it does one thing, but it does it in the way the effect is best understood: two identical circles, two surrounds, and the difference your own eye supplies.",
    howTo: [
      { step: "Pick the colour you want to test with the field." },
      { step: "Compare the circle on the black panel with the circle on the white panel." },
      { step: "Judge how the appearance shifts, and whether the colour still works on both kinds of surface." },
    ],
    whenToUse:
      "Use this when a colour has to work on both light and dark surfaces, or when teaching why a palette looks different in context. Use the contrast checker when the question is legibility rather than appearance. For the neighbouring steps, see the {{color-wheel-theory-guide|color wheel theory guide}} and the {{bezold-effect-visualizer|bezold effect visualizer}}.",
    faqs: [
      {
        q: "Are the two circles actually the same colour?",
        a: "Yes — both are rendered from the single value you chose. The difference in appearance comes entirely from the surrounding panels.",
      },
      {
        q: "Why black and white specifically?",
        a: "Because they are the extremes, so they produce the largest perceptual shift a display can demonstrate. Real interfaces usually surround a colour with mid-tones, where the effect is smaller but still present.",
      },
      {
        q: "Can I use a grey background instead?",
        a: "Not on this page — the two panels are fixed at black and white. A mid-tone comparison would need to be set up in a design tool.",
      },
      {
        q: "Does it measure the effect?",
        a: "No. The shift is perceptual rather than numerical, and the underlying values are identical by construction, so there is nothing to measure — the comparison is the output.",
      },
      {
        q: "What does the simultaneous contrast visualizer not do?",
        a: "There is no way to sample the two circles, no calculation of how much lift is applied, and no indication of how large the shift is in any formal colour model — the point is that the shift is perceptual rather than numerical, since the underlying values are identical by construction. It is also purely a demonstration of",
      },
    ],
  },

  "split-complementary-palette-generator": {
    privacy: "Split-complementary calculations use the current input within the page. No palette is saved by this component; selecting Copy transfers only the chosen swatch’s HEX string to the clipboard.",
    keywords: [
      "split complementary palette generator",
    ],
    intro:
      "Generate a base and two hue partners at plus 150 and plus 210 degrees in OKLCH. The three displayed HEX values follow a fixed split-complementary rule.",
    content:
      "The split complementary palette generator explores the two sides of an opposite hue instead of returning the opposite itself. Its first swatch preserves your base, followed by a partner requested at a 150-degree rotation and another at 210 degrees. The exact 180-degree complement is absent. This gives three color directions to compare without pretending the tool has assigned background, text or accent roles for you.\n\nThe only parameter is Color, entered as a complete three- or six-digit HEX value or chosen through the small browser color control. The output changes as soon as the field accepts a value. You do not need to press Generate, and there is no split-angle slider on this page. Copy buttons belong to individual swatches. If you want to keep all three, copy and record their values before editing the base; the generator does not maintain a palette history.\n\nInternally, the tool converts the base to rounded OKLCH coordinates. Lightness L and chroma C are rounded to four decimal places, while hue h is rounded to one. It forms requested colors at h plus 150 degrees and h plus 210 degrees, wrapping each angle around 360. Both requests reuse L and C. The requested hues are 30 degrees to either side of h plus 180, but conversion back to sRGB HEX can change their measured coordinates.\n\nWorked example: type #FF0000 into Color. The tool’s own harmonyColors function with the split rule returns #FF0000, #00B48C and #0090FF. The red base has a rounded OKLCH hue of 29.2 degrees, so the two requested partner hues are 179.2 and 239.2 degrees. These outputs were checked with the current shared helper. They are not an HSL red-green-blue recipe, and the central opposite from the complementary page, #00A9DB for this input, is not included in the split output.\n\nRequested lightness and chroma are shared across the two rotations, but the resulting sRGB swatches need not have identical measured lightness or chroma. Saturated OKLCH requests can fall outside the sRGB gamut and have RGB channels clipped during HEX formatting. This may make one arm of the split look stronger or more saturated than the other. The tool provides no balancing step, gamut visualization or control for lowering chroma before conversion.\n\nDo not read the three positions as a light-to-dark scale. Their order follows the base and the two angular offsets, not luminance sorting. They can all be too bright or too close in contrast for text use. A neutral base can also yield little visible separation because rotating a nearly chromaless input has little effect. The page does not guarantee three distinct, accessible or equally prominent colors, and it performs no color-vision simulation on the result.\n\nA practical use is to compare two alternative accent directions around one chosen anchor. Copy each candidate and evaluate it against the actual surfaces in your design. You can choose one arm rather than using both; the output does not prescribe proportions. For labels or chart categories, retain distinctions beyond hue alone and check the final foreground/background pairs. A partially typed HEX code leaves the last valid trio in place with a field error, so confirm the complete base before treating the visible trio as new output. Functional CSS strings and alpha HEX are not accepted inputs here.",
    howTo: [
      { step: "Choose the anchor HEX in Color to produce the split trio immediately." },
      { step: "Read the first swatch as the base, then compare the plus-150-degree and plus-210-degree partners." },
      { step: "Copy either partner individually, or record all three before changing the anchor." },
    ],
    whenToUse:
      "This split is useful for comparing alternatives around an opposite hue. {{complementary-palette-generator|Complementary Palette Generator}} supplies only the direct opposite, while {{triadic-palette-generator|Triadic Palette Generator}} uses 120-degree spacing.",
    faqs: [
      {
        q: "Does the split-complementary trio contain the direct complement?",
        a: "The two generated positions use plus 150 and plus 210 degrees from the base, leaving the direct plus-180-degree position out.",
      },
      {
        q: "Which split partner is the second swatch?",
        a: "The second position is the plus-150-degree OKLCH request. The third is plus 210 degrees, after hue wrapping and conversion to HEX.",
      },
      {
        q: "Can I make the two split arms narrower on this page?",
        a: "The offsets are fixed. There is no control for changing the 30-degree distance on either side of the requested opposite hue.",
      },
      {
        q: "Why can one split partner look stronger than the other?",
        a: "Both start with the same requested lightness and chroma, but different hue directions can exceed sRGB differently. Channel clipping can change the final balance.",
      },
    ],
  },

  "subtractive-color-mixer": {
    keywords: [
      "subtractive color mixer",
      "mix pigments",
      "subtractive color mixing",
      "cyan and yellow make green",
      "pigment mixing calculator",
    ],
    intro:
      "The subtractive color mixer combines two pigment colors by multiplying their channels, so cyan and yellow produce green the way inks and filters behave.",
    content:
      "The subtractive color mixer takes two colours and returns what you get when you mix pigments, combined the way inks, filters and translucent layers combine. Each colour has its own field, and the mixed result appears beside them as a large swatch. The defaults are cyan and yellow, which is a deliberate choice: multiplied together they produce a pure green, which is the answer most people remember from school and the quickest proof that the tool is modelling the right thing.\n\n- The arithmetic is per-channel multiplication.\n- Each of the red, green and blue values is scaled by the corresponding value of the other colour and divided by the full range, which is equivalent to treating both colours as filters or translucent inks that each remove part of the spectrum and letting the two removals compound.\n- It is the same operation as the multiply blend mode in image editing, and it is the correct model for ideal subtractive primaries.\n- Cyan removes red, yellow removes blue, and layering them leaves green — which is exactly what the arithmetic returns.\n\nThat model explains why this differs so sharply from mixing the same two colours of light. The additive mixer in this domain adds channels and moves towards white; this one multiplies and moves towards black. Every pairing here produces something darker than either input, which is the signature behaviour of pigment — mixing paints never yields a brighter result than its brightest component, and past three or four colours almost everything heads for a muddy brown.\n\nWhat the tool does not model is the behaviour of real pigment, and it is worth being clear about the gap. Real inks and paints scatter light, contain impurities, and vary in particle size and transparency, so a physical cyan and yellow mixed in a jar produces a green that is duller and greener-yellow than the ideal multiplication predicts, and the outcome depends on the medium and the proportions. There is also no black channel here, so this is not a CMYK conversion — it is two-colour multiplication rather than a four-ink model, and printing work would need a proper profile-based conversion.\n\nWhere the ideal model is genuinely useful is in reasoning about overlays and filters rather than about paint. A translucent coloured panel over another colour, a multiply blend in a design tool, and a coloured gel over a light all behave the way this arithmetic describes, so the tool is a reliable predictor for those cases and an approximation for ink. It is also a compact way to answer the questions people actually ask about mixing: what does blue and yellow make, what happens when you layer these two tints, and why does mixing more than three colours always end up brown.\n\n- Limits: two colours at a time, no proportion control — the mixture is always equal parts, so a two-to-one blend has to be approximated by mixing a mid-tone first — no opacity, no black channel, and no output beyond the resulting hex value.\n- As a pigment mixing calculator for ideal primaries it is exact, and as a subtractive color mixing demonstration it makes the important contrast with additive mixing obvious in one glance: cyan and yellow make green here, and make a pale grey in the additive tool beside it.",
    howTo: [
      { step: "Set the two pigment colours, starting from the cyan and yellow default if you want to see the classic result." },
      { step: "Read the mixed swatch for the combined colour." },
      { step: "Copy the resulting hex value if you need it in a design file." },
    ],
    whenToUse:
      "Use this when reasoning about layered translucency, multiply blends or ideal subtractive primaries. Use an additive mixer for light, or a profile-based CMYK conversion when the target is print. The {{additive-color-mixer|additive mixer}} is the light-side opposite, and the {{cmyk-channel-mixer|CMYK channel mixer}} works the same subtractive idea through ink percentages.",
    faqs: [
      {
        q: "How is the mixture calculated?",
        a: "Each channel of one colour is multiplied by the corresponding channel of the other. It is the same operation as a multiply blend, and it models two ideal filters or translucent inks.",
      },
      {
        q: "Why does mixing always produce something darker?",
        a: "Because multiplication moves towards black — each colour removes part of the spectrum, and the removals compound. That is the defining behaviour of subtractive mixing.",
      },
      {
        q: "Does this match real paint?",
        a: "Approximately. Real pigments scatter light and contain impurities, so a physical cyan and yellow give a duller green than the ideal arithmetic predicts, and the result depends on the medium and proportions.",
      },
      {
        q: "Can I control the proportions?",
        a: "No — the mixture is always equal parts. For an uneven blend, approximate it by mixing a mid-tone first and combining that.",
      },
      {
        q: "Why does the result differ from mixing paint in real life?",
        a: "Because the arithmetic is an ideal per-channel multiplication rather than a model of pigment: real paints scatter, absorb unevenly and carry fillers that keep a mixture from going fully dark, so the tool is best read as the idealised version of the process rather than a prediction of a specific tube.",
      },
    ],
  },

  "sunset-palette-generator": {
    privacy: "Sunset generation computes a five-color list in the current page and does not retain previous rolls. Using Copy exports selected text to the clipboard rather than saving a palette in this component.",
    keywords: [
      "sunset palette generator",
    ],
    intro:
      "Sunset Palette Generator requests warm and magenta hue directions along a fixed lightness ladder. It outputs five HEX swatches and matching CSS variables rather than a gradient.",
    content:
      "The sunset palette generator uses hue requests 10, 30, 350, 50 and 320 degrees in OKLCH. Its five positions climb a requested lightness ramp from 0.55 to 0.78, while each color’s chroma is drawn within 0.15 to 0.22. This is a theme preset, not an analysis of the sky at a chosen place or time. There is no date, location, photograph or weather input behind the Sunset label.\n\nUse Regenerate to request a new variation. The button redraws chroma values for all five positions, updating both the swatches and CSS section. A Copy button on each swatch transfers that HEX; Copy below the CSS transfers all five declarations. The single-preset route hides the shared Preset selector. It offers no hue editor, lightness slider, palette-size control or base-color field, so it cannot be anchored to a particular orange or pink you supply.\n\nThe underlying buildPalette method assigns L as 0.55 plus 0.23 times i divided by 4. For positions 0 through 4, those levels are 0.55, 0.6075, 0.665, 0.7225 and 0.78. Chroma is 0.15 plus 0.07 times Math.random(). Each fixed hue combines with its assigned L and drawn C to form an OKLCH request, which is converted to a six-digit sRGB HEX value. No HSL interpolation or pixel sampling is involved.\n\nWorked example: controlling the five random draws to 0.5 yields chroma 0.185. Running the tool’s own buildPalette with the imported Sunset preset returns #C43058, #DB4938, #E35AA3, #FD7B16 and #EA8CFF. Its CSS contains --color-2: #DB4938; and --color-5: #EA8CFF; in their corresponding positions. These checked results are one controlled example; pressing Regenerate ordinarily chooses new draws, with no visible seed control for replaying that example.\n\nThe output is a list of colors rather than a painted gradient. Its CSS panel contains declarations --color-1 through --color-5 without a selector or background property. Wrap the declarations in the rule you intend to use. If you want the colors to blend across a surface, choose actual gradient stops and positions in a gradient generator. The order here follows the preset’s hue sequence and assigned lightness steps, not an automatic search for smooth RGB transitions.\n\nBecause the requests are fairly high in chroma, some may fall outside sRGB. HEX formatting clips channels instead of preserving every requested OKLCH coordinate. A final swatch can have a changed measured hue, lightness or chroma, and adjacent colors need not look evenly spaced. The page does not report clipping or offer a method to fit all five requests into gamut together. The final HEX values are the colors you can reproduce in ordinary CSS.\n\nSunset-inspired colors are not automatically readable on one another, and the generator does not choose text companions or test a contrast threshold. Check any foreground/background combination you select rather than inferring safety from a bright-looking preview. There is no lock, undo, saved roll or image export on this page. Copy useful values before regenerating; the CSS block can preserve the whole group externally, but the component itself will not recall the preceding palette.",
    howTo: [
      { step: "Review the initial Sunset swatches and CSS declarations." },
      { step: "Press Regenerate to change chroma across the fixed hue and lightness recipe." },
      { step: "Copy a color or the CSS list; use a separate gradient tool if you need a painted transition." },
    ],
    whenToUse:
      "Use Sunset for its fixed warm/magenta directions. {{linear-gradient-generator|Linear Gradient Generator}} can build a gradient from chosen colors, and {{ocean-beach-palette-generator|Ocean & Beach Palette Generator}} provides a different themed sequence.",
    faqs: [
      {
        q: "Does Sunset generate a time-specific sky palette?",
        a: "It uses fixed hue angles and lightness levels with random chroma. There are no location, date or weather controls.",
      },
      {
        q: "What chroma does the checked Sunset example use?",
        a: "Controlled draws of 0.5 request C 0.185, the midpoint of this preset’s 0.15 to 0.22 interval.",
      },
      {
        q: "Why is there no background gradient in Sunset’s CSS block?",
        a: "The generated block only declares --color-1 through --color-5. A selector and any gradient property must be supplied separately.",
      },
      {
        q: "Can I preserve a Sunset color while regenerating its neighbors?",
        a: "Regenerate replaces the five chroma draws together. The page has no swatch lock, so copy a keeper before generating again.",
      },
    ],
  },

  "tailwind-css-color-exporter": {
    privacy: "The custom scale and configuration text are calculated in the page from Color. Copy transfers text only; this exporter neither reads project configuration files nor writes them to disk.",
    keywords: [
      "tailwind css color exporter",
    ],
    intro:
      "Tailwind CSS Color Exporter turns one HEX base into a custom 50–950 configuration block. Copy exports the displayed CommonJS object, with its scale nested under brand.",
    content:
      "The tailwind css color exporter accepts one Color and builds eleven numbered shades in a configuration snippet. The output panel is labeled Tailwind config and contains Copy. Its colors are calculated by the local scale helper rather than retrieved from a framework’s official palette or the configuration of an existing project. The generated family name is fixed to brand, with no input for renaming it in this interface.\n\nEnter complete three- or six-digit HEX in Color or use the adjacent native chooser. The configuration updates automatically when the input commits; there is no Generate button. This route does not show the numbered color tiles of the separate palette generator, and there is no individual shade Copy button. Copy transfers the entire code block. The component has no project-file upload, configuration merge, version selector or downloadable file action.\n\nThe scale method converts the base to rounded OKLCH coordinates and retains its requested chroma and hue. It substitutes fixed lightness levels 0.97, 0.93, 0.85, 0.75, 0.65, 0.55, 0.47, 0.40, 0.32, 0.22 and 0.14 for labels 50 through 950. After sRGB HEX conversion, each label/value pair is inserted into theme.extend.colors.brand inside a module.exports object. The comment at the start names tailwind.config.js. Numeric shade keys are quoted strings in the emitted object.\n\nWorked example: Color #FF0000 produces a brand family containing 50 #ffa288, 100 #ff947b, 200 #ff7761, 300 #ff503e, 400 #ff1b13, 500 #e20000, 600 #c30000, 700 #a90000, 800 #8b0000, 900 #660000 and 950 #480000. Executing both tailwindShadesFor and the actual js expression confirms these strings and their nesting. The 500 value is recalculated at fixed L 0.55, so it is not the original red input.\n\nThis is a CommonJS configuration-shaped snippet, not a stylesheet containing CSS custom properties or a universal installer. The tool does not inspect whether your project uses a compatible configuration workflow. Review the destination format and merge the brand color family into the appropriate place yourself rather than blindly replacing an existing file. It provides no alternate ESM export, CSS-first theme syntax, semantic role mapping or dark-theme variant.\n\nHigh chroma at extreme lightness can request out-of-sRGB colors. HEX formatting clips channels, so light shades may remain surprisingly saturated and measured coordinates can differ from the requested scale. The exporter does not warn about gamut, reduce chroma across the family or calculate text contrast between shade labels. A number such as 500 is an index, not an accessibility claim or proof of a framework default value.\n\nThe Color field does not accept names, functional CSS strings or alpha HEX. Incomplete input leaves the last accepted configuration visible with an error. There is no stored export history, file overwrite or integration with your build system; copying only writes text to the clipboard. Preserve any existing theme keys when incorporating the result, and test the actual foreground/background combinations your application uses rather than assuming all generated shade pairs are readable.",
    howTo: [
      { step: "Set Color to the HEX base for a custom brand family." },
      { step: "Review the eleven generated values inside Tailwind config and check that the shown configuration format suits your project." },
      { step: "Press Copy and merge the relevant object into your own configuration." },
    ],
    whenToUse:
      "Use this route for a configuration-shaped export. {{tailwind-palette-generator|Tailwind Palette Generator}} displays the same custom shade calculations as tiles, while {{css-color-variables-generator|CSS Color Variables Generator}} emits a stylesheet rule with editable names.",
    faqs: [
      {
        q: "Is brand an editable name in the Tailwind exporter?",
        a: "The output family is fixed to brand. Rename it in the copied code if your project uses another key.",
      },
      {
        q: "Does the exporter merge with an uploaded configuration?",
        a: "There is no file input or merge operation. Copy supplies the displayed CommonJS snippet for manual integration.",
      },
      {
        q: "Are the generated red shades official Tailwind red values?",
        a: "They come from this tool’s OKLCH lightness recipe and are not an official named palette.",
      },
      {
        q: "Does this output cover every Tailwind configuration workflow?",
        a: "The page emits one CommonJS module.exports form and has no version or output-format selector. Confirm the consuming project’s requirements.",
      },
    ],
  },
};
