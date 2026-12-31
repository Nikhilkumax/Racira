import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 33 (manipulation + gradients + effects + css).
 *
 * Only tools whose logic is correct (audit verdict "Y") are authored here.
 * Tools flagged "P"/"N" in the functional audit are deliberately excluded.
 */
export const SEO_BATCH_33: Record<string, ToolSeo> = {
  "color-temperature-adjuster": {
    keywords: [
      "color temperature adjuster",
      "make color warmer or cooler",
      "shift color temperature",
      "warm up a color online",
    ],
    intro:
      "The color temperature adjuster shifts any color warmer or cooler by a controlled degree — nudging hue toward amber or blue while keeping the color recognisably itself.",
    content:
      "A color can be right in every coordinate and still wrong in temperature — the blue that reads cold next to a warm brand, the off-white that fights a sunset photograph. The color temperature adjuster fixes exactly that: set a color, move a slider, and the hue shifts toward warm amber or cool blue by controlled degrees while lightness and chroma hold steady. The result is the same color with its temperature turned — recognisably itself, one degree warmer or cooler.\n\n- The controlled part is what separates an adjuster from a repaint.\n- Because the shift walks the hue wheel in small steps, you can move by a whisper — the two-degree warm-up that makes a grey feel friendly — or by a stride, and every intermediate value is a legitimate color rather than a jump.\n- Lightness and chroma stay fixed throughout, so the adjustment changes only the question being asked: nothing about the color's weight or intensity moves while its warmth does.\n\nThe typical assignments: neutralising a palette whose members drifted apart in temperature — one pass with the adjuster and the greys agree again; warming a cold-feeling accent without abandoning it for a new hue; cooling a shadow color so it sits behind a warm subject without competing; and the endless white-balance theatre of landing an off-white that finally feels right against its neighbors. The temperature analyzer numbers the journey — check the Kelvin before and after — and the warm-to-cool shifter does the same job framed as direction of travel rather than degree.\n\nTemperature changes rarely happen in isolation. A warm gold on a marketing page usually needs a cooler companion for the functional interface, and a cool brand blue is often too clinical for a photography-led surface, so watching one swatch move while the relationship between the two stays visible is what keeps the decision honest. It is worth knowing how this differs from a saturation change, because the two are often confused. Desaturating makes a colour feel quieter and greyer; warming makes it feel nearer and more tactile, and the pair can be combined when a swatch needs to feel calmer and warmer at once. The direction to commit to is easier to judge against real content than on the swatch itself, since the surrounding surfaces tint the impression more than the isolated patch suggests. Dial one step at a time, apply it to the mock, and keep the version that reads as intended.\n\nKeeping a record of the original value matters as much as the new one, because a warm adjustment made for one surface can look overdone on the next, and stepping back a notch is usually cheaper than beginning the search again.\n\n- As a make color warmer or cooler instrument, the contract is one axis, finely controlled: shift color temperature without touching anything else.\n- For a warm up a color online task that keeps the original hue family intact — rather than reaching for a different color entirely — that narrow contract is precisely the tool for the job.",
    howTo: [
      { step: "Set the color whose temperature needs adjusting." },
      { step: "Move the slider toward warm or cool; the hue shifts in controlled steps, tone unchanged." },
      { step: "Stop when the temperature sits right against its neighbours, then copy the hex." },
    ],
    whenToUse:
      "Use this to nudge temperature while keeping everything else fixed. Use the temperature analyzer to measure before and after, the warm-to-cool shifter when you want the journey framed as direction, and the hue shift tool when any hue movement — not just warm-cool — is wanted. The {{warm-to-cool-color-shifter|warm-to-cool shifter}} frames the same shift as a flip between the two ends, and the {{hue-rotator|hue rotator}} exposes the rotation as a signed number.",
    faqs: [
      {
        q: "Does adjusting temperature change the color's lightness or vividness?",
        a: "No — the slider moves hue only, toward amber or blue. Lightness and chroma stay fixed, so weight and intensity are untouched.",
      },
      {
        q: "How large a shift is possible?",
        a: "The slider spans a controlled warm-to-cool range; small steps make subtle nudges, large steps approach a genuinely different color — the preview shows you when you have crossed the line.",
      },
      {
        q: "Can I adjust a neutral grey?",
        a: "Yes — that is a classic use. Greys pick up temperature from hue remnants; warming or cooling a near-neutral is how off-whites are tuned to sit with a palette.",
      },
      {
        q: "How is this different from hue shift?",
        a: "Hue shift moves around the whole wheel in any direction; this tool constrains movement to the warm-cool axis, which is usually the actual adjustment a temperature problem needs.",
      },
      {
        q: "Does the shift preserve lightness and saturation?",
        a: "Yes. The rotation happens in OKLCH, so hue is the axis that moves while lightness and chroma stay where they were — which is what keeps a temperature correction from turning into a different colour altogether.",
      },
    ],
  },

  "warm-to-cool-color-shifter": {
    keywords: [
      "warm to cool color shifter",
      "cool down a warm color",
      "shift color from warm to cool",
      "temperature flip tool",
    ],
    intro:
      "The warm-to-cool color shifter moves a color across the temperature divide — from its warm reading to a cool counterpart, or back — with the shift visible as you slide.",
    content:
      "Every warm color has a cool shadow-self: the coral that becomes a slate pink, the golden sand that becomes a grey-blue. The warm-to-cool color shifter walks a color across that divide — set the starting value, slide toward cool or toward warm, and watch the temperature flip happen in visible steps rather than as a jump between two unrelated colors.\n\n- The framing is the tool's identity.\n- The temperature adjuster treats warmth as a dial with a middle; this shifter treats it as a journey with two destinations — the question is not how warm but which side, and how far across.\n- That framing fits the assignments where temperature is binary: a brand palette that needs a cool variant of its warm anchor for a winter campaign; an interface whose sidebar must cool down behind content that stays warm; an illustration whose palette reads too fireside when the scene moved outdoors.\n- In each case the job is a shift color from warm to cool passage — recognisable origin, deliberate destination — and the slider's path guarantees continuity between the two.\n\nBecause the shift keeps lightness and chroma steady while the hue crosses the divide, the result inherits the original's weight and personality — a warm mid-tone arrives as a cool mid-tone, not as a washed-out blue or a darkened navy. That is what makes the output useful in systems: the cool counterpart slots into the same tonal slot the warm original occupied, and the palette keeps its structure while its temperature story changes.\n\nA temperature flip is one of the most useful single moves in palette work, because it changes mood without changing identity: the value stays in its place, the lightness stays where it was, and only the axis underneath rotates, which is why a set re-tempered this way still reads as the same family. That property makes a warm to cool color shifter useful for building a light and a dark register from one palette — warm the light side, cool the dark side, and the two look like deliberate siblings rather than two unrelated sets. Stepping through the sequence rather than jumping end to end is the other useful habit, since the intermediate values often suit surfaces better than either extreme: a slightly cooled mid tone can be exactly the neutral an interface was missing. Think of it as a temperature flip tool that also produces everything along the way, and the intermediate values become worth keeping rather than a byproduct of the journey.\n\n- As a cool down a warm color instrument — and the return trip too — the tool is one color, one axis, visible steps.\n- The temperature adjuster offers finer control around a fixed point; the analyzer numbers both ends of the journey; and for palettes needing the whole set shifted together, the member colors each take one pass through this shift color from warm to cool tool.\n\nRecord both ends of every journey, since a palette that documents its warm and cool variants is easier to extend later than one that only remembers its current state.",
    howTo: [
      { step: "Set the starting color on whichever side of the divide it lives." },
      { step: "Slide toward the opposite temperature; watch the hue cross in visible steps." },
      { step: "Stop when the cool (or warm) counterpart reads right, and copy the value." },
    ],
    whenToUse:
      "Use this when a color must cross the temperature divide deliberately — seasonal variants, campaign shifts, palette correction. Use the temperature adjuster for fine nudges near a fixed point, and the analyzer to verify the Kelvin before and after. The {{color-temperature-adjuster|temperature adjuster}} applies the same shift as a continuous correction, and the {{color-temperature-analyzer|temperature analyzer}} puts a Kelvin figure on where the result lands.",
    faqs: [
      {
        q: "Will the shifted color keep the original's weight?",
        a: "Yes — lightness and chroma are held while hue crosses the divide, so a warm mid-tone arrives as a cool mid-tone and slots into the same role.",
      },
      {
        q: "Can I shift only partway across?",
        a: "The slider is continuous — every intermediate temperature is available, so a half-crossed reading that leans cool without abandoning warmth is a valid stopping point.",
      },
      {
        q: "How is this different from the temperature adjuster?",
        a: "Same underlying axis, different framing: the adjuster nudges around a fixed point, this shifter frames the movement as a journey between the warm and cool destinations.",
      },
      {
        q: "Can I shift a whole palette at once?",
        a: "Run each member through individually — or for palette-level temperature work, the warm-cool analyzer first shows which members sit on which side.",
      },
      {
        q: "Does it keep the original value anywhere?",
        a: "No. The shift replaces the colour in place and there is no history or saved original, so record both ends of the journey by hand when the palette has to document its warm and cool versions.",
      },
    ],
  },

  "hsl-channel-adjuster": {
    privacy: "The HSL expression is converted within the page from three in-memory slider values. Its Copy action transfers the HEX result, and this component does not save a channel-history list.",
    keywords: [
      "hsl channel adjuster",
    ],
    intro:
      "HSL Channel Adjuster converts three slider values into a Result swatch. It uses HSL coordinates, which differ from the OKLCH calculations used by several palette generators.",
    content:
      "The hsl channel adjuster builds a solid color from Hue, Saturation and Lightness. The three printed slider labels show degrees for Hue and percentages for the other two coordinates. Result displays the converted HEX value with a Copy button. Initial settings are Hue 217 degrees, Saturation 91 percent and Lightness 60 percent. The page has no image input or source HEX field to initialize those channels from another color.\n\nMove Hue between 0 and 360 degrees and Saturation or Lightness between 0 and 100 percent. Each slider advances in integer steps. Its state changes independently, and the result updates immediately without an Apply or Generate button. The interface provides no direct numeric text boxes, saved preset list or Reset control. To reproduce a particular HSL combination, use the numbers printed beside the sliders rather than guessing from the swatch alone.\n\nThe component constructs an hsl(h, s%, l%) string from the current state and passes it to the shared toHex conversion helper. This uses the color library’s HSL parsing and sRGB conversion before formatting six-digit HEX. It does not apply an OKLCH hue rotation, preserve a separate base’s chroma or adjust RGB channel bytes directly. HSL lightness is a coordinate of this model rather than WCAG relative luminance or a physical light measurement.\n\nWorked example: set Hue to 120 degrees, Saturation to 100 percent and Lightness to 50 percent. Running the same conversion expression gives #00FF00. At those settings, changing Saturation to zero yields a neutral gray rather than retaining a visible green hue. Setting Lightness to zero yields black regardless of hue and saturation, while 100 percent lightness yields white. These endpoint behaviors explain why changing Hue may appear to do nothing at some other channel settings.\n\nHue wraps around the circle: the 0-degree and 360-degree endpoints represent the same red direction when saturation and lightness permit it to be visible. There is no shortest-path animation or hue-history trail between selections. Equal degree changes also need not produce equal perceived color differences. If you compare this tool with an OKLCH-based palette, matching the numerical hue angle alone does not establish a matching color because the coordinate systems and other parameters differ.\n\nThe Result uses opaque HEX. It does not expose the generated hsl() expression as a separate copyable code row or include transparency. The text label may show uppercase while the internal formatted string is lowercase; those HEX letter cases describe the same bytes. Copy transfers the result string rather than the three-channel settings or a stylesheet declaration. There is no combined export of the slider values.\n\nHSL saturation is not a contrast guarantee, and raising HSL lightness does not certify that text is readable on a chosen surface. The page does not accept a background or compute AA/AAA results. Check the actual HEX pair when the color will carry text, an icon or a state distinction. Current settings are held only as working component state, with no saved adjustment history. Record the triplet or copy the HEX before experimenting further when reproducibility is important.",
    howTo: [
      { step: "Set Hue in degrees and Saturation and Lightness as percentages." },
      { step: "Inspect Result, using the printed channel values to reproduce the color." },
      { step: "Copy the final HEX from the Result swatch." },
    ],
    whenToUse:
      "Use HSL when those three coordinates are the input you want to control. {{rgb-channel-adjuster|RGB Channel Adjuster}} exposes byte channels, and {{oklch-color-playground|OKLCH Color Playground}} explores a different lightness/chroma/hue model.",
    faqs: [
      {
        q: "Why does Hue have no visible effect at zero Saturation?",
        a: "Zero saturation produces neutral gray at the selected lightness, so there is no visible hue distinction to rotate.",
      },
      {
        q: "Are Hue 0 and Hue 360 different colors?",
        a: "They are the same circular hue direction with the same saturation and lightness. Both endpoints are available on the slider.",
      },
      {
        q: "Is the Lightness percentage a WCAG luminance value?",
        a: "HSL lightness is a different coordinate. Use a luminance calculator when you need the WCAG linear-sRGB quantity.",
      },
      {
        q: "Can I copy the HSL expression from a code panel here?",
        a: "The component shows a HEX Result swatch only. Its internal hsl() expression is not a separate displayed code output.",
      },
    ],
  },

  "opacity-layering-calculator": {
    keywords: [
      "opacity layering calculator",
      "stack semi-transparent colors",
      "rgba overlay result",
      "alpha blending calculator",
    ],
    intro:
      "The opacity layering calculator computes what a semi-transparent color becomes over a background — the solid result of alpha blending, shown as a swatch and as ready-to-paste CSS.",
    content:
      "A 50% blue over white is not blue — it is the pale sky color that blue-at-half-strength produces on that particular background, and it is a different color over every other background. The opacity layering calculator does that arithmetic for you: set the background, set the foreground with its opacity, and see the solid color the stack actually renders — as a swatch, and as the flattened hex or eight-digit CSS value you can paste in place of the transparency.\n\nThe value of computing stack semi-transparent colors explicitly is that alpha is a relationship, not a property. The same rgba overlay produces different results on white, on black, on the brand orange — which is why translucency chosen in isolation so often surprises on the page. Flattening the stack answers the real questions: what does this scrim do to the photo behind it, what solid color is this glass panel equivalent to, does the tooltip background stay legible over both the light and dark sections it will float across. The blended swatch shows the truth; the CSS output lets you bake it in when the transparency's flexibility is not needed.\n\n- The tool's blend is the standard source-over compositing the browser itself uses — foreground mixed over background weighted by alpha — so what you see is what the page will paint, not an approximation.\n- The slider spans the full 0-to-100 range, the preview updates live, and the resulting color's hex is copy-ready for stylesheets that would rather own a solid value than manage an alpha dependency.\n\nCompositing arithmetic is the reason opacity surprises people. A fifty per cent black over white does not land halfway to a neutral grey of the same perceived weight; it lands at a specific value that then behaves differently again when the surface behind it changes. Stacking makes this worse, because the order of layers matters as much as their values: two overlays applied in one sequence give a different result from the same two applied in the other. Those are the cases that break a design system quietly, when a translucent surface takes on the wrong tint over a photograph and nobody can say which layer was responsible. Reading the blended value directly removes the guesswork and turns a composition question into a palette question: once the flattened result is known, the surface either works with the text colour or it does not. Check the flattened value first, then the stack behind it.\n\n- As an alpha blending calculator it is deliberately a two-layer instrument: one background, one foreground, one result.\n- Chains of translucency can be flattened iteratively — compute the inner pair, use the result as the next background — and for overlays on images specifically, the overlay generator previews blend modes that go beyond plain transparency.\n- For the honest question of what rgba overlay result a stack produces, though, this is the ground truth.\n\nKeep the flattened values with the palette: a translucent surface that has been checked once does not need checking again on every new screen, and the recorded value settles the next argument before it starts.",
    howTo: [
      { step: "Set the background color the layer sits on." },
      { step: "Set the foreground color and its opacity percentage." },
      { step: "Copy the flattened result — as a swatch hex or as ready CSS." },
    ],
    whenToUse:
      "Use this to know what a translucent stack really renders as — scrims, glass panels, floating surfaces. Use the overlay generator for image overlays with blend modes, the frosted glass generator for backdrop-filter treatments, and the color on background preview for opaque pairs. The {{opacity-calculator|opacity calculator}} produces the same flattened value with an explicit alpha notation, and the {{overlay-color-generator|overlay color generator}} handles overlays that use blend modes rather than plain alpha.",
    faqs: [
      {
        q: "Why does the same rgba look different on different backgrounds?",
        a: "Alpha blending is a relationship: the foreground mixes with whatever is behind it. The same translucent layer flattens to different solids on white, black or brand colors — which is exactly what the calculator shows.",
      },
      {
        q: "Is the result what the browser will actually paint?",
        a: "Yes — the tool uses the same source-over compositing browsers use, so the swatch is the true rendered result, not an estimate.",
      },
      {
        q: "Can it flatten three or more layers at once?",
        a: "Not in one pass, but iteratively: compute the bottom pair, then use the flattened result as the next layer's background.",
      },
      {
        q: "Why would I bake the flattened value instead of keeping the alpha?",
        a: "Keep alpha when the layer must adapt to changing backgrounds; bake the solid when the background is fixed and you want one fewer moving part in the stylesheet.",
      },
      {
        q: "Why does the same overlay look different on another background?",
        a: "Because alpha is a relationship rather than a property: a fifty per cent blue over white renders as a pale sky, and the identical declaration over black or over a brand orange renders as two other colours. The tool flattens the pair you set, so each background has to be computed separately.",
      },
    ],
  },

  "color-monochromatic-finder": {
    keywords: [
      "color monochromatic finder",
      "monochromatic palette from one color",
      "single hue color scheme",
      "one color palette generator",
    ],
    intro:
      "The color monochromatic finder derives a five-step palette from one color — the same hue throughout, lightness doing all the work — for the cleanest scheme color theory offers.",
    content:
      "Monochromatic is the scheme with one rule and no exceptions: take a single hue and vary nothing but its lightness. The color monochromatic finder applies that rule from any base — set a color, and the tool returns the five-step family: two darker steps, the original, two lighter, each the same hue and chroma as the base, separated by even lightness intervals. It is the one color palette generator whose output is guaranteed to cohere, because coherence is not designed but inherited.\n\n- The guarantee is the scheme's power.\n- Every swatch shares the base's temperature, personality and association; nothing in the set can clash, because nothing in the set is different except its weight.\n- That makes monochromatic the safest strong statement in design — a brand color expressed as a whole system, a moody photograph's palette formalised, an interface that wants its accent color to be the architecture.\n- The even steps are what make it functional as well as safe: equal lightness intervals mean the family distributes cleanly across surface, border, text and accent roles without one step crowding another.\n\n- The scheme's known limitation is the mirror of its strength: with hue fixed, all hierarchy is tonal, and low-chroma bases can drift toward grey at the extremes.\n- The remedies are the standard ones — verify text-carrying pairs with the contrast checker, extend the ramp with the shades and tints tools when five steps are not enough, and if the family feels flat, the saturation adjusters can give the whole register a nudge without breaking the single-hue promise.\n\nOne hue carried through every value is the most reliable palette there is and the hardest to make interesting, and the finder's value is that it makes the constraint explicit. With a single hue as the only variable, hierarchy has to come from lightness and area alone, so a monochromatic interface lives or dies on how well its ladder is spaced and how honestly its surfaces are separated. The upside is that nothing fights: there is no harmony to get wrong, no second hue to tune against a brand colour, and the palette survives translation into print, greyscale, dark mode and a mediocre projector without losing its structure. Product work that has to be legible under every condition benefits most, because a single-hue set carries text, buttons, states and charts while the eye is never asked to interpret a hue it has not seen before.\n\nAs a source of a monochromatic palette from one color, the finder sits between the raw expansion of the single-color-to-full-palette tool — same construction, different framing — and the harmony generators that introduce second hues. When the brief calls for a single hue color scheme with zero risk and maximum identity, this is the scheme and this is the tool.\n\nExtend the ladder with the tints and shades tools when a surface needs a step the ramp does not carry, and check the extremes against the text that will sit on them, since a single-hue palette has no second colour to fall back on when contrast fails.",
    howTo: [
      { step: "Set the base color whose family you want." },
      { step: "Read the five-step ramp — same hue throughout, even lightness steps." },
      { step: "Assign roles by lightness, verifying text pairs with the contrast checker." },
    ],
    whenToUse:
      "Use this for a single-hue system built from a color you must keep. Use the shades and tints tools to extend the ramp, the single-color-to-full-palette tool for the same idea framed as expansion, and the harmony generators when a second hue becomes welcome. The {{color-shades-generator|shade generator}} and {{color-tints-generator|tint generator}} extend the same ladder in one direction each, and the {{color-tones-generator|tone generator}} drains chroma instead of moving lightness.",
    faqs: [
      {
        q: "Does monochromatic mean shades of grey?",
        a: "No — it means one hue at varied lightness. A monochromatic blue palette spans navy to powder blue, all the same hue; only an achromatic scheme is grey.",
      },
      {
        q: "Why do the light steps look washed out on low-chroma colors?",
        a: "Chroma is inherited from the base, and pale colors amplify softness. If the top end needs presence, raise chroma deliberately — or choose a more saturated base.",
      },
      {
        q: "How is this different from the tints and shades tools?",
        a: "Same underlying ramp; this tool presents the complete five-step family at once as a scheme, while those generate one direction — darker or lighter — at your chosen step count.",
      },
      {
        q: "Can the scheme carry all text roles?",
        a: "Usually yes — the ramp's lightness span typically includes a passing text pair. Verify the specific pair with the contrast checker before committing.",
      },
      {
        q: "How many swatches come back, and which is the base?",
        a: "Five: the base in the middle with lightness steps of plus and minus fifteen and thirty percent either side, clamped where the range runs out. Hue and chroma are held, so every swatch shares the base's temperature.",
      },
    ],
  },

  "linear-gradient-generator": {
    privacy: "The linear builder keeps its stop list and angle in page state. Its random added colors are generated locally; Copy writes the current CSS declaration without saving a gradient history.",
    keywords: [
      "linear gradient generator",
    ],
    intro:
      "Linear Gradient Generator builds a CSS background from ordered color stops and an angle. Its preview and copied declaration follow the current stop list.",
    content:
      "The linear gradient generator creates a CSS linear-gradient value from an ordered set of stops. Each row has a field labeled Stop followed by its number and a Position percentage slider. Angle controls the direction, and the CSS section shows a background declaration with Copy. This route uses the shared gradient builder’s CSS mode, so it does not display the SVG, canvas-code or PNG-download options exposed by other routes.\n\nBegin by setting Stop 1 and Stop 2 to complete three- or six-digit HEX colors, using either their text fields or native choosers. Position ranges from 0 to 100 percent. Move Angle from 0 through 360 degrees to rotate the direction. The preview updates with accepted changes without a Generate action. Add stop appends a random HEX color at 50 percent; when more than two stops exist, Remove is available for the individual rows.\n\nThe builder serializes each stop as its color string followed by its percentage, joins the ordered entries with commas, and wraps them in linear-gradient(angledeg, stops). Its CSS output prefixes background: and adds a semicolon. This operation constructs browser CSS rather than calculating a raster image’s intermediate pixels itself. It does not specify an alternate interpolation space, generate accessibility results or convert the colors into a coordinated palette before joining them.\n\nWorked example: set Stop 1 to #FF0000 at Position 0%, Stop 2 to #0000FF at Position 100%, and Angle to 90 degrees. Executing the actual gradientCSS function returns linear-gradient(90deg, #FF0000 0%, #0000FF 100%). The copied declaration is background: linear-gradient(90deg, #FF0000 0%, #0000FF 100%);. CSS’s 90-degree direction runs toward the right, so this is a red-to-blue horizontal example, not a two-color solid mix.\n\nThe source preserves row order and does not sort stops when you move their positions. Out-of-order percentages are therefore handed to the browser as written, where CSS stop-fixup rules determine the rendered result. Equal positions can form abrupt transitions rather than smooth blends. Adding a stop at 50 percent may place that percentage after a row currently at 100 percent; reorder positions deliberately if you want a conventional ascending sequence.\n\nThe tool retains at least two stop rows by showing removal only above that count. There is no drag-to-reorder list, position text input, repeating-gradient switch or transparent color field. Colors accept opaque HEX rather than rgb(), named colors or alpha HEX. An incomplete stop draft retains its previous accepted color while the error is visible. The native chooser’s exact interaction depends on the browser, but the serialized CSS always uses the current accepted stop values.\n\nCopy transfers the declaration without a selector, so paste it into the CSS rule for the intended element. The visible preview’s dimensions do not establish a downloaded image size, and this page has no image-download button. A gradient also needs its own text/readability review: two endpoint colors do not certify contrast at every position along the blend. There is no stored gradient history, undo stack or shared URL encoding the stop list; save the CSS before replacing settings when you need the exact result later.",
    howTo: [
      { step: "Set the HEX values and Position percentages for the numbered stops." },
      { step: "Adjust Angle, using Add stop or Remove when needed and keeping row order in mind." },
      { step: "Press Copy in CSS to obtain the background declaration for your own selector." },
    ],
    whenToUse:
      "Use the linear builder for a direction across a surface. {{radial-gradient-generator|Radial Gradient Generator}} uses a centered circle instead, and {{conic-gradient-generator|Conic Gradient Generator}} arranges colors around an angle.",
    faqs: [
      {
        q: "Does Linear Gradient Generator sort percentage stops automatically?",
        a: "The serialization preserves row order. Moving a stop past another percentage does not reorder its row.",
      },
      {
        q: "Where is a newly added linear stop positioned?",
        a: "Add stop appends a random color with Position 50%. Check the full row sequence afterward because it may follow an existing 100% stop.",
      },
      {
        q: "Can I download a PNG from this linear route?",
        a: "This route renders CSS output with Copy. It does not expose the shared builder’s separate PNG download mode.",
      },
      {
        q: "Does copying linear CSS include an element selector?",
        a: "It copies a background declaration only. Place that declaration inside the rule for the element you intend to style.",
      },
    ],
  },

  "hard-stop-gradient-generator": {
    keywords: [
      "hard stop gradient generator",
      "sharp gradient boundaries",
      "stripe gradient css",
      "no blend gradient tool",
    ],
    intro:
      "The hard-stop gradient generator builds gradients whose stops touch — sharp boundaries instead of blends — for stripes, segments and stepped fills in pure CSS.",
    content:
      "Most gradients exist to blend; the hard-stop gradient exists to refuse. When two stops share a position, the gradient produces no transition at all — an instant switch from one color to the next — and that refusal is the raw material of CSS stripes, segmented progress bars, stepped backgrounds and the crisp color-block effects that blends cannot make. The hard-stop gradient generator builds those: set the colors, set the boundary positions, and the preview shows the sharp-edged result with the CSS ready to copy.\n\n- The technique inverts normal gradient intuition: an ordinary two-stop gradient blends across the whole span, while placing both stops at 50% compresses the transition to zero width and turns a gradient into a boundary.\n- Add more touching pairs and the result is a stripe pattern — as many bands as the stops define, every edge crisp at any resolution because it is vector geometry rather than drawn pixels.\n- That is what makes a stripe gradient css approach better than sliced background images: it scales, it needs no assets, and the bands stay editable as colours and percentages.\n\n- Every stop's colour and position are set independently, so a three-stripe flag, a segmented meter or a stepped heat scale is a matter of pairing stops correctly — two per boundary, adjacent stops sharing a position.\n- The preview does the checking: touching stops that are off by a fraction render as a visible hairline of blend rather than a crisp edge.\n- Reading the finished declaration back is how the pattern gets recorded, because the stop positions are the part that has to be reproduced at another size.\n\nHard stops are the cheapest way to get several flat colours out of a single background, and they are used far less often than they deserve. Because a hard stop creates an edge rather than a blend, the technique replaces extra elements: a three-tone backdrop becomes one declaration, a striped pattern becomes one property, a progress track becomes a set of proportional bands. It is also the most predictable member of the gradient family, since nothing between the stops is interpolated and therefore nothing can band, and every value is exactly the value written. Keeping the stops on a scale — at ten, forty and one hundred per cent, say — turns the technique into something a reader can decode, because the proportions then mean something rather than reflecting a drag that happened once. Used that way, a hard stop gradient generator produces structure: dividers, gauges and backgrounds in which the boundaries are the design.\n\nAs a sharp gradient boundaries instrument, it is the specialist in the gradient family — the no blend gradient tool for when the brief says crisp. For genuine blends, the linear and multi-stop builders are the right instruments; for repeating stripe patterns specifically, CSS repeating gradients extend the same trick, and the previewer can verify those values too.\n\nRecord the stop percentages with the palette, because a pattern assembled from guessed positions is hard to reproduce at another size, while one built on a scale adapts simply by rescaling the numbers.",
    howTo: [
      { step: "Set each band's color as a stop." },
      { step: "Pair stops at shared positions so each boundary has zero width — the preview shows crisp edges." },
      { step: "Copy the CSS; the stripes are vector-sharp at any size." },
    ],
    whenToUse:
      "Use this for stripes, segments and stepped fills that must not blend. Use the multi-stop builder for genuine blends with interior positions, the linear generator for simple two-color washes, and the previewer to fine-tune hand-written values. When the structure comes first and the blending second, the {{gradient-color-stop-editor|gradient color stop editor}} works the same boundaries on a fixed horizontal axis, and if the bands should actually melt into each other, the {{multi-stop-gradient-builder|multi-stop gradient builder}} is the general form.",
    faqs: [
      {
        q: "How do I make a boundary perfectly sharp?",
        a: "Give the two colors meeting at the boundary the same stop position — the transition width becomes zero. The preview shows a hairline if the positions are even slightly apart.",
      },
      {
        q: "Do hard-stop stripes scale without blurring?",
        a: "Yes — they are vector geometry computed by the browser at display resolution, so edges stay crisp at any size, unlike sliced background images.",
      },
      {
        q: "Can the stripes repeat?",
        a: "The tool builds one explicit sequence; CSS repeating-linear-gradient extends the same construction for wallpaper-style repetition — the gradient previewer verifies those values.",
      },
      {
        q: "Why does my stripe show a faint blend line?",
        a: "The paired stops are not exactly equal — a fraction of a percent apart leaves a hairline of transition. Nudge the positions to match and the line disappears.",
      },
      {
        q: "How many stops does one crisp band need?",
        a: "Two per boundary, so a two-colour split comes to four entries — the first band's colour at 0% and again at 50%, the second band's colour at 50% and again at 100%. Every stop is written out explicitly in the declaration, so the stop count grows twice as fast as the number of stripes.",
      },
    ],
  },

  "text-shadow-color-tool": {
    keywords: [
      "text shadow color tool",
      "css text shadow generator",
      "design text shadow color",
      "glow and drop shadow for text",
    ],
    intro:
      "The text shadow color tool composes CSS text-shadows with a chosen color and geometry — offsets, blur and spread against a live preview of real rendered text.",
    content:
      "- A text shadow is four numbers and a color, and every one of them changes the personality of the type: the offset decides whether the shadow reads as depth or as a duplicate, the blur decides between crisp echo and soft glow, and the color decides everything about mood.\n- The text shadow color tool puts all four decisions on sliders with a live preview of actual rendered text — set the shadow color, drag the geometry, and the CSS updates beneath the sample.\n\nThe color deserves its place on the slider panel rather than being an afterthought, because shadow color is the difference between the technique's two great uses. A black or near-black shadow at low blur is the drop shadow — anchoring type to its surface, the classic print-derived depth cue. A saturated or lighter-than-text color at high blur is the glow — neon signage, title screens, the emphasis effect that made text-shadow famous. Between them sit the colored soft shadows of modern UI, where a tinted shadow (the surface's hue, darkened) reads more natural than plain black. The tool serves all three because the color field serves all three: any value, any blur, any offset.\n\n- The live preview does the quiet work of keeping the numbers honest.\n- Text shadows are notorious for looking different in the stylesheet than imagined — offsets that read as misprints, blurs that smear rather than glow — and watching real text update as each slider moves closes that gap.\n- The generated CSS is the browser's own syntax, offset-x, offset-y, blur, spread and color in order, copy-ready for any rule.\n\nText shadow does more work than most typography discussions admit. A short offset in a near-background colour is what makes type sit on a photograph without a scrim; a very soft, very light halo is what lets a heading survive over a busy image; a wide coloured glow is what makes an accent feel lit rather than printed. Those are three different jobs and they want three different settings, which is why the geometry and the colour deserve to be tuned together rather than borrowed from a preset. The usual mistakes are geometric as well: an offset larger than the stroke width reads as a duplicate rather than a shadow, a halo with too much opacity turns into a smudge, and a shadow applied to small type simply thickens it into mud. Judging the result at the size the type will actually ship at — rather than zoomed to a comfortable preview — is what keeps glow and drop shadow for text honest.\n\nAs a css text shadow generator it covers the shadow's geometry and color completely; what it deliberately does not touch is the box-shadow world of cards and panels — the shadow and border generators handle those. For the typography-specific question — design text shadow color and geometry until the type sits right — this is the focused instrument.\n\nKeep the shadow colour inside the palette and it reads as depth rather than as an unplanned second type colour, which is usually what separates a deliberate treatment from a default one.",
    howTo: [
      { step: "Choose the shadow color — dark for depth, saturated or light for glow." },
      { step: "Set the X and Y offsets, blur and spread on their sliders against the live text preview." },
      { step: "Copy the generated text-shadow declaration into your stylesheet." },
    ],
    whenToUse:
      "Use this for shadow effects on text specifically — depth, glow, tinted soft shadows. Use the box-shadow generator for panels and cards, the border generator for outlines, and the overlay generator when the effect belongs to an image rather than type. For a shadow that has to belong to a whole surface rather than to a word, the {{box-shadow-color-tool|box shadow color tool}} is the matching tool, and a glow that needs to be judged against the surface behind it is what the {{color-overlay-generator|color overlay generator}} previews.",
    faqs: [
      {
        q: "What color should a natural drop shadow be?",
        a: "Usually a darker version of the surface color rather than pure black — it reads as ambient depth. Pick the surface's hue, darken it, and keep the blur moderate.",
      },
      {
        q: "How do I make a neon glow?",
        a: "A saturated color matching or lighter than the text, zero or near-zero offsets, and a generous blur — optionally layered, which the CSS output supports with comma-separated shadows.",
      },
      {
        q: "Why does my shadow look like a misplaced copy of the text?",
        a: "The offsets are too large for the blur — a crisp duplicate rather than a shadow. Increase blur or reduce offsets until the echo merges into depth.",
      },
      {
        q: "Does spread work on text shadows?",
        a: "Spread is part of the modern syntax this tool outputs, though support varies by browser for text specifically — the preview reflects your environment.",
      },
      {
        q: "Can the shadow be animated or transitioned?",
        a: "Yes — text-shadow is an animatable property, so the copied value can be transitioned on hover or focus like any other. The tool stops at the value itself, so the state change lives in your own rule.",
      },
    ],
  },

  "overlay-color-generator": {
    privacy: "The source is displayed through a browser object URL, and overlay settings become local CSS styles. This preview has no image-upload request or export operation, and it does not save a collection of overlay settings.",
    keywords: [
      "overlay color generator",
    ],
    intro:
      "Overlay Color Generator places a CSS color layer above an uploaded image. Overlay, Opacity and Blend mode control that layer independently of the original file.",
    content:
      "The overlay color generator previews a colored layer over a supplied image. After a file is loaded, its controls are Overlay, Opacity and Blend mode, with Replace image for changing the source. The layer is implemented as a positioned element over the displayed image, using a background color, an opacity fraction and mix-blend-mode. It is a CSS preview rather than a canvas recoloring operation that rewrites the source image’s pixels.\n\nChoose an image through Drop an image here, or click to upload. The dropzone checks image type and decodability and takes the first file. Once visible, set Overlay with a complete three- or six-digit HEX or the native color square. Opacity ranges from 0 to 100 percent. The blend selector starts at multiply and offers multiply, screen, overlay, darken, lighten, color-dodge, color-burn, difference, exclusion, hue, saturation, color and luminosity.\n\nThe component passes the selected HEX to the layer’s background style. It divides the Opacity number by 100 for the CSS opacity value and uses the selected mode directly as mixBlendMode. The source image is displayed underneath from a browser object URL. There is no separate calculation of a final single HEX for a multicolor image and no step that encodes a flattened processed image for export.\n\nWorked example: load a decodable image, choose Overlay #FF0000, set Opacity to 40 percent and leave Blend mode at multiply. Executing the actual style expression produces background #FF0000, opacity 0.4 and mixBlendMode multiply on the overlay element. Those are the checked output properties applied over the image. The visible result depends on the source pixels and blend rendering; the tool does not report a numerical image-wide output color.\n\nOpacity zero makes that layer transparent, while 100 percent applies its selected blend contribution fully. The blend choice still matters: a fully opaque multiply layer is not equivalent to simply replacing every image pixel with its solid HEX. The selector does not include a normal mode, and the tool supplies no custom blend equation editor. Do not interpret the Opacity setting as an editable alpha channel in the original image file.\n\nThis route has no CSS code panel, Copy button, download action, screenshot export or processed-file output. Replace image changes the source file while leaving the component’s overlay settings available for the next preview. It provides no crop, zoom or region mask. Its object URL is created from the selected local file and revoked when replaced or when the relevant effect is cleaned up, rather than being a publicly shareable image URL.\n\nAn image overlay can change text readability or obscure details differently in different parts of a picture. The tool does not evaluate contrast, assign a safe text color or check color-vision distinctions. Inspect the actual use context rather than treating one blend mode as universally suitable. Invalid Overlay drafts preserve the preceding accepted HEX with a warning. There is no saved overlay collection or undo history, so record the color, percentage and mode manually when you need to reproduce a configuration outside this preview.",
    howTo: [
      { step: "Upload the image you want to preview under a color layer." },
      { step: "Set Overlay, Opacity and Blend mode while inspecting the image." },
      { step: "Record those settings manually or choose Replace image; this route has no export control." },
    ],
    whenToUse:
      "Use this layered preview for CSS blend exploration. {{duotone-generator|Duotone Generator}} rewrites a canvas with shadow/highlight colors, while {{image-recolor-tool|Image Recolor Tool}} applies a luminance-based tint.",
    faqs: [
      {
        q: "Where is the overlay download or Copy button?",
        a: "This component exposes a preview and Replace image only. It has no processed-image download or CSS-copy panel.",
      },
      {
        q: "Does 100% opacity replace every pixel with the Overlay HEX?",
        a: "Blend mode remains active at full opacity. The result can still depend on the source pixels rather than becoming a plain solid fill.",
      },
      {
        q: "Is normal blending available in the overlay selector?",
        a: "The exposed list begins with multiply and includes named blend modes, but it does not include normal.",
      },
      {
        q: "Does changing Overlay modify the original image file?",
        a: "The component displays a CSS layer above the source. It does not rewrite or save the original file’s pixel data.",
      },
    ],
  },

  "frosted-glass-generator": {
    keywords: [
      "frosted glass generator",
      "glassmorphism css generator",
      "backdrop blur generator",
      "frosted glass effect css",
    ],
    intro:
      "The frosted glass generator composes the glassmorphism recipe — translucent tint, backdrop blur and edge highlight — over any backdrop, with the CSS ready to copy.",
    content:
      "Frosted glass is a recipe with four ingredients, and getting any one wrong collapses the illusion: a translucent tint, a backdrop blur, a hairline highlight along the edge, and a colorful backdrop worth looking through. The frosted glass generator assembles all four — pick the glass tint and its opacity, set the blur radius, choose a backdrop color to preview against — and renders the panel live above the generated CSS. It is a glassmorphism css generator that treats the effect as the system it is.\n\nThe tint and the blur are the load-bearing pair. The tint's opacity decides how much of the backdrop survives — too little and the panel is a plain colored card, too much and the blur has nothing to soften; the blur radius decides how transformed what survives becomes. Between them sits the effect's signature: content-colored fog, the backdrop's shapes readable as soft light behind the surface. The hairline highlight — a translucent white border — is the detail that sells it, catching a simulated rim of light the way real glass does. The tool sets all three together because tuning any alone misleads; the preview is the arbiter of the combination.\n\n- Backdrop-filter is GPU work, and panels full of it cost frames on modest hardware — one effect per surface, not a wall of glass.\n- The effect needs something behind it: frosted glass over a flat background is invisible, which is why the preview works against a chosen backdrop colour.\n- In real deployments that means imagery or a gradient underneath, and the radius is absolute rather than proportional — a blur that reads as glass across a hero is noticeably heavier on a small card and usually wants dialling back.\n- The test that matters is the real backdrop: glass tuned against a placeholder often reads as invisible or milky once the actual image is behind it.\n\n- Frosted glass is a stack rather than a single property: a backdrop blur supplies the diffusion, a translucent background tint supplies the tone and the sense of depth, and a low-opacity border supplies the edge.\n- An inner highlight or shadow supplies the impression of thickness, which is what separates glass from a flat translucent layer.\n- Change any one of them and the character changes — more blur reads as opaque, less reads as a dirty window, and an over-saturated tint turns the panel into a colour filter over the content beneath.\n- The preview matters for the same reason: the effect only exists relative to its backdrop, so it has to be tested over the actual hero image at the actual scroll position.\n\nAs a backdrop blur generator it is the focused instrument for the frosted glass effect css question: a translucent blur generator that assembles the whole recipe, previews it honestly against a real backdrop, and hands over the CSS — tint, blur, border and all — in one copy.\n\nKeep the recipe short enough to repeat elsewhere in the interface, because a glass panel that appears once reads as a decoration while the same panel used for navigation, cards and modals reads as a material, and that consistency is what makes the effect feel intentional.",
    howTo: [
      { step: "Choose the glass tint color and its opacity." },
      { step: "Set the blur radius and preview the panel against the chosen backdrop color." },
      { step: "Copy the CSS — tint, backdrop-filter, highlight border and radius included." },
    ],
    whenToUse:
      "Use this for glass panels over colorful backdrops — heroes, modals, floating cards. Use the overlay generator for tint-only scrims, the shadow color tool for the drop shadow beneath the glass, and the opacity calculator to flatten the tint to a solid when blur is dropped. When only the two filter numbers need tuning rather than the whole panel recipe, the {{css-backdrop-filter-generator|CSS backdrop filter generator}} isolates them, and the same functions applied to an element's own content rather than to what is behind it are the {{css-filter-generator|CSS filter generator}}'s subject.",
    faqs: [
      {
        q: "Why does my glass panel look like nothing?",
        a: "Frosted glass needs a backdrop worth frosting — over a flat background the blur has nothing to show. Preview against an image or gradient, as the tool's backdrop field demonstrates.",
      },
      {
        q: "Is backdrop-filter expensive?",
        a: "Yes — it is GPU compositing per element. Keep glass panels few and their areas moderate; a page of frosted panels will cost frames on weaker hardware.",
      },
      {
        q: "What opacity should the tint be?",
        a: "Low enough that the backdrop's shapes survive as soft light — typically 10–30%. The live preview is the judge; the recipe collapses when the tint reads as a plain card.",
      },
      {
        q: "Why the white border?",
        a: "The hairline highlight simulates the rim of light real glass catches — it is the detail that separates glassmorphism from a plain translucent rectangle.",
      },
      {
        q: "Does it work over video or an animated backdrop?",
        a: "It does — backdrop-filter filters whatever is painted behind, video included — but a moving backdrop means the compositor is never idle, which is where the frame cost is highest. Test it on a modest device before shipping it to everyone.",
      },
    ],
  },

  "css-hsl-color-generator": {
    keywords: [
      "css hsl color generator",
      "hsl value generator",
      "hsl notation",
      "tunable color channels",
    ],
    intro:
      "The css hsl color generator writes a picked colour as a stylesheet-ready hsl() string, with its hex, rgb(), rgba() and oklch() equivalents on the rows beside it.",
    content:
      "HSL is the notation people think in — hue, saturation, lightness, three nameable knobs — which is why stylesheets full of hsl() values read like intentions rather than arithmetic. The css hsl color generator produces that string from a visual pick: set the colour by eye and copy the hsl notation that comes back. The page is one colour field above a five-row panel — hex, rgb, rgba, hsl and oklch — each row copyable and all five generated together.\n\n- hsl — hue in degrees and saturation and lightness as percentages, printed with two decimals, as in hsl(217.22, 91.22%, 59.8%).\n- The hue is a real number rather than a rounded integer, which is the hsl value generator's honest answer for a colour that did not originate on a whole degree.\n- hex — upper-case six digits, for token files that prefer the short spelling.\n- rgb and rgba — decimal channels, with the alpha in the four-argument form fixed at 1.\n- oklch — perceptual lightness, chroma and hue, for anyone who needs even steps rather than familiar ones.\n\nThe arithmetic is not transcribed by hand. The parser and formatter come from the shared colour library, the field normalises whatever it receives — a three-digit shortcut, a named colour, a pasted rgb() string — into one six-digit base before the panel is built, and the hsl row is derived from that base. Nothing about the row depends on what you typed, which is why the numbers are consistent between visits and why two people copying the same swatch get the same string.\n\nhsl() is at its best where the numbers are the interface. Tunable color channels that a person will adjust — hue for the family, saturation for the temperature, lightness for the state — are exactly what the three components expose, so a hover state or a quiet background variant can be derived by moving one number instead of hunting for a new colour. That is also the notation's trap: because the components move so easily, it is tempting to build a whole scale in them, and equal steps in HSL are not equal steps to the eye.\n\n- Hue carries decimals: a colour picked visually rarely lands on a whole degree, so hsl(217.22, ...) is the correct answer rather than a mistake.\n- No alpha: the rgba row reads 1 and an alpha in the input is discarded when the field normalises the value.\n- Comma syntax only — the modern space-separated form with a slash for alpha is valid CSS but is not printed here.\n- Lightness is not perceptual: two hues at the same lightness can look very different in weight, so hsl() is a poor coordinate system for building even steps.\n\nUse hsl() where the value will be tuned by a human later — a hover state nudged by lightness, a tint derived by lowering saturation — because the three components map onto the things a person changes, and a reviewer can see intent in the numbers instead of decoding a six-digit string. Where the steps have to look even rather than be editable, prefer the oklch row: it is the coordinate system that keeps lightness consistent across hues, which hsl() only approximates. And when only the string matters, the rgb and hex generators print their own rows from the same panel, so the notation you need is never a second lookup away. Derive the family in oklch where the steps have to look even, quote it in hsl where a person has to edit it, and the two habits stop competing.",
    howTo: [
      { step: "Set the colour with the picker field, or paste a value and let the field normalise it." },
      { step: "Read the hsl() string from the fourth row of the panel." },
      { step: "Copy it into the stylesheet that styles colours by channel." },
      { step: "Fall back to the oklch row wherever the value needs perceptually even steps." },
    ],
    whenToUse:
      "Use this when a stylesheet styles colours by hue and lightness — tunable systems, hover states, themed shades. The {{css-rgb-color-generator|RGB generator}} and the {{css-hex-color-generator|HEX generator}} print their own notations from the same panel, the {{hsl-channel-adjuster|HSL channel adjuster}} edits the three numbers rather than quoting them, and the {{color-format-converter|format converter}} covers the lab, lch and hwb spellings when a destination wants those.",
    faqs: [
      {
        q: "Why does the hue have decimals instead of a whole number?",
        a: "A visually picked colour rarely lands on an exact degree, and the row prints the real value rather than rounding it away. hsl(217.22, 91.22%, 59.8%) is more accurate than a tidied 217.",
      },
      {
        q: "Is hsl() the same as the colour picker's wheel position?",
        a: "The hue shares the same 0–360 circle, so the two agree in shape. The saturation and lightness channels are the picker's own, which is why a colour can be reproduced from the string.",
      },
      {
        q: "Can the string carry transparency?",
        a: "Not from this page. The rgba row is always opaque because the field has no alpha control; translucent values come from the alpha and opacity tools.",
      },
      {
        q: "Why do two hues with the same lightness look different in weight?",
        a: "Because HSL lightness is a mathematical average rather than a perceptual measure. Equal lightness across hues is exactly what oklch is designed for, which is why that row is worth keeping.",
      },
      {
        q: "Should a design system store colours as hsl()?",
        a: "It can, and it stays readable, but it is a poor basis for generating even steps. Systems that need predictable ramps usually generate them in oklch or Lab and store hex.",
      },
    ],
  },

  "css-rgb-color-generator": {
    keywords: [
      "css rgb color generator",
      "rgb value generator",
      "numeric channel color",
      "rgb notation",
    ],
    intro:
      "The css rgb color generator writes a picked colour as a stylesheet-ready rgb() string, with its rgba(), hex, hsl() and oklch() equivalents on the rows beside it.",
    content:
      "rgb() is the notation of numbers: three channels, unambiguous, and the shape that image editors, screenshot inspectors and API responses all speak. The css rgb color generator produces it from a visual pick — set the colour by eye and copy the numeric channel colour that comes back — which removes the step where a channel gets transcribed wrong. The page is one colour field above a five-row panel: hex, rgb, rgba, hsl and oklch, every row copyable.\n\n- rgb — decimal channels in red, green, blue order, printed as rgb(59, 130, 246), which is the row this page is named for.\n- rgb value generator output is clamped and rounded to whole 0–255 integers, so the string is exactly what a browser computes.\n- rgba — the four-argument form with alpha fixed at 1, since the field has no alpha control.\n- hex — upper-case six digits, for token files that prefer the short spelling.\n- hsl and oklch — the same colour in channel-percentage and perceptual coordinates.\n\nThe conversions come from the shared colour parser and formatters rather than from a second implementation, and the panel is the same component the hex, hsl and formatting pages render. A value typed into the field is parsed and normalised to six-digit hex first, so a pasted rgb() string, a named colour and a hex value all reach the same base before the rows are built; the rgb row then re-expands that base into channel integers. Because the row is derived rather than typed, the channel order cannot be swapped and the channels cannot fall outside 0–255.\n\nReading a value off the panel rather than typing it is what keeps a numeric channel color honest: a hand-typed triple can be one channel out and still look plausible, while a copied string cannot be. Keep one convention for the rgb notation across a project — commas here or spaces there, but not both — so that a search for the notation finds every declaration that uses it.\n\n- No alpha: the rgba row always reads 1, and an alpha in an input value is dropped when the field normalises it.\n- Integer form only: percentage channels and the modern space-separated syntax are not printed here.\n- Bare values, not full declarations, so the property name and any fallback are still yours to write.\n- No image sampling or eyedropper input: the field takes a colour value, not pixels.\n\nReach for it when a spec, a ticket or a design note quotes rgb() and the value has to be exact — the notation exists precisely for that dialogue with tooling. When the task is editing the numbers rather than quoting them, the channel adjusters work the three values directly; when the source is a screenshot or an image, the image picker samples the pixel and hands the value on. Keep one convention in a codebase, because mixing comma and space syntax inside a project makes every future search-and-replace guesswork, and let this page hold the commas so nobody has to remember them. That is a small discipline with a visible payoff: the notation arrives correct, in one spelling, from a value that was chosen rather than recalled.",
    howTo: [
      { step: "Set the colour visually with the picker field." },
      { step: "Read the rgb() string from the second row of the panel." },
      { step: "Copy it into the stylesheet, spec or design ticket that quotes channel values." },
      { step: "Compare against the hex row when a token file has to agree with the stylesheet." },
    ],
    whenToUse:
      "Use this when a spec or a tool quotes rgb(). The {{css-hex-color-generator|HEX generator}} and the {{css-hsl-color-generator|HSL generator}} are the same panel for their own notations, the {{rgb-channel-adjuster|RGB channel adjuster}} edits the three numbers instead of quoting them, and the {{alpha-color-generator|alpha generator}} covers the translucent fourth channel this page leaves at 1.",
    faqs: [
      {
        q: "Does it print the 0–255 form or percentages?",
        a: "The 0–255 integer form. Percentage channels and the space-separated syntax render identically in a browser but are not among the strings this page prints.",
      },
      {
        q: "Are the channel values rounded when they are converted?",
        a: "They are clamped to the valid range and rounded to whole integers, which is what a browser stores internally, so a value copied here matches the rendered colour.",
      },
      {
        q: "Can I get rgba with a real alpha?",
        a: "The rgba row is always fully opaque on this page because the colour field has no alpha control. The opacity and alpha tools compute and format the translucent case.",
      },
      {
        q: "Why quote rgb() when hex is shorter?",
        a: "Because the surrounding tooling speaks it: images, editors, video and APIs traffic in channel integers, and a spec written in the same units is easier to verify against them.",
      },
      {
        q: "Is rgb() good for editing a colour later?",
        a: "It is workable but not perceptual, so equal steps in a channel do not look like equal steps to the eye. For adjustments by lightness or chroma, keep the oklch row instead.",
      },
    ],
  },

  "css-hex-color-generator": {
    keywords: [
      "css hex color generator",
      "hex color generator",
      "uppercase hex value",
      "hex for tokens",
    ],
    intro:
      "The css hex color generator turns a picked colour into the canonical six-digit upper-case hex string, with its rgb(), rgba(), hsl() and oklch() equivalents on the rows below.",
    content:
      "Hex is what design tokens, style guides and review diffs are written in, and the css hex color generator exists to produce it without a transcription step: set the colour once and copy the string. The page opens on a single colour field with its swatch, and below it a panel of five rows — hex, rgb, rgba, hsl and oklch — that all move together. The hex row is the headline: six digits, upper case, no shorthand and no alpha, which is the spelling a token file can be diffed against.\n\n- hex — the uppercase hex value, e.g. #3B82F6, which is the row this page is named for.\n- rgb — decimal channels, rgb(59, 130, 246).\n- rgba — the four-argument form with alpha fixed at 1, because the field here has no alpha control.\n- hsl — hue in degrees with two decimals on each channel, hsl(217.22, 91.22%, 59.8%).\n- oklch — perceptual lightness, chroma and hue for modern CSS.\n\nNothing on the page is arithmetic you have to trust by eye. The picker writes the value and the conversions come from the same parser and formatters the rest of the domain uses, which is why the hex row is the six-digit expansion rather than an echo of what you typed. Paste a three-digit shortcut or a named colour into the field and it normalises to that six-digit base before any row is rendered, so the same colour cannot be written two ways across two files. Because the five rows are built from one parsed value, they describe one colour; the difference between them is notation alone.\n\nTreat the first row as the contract: hex for tokens means the same six upper-case digits in the token file, in the spec and in the review diff, and the four other rows exist as context rather than as output. When a palette is transcribed into code, the shortest reliable route is to copy each value through this page in turn rather than to retype the set from a screenshot, because a retyped value is a new value that merely looks close.\n\n- No shorthand and no alpha in the hex row: three-digit input is expanded, and an 8-digit value is normalised to six, so an alpha never survives into the string.\n- The rgba row always reads 1, and the alpha slider lives on another page.\n- No colour names in the output: the panel stops at oklch, so a named colour is not among the results.\n- Nothing is stored: the page opens on its default blue every visit, in one uppercase hex value.\n\nUse it the way a token file uses hex — as the one spelling a system agrees on. Keep it open while a palette is transcribed into code and the values arrive canonical instead of by hand, which is how a case convention survives a second editor. Where the destination wants a ladder rather than a single value, generate the shades with the shade tools and copy each rung through here, since a derived rung that was copied cannot drift the way a rung typed from memory can. When a colour arrives from elsewhere and has to be checked before it is trusted, send it through the validator; when the whole notation set plus the packed integer is needed, the format converter prints more rows from the same colour.",
    howTo: [
      { step: "Set the colour with the picker field, or paste a value and let the field normalise it." },
      { step: "Read the canonical upper-case hex from the first row of the panel." },
      { step: "Copy the hex string into a token file, a spec or a stylesheet." },
      { step: "Use the rgb, hsl or oklch rows only if a destination explicitly asks for that notation." },
    ],
    whenToUse:
      "Use this when hex is the contract — tokens, specs and hand-off documents. The {{css-rgb-color-generator|RGB generator}} and the {{css-hsl-color-generator|HSL generator}} are the same panel aimed at their own notations, the {{color-format-converter|format converter}} covers hwb, lab, lch and the packed integer as well, and the {{color-palette-css-exporter|palette CSS exporter}} writes a whole palette out as variables rather than one value at a time.",
    faqs: [
      {
        q: "Why is the hex written in upper case?",
        a: "Upper case is the convention most token files and style guides settle on, and one casing keeps a diff readable. Lower case renders identically; only the string differs.",
      },
      {
        q: "What happens if I paste a three-digit hex shortcut?",
        a: "It is parsed and expanded to the six-digit form before any row is rendered, so the output is always the canonical spelling rather than a copy of the input.",
      },
      {
        q: "Can the hex row carry alpha?",
        a: "No. An 8-digit value is normalised to six digits when it enters the field, so the alpha is dropped before the panel is built. Use the alpha generator when translucency matters.",
      },
      {
        q: "Does the generator check that a colour is readable as text?",
        a: "It does not — it formats values and performs no contrast maths. Send the foreground and background pair through the contrast checker for that question.",
      },
      {
        q: "Is hex still the right format for a new design system?",
        a: "For storage and tooling compatibility, usually yes: every tool speaks it and it is exact for sRGB. For values that will be adjusted by lightness or chroma, oklch is the more useful coordinate system to keep.",
      },
    ],
  },

  "css-text-color-preview": {
    keywords: [
      "css text color preview",
      "preview text color on background",
      "test font color css",
      "text color contrast preview",
    ],
    intro:
      "The CSS text color preview renders real text in any color over any background — the fastest way to judge a font color before it ships.",
    content:
      "Color values lie quietly. A foreground that looks perfect on the swatch card can dissolve on the actual background it ships over — and the failure is only visible when real text renders on the real surface. The CSS text color preview closes that gap: set a CSS color value, set a background, and the tool renders live text in the exact pair — the test font color css verdict that swatches cannot give.\n\n- The input being a raw CSS value is the tool's edge.\n- Paste the color exactly as the stylesheet expresses it — a hex, an rgb() call, a var() token's resolved value, even a gradient-adjacent edge case the picker fields would reject — and the preview honors it as the browser would.\n- That makes the tool the verifier of the last mile: the token file says one thing, this shows what it means, on the background it will actually meet.\n- Typography renders at readable sizes with enough weight to judge, so the preview answers the question as a reader will experience it, not as a color-math abstraction.\n\nThe workflow it anchors is the before-commit check: every text/background pair that matters gets one glance here before it ships — body copy on its surface, links on cards, the footer on the footer color. The contrast checker sits one step deeper for the legal verdict: the preview shows what the pair looks like, the checker says whether it passes, and together they catch both the aesthetic and the compliance failure. The color on background preview generalizes the same idea beyond text to UI elements.\n\nReading text against a background is a different judgement from measuring it, and the two disagree often enough to be worth doing separately. Type size, weight, tracking and the length of the run all shift where the threshold of comfort sits: the same pair that is comfortable at twenty-four pixels over two words strains at fourteen over a paragraph, and a heading in a light weight needs more separation than a bold one at the same value. Rendering the pair true, with no scrim and no badge to anchor the judgement, is what surfaces those effects — which is why the order worth using is to preview text color on background first and measure afterwards. If the sample reads badly, no ratio will rescue it; if it reads well, the number is there to confirm the margin is real rather than marginal.\n\nTesting the worst case as well — the smallest size, the lightest weight, the longest line — is what keeps the preview from flattering a pair that only works in the sample.\n\nAs a text color contrast preview instrument it is deliberately unquantified — no ratios, no badges, just the pair rendered true. That is the point: the css text color preview answers how it reads, the moment before the stylesheet commits it, with nothing between your eye and the rendered truth.\n\nKeep the pair that passed with the palette, so a later redesign starts from a combination already read at the right size rather than from a fresh guess.",
    howTo: [
      { step: "Paste or type the CSS color value your stylesheet will use." },
      { step: "Set the background it will render over." },
      { step: "Judge the live text rendering — then confirm compliance with the contrast checker if the pair carries text." },
    ],
    whenToUse:
      "Use this as the last-mile visual check for any text/background pair. Use the contrast checker for the WCAG verdict, the color on background preview for elements beyond text, and the format validator when the value itself needs screening before previewing. When the answer has to be a number rather than an impression, the {{contrast-ratio-calculator|contrast ratio calculator}} produces it, and a longer passage that has to stay readable at real sizes is the {{text-readability-checker|text readability checker}}'s subject.",
    faqs: [
      {
        q: "What color formats can I paste?",
        a: "Anything CSS accepts for a color value — hex, rgb(), hsl(), and named colors among them. The preview renders it as the browser would.",
      },
      {
        q: "Does the preview replace a contrast check?",
        a: "No — it shows how the pair reads; the contrast checker supplies the WCAG verdict. Use both: visual judgment and legal number answer different questions.",
      },
      {
        q: "Can I preview multiple sizes of text?",
        a: "The preview renders a readable range of sizes and weights so the pair can be judged as body text and as a heading in one look.",
      },
      {
        q: "Why does my color look different here than in my app?",
        a: "Surroundings shift perception — simultaneous contrast in action. The rendered pair is identical; the context around it is what differs.",
      },
      {
        q: "Why paste the value in rather than pick it?",
        a: "Because the question is whether this particular string works, character for character — a picker would normalise it into something else, and the difference between what a picker writes and what a file contains is exactly what gets tested here.",
      },
    ],
  },

  "css-custom-properties-exporter": {
    keywords: [
      "css custom properties exporter",
      "css variables generator",
      "export palette as css variables",
      ":root custom properties tool",
    ],
    intro:
      "The CSS custom properties exporter turns an editable palette into a :root block of CSS custom properties — the css variables generator for tokens the whole stylesheet can share.",
    content:
      "CSS custom properties are how a stylesheet speaks a palette: one :root block declaring the colors, every rule downstream referencing the names. The CSS custom properties exporter produces that block from an editable palette — build the color set in the editor, and the tool emits the :root declaration with each color bound to a generated custom property name, copy-ready for the top of any stylesheet.\n\n- The editor is what makes it more than a formatter: palettes evolve — a colour swapped, a shade added, a name reconsidered — and the exporter regenerates the whole block from the current set, so the snippet never drifts away from the palette it came from.\n- That keeps the source of truth the palette rather than the snippet.\n- Each row carries its name and value, the generated block updates live, and the copy button hands over the complete declaration, :root braces included.\n- The naming follows the brand-slot convention — brand-1, brand-2 — ready to be renamed to the system's vocabulary or used as-is for prototypes that need working names today.\n\nWhat the output buys is the CSS variables architecture in one paste: theme overrides become one redeclaration, dark modes become a scoped swap, and a color change becomes a single-line diff instead of a hunt across the stylesheet. That is the whole argument for custom properties, and the exporter exists to remove the last manual step — writing the block — from adopting it. The shadcn and Bootstrap exporters produce dialect-specific variants of the same idea, the token exporters go to JSON-based design token formats, and the variable generator offers an interactive editor for values already in flight.\n\n- Custom properties changed how palettes live in stylesheets: the values became addressable rather than scattered.\n- A palette held in one block can be re-themed by overriding it, adjusted per context with a scoped declaration, and read by tooling that would otherwise have to parse every rule just to find the values.\n- That structure pays off only if the block is complete and consistently named, which is where hand-written variables usually fall down — a half-migrated palette leaves some colours as literals, and the ones left behind are always the ones that needed changing.\n- Generating the block from the palette guarantees the set is whole and forces the naming decision once rather than per component, which is the narrowness that keeps a theme file honest: as a css variables generator the contract is a palette in and one block out, so whatever is in the palette is addressable and nothing in the stylesheet needs a hex typed into it.\n\nAs an export palette as css variables instrument, the contract is: an editable palette in, an export palette as css variables block out — the :root custom properties tool that turns a color set into the stylesheet's shared vocabulary in one paste.\n\nThe names are the part worth spending time on: a variable called blue-500 will outlive the colour it holds, while one named by role keeps its meaning when the palette changes, and that difference is what makes a theme file maintainable a year later.",
    howTo: [
      { step: "Build the palette in the editor — add, rename or recolor rows as needed." },
      { step: "Watch the :root block generate live with a custom property per color." },
      { step: "Copy the block to the top of your stylesheet and reference the names everywhere." },
    ],
    whenToUse:
      "Use this to start the custom-properties architecture from a palette. Use the shadcn or Bootstrap exporters for those dialects, the token generators for JSON design token files, and the variable generator for editing values already declared. When the palette should be written out without the editing rows, the {{color-palette-css-exporter|color palette CSS exporter}} is the plainer carrier, and a block destined for a token pipeline is the {{style-dictionary-format-generator|style dictionary format generator}}'s source format.",
    faqs: [
      {
        q: "Can I rename the generated variables?",
        a: "Yes — the names are editable in the palette rows, or rename them after pasting; the structure is standard custom properties either way.",
      },
      {
        q: "Does it support dark mode output?",
        a: "The exporter emits the single :root block; dark themes are then one redeclaration away — scope the same names under a dark selector and swap the values.",
      },
      {
        q: "How does this differ from the design token generator?",
        a: "This emits CSS custom properties directly for stylesheets; the token generator emits the W3C design token JSON for toolchains that consume tokens.",
      },
      {
        q: "Do the variables work in all browsers?",
        a: "Custom properties are supported everywhere current; the exporter's output is plain, standard CSS with no preprocessing assumed.",
      },
      {
        q: "Does the copy button include the :root braces?",
        a: "Yes — the block is copied whole, braces included, so it pastes into a stylesheet as it stands and every variable is addressable from anywhere below it.",
      },
    ],
  },

  "style-dictionary-format-generator": {
    keywords: [
      "style dictionary format generator",
      "design token json generator",
      "w3c design tokens export",
      "token file from palette",
    ],
    intro:
      "The Style Dictionary format generator emits a palette as W3C design token JSON — the design token json generator for toolchains that consume tokens, not stylesheets.",
    content:
      "- Style Dictionary made design tokens portable: one JSON source of truth, transformed into every platform's format.\n- The Style Dictionary format generator produces that source — build a palette in the editor, and the tool emits the W3C design token JSON structure with each colour typed, named and grouped.\n- The result is a file a token pipeline can read without a conversion step in front of it.\n\nThe output follows the W3C design token format's shape: a color group holding each token with its value and its explicit $type, so toolchains can validate and transform without guessing. That typing is the point — the design token json generator output is not a stylesheet snippet but structured data, machine-readable by Style Dictionary itself, by Figma plugins, by the growing set of token pipelines that treat the format as their interchange. The generated names follow the brand-N convention, renameable to the system's vocabulary, and the whole block is one copy from the editor's live output.\n\nThe workflow it serves is the token-adopter's first mile: a palette exists — a brand hex, a derived set, a mood board's harvest — and the pipeline needs it in token form before any transformation can run. Editing lives in the palette editor rows; the JSON regenerates live; the token file lands in the repo and the pipeline does the rest. From there the platform-specific exporters take over: the CSS custom properties exporter for the stylesheet side, the native exporters for mobile platforms, the Figma exporter for the design tool — all consuming what this tool produces.\n\nToken pipelines live or die on the source file. Everything downstream — the platform transforms, the build steps, the generated stylesheets and native files — is a function of what that source says, so a file in a format the tooling has to guess at produces surprises all the way down. The W3C design token format exists to remove that guessing: types are declared, references between tokens are explicit, and composite values have a defined shape. Generating the file from a palette rather than hand-authoring it keeps the naming and the types consistent with the values, and it means a change to the palette propagates through the pipeline instead of needing a matching manual edit in the token file. For a team standing up its first token layer, starting from a correctly typed source also makes the platform outputs predictable, which is what turns a one-off script into a system.\n\n- As a w3c design tokens export instrument it is deliberately the source-format tool: a token file from palette in one pass, typed and structured for machines.\n- For teams standing up a token pipeline, this is the first file — and the honest one, because everything downstream transforms it rather than contradicting it.\n- The group name is fixed at color and the keys are positional, so any renaming happens once, in the file, before the pipeline ever runs.\n\nKeep the source in version control as the single point of truth and let the platform outputs be generated rather than edited: the moment an output is patched by hand the pipeline has a second, undocumented source, and every later change becomes a reconciliation instead of a rebuild.",
    howTo: [
      { step: "Build the palette in the editor — each row becomes a token." },
      { step: "Review the generated W3C token JSON, names and $type declarations included." },
      { step: "Copy the JSON into your token pipeline's source directory." },
    ],
    whenToUse:
      "Use this when a token pipeline — Style Dictionary or compatible — is the destination. Use the CSS custom properties exporter for stylesheet-only needs, the JSON generator for lighter formats, and the platform exporters once the pipeline transforms this source. The same structure without the pipeline framing comes from the {{design-token-generator|design token generator}}, and a document whose keys are typed names rather than positions is written by the {{figma-token-generator|figma token generator}}.",
    faqs: [
      {
        q: "What is the W3C design token format?",
        a: "The emerging standard for design tokens as JSON — typed values, grouped structure — that Style Dictionary and a growing tool ecosystem consume. The output here follows that shape.",
      },
      {
        q: "Can I rename the generated token names?",
        a: "Yes — edit the names in the palette rows and the JSON regenerates, or rename in the file after pasting; the structure is what the pipeline cares about.",
      },
      {
        q: "Does Style Dictionary consume this file directly?",
        a: "Yes — the typed color tokens are exactly what Style Dictionary transforms expect, so the file drops into a standard configuration as the source.",
      },
      {
        q: "How is this different from the JSON color generator?",
        a: "The JSON generator emits a simple name-value object; this emits the typed, grouped W3C token structure that pipelines validate and transform.",
      },
      {
        q: "What group do the tokens come out under?",
        a: "color — the same single group the design token generator writes, since both produce the W3C structure from the same editor. Renaming the group is a one-word edit at the top of the file.",
      },
    ],
  },

  "material-ui-color-exporter": {
    privacy: "MUI palette tokens are calculated in the page from the current Color input. The component does not submit the HEX to a theme service or read project files. Copy exports the displayed createTheme code to your clipboard, without saving export history.",
    keywords: [
      "material ui color exporter",
      "mui theme palette generator",
      "material palette from hex",
      "mui colors export",
    ],
    intro:
      "The Material UI color exporter derives light, main, dark, and contrastText tokens from any base color and outputs a ready-to-paste MUI createTheme() snippet.",
    content:
      "Material UI (MUI) organizes theme colors around four semantic slots per palette key: main for primary interactive surfaces, light and dark for hover or emphasis states, and contrastText for legible foreground copy. Manually picking those four hex values and checking whether white or black text passes contrast on top of your brand color takes repetitive trial and error.\n\nThe Material UI color exporter generates all four tokens from one base hex color and formats them as a valid createTheme() configuration using @mui/material/styles. Enter your primary color in the hex input or color picker, inspect the four preview swatches, and copy the TypeScript or JavaScript theme object straight into your React application.\n\nHow the four tokens are derived:\n\n- main is your selected base hex color, normalized to uppercase 6-digit HEX so it matches standard MUI palette definitions.\n- light shifts OKLCH lightness upward by 0.14 (capped at 0.96) while retaining requested hue and chroma before sRGB conversion, where out-of-gamut requests can clip.\n- dark shifts OKLCH lightness downward by 0.14 (floored at 0.15) while retaining requested hue and chroma before HEX formatting, which may clip out-of-sRGB coordinates.\n- contrastText automatically compares the WCAG contrast ratio of #FFFFFF and #000000 against main and selects whichever yields higher contrast.\n\nThis mui theme palette generator uses fixed OKLCH lightness offsets rather than reproducing a framework’s internal color-generation defaults. The requested hue and chroma remain fixed, but converting out-of-sRGB requests to HEX can clip channels and change their measured coordinates. Review the resulting material palette from hex as generated candidates, especially at lightness limits. There is no gamut indicator, adjustable offset or alternative color-model selector.\n\nChecking contrastText automatically is especially helpful when working with bright brand colors like amber, cyan, or lime. Instead of guessing whether white text is readable on a saturated button, the exporter evaluates both #FFFFFF and #000000 against your chosen main hex using WCAG relative luminance and locks in the higher-contrast foreground color.\n\nWhat this tool exports and what to keep in mind:\n\n- The snippet imports createTheme from @mui/material/styles and defines palette.primary; the page has no output-version selector.\n- If your design system also needs secondary, error, warning, info, or success keys, run each brand or status hex through the exporter and add those keys alongside primary in createTheme().\n- The tool focuses on the four-token MUI PaletteColor object (light, main, dark, contrastText) rather than a 50-to-900 tonal scale.\n- The palette helper runs in the page, and the component does not submit the selected HEX to a theme-generation service.\n\nFor an eleven-step numbered scale, the separate Tailwind palette generator uses a different lightness recipe. This mui colors export contains four tokens under palette.primary, with no secondary or status-color sections. Merge its object into a compatible project rather than overwriting an existing theme configuration without reviewing the other keys.\n\nThe preview shows token swatches rather than a live set of framework components. It does not demonstrate hover, focus or disabled states, and it does not supply a dark-mode configuration. The selected contrastText is compared against main only, so check its contrast again on light, dark or any other surface where your application uses it. A generated object cannot verify every component state or interaction in the consuming design.\n\nWorked example: Color #FF0000 produces main #FF0000, light #FF5745, dark #CA0000 and contrastText #000000. The actual getMaterialUiPalette helper confirms those values, and the exporter places them under palette.primary in its createTheme snippet. These are generated tokens rather than a claim that they are a library’s default red palette.",
    howTo: [
      { step: "Enter your base HEX in Color or choose it with the adjacent color square." },
      { step: "Inspect the generated light, main, dark, and contrastText swatches." },
      { step: "Review the createTheme() code block and click Copy to place it on your clipboard." },
      { step: "Paste the theme object into your MUI ThemeProvider setup." },
    ],
    whenToUse:
      "Choose this exporter for one palette.primary object with four generated tokens. {{tailwind-css-color-exporter|Tailwind CSS Color Exporter}} emits a numbered configuration family, while {{contrast-checker|Contrast Checker}} measures specific foreground/background pairs after role assignment.",
    faqs: [
      {
        q: "Does this reproduce Google's official Material palettes?",
        a: "Use the official references for framework palettes. This exporter derives four theme tokens from your own base color.",
      },
      {
        q: "Which value is my primary color?",
        a: "The main token preserves the input color. The light and dark tokens are derived variants.",
      },
      {
        q: "Can I export multiple hues at once?",
        a: "The tool derives one hue per pass — run each brand color through and combine the snippets in your theme.",
      },
      {
        q: "Does the output include class names?",
        a: "The preview labels the four palette tokens, and the copied code configures them through createTheme. It does not emit CSS classes.",
      },
      {
        q: "How is contrastText chosen?",
        a: "The exporter compares black and white against main and uses the higher-contrast option. Check contrast again where the theme uses other backgrounds.",
      },
    ],
  },

  "chakra-ui-color-exporter": {
    keywords: [
      "chakra ui color exporter",
      "chakra theme colors generator",
      "chakra color scale from hex",
      "chakra semantic tokens export",
    ],
    intro:
      "The Chakra UI color exporter derives a Chakra-style color scale from one hex — 50 through 900 — and emits the theme snippet Chakra's semantic tokens expect.",
    content:
      "Chakra's theming speaks in scales: every named color is a 50-to-900 ramp, and the semantic layer — brand, danger, success — points into those ramps. The Chakra UI color exporter builds the scale half of that system from any single hex: set the base, and the tool derives the full shade ladder in the base's hue and emits the theme snippet Chakra expects, previewed as swatches labelled with their scale steps.\n\n- The derivation follows Chakra's canonical lightness spacing, so the ramp behaves the way Chakra's built-in scales do: 50 as a whisper-background, 500 as the colour's self, 600 and 700 for hover and pressed states, the deep steps for text on light surfaces.\n- Every step keeps the base's hue, which is the property that makes the scale feel like one colour wearing eleven weights.\n- That is the Chakra color scale from hex that slots into a theme file without hand-tuning each step.\n\n- The tool sits deliberately inside Chakra's architecture rather than reinventing it: the output is the scale snippet, ready to bind into a theme's colors, after which the semantic tokens — primary, secondary, states — point at the scale steps per Chakra's own convention.\n- That division keeps the export honest where it belongs (the objective ramp) and leaves the opinionated binding (which step is primary) to the system that owns it.\n- The Material and Tailwind exporters produce the equivalent ramps for their frameworks' naming, and the contrast checker referees which steps can carry text against which surfaces.\n\nChakra splits colour into two layers and the split is the whole point: a numeric scale holds the values, and semantic tokens hold the meaning. Components are written against the semantic names, so a theme that populates only the scale produces components that look right in one mode and unthemed in the other. That is why the semantic layer deserves as much attention as the ramp itself, and why a chakra semantic tokens export is worth treating as the deliverable rather than an afterthought: it is the layer that lets a dark mode, a brand variant or a high-contrast register be switched without touching a component. The scales underneath stay mechanical — one hue per pass, every step derived from the same base — and the meaning is assigned on top of them, which keeps the theme legible a year after it was assembled.\n\nAssigning meaning after the ramp rather than during it is also what keeps two hues from claiming the same role.\n\nAs a chakra theme colors generator it is one hue per pass: a chakra color scale from hex in one paste, theme-ready. A full Chakra theme is as many passes as the theme has named colors — each brand hue deriving its own scale, each scale landing in the same file, the semantic layer assembling on top.\n\nReviewing that semantic layer against a real screen, rather than against the scale, is what catches a role that has been assigned twice or a name that no longer matches what it colours.",
    howTo: [
      { step: "Set the base color for the scale." },
      { step: "Review the 50–900 ramp in the swatch preview." },
      { step: "Copy the snippet into your Chakra theme's colors, then bind semantic tokens to the steps." },
    ],
    whenToUse:
      "Use this to turn a brand hex into a Chakra scale. Use the Material or Tailwind exporters for those frameworks, the contrast checker for step-role verification, and the token exporters when the scales feed a token pipeline. The framework's built-in scales are laid out in the {{chakra-ui-color-reference|Chakra UI color reference}} for comparing a derived ramp against them, and the other component-library dialect of the same idea is what the {{shadcn-ui-color-exporter|shadcn/ui color exporter}} writes.",
    faqs: [
      {
        q: "Which step becomes my primary?",
        a: "Conventionally the step nearest your input — usually 500 — with 600 as hover and 700 as pressed. The exporter emits the scale; the semantic binding follows Chakra's convention.",
      },
      {
        q: "Does it emit the semanticTokens section too?",
        a: "No — the output is the color scale, the objective half. Semantic tokens are opinions about which steps fill which roles, and Chakra's docs define the convention.",
      },
      {
        q: "Can I export several hues for one theme?",
        a: "One pass per hue, combining the snippets in the theme's colors — the same flow as any multi-color theme.",
      },
      {
        q: "Will the derived steps match Chakra's built-in scales?",
        a: "They follow the canonical spacing and match your base exactly at its step; official built-ins are hand-tuned, so treat the derived ramp as a consistent starting point.",
      },
      {
        q: "Which step suits a hover state?",
        a: "Read the ramp's spacing rather than a rule: a step or two below the base keeps the shift visible without making the state read as a different colour, and the deep end is where pressed states and text on light live.",
      },
    ],
  },

  "shadcn-ui-color-exporter": {
    privacy: "The palette editor and CSS serialization use page state, and added colors are generated locally. Copy writes the current rule to the clipboard; the component does not read a project theme or save palette revisions.",
    keywords: [
      "shadcn ui color exporter",
    ],
    intro:
      "This exporter writes a generic brand color list as CSS variables. Its output uses --brand-N names, so it does not automatically populate a component library’s semantic theme roles.",
    content:
      "The shadcn ui color exporter currently exposes a generic palette editor and a CSS block. It writes selected colors into :root custom properties named --brand-1, --brand-2 and so on. The route does not generate semantic variables such as background, foreground or primary, nor inspect a component library’s configuration. Treat its output as a custom brand-color list that requires your own role mapping rather than an automatically configured UI theme.\n\nThe editor starts with five colors: #3B82F6, #A855F7, #EF4444, #10B981 and #F59E0B. Each row has a solid color field and a removal button. Add color appends a randomly generated HEX. The CSS panel’s Copy action exports the current rule. There is no theme-import field, light/dark mode selector, token-name input, contrast setting or option to select an alternative output schema in this component.\n\nSet an existing row through its native chooser or a complete three- or six-digit HEX value. Accepted changes update the CSS immediately. Removing a row shortens the list, and subsequent variables are renumbered by their new positions. Add color uses the shared randomHex helper, which draws RGB channels before HEX formatting. There is no harmony or accessibility constraint on that appended color, and duplicate values are not rejected.\n\nWorked example: leave two rows and set them to #FF0000 and #0000FF. Executing the actual CssVariablesExporter CSS expression produces a :root rule containing --brand-1: #FF0000; and --brand-2: #0000FF; on separate lines. The output uppercases the color strings. Row order is preserved rather than sorted by hue or measured lightness. These checked declarations retain their positional names; choosing red does not cause the code to generate a semantic error or destructive-action token.\n\nRenumbering is an important integration limit. If you remove the first row after consuming var(--brand-2) elsewhere, the color previously in position two moves to --brand-1. The generator has no stable identifiers, alias graph or reference update for code in your project. Save and review the complete rule when changing row count rather than assuming a variable name continues to identify the same color across palette edits.\n\nThe format uses complete HEX values rather than bare HSL channel triplets or unmodified OKLCH requests. It provides no matching dark-mode rule, radius token, component class, framework configuration or installation step. A consumer requiring particular semantic variables or another color representation needs a deliberate transformation outside this output. The page does not verify that simply pasting these positional declarations changes a preexisting component theme.\n\nNames and colors do not establish accessibility: the exporter calculates no text contrast, color-vision separation or distinction between interactive states. Inspect the actual foreground/background pair after mapping roles in the consuming project. Invalid color drafts keep the previous accepted row value in output. You can remove all rows, producing an empty root rule; there is no required minimum list length. The component has no saved palette collection, undo for removed rows or project-file write operation, so preserve a useful copied rule before replacing its colors.",
    howTo: [
      { step: "Edit the solid color rows, using Add color or the removal controls as needed." },
      { step: "Inspect the positional --brand-N declarations in CSS and decide how your project will map them to roles." },
      { step: "Press Copy for the whole :root rule; review names again after removing or reordering your own consuming palette." },
    ],
    whenToUse:
      "Use this export for generic positional brand variables. {{css-color-variables-generator|CSS Color Variables Generator}} lets you choose variable names directly, and {{material-ui-color-exporter|Material UI Color Exporter}} supplies a different role-shaped object.",
    faqs: [
      {
        q: "Does this route emit semantic primary/background variables?",
        a: "Its component emits --brand-1, --brand-2 and later positional HEX variables only. Semantic theme mapping is not performed.",
      },
      {
        q: "What happens to variable names after I remove a color row?",
        a: "The list is numbered again from its current order. Later colors shift to earlier --brand-N names.",
      },
      {
        q: "Can I choose HSL triplets or OKLCH output in this exporter?",
        a: "The single output form is uppercase HEX in a :root custom-property block. There is no color-format selector.",
      },
      {
        q: "Does adding a color ensure it contrasts with the palette?",
        a: "Add color draws an unconstrained random RGB color. No contrast or harmony filter is applied.",
      },
    ],
  },

  "bootstrap-color-exporter": {
    keywords: [
      "bootstrap color exporter",
      "bootstrap theme colors scss",
      "bootstrap 5 color variables",
      "bootstrap palette variables export",
    ],
    intro:
      "The Bootstrap color exporter turns a palette into the theme-color variables Bootstrap 5 consumes — the bootstrap theme colors scss block, convention-ready.",
    content:
      "Bootstrap's theming hangs on a short list of theme colors — primary, secondary, success, danger, warning, info — plus the surface pair, all declared as variables the framework's components consume. The Bootstrap color exporter emits that block from an editable palette: assign your colors to the roles, and the tool generates the variable declarations in Bootstrap's convention, copy-ready for the theme file. It is the bootstrap 5 color variables block, on-contract.\n\n- The role mapping is the tool's real work.\n- Bootstrap's slots are semantic — success must read as success, danger as danger — so the export is an act of casting, not formatting: which palette member becomes primary, which neutral becomes secondary, which accents take the state roles.\n- The editor rows carry the role names, the block regenerates as the casting changes, and the pasted result plugs into Bootstrap's variable chain — after which components, buttons and utilities inherit the palette without further edits.\n- That is the bootstrap theme colors scss promise: one block, the whole framework re-skinned.\n\nThe workflow it serves is the Bootstrap project meeting a brand: the framework ships sane defaults that read as generic Bootstrap, and the fastest path to a branded build is the variables block, not overrides scattered through custom CSS. Editing lives in the rows; the export stays conventional; upgrades stay safe because the block overrides variables rather than fighting compiled CSS. The shadcn exporter serves that ecosystem's convention; the generic CSS variables exporter serves framework-agnostic stylesheets; the token exporters feed pipelines that transform rather than override.\n\n- Bootstrap's theming hook is deliberately simple: a map of named colours, each of which becomes a family of classes, buttons, alerts and utilities at build time.\n- That makes the names the real decision — calling something primary or danger rather than brand-blue is what lets the framework's components wire themselves up, and it means a later change of hex does not require a search across templates.\n- The supplied family also has to satisfy the framework's own assumptions about contrast, since the components expect each colour to carry text at a given weight, and a mapped hue that is too light produces buttons whose labels are unreadable without any warning at build time.\n- Generating the block from a palette keeps the names conventional and the values deliberate, which is the combination that makes a themed Bootstrap build look designed rather than rebuilt.\n\nAs a bootstrap palette variables export instrument it is deliberately the casting tool: a palette in, the theme-colors block out, roles assigned and names conventional. For Bootstrap 5 projects starting from a brand palette, it is the shortest path from brand guideline to a framework that looks like it was always yours.\n\nWhere the framework needs a colour the brand does not supply — a warning, a muted surface — take it from the generated ramp rather than inventing one, so the set stays inside the same family while still satisfying the roles Bootstrap expects, and the theme's exceptions remain visible instead of hidden inside the map.",
    howTo: [
      { step: "Assign palette colors to Bootstrap's roles — primary, secondary, the states, surfaces." },
      { step: "Watch the variable block generate in Bootstrap's convention." },
      { step: "Copy it into your theme overrides; components and utilities inherit the cast." },
    ],
    whenToUse:
      "Use this to brand a Bootstrap 5 project from a palette. Use the shadcn exporter for that ecosystem, the generic CSS variables exporter for custom stylesheets, and the contrast checker to verify text roles against the cast surfaces. The framework's own theme values are laid out in the {{bootstrap-color-reference|Bootstrap color reference}}, and when the build compiles Sass the same tokens can be written as build-time variables by the {{scss-variable-generator|SCSS variable generator}}.",
    faqs: [
      {
        q: "Which variables does the block override?",
        a: "Bootstrap's theme-color roles — primary, secondary, success, danger, warning, info — plus the surface variables, exactly the names the framework's components consume.",
      },
      {
        q: "Do I need SCSS, or does plain CSS work?",
        a: "The block is plain variable declarations, consumable wherever Bootstrap's variables are customized — SCSS builds override before compile; CSS-only setups use the runtime custom property layer.",
      },
      {
        q: "What if my palette lacks a state color?",
        a: "Bootstrap's semantic slots need casting — derive a success or danger from your palette's family with the harmony tools, or keep the framework defaults for states and cast only the brand roles.",
      },
      {
        q: "Will upgrades to Bootstrap break the block?",
        a: "No — the block overrides documented variables, which is the supported customization path and stays stable across minor upgrades.",
      },
      {
        q: "What happens when the brand palette changes?",
        a: "The export is a snapshot: regenerate the block from the new palette and swap it in. That is the point of keeping the values generated rather than hand-edited — the role names stay put while the values move.",
      },
    ],
  },
};
