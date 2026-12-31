import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 9 (alphabetical slugs 76-82).
 *
 * Skipped from this window:
 *  - color-rendering-index-reference — still flagged: the slug promises a
 *    lighting-score reference but renders the hue-band ColorPsychology component.
 *  - color-stack-viewer — renders the identical MultiColorPicker as
 *    multi-color-picker, which is the better-matching slug for that behaviour,
 *    so this one is deferred rather than duplicated.
 */
export const SEO_BATCH_9: Record<string, ToolSeo> = {
  "color-psychology-reference": {
    keywords: [
      "color psychology",
      "color psychology reference",
      "what does each color mean",
      "color meanings chart",
    ],
    intro:
      "The color psychology reference reads any color's hue and reports the colour family it belongs to along with the associations typically attached to it.",
    content:
      "The color psychology reference takes a single color and tells you what family it belongs to and what that family tends to signify. Choose any value and the tool splits the screen: your swatch on one side, and on the other the name of the colour band it falls into plus a short list of associations — blue returns trust, calm and stability, red returns energy, passion and urgency, and so on through the spectrum. It is a lookup rather than an essay, and the whole point is speed: you get an answer in the time it takes to pick a colour.\n\n- Underneath, the tool works by hue.\n- It takes your colour's hue angle in a perceptually uniform space and finds which of eight bands it lands in: red near the top of the circle, then orange, yellow, green, blue, purple and magenta wrapping around, with red covering both ends because the circle joins back on itself.\n- Each band carries a family name and a short association.\n- Because the classification is based on hue alone, the result has a property worth understanding before you rely on it.\n\nThat property is that lightness and saturation are ignored entirely.\n\n- A pale sky tint, a mid blue and a near-black navy all return the same answer, because they share a hue.\n- It also means a very desaturated colour still resolves to a family, even when its hue is barely perceptible: a warm grey can report itself as orange, which is technically true of its hue angle and almost certainly not what a viewer perceives.\n- Treat the output as a statement about hue rather than about the colour as experienced.\n\nThe associations themselves are cultural shorthand rather than findings. The idea that colours carry meanings is real and useful — it is why warning interfaces lean red and why so much of the financial sector is blue — but the specific list is a convention of one particular design culture, and the same hue can carry opposite connotations elsewhere. White is mourning in parts of East Asia and purity in much of the West; green reads as growth in branding and as a religious colour in other contexts. The tool gives you a starting point for that conversation, not the conclusion of it.\n\nWhere it earns its place is the early, practical stage of choosing. When you are picking a palette for a product and need a defensible reason for a direction, being able to say that a hue sits in the trust band is a useful shorthand in a review. It is equally handy for the reverse check: choosing a shade and confirming which family it actually belongs to, which is not always obvious for muddy or tertiary colours, since a teal can sit closer to blue or to green depending on its exact angle.\n\nRead it as a color psychology reference in the narrow sense — a named band plus a short association, mapped from hue and nothing else. Used that way it is quick and consistent, and if you want to know what does each color mean in the broadest strokes it covers a color meanings chart's worth of ground in one screen. For the parts it deliberately leaves out, pair it with a tool that reports lightness and chroma, and with a contrast checker when the question is whether the colour will actually work behind text.",
    howTo: [
      { step: "Set a colour with the picker or by typing a hex value." },
      { step: "Read the family it lands in and the short list of associations beside it." },
      { step: "Check whether the hue sits near a band boundary — a teal can fall closer to blue or to green depending on its exact angle." },
    ],
    whenToUse:
      "Use this reference for a quick read on which family a colour belongs to and the associations commonly attached to it. Use the palette balance analyzer when you need measured lightness and chroma figures rather than cultural shorthand. When measured figures matter more than cultural shorthand, the {{palette-balance-analyzer|palette balance analyzer}} reports lightness and chroma, and the {{color-mood-analyzer|color mood analyzer}} reads a single colour's conventional register.",
    faqs: [
      {
        q: "How does it decide which color a value is?",
        a: "By hue. The colour's hue angle is matched against eight bands covering the circle, and each band carries a family name and a short list of associations.",
      },
      {
        q: "Why do a pale blue and a dark navy give the same answer?",
        a: "Because only the hue is considered. Lightness and saturation are ignored, so any colour that shares a hue angle resolves to the same family.",
      },
      {
        q: "Why does a greyed-out color report a vivid family?",
        a: "A desaturated colour still has a hue angle, even when it is barely visible. The result describes that angle rather than what a viewer would perceive.",
      },
      {
        q: "Are the associations objective?",
        a: "No. They are cultural shorthand widely used in design and marketing, and the same hue can carry different or opposite meanings in other traditions.",
      },
      {
        q: "Are lightness and saturation part of the classification?",
        a: "No. The classification is by hue alone, so a pale sky tint, a mid blue and a near-black navy all return the same family. A very desaturated colour still resolves to a band too: a warm grey can report itself as orange, which is true of its hue angle and almost certainly not what a viewer perceives.",
      },
    ],
  },

  "color-replacer": {
    privacy: "Replacement reads a locally decoded image into a browser canvas and changes its RGB bytes there. This component has no image-upload endpoint, saved replacement history or export operation; it does not overwrite the selected file.",
    keywords: [
      "color replacer",
    ],
    intro:
      "Color Replacer changes pixels whose RGB channels are within the selected tolerance of Target color. Tolerance zero matches exact RGB values, while the original alpha bytes remain unchanged.",
    content:
      "The color replacer processes an uploaded image on a canvas. Target color identifies the RGB triplet to match, Replace with supplies the new RGB, and Tolerance widens the accepted channel differences. The effect redraws the decoded original before each replacement pass, so changing a setting does not repeatedly replace an already processed result. It changes pixel colors directly rather than adding a CSS overlay over the source.\n\nSelect a source at Drop an image here, or click to upload. The dropzone accepts the first browser-decodable image file and reports a type or decode error when appropriate. After loading, set Target color and Replace with using their native color squares or complete three- or six-digit HEX fields. Move Tolerance from 0 to 200. There is no Apply button: accepted color changes and tolerance updates rerun the processing effect.\n\nThe matching method compares each source channel independently. A pixel matches when the absolute red difference, absolute green difference and absolute blue difference from the target are each less than or equal to Tolerance. All three comparisons must pass. This defines a box in encoded RGB byte space rather than a Euclidean-distance sphere, perceptual color difference or hue-only comparison. Tolerance is measured in channel-byte units, not a percentage.\n\nWorked example: choose Target color #000000, Replace with #00FF00 and Tolerance 40. Execute the actual processing effect on opaque pixels RGB(0,0,0), RGB(40,40,40) and RGB(41,0,0). The first two become #00FF00, while the third remains #290000 because its red difference exceeds 40. The checked boundary is inclusive. At Tolerance 0, an exact black pixel still becomes green, but any nonzero channel difference excludes that pixel.\n\nAt the maximum Tolerance 200 with black as the target, RGB(200,200,200) matches and RGB(201,0,0) does not. Maximum tolerance therefore does not mean every possible color will match: channel differences can reach 255. The loop replaces only the RGB bytes of accepted pixels and keeps their existing alpha. Partially transparent and fully transparent pixels are not excluded from the matching loop, although their visible appearance depends on alpha and any underlying background.\n\nThe canvas uses the decoded image’s width and height rather than the small sample used by palette extraction. Large images consequently require more canvas memory. The page offers no crop, zoom, region mask, object selection or background-removal stage. Compression and antialiased edges may contain nearby values instead of one exact target, so a zero-tolerance pass can legitimately leave those different pixels unchanged. Inspect the source colors and the resulting boundary before choosing a wider tolerance.\n\nReplace image returns to source selection; it is different from Replace with, which edits the replacement color. This route provides no Download, Copy or processed-file save action. The original file is not overwritten, and the visible canvas is the processed preview. An unfinished HEX draft leaves its last accepted color active with a warning. There is no saved replacement history or undo stack. Record the source, target, replacement and tolerance if you need to reproduce a treatment, and assess readability separately when recoloring text or chart elements.",
    howTo: [
      { step: "Upload a decodable image, then set Target color and Replace with." },
      { step: "Choose Tolerance, using zero for exact RGB matching and larger values for inclusive per-channel ranges." },
      { step: "Inspect the canvas or choose Replace image for another source; this route has no download control." },
    ],
    whenToUse:
      "Use target matching for selective RGB replacement. {{image-recolor-tool|Image Recolor Tool}} maps all pixels toward a brightness-weighted tint, while {{overlay-color-generator|Overlay Color Generator}} previews a separate blend layer.",
    faqs: [
      {
        q: "Does Tolerance 0 replace exact matches?",
        a: "Each channel comparison is inclusive. A zero difference passes at zero tolerance, so exact target RGB pixels are replaced.",
      },
      {
        q: "Does Tolerance 200 match every possible source color?",
        a: "A channel can differ by as much as 255. The maximum setting still excludes a pixel if any channel difference exceeds 200.",
      },
      {
        q: "Does replacement change transparency?",
        a: "The loop writes only RGB bytes and preserves the source alpha byte, including for partially transparent pixels.",
      },
      {
        q: "Where is the processed-image download?",
        a: "The component exposes its canvas preview and Replace image. There is no built-in download, copy or save operation.",
      },
    ],
  },

  "color-shades-generator": {
    privacy: "This shade ramp is calculated from the current Color field without saving earlier bases. Each Copy button writes its particular HEX result to the clipboard.",
    keywords: [
      "color shades generator",
    ],
    intro:
      "Color Shades Generator makes ten decreasing-lightness calculations from Color. It holds requested OKLCH hue and chroma while converting each result to copyable HEX.",
    content:
      "The color shades generator builds a fixed ten-position darker ramp from one accepted Color. It operates on OKLCH lightness rather than multiplying RGB channels by a darkness percentage or mixing a prescribed amount of black paint into the color. The original base is the input to the calculation but is not included as a separate output swatch. Every generated position takes a lower requested lightness than a nonblack base.\n\nSet Color using the native chooser or type three or six hexadecimal digits, optionally preceded by a hash. Complete accepted changes recalculate all ten results immediately. There is no Generate button, step-count input or slider for adjusting the spacing. Each resulting swatch displays its HEX label and a Copy button. The page does not provide a combined ramp export, numbered framework shade labels or a control for selecting only part of the ramp.\n\nThe shared helper converts the base to rounded OKLCH coordinates L, C and h. For ten positions, index i from zero through nine receives requested lightness L times (1 minus (i plus 1) divided by 11). Thus the positions retain 10/11, 9/11 and so on down to 1/11 of the base’s lightness. Requested C and h are retained, and each calculation is converted back to sRGB HEX. The ordering follows decreasing requested L.\n\nWorked example: choose #FF0000 as the starting shade color. Calling the tool’s own shades function with count 10 returns #E90000, #D40000, #BF0000, #A90000, #940000, #7F0000, #690000, #540000, #3E0000 and #270000. These checked results exclude #FF0000 itself and end above pure black. For this base, the requested lightness starts near 0.5709 and ends near 0.0571, using the helper’s rounded base L of 0.6280.\n\nRetaining a saturated chroma at low lightness can request colors outside sRGB. HEX conversion clips channels to their valid range, so the final measured hue and chroma need not match the request. Very dark outputs can lose useful distinctions after conversion and byte rounding. The page does not flag gamut clipping, lower chroma in a coordinated way or report measured differences between neighboring swatches. Treat the visible HEX values as the reproducible output.\n\nPure black is an important endpoint case: its requested lightness is already zero, so multiplying that value does not create ten different darkness levels. Very dark inputs may likewise yield repeated or nearly indistinguishable HEX values. Ten positions are guaranteed by the array length, not ten perceptually distinct colors. The function also deliberately avoids a pure-black endpoint for ordinary nonblack inputs because its denominator is eleven rather than ten.\n\nA darker shade is not automatically a safe text color on every background. The generator calculates no contrast ratio and assigns no body-text, border or hover role to a position. Check the actual foreground/background pair in a contrast tool when the ramp is used in an interface. Incomplete HEX drafts preserve the preceding accepted ramp alongside the field warning, so finish the entry before copying results. This component has no saved shade history or undo; record selected values before replacing the base.",
    howTo: [
      { step: "Enter a complete HEX in Color." },
      { step: "Read the ten positions from higher to lower requested OKLCH lightness." },
      { step: "Copy an individual shade and test it against its intended background." },
    ],
    whenToUse:
      "Use shades to move downward from a base. {{color-tints-generator|Color Tints Generator}} moves toward higher lightness, and {{monochromatic-palette-generator|Monochromatic Palette Generator}} keeps the base centered among fewer variations.",
    faqs: [
      {
        q: "Why does the shade ramp omit my original color?",
        a: "Every generated position multiplies base lightness by a fraction below one. The base is not inserted into the result array.",
      },
      {
        q: "Why does the final shade not equal pure black?",
        a: "For ten positions the smallest requested L is one-eleventh of base L. The helper does not request a zero endpoint unless the base already has zero lightness.",
      },
      {
        q: "Can shades from black contain ten different colors?",
        a: "A zero-lightness base stays at zero in every multiplication. Position count does not guarantee distinct HEX outputs.",
      },
      {
        q: "Are these shades produced by RGB black mixing?",
        a: "The calculations reduce OKLCH lightness while retaining requested chroma and hue, followed by sRGB HEX conversion.",
      },
    ],
  },

  "color-shift-generator": {
    keywords: [
      "color shift generator",
      "shift hue of a color",
      "hue rotation preview",
      "alternate hues of a color",
    ],
    intro:
      "The color shift generator shows one color rotated to seven hue positions at once, from sixty degrees back to sixty degrees forward, each labelled with its offset.",
    content:
      "- The color shift generator shows what a colour looks like when its hue is rotated.\n- Pick a base and the tool renders seven swatches in a row, each one that base turned by a fixed amount around the colour circle: sixty degrees anticlockwise, thirty, fifteen, none at all, then fifteen, thirty and sixty in the other direction.\n- Every swatch is labelled with its offset in degrees, so the middle entry is always your original colour and the row reads as a symmetric fan around it.\n- If your instinct is to shift hue of a color by a fixed amount and see what happens, this row of seven is the fastest way to find out.\n- It answers a question that is easy to ask and tedious to work out by hand: what else could this colour have been, without changing anything else about it?\n\nThe rotations happen in a perceptually uniform space rather than by adding to red, green and blue. That distinction is the reason the row is usable. Rotating channels independently changes brightness as a side effect, so a shifted colour can come back noticeably lighter or darker and the comparison stops being fair. Rotating the hue angle with lightness and chroma held produces seven swatches that are equally bright and equally saturated, which means the only variable you are looking at is hue. Judging a direction from this row is therefore judging hue alone, exactly as intended.\n\nReading the row is a quick lesson in how much a small shift matters. The fifteen-degree steps are close enough that the difference reads as a gentle variation, which is roughly the territory of analogous palettes and of a subtle accent sitting beside a base. The thirty-degree steps separate more clearly and start to feel like distinct colours working in concert. The sixty-degree steps are firmly different hues that share a family resemblance without being interchangeable, which is useful when a design needs a second colour that is related but plainly its own.\n\nThe most common use is deciding on a secondary or accent colour. Instead of opening a wheel and hunting, you see the plausible neighbours of your base laid out in order and can pick the one at the distance you want. It is also a fast way to check whether a colour is doing too much of the work: if all seven swatches look interchangeable in context, your design may be relying on hue where it should be relying on lightness or size instead.\n\nThere is an important limit that follows from holding the other two properties fixed.\n\n- Because chroma is constant, some rotations land outside what a screen can display — a saturated yellow, for instance, can only exist at a certain lightness, so rotating a dark blue sixty degrees toward yellow produces a colour that has to be clamped on output and comes back less vivid than the others.\n- When one swatch in the row looks noticeably duller than its neighbours, that is usually the reason rather than a mistake in the rotation.\n\nTwo wordings for the same idea are worth recognising so you do not go looking for a separate tool: shifting the hue of a colour and rotating its hue angle are the same operation, and a hue rotation preview like this one is the quickest way to see the range available. If a specific relationship is what you need rather than a range — a true complement, a triad, a tetrad — the dedicated harmony tools compute those exact angles. Used to explore, though, the fan of seven is an unusually efficient way to see the alternate hues of a color before committing to one, and it makes the size of each step obvious in a way that reading degrees never does.",
    howTo: [
      { step: "Set the base colour with the picker." },
      { step: "Read the seven swatches, running from sixty degrees below to sixty degrees above the base." },
      { step: "Note how far fifteen degrees moves the colour before choosing an accent." },
      { step: "Use the hue rotator when a single rotation value has to be applied and read out." },
    ],
    whenToUse:
      "Use this generator to preview a range of hues around a base color and choose how far to shift for an accent or secondary color. Use the harmony tools when you need specific relationships such as complementary or triadic. The {{hue-rotator|hue rotator}} applies a single rotation you set, and the {{color-temperature-adjuster|temperature adjuster}} frames the same move as a warm or cool correction.",
    faqs: [
      {
        q: "How many hues are shown?",
        a: "Seven: sixty, thirty and fifteen degrees anticlockwise, the original, then fifteen, thirty and sixty degrees clockwise, each labelled with its offset.",
      },
      {
        q: "Does the shift change brightness?",
        a: "No. The rotation happens in a perceptually uniform space with lightness and chroma held, so the swatches are equally bright and only the hue varies.",
      },
      {
        q: "Why does one swatch look duller than the rest?",
        a: "Some hue and saturation combinations cannot be displayed at that lightness, so the value gets clamped on output. It is a limit of the screen, not an error in the rotation.",
      },
      {
        q: "Is a hue rotation the same as a shift?",
        a: "Yes. Shifting the hue of a colour and rotating its hue angle describe the same operation, and this tool previews that operation across a fixed range of offsets.",
      },
      {
        q: "Does the row include the original colour?",
        a: "Yes. Seven swatches are shown, from sixty degrees below to sixty degrees above the base, with the base itself at zero in the middle. Lightness and chroma are held throughout, so only hue changes across the row.",
      },
    ],
  },

  "color-swatch-generator": {
    keywords: [
      "color swatch generator",
      "printable color swatch",
      "swatch sheet with hex codes",
      "print a color palette",
    ],
    intro:
      "The color swatch generator lays a palette out as labelled swatch cards — color, hex value and rgb equivalent — and prints that sheet from the browser.",
    content:
      "The color swatch generator turns a palette into a printable sheet of swatch cards. Edit a list of colours on the left and the right panel renders each one as a card: a block of the colour, its hex value in uppercase, and its rgb equivalent beneath. A print button then sends the sheet to the browser's own print dialog. It exists for the moment a palette has to leave the screen — for a wall, a sample book, a client meeting or a hand-off to someone who works on paper rather than in code.\n\n- The content of each card is chosen for that purpose rather than for decoration.\n- The colour block is large enough to judge at a glance, the hex is printed in a monospaced face so digits are unambiguous and can be read aloud or typed without confusing a one for an ell or a zero for an oh, and the rgb triple sits underneath because print and screen workflows ask for that notation at least as often.\n- There are no names and no descriptive labels, since the tool has no way to know what each colour is for.\n\n- Printing happens through the browser rather than through a generated file, and that is a deliberate kind of simplicity.\n- There is no download to manage, no page-size setting and no exporting step: the sheet on screen is what the print dialog receives, and the usual print options apply for scaling, paper size, orientation and margins.\n- It also means the sheet can be saved as a PDF from the same dialog, which is often the format people actually want when a palette has to be attached to documentation or sent to a printer who will not be opening a browser.\n\nThe workflow is short by design. Add the colours you want, name nothing, and print. Because the palette editor is live, adjusting a value updates the card immediately, so a last-minute correction before printing does not mean regenerating anything. That makes it useful mid-meeting, when someone asks whether a shade could be slightly warmer, and the answer can be produced and printed in the same minute rather than returned to later.\n\nIt is worth distinguishing this from its neighbours, because several tools produce similar-looking output for different destinations. A PNG swatch export renders labelled cards as an image file, which is better for slides and pull requests but is a picture rather than something you can print cleanly at any size. A palette strip image produces an unlabelled bar, useful as decoration but not as a specification. And the plain image export gives the simplest artefact of all. This tool is the one to reach for when the destination is paper.\n\nWhen the requirement is simply to print a color palette on paper, there is nothing else to configure, which is the whole appeal of doing it this way rather than through a layout application. A couple of practical notes about printing colours honestly. Ink and paper will not reproduce a screen colour exactly, and vivid saturated colours in particular tend to arrive duller on a desktop printer, so a printed swatch is a reference rather than a proof; a calibrated proof comes from a print process, not a browser. There is also nothing in the sheet that records the paper or printer used, so if you keep printed swatches for comparison it is worth writing that on the page yourself.\n\nUsed as a color swatch generator for physical reference, the appeal is that it removes every intermediate tool: no design application, no layout file, no export pipeline. You get a printable color swatch sheet with hex codes straight out of the browser, which is exactly what is needed when a swatch sheet with hex codes has to exist on paper and the only thing that should stand between the palette and the printer is a couple of clicks.",
    howTo: [
      { step: "Add the colours you want on the sheet." },
      { step: "Check the cards: a large colour block, the hex in a monospaced face and the rgb triple underneath." },
      { step: "Print the page and set paper size, orientation and margins in the browser's dialog." },
      { step: "Save as PDF from the same dialog when the sheet has to be attached or sent." },
    ],
    whenToUse:
      "Use this generator when a palette needs to exist on paper or as a PDF. Use the swatch PNG export for slides and documents, the palette strip for unlabelled decoration, and the SVG exporter when you need editable vector markup. The {{color-palette-png-generator|palette strip PNG}} is the unlabelled decoration for slides, the {{color-swatch-png-generator|labelled swatch export}} puts the codes on individual cards, and the {{color-palette-svg-exporter|SVG exporter}} produces editable markup when the artifact has to be reworked.",
    faqs: [
      {
        q: "What appears on each swatch card?",
        a: "A block of the colour, its uppercase hex value in a monospaced face, and the rgb equivalent underneath. There are no names, because the tool cannot know what each colour is for.",
      },
      {
        q: "How does printing work?",
        a: "Through the browser's own print dialog, using the sheet as rendered on screen. Your usual paper size, orientation and margin options apply, and you can save as a PDF from the same dialog.",
      },
      {
        q: "Will the printed colours match the screen?",
        a: "Not exactly. Ink and paper reproduce colour differently, and vivid saturated shades in particular tend to print duller, so treat a printed swatch as a reference rather than a proof.",
      },
      {
        q: "Is this the same as the PNG swatch export?",
        a: "No. The PNG export produces labelled cards as an image file, which suits slides and documents. This one produces a live sheet intended for printing or saving as a PDF.",
      },
      {
        q: "Can the sheet be saved as a file?",
        a: "The print dialog is where the file is made: the sheet on screen is what the dialog receives, so the usual options for paper size, orientation, margins and scaling apply, and saving as PDF from the same dialog is often the format a printer or a documentation page actually wants.",
      },
    ],
  },
};
