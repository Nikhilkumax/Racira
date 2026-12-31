import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 18.
 *
 * Skipped from this window:
 *  - color-theory-reference-tool / color-wheel-theory-guide — both render the
 *    identical ColorWheel as hue-circle-interactive (authored here), and neither
 *    contains the theory content its name promises, so the hue-circle slug is the
 *    one that keeps an honest page.
 *  - warm-to-cool-color-shifter / color-temperature-adjuster — both flagged, and both
 *    render the same HueShift as the authored hue-rotator.
 *  - webcam-color-picker — flagged; it renders the same ImageColorPicker as
 *    image-color-picker, with no camera input at all.
 *
 * Code fixed in this batch: the shared SliderTool appends "%" to any slider whose
 * step is 1, which made the hue slider read "Hue shift (deg): 30%". It now takes a
 * unit, and the hue rotator passes a degree sign.
 */
export const SEO_BATCH_18: Record<string, ToolSeo> = {
  "hair-color-reference": {
    keywords: [
      "hair color reference",
      "hair color palette",
      "hair color hex codes",
      "hair shades with hex",
      "natural hair colors",
    ],
    intro:
      "The hair color reference generates a five-swatch palette spanning the full range of natural hair — near-black through auburn and warm brown to ash blonde — with each value as a hex code.",
    content:
      "The hair color reference works like the other themed generators in this domain: five swatches with their codes, a Regenerate button, and a panel listing the set as numbered CSS custom properties. What sets it apart from its siblings is the shape of the range it draws from, which is unusual in two respects at once.\n\nThe first is the lightness span. Hair covers a wider tonal range than almost any other subject a palette generator is asked about — from near-black through mid browns to pale blonde — and this tool reflects that, generating across roughly ten to eighty-five percent lightness. That is by far the broadest ladder in the set. Most themed palettes keep their colours within a narrow band so they feel like one material; hair has to include both the darkest and one of the lightest values a person can have, and the even spacing between them is what makes the five swatches read as a family rather than as unrelated colours.\n\n- The second is the saturation, which is held between about 0.02 and 0.12 — very low, and deliberately so.\n- Natural hair colour is pigment seen through a translucent fibre, so even the warmest auburn reads as muted rather than vivid.\n- A saturated orange is a hair dye; a low-chroma orange is brown.\n- Keeping the chroma in that narrow band is what makes the palettes believable.\n\nThe hues complete the picture. The first swatch sits around thirty degrees, a warm brown; the second drops to fifteen for a red-brown that reads as auburn; the third falls to zero for a black-brown with a red undertone; the fourth climbs to forty-five for a golden tone; and the fifth reaches sixty, which at low saturation is the ash blonde that reads as cool rather than yellow. Read in order, that is the familiar ladder from dark to light, warm to ashen.\n\nRegenerate re-rolls the saturation only, so each of the five positions keeps its hue band and its place on the lightness ladder. Repeated presses move the palette between a richer, warmer set and a flatter, cooler one without changing its structure — which is the behaviour you want when choosing a direction rather than a single colour.\n\n- Where it earns its place is character work.\n- Avatars, illustrated figures, game characters and doll customisation all need a small set of hair colours that are distinguishable from one another yet clearly belong to the same world, and the two constraints here — a wide lightness ladder at very low saturation — produce exactly that.\n- It is also useful in reverse for checking a claim: if a sketch palette looks too orange or too yellow to read as natural hair, the chroma is usually the culprit.\n\nBeing honest about the limits: these are generated values chosen to occupy the right bands, not samples of real hair, and the palette covers natural colour rather than dye — there is no blue, green or pink here. Real hair also changes tone along its length, with highlights reflecting light and roots reading darker, so a single flat value is always an approximation. Nor is the set organised by shade name, so look elsewhere if you need a specific term. As a hair color palette to draw character work from, though, it is quicker than inventing natural hair colors by hand, and every swatch arrives as hair color hex codes with hex values you can use directly — a compact set of hair shades with hex notation, generated in one press.",
    howTo: [
      { step: "Press Regenerate until the saturation level suits the character or asset." },
      { step: "Read the five swatches, which run from near-black through browns to pale blonde." },
      { step: "Copy the numbered custom properties, or copy a single swatch value." },
    ],
    whenToUse:
      "Use this when a character, avatar or illustration needs a consistent set of natural hair colours. Use the eye colour reference for the same job on irises, or a themed palette generator when the subject is a mood rather than a material. For the neighbouring steps, see the {{flag-color-extractor|flag color extractor}} and the {{brand-color-library|brand color library}}.",
    faqs: [
      {
        q: "Why is the palette's lightness range so wide?",
        a: "Because hair spans more tones than most subjects — near-black through mid browns to pale blonde. The five swatches are spaced evenly across roughly 10 to 85 percent lightness so the set covers that range.",
      },
      {
        q: "Why are the colours so muted?",
        a: "Chroma is capped at about 0.12. Natural hair colour is pigment behind a translucent fibre, so even a warm auburn reads as brown rather than orange. Higher saturation would look like dye.",
      },
      {
        q: "Does it include unnatural hair colours?",
        a: "No. The five bands cover black-brown, auburn, warm brown, golden and ash blonde, so dips and fashion colours are outside its range.",
      },
      {
        q: "Are these sample values from real hair?",
        a: "No, they are generated within the right bands. Real hair also varies along its length, with roots reading darker than the highlighted tips, so a single flat value is an approximation.",
      },
      {
        q: "What does the hair color reference not do?",
        a: "Avatars, illustrated figures, game characters and doll customisation all need a small set of hair colours that are distinguishable from one another yet clearly belong to the same world, and the two constraints here — a wide lightness ladder at very low saturation — produce exactly that. It is also useful in reverse for",
      },
    ],
  },

  "hue-circle-interactive": {
    keywords: [
      "hue circle",
      "hue circle picker",
      "color wheel hue circle",
      "pick a hue from the circle",
      "interactive hue wheel",
    ],
    intro:
      "The hue circle lays twelve evenly spaced hues around a ring, all generated at the same lightness and chroma, and lets you select one to read its hex value.",
    content:
      "The hue circle arranges twelve buttons in a ring, spaced thirty degrees apart around a circular track. Each button is filled with the hue at that position, and clicking one selects it, filling a large swatch below with the same colour, its hex value and a copy button. Selection is discrete — twelve positions rather than a continuous sweep.\n\nThe important detail is how each button's colour is calculated. Rather than walking the red, green and blue channels, every hue is generated in a perceptual colour space at a fixed lightness and chroma, with only the hue angle changing from one button to the next. That matters, because evenly spaced hues in a channel-based model are not evenly spaced to the eye: the same numeric step produces a much larger perceptual jump through yellow and green than through blue. Here, all twelve sit at the same apparent lightness, which is why the ring reads as an even spectrum with no single swatch dominating, and why any two adjacent buttons are distinguishable from each other.\n\nThat uniformity is the reason to use a hue circle rather than the colour picker. A general picker trades this clarity for range: continuous hue, adjustable lightness, adjustable saturation, and usually a recent-colours list. The circle does one thing — laying out hue, at a constant tone, so the relationships between colours are easy to see. If you know you want a teal but not which one, the ring shows the family at a glance. If you need a dark teal for a border and a light one for a background, the ring cannot help beyond choosing the hue angle, and you would take that angle to a tool with lightness and chroma controls.\n\nThe workflow is a single click and a copy. Find the hue that matches your intent, select it, and read or copy the generated hex. Because the twelve values are computed rather than curated, the same twelve always appear, which makes the ring a stable reference — you can revisit the page months later and the turquoise in the same position will be the same colour.\n\nWhat it does not do is worth stating clearly.\n\n- There is no continuous selection, so the hue you want is one of twelve and never between them.\n- There is no lightness or chroma control, so every colour is a mid-tone of moderate saturation.\n- There is no harmony output, so complementary or triadic relationships have to be worked out or taken to a dedicated tool.\n- And there is no way to enter a starting colour and see its neighbour on the ring.\n\nThat makes it a deliberate simplification rather than a limitation to work around. Used as a hue circle picker, it does the one job without any of the noise: a color wheel hue circle with an interactive hue wheel at a constant tone, twelve options, and the hex for whichever you pick. It is the fastest way to pick a hue from the circle when the decision is about the colour's identity rather than its shade, and it keeps the ring readable by refusing to let lightness creep in and spoil the comparison.",
    howTo: [
      { step: "Look around the ring and choose the hue that matches what you have in mind." },
      { step: "Click that button — the selection fills the swatch below." },
      { step: "Copy the hex value, or note the hue and take it to a tool with lightness and chroma controls." },
    ],
    whenToUse:
      "Use this when you know which hue you want and need to see the options at a consistent tone. Use a full colour picker when lightness or saturation also need choosing, or a harmony tool when you need coordinated colours rather than one. For the neighbouring steps, see the {{flag-color-extractor|flag color extractor}} and the {{brand-color-library|brand color library}}.",
    faqs: [
      {
        q: "Why are all the swatches the same brightness?",
        a: "Each is generated in a perceptual colour space at a fixed lightness and chroma, with only the hue changing. That keeps the ring even to the eye, so no single hue dominates the comparison.",
      },
      {
        q: "Can I pick a hue between two buttons?",
        a: "No. There are twelve discrete positions, thirty degrees apart, so the hue you want is the nearest of them rather than an exact value.",
      },
      {
        q: "Why not just use a colour picker?",
        a: "A picker offers continuous hue plus lightness and saturation, which is more powerful and harder to compare at a glance. The ring trades range for an even, stable spectrum.",
      },
      {
        q: "Does it suggest matching colours?",
        a: "No. It selects a single hue and reports its hex value. Complementary, analogous and triadic relationships are handled by dedicated harmony tools.",
      },
      {
        q: "What does the hue circle interactive not do?",
        a: "There is no continuous selection, so the hue you want is one of twelve and never between them. There is no lightness or chroma control, so every colour is a mid-tone of moderate saturation. There is no harmony output, so complementary or triadic relationships have to be worked out or taken to a dedicated tool. And ther",
      },
    ],
  },

  "hue-rotator": {
    keywords: [
      "hue rotator",
      "hue shift tool",
      "rotate hue of a color",
      "shift color hue degrees",
      "hue rotation css equivalent",
    ],
    intro:
      "The hue rotator turns a color's hue by a chosen number of degrees while holding its lightness and saturation constant, returning the rotated color as a hex value.",
    content:
      "- The hue rotator is a two-control tool: a colour field and a slider running from minus one hundred and eighty degrees to plus one hundred and eighty, defaulting to thirty.\n- The result appears as a large swatch with its hex value and a copy button, updating as either control changes.\n- Negative values rotate the hue one way round the wheel and positive values the other, with the value wrapping when the rotation passes the end of the circle.\n\nThe behaviour that matters is what stays the same. The rotation is performed in a perceptual colour space — the color is converted to a lightness, chroma and hue triple, the hue angle is incremented, and the result is converted back. Because only the hue term is touched, the rotated colour has the same apparent lightness and the same chroma as the original. A medium blue at moderate saturation becomes a medium green at the same saturation, not a darker or brighter one.\n\nThat is worth contrasting with the hue rotation available in CSS filters, which is the closest thing most people have used. A filter-based hue rotation applies a matrix to the red, green and blue channels, which is an approximation: rotating a saturated colour that way frequently shifts its perceived lightness as well, so a careful design can come out brighter or duller after the rotation. The result here is the one you would get by picking a different hue and matching lightness and saturation by hand, achieved in one step.\n\nThe slider's range is a consequence of that symmetry. Rotating by one hundred and eighty degrees swings the hue to the opposite side of the wheel — the complementary relation — and anything beyond that is the same as a rotation in the other direction, so the range covers the full circle without redundancy. A rotation of zero returns the colour unchanged, which makes the slider's origin a useful reference point.\n\nThe practical uses are mostly derivative. Building a set of related colours in which only the hue changes is the obvious one: take a single brand colour, rotate it by a fixed step several times, and you have an evenly spaced family at a consistent tone, which is precisely what a categorical chart scale or a set of state colours needs. It is also a quick way to answer what a colour would look like in another hue without committing to it, and a way to correct a palette whose colours drift in brightness — rotating in this space leaves lightness untouched, so only the attribute you asked about moves.\n\nLimits to keep in mind.\n\n- Only hue changes, so a rotation cannot fix a colour that is too dark or too grey.\n- The output is a single hex value, and there is no history of previous rotations to compare against, so building a family means recording the values as you go.\n- Extreme rotations from a saturated starting colour can leave the target hue outside the range a display can render, in which case the result is the closest renderable colour rather than the exact rotation.\n- And the value shown is a screen-appropriate conversion, not a colour-managed one.\n\nEven so, as a hue shift tool it answers a narrow, frequent question cleanly: rotate hue of a color by a known number of degrees and get back something with the same weight. Where a hue rotation css filter would change the tone as a side effect, this is the equivalent performed properly — a hue rotation css equivalent that does not lose brightness along the way — which makes it a reliable way to shift color hue degrees while agreeing with the palette rather than fighting it.",
    howTo: [
      { step: "Pick the starting colour with the field." },
      { step: "Drag the slider to rotate the hue — negative values go one way round, positive the other." },
      { step: "Copy the hex value from the resulting swatch." },
      { step: "Repeat with the same rotation to build an evenly spaced family of hues at one tone." },
    ],
    whenToUse:
      "Use this when only the hue should change — building a categorical scale, exploring alternatives for a colour, or correcting tones that drifted. Use the saturation and lightness tools when those attributes are the problem instead. The {{color-temperature-adjuster|temperature adjuster}} and the {{warm-to-cool-color-shifter|warm-to-cool shifter}} are the same rotation framed as temperature rather than as an angle.",
    faqs: [
      {
        q: "Does the rotated colour keep the same brightness?",
        a: "Yes. The rotation happens in a perceptual colour space where lightness and chroma are separate from hue, so only the hue angle changes and the apparent weight stays put.",
      },
      {
        q: "How is this different from a CSS hue-rotate filter?",
        a: "The filter applies a matrix to the colour channels, which is an approximation and often shifts perceived lightness as a side effect. This rotation preserves lightness and chroma exactly.",
      },
      {
        q: "Why does the slider stop at 180 degrees?",
        a: "Rotating by 180 degrees reaches the opposite side of the wheel, and anything further is equivalent to rotating the other way. The range therefore covers the whole circle without duplicating values.",
      },
      {
        q: "Will the result always be displayable?",
        a: "Not necessarily. A large rotation from a saturated colour can land outside the range a screen can show, in which case the closest renderable colour is returned.",
      },
      {
        q: "What does the rotation leave untouched?",
        a: "Lightness and chroma. The rotation is performed in OKLCH, so only hue moves, which means a rotation cannot fix a colour that is too dark or too dull. The range is plus or minus one hundred and eighty degrees, and the two ends therefore meet.",
      },
    ],
  },

  "image-color-picker": {
    privacy: "The image picker opens the selected file through a browser object URL and draws it to a local canvas. Its sampling handler reads canvas pixels without an image-upload API call. The Copy control writes the sampled HEX value to your clipboard when used.",
    keywords: [
      "image color picker",
    ],
    intro:
      "Upload an image and click its displayed canvas to read one sampled color as HEX. Large images are reduced to a maximum canvas dimension of 800 pixels before sampling.",
    content:
      "The image color picker reads the RGB channels at the location you click on a canvas and shows them in Picked color. It answers a coordinate-specific question: what color is at this displayed spot? It does not search the whole image for its most frequent color or assemble a palette. Each new click replaces the previous sample, leaving one result with a Copy button.\n\nBegin with Drop an image here, or click to upload. The chooser advertises PNG, JPG, WebP and GIF and accepts an image file that the browser can decode. The dropzone checks the first file only, rejects a non-image MIME type and reports a decode error for an unreadable image. This is a file workflow; there is no URL input or screen-wide eyedropper. Once loaded, the canvas and Picked color appear together, and Replace image returns to file selection.\n\nThe drawing step uses a scale factor equal to the smaller of 1 and 800 divided by the longer original dimension. Thus a 1600 by 1000 image becomes a canvas of 800 by 500 pixels, while a 400 by 200 image is not enlarged. The browser draws the decoded image into that canvas. A reduced image can blend neighboring source pixels during resizing, so a canvas sample is not always the untouched value at a coordinate in the original file.\n\nWorked example: load a 100 by 100 opaque PNG whose pixels are RGB(255, 0, 0), then click near its center. Because it is smaller than the 800-pixel limit and uniformly colored, the sampled channels are 255, 0 and 0. Running the tool’s rgbToHex function on those channels returns #ff0000; Picked color displays #FF0000. The Copy button copies the result string. This gives a predictable test without relying on the uncertain color of an edge in a photograph.\n\nTo translate a pointer location, the handler subtracts the displayed canvas’s left and top edges, divides by its displayed width and height, then multiplies by its internal dimensions. It floors the resulting coordinates and reads one pixel using getImageData. This accounts for a canvas that is displayed smaller by the page layout. The handler passes only the red, green and blue channels to HEX conversion; the alpha channel is not included in the result.\n\nTransparency is therefore a limitation. A sampled pixel’s RGB triplet alone does not describe its appearance when composited onto a background. Do not interpret a six-digit result as a full transparent color specification. Likewise, JPEG artifacts, antialiased boundaries and canvas downscaling can produce intermediate colors. Sampling inside a flat region is easier to interpret than clicking exactly where two shapes meet. For a tiny feature in a large image, prepare a crop beforehand because this tool has no zoom or magnifier control.\n\nPicked color initially contains #3B82F6, so wait for the image to draw and click before treating that value as a measurement. Replacing an image does not explicitly reset the picked value; the next canvas click supplies a new measurement. There is no sample history, automatic collection, editable marker or download of an annotated image. Copy a useful HEX value before taking another sample if you need to compare several positions.",
    howTo: [
      { step: "Choose a decodable image through Drop an image here, or click to upload." },
      { step: "Click inside the loaded canvas, preferably within a flat region rather than on an edge." },
      { step: "Read Picked color and use its Copy button, or choose Replace image to load another file." },
    ],
    whenToUse:
      "Choose this tool for a deliberate point in a file. {{color-palette-extractor|Color Palette Extractor}} groups an image into several colors, while {{webcam-color-picker|Webcam Color Picker}} samples a camera feed or snapshot.",
    faqs: [
      {
        q: "Does Image Color Picker read the original full-resolution pixel?",
        a: "It reads the displayed canvas. Images with a dimension above 800 pixels are scaled down first, so a sampled pixel can combine source details.",
      },
      {
        q: "Why does Picked color show #3B82F6 before I click the image?",
        a: "That is the initial state value, not a color extracted automatically. Click the loaded canvas to replace it with a measurement.",
      },
      {
        q: "Does the image sample include transparency?",
        a: "The handler reads a pixel but passes only its RGB channels to rgbToHex. The output is six-digit HEX and does not preserve the pixel’s alpha channel.",
      },
      {
        q: "Can Image Color Picker remember a list of sample positions?",
        a: "It keeps one picked value and has no marker list or sample history. Copy each value you want to retain before clicking another location.",
      },
    ],
  },

  "image-recolor-tool": {
    privacy: "The selected file is decoded locally and its canvas RGB bytes are remapped in the page. This recolor component does not upload or overwrite the source file, store treatment history or provide a clipboard/export operation.",
    keywords: [
      "image recolor tool",
    ],
    intro:
      "Image Recolor Tool maps source brightness toward Tint color. It processes the local canvas without region selection or a downloadable recolored-file control.",
    content:
      "The image recolor tool applies a single tint across an uploaded image by preserving a brightness-like fraction rather than the original hue. Its control after upload is Tint color, with Replace image to choose another file. The result is a processed canvas. The operation is not selective object replacement, an AI segmentation task or a CSS overlay layer drawn on top of unchanged image pixels.\n\nUse Drop an image here, or click to upload and choose a browser-decodable image. The dropzone validates the first file as an image before passing it to the component. Enter a complete three- or six-digit HEX in Tint color or use its native chooser. The effect reruns when the accepted tint or source changes. There is no Apply button, tolerance slider, mask editor, intensity control, Copy button or image-download action on this route.\n\nThe processing canvas uses the source image’s decoded dimensions rather than the reduced palette-extraction sample. It draws the original image, reads its RGBA bytes and computes a fraction for each pixel: (0.299 red plus 0.587 green plus 0.114 blue) divided by 255. Each output RGB channel is the corresponding Tint color byte multiplied by that fraction. Assigning into the clamped byte array rounds the channel value, and the alpha byte is left unchanged.\n\nWorked example: set Tint color to #FF0000 and load a small opaque image with one white pixel and one black pixel. Executing the actual ImageRecolor effect changes white to RGB(255, 0, 0) and keeps black at RGB(0, 0, 0), with both alpha bytes still 255. White has fraction one and black has fraction zero. These checked outputs show that choosing red does not replace every pixel with solid red regardless of source brightness.\n\nThe weighted fraction uses encoded RGB bytes and is not the gamma-linearized WCAG relative-luminance calculation. Original colors with equal weighted fractions map to the same tinted RGB, so hue information is deliberately discarded. With Tint color black, all output RGB values become black while retaining transparency. With a white tint, the RGB output becomes a weighted grayscale image rather than a restoration of the original color photograph.\n\nThere is no automatic selection of the foreground object or protection of a background region. Every pixel read by the loop participates, including pixels belonging to text or scenery. Large decoded images use proportionally larger canvas memory, and the interface supplies no crop, zoom or downscale control for this operation. File decoding and canvas processing depend on browser support for the source image. The original file itself is not overwritten.\n\nThe processed canvas is a preview, with no built-in save or download workflow. The component also does not calculate contrast over the recolored picture or determine whether important visual distinctions survive. Inspect the actual use case across bright and dark areas. An unfinished Tint color draft leaves the previous accepted tint active with a field error. No recoloring history or undo collection is stored, so record the source and tint separately if you want to reproduce the treatment in another session or application.",
    howTo: [
      { step: "Load the image whose brightness you want to map to a tint." },
      { step: "Set Tint color and inspect both bright and dark regions of the updated canvas." },
      { step: "Use Replace image for another source; record the tint manually because this preview has no export control." },
    ],
    whenToUse:
      "Use one-tint mapping for brightness-weighted recoloring. {{duotone-generator|Duotone Generator}} maps between two endpoints, while {{overlay-color-generator|Overlay Color Generator}} previews a separate CSS blend layer. This differs from {{color-replacer|Color Replacer}}, which matches a target color by channel tolerance.",
    faqs: [
      {
        q: "Does Tint color replace every pixel with the exact selected HEX?",
        a: "Each tint channel is multiplied by the source pixel’s weighted brightness fraction. Only a white source pixel reaches the full tint bytes.",
      },
      {
        q: "Does Image Recolor preserve alpha?",
        a: "The processing loop rewrites RGB channels and retains each original alpha byte.",
      },
      {
        q: "Can this recolor only a selected object?",
        a: "The component has no mask, region selector or object segmentation. It applies the mapping across the full decoded canvas.",
      },
      {
        q: "Is there a built-in recolored-image download?",
        a: "This route displays a processed canvas and Replace image. It does not expose a save or download action.",
      },
    ],
  },

  "image-theme-generator": {
    privacy: "Image Theme Generator derives its role candidates from a locally decoded canvas sample. It does not submit an image to a theme service or save a theme collection; Copy transfers one selected HEX value.",
    keywords: [
      "image theme generator",
    ],
    intro:
      "Image Theme Generator labels six image-palette centers as theme candidates. The labels follow array order, without optimizing colors for the assigned roles.",
    content:
      "The image theme generator turns sampled image colors into six labeled swatches: background, surface, primary, secondary, accent and foreground. The method gives those names to the returned palette positions in order. It does not analyze semantic objects in the image, infer a brand system or search for the best background/foreground combination. The labels are suggestions for organizing candidates, not verified accessible theme roles.\n\nBegin at Drop an image here, or click to upload and choose a decodable image file. The dropzone accepts an image MIME type and checks whether the browser can decode the first file. Once six centers are available, the role swatches appear with individual Copy buttons. Replace image returns to the chooser. This route has no center-count slider, role reassignment editor, contrast target, color input or Generate button after upload.\n\nThe shared image-palette path reduces the source to at most 80 pixels on its longest dimension, with rounded dimensions kept at least one pixel. Pixels with alpha below 128 are excluded. Eight rounds of RGB k-means assign retained pixels to their nearest center by squared channel distance and update centers with arithmetic means. Requested count is six. The method does not use OKLCH clustering, foreground detection or a color-name lookup.\n\nThe six HEX centers are not sorted by lightness, population or contrast before labels are attached. Position zero becomes background and position five becomes foreground regardless of their relative brightness. This makes it particularly important to inspect the actual assigned pair. The interface does not promise that the named foreground is the best readable color for the named background, and it does not choose black or white as a fallback text companion.\n\nWorked example: supply a small opaque image filled with #FF0000. Running the actual kmeansPalette function for six centers returns six copies of #ff0000. The tool therefore labels #FF0000 as background, surface, primary, secondary, accent and foreground. This checked result demonstrates positional naming and duplicate-center behavior. It is not a six-color accessible red theme: using the identical foreground and background would have a contrast ratio of one.\n\nDuplicate or near-duplicate centers are possible whenever an image has fewer meaningful color groups than the requested six. The component only renders the role group when at least six palette entries are available. If all sampled pixels were excluded as transparent, it can show no role swatches. Compression, resizing and antialiased edges also influence the RGB sample and may produce averaged colors that never occurred as exact pixels in the original file.\n\nCopying a role swatch transfers one HEX string, without a role name, CSS variable wrapper or framework theme object. There is no combined export, raster download, region crop or saved-theme collection. Keep useful values before selecting another file. For a real interface, measure every intended text/surface pairing and assign roles deliberately rather than treating the labels as an accessibility report. If you need to control the requested count or inspect more image colors before deciding roles, use the general palette extractor instead.",
    howTo: [
      { step: "Upload the image you want to sample." },
      { step: "Inspect all six role-labeled swatches, checking the actual background and foreground values rather than trusting their names." },
      { step: "Copy individual candidates and validate role pairings separately before using them in a theme." },
    ],
    whenToUse:
      "Use these role labels as a starting organization. {{color-palette-extractor|Color Palette Extractor}} offers a selectable count, while {{contrast-checker|Contrast Checker}} can measure any proposed foreground/background pair.",
    faqs: [
      {
        q: "How does Image Theme Generator choose its foreground role?",
        a: "It assigns the sixth returned cluster center to foreground. It does not optimize that choice for contrast against the first center.",
      },
      {
        q: "Why can every image-theme role have the same HEX?",
        a: "A uniform or low-color sample can produce duplicate centers. The role labels do not enforce unique color values.",
      },
      {
        q: "Does this image theme include a framework configuration export?",
        a: "The interface provides individual Copy buttons on role swatches. It does not emit a combined framework object or CSS variable block.",
      },
      {
        q: "Why might a fully transparent image show no theme swatches?",
        a: "Pixels below alpha 128 are omitted from clustering. With no retained sample pixels, no six-center palette is available to label.",
      },
    ],
  },

  "ios-swift-color-generator": {
    keywords: [
      "ios swift color generator",
      "uicolor from hex",
      "swift uicolor code",
      "ios color constants",
      "swift color palette code",
    ],
    intro:
      "The iOS Swift color generator converts named hex colors into UIColor initialisers with floating-point components, ready to paste into a Swift extension.",
    content:
      "- The iOS Swift color generator takes a list of named colours and writes one Swift line per entry.\n- Two rows are provided to start with, primary and danger, and the Add button appends more, each seeded with a random colour.\n- Every row pairs a name field with a colour field and a delete button, and the output panel updates as the rows change.\n\nEach line comes out as a static let declaration whose value is a UIColor initialised with red, green and blue components as decimals between zero and one, plus an alpha of one. That conversion is the substance of the tool. UIKit does not accept hex strings, so a design-file value has to be restated as three fractions, and each division has to be done to enough decimal places that the colour is not visibly shifted. Three decimal places, which is what the output uses, is finer than a screen can show, so the converted colour is identical to the source.\n\nThere is a detail in the initialiser choice worth knowing. The form emitted takes components that UIKit interprets in the sRGB space, which is what a hex value from a design tool or a screenshot normally means. If a design system specifies colours in a wider gamut, the conversion here is not the right one, because nothing is being colour-managed — each channel is simply divided by two hundred and fifty-five. For the ordinary case of an sRGB swatch, the result is exact.\n\nThe output is a set of declarations rather than a complete file. That is deliberate: paste the lines inside a UIColor extension or a namespace struct and they compile as-is, with the names you typed becoming the accessors. There is no wrapper to reconcile and no naming convention imposed, so the token file and the call sites use the same words.\n\nWhen typing names, match what Swift expects: lowerCamelCase, and a valid identifier, since these become property names. Alpha is always one, so translucent colours cannot be expressed here — those are usually handled at the point of use in Swift anyway, with an opacity modifier applied to an opaque base colour. There is also no dark-mode variant and no asset catalogue output: a colour that has to differ between light and dark appearance needs either a dynamic initialiser or an asset entry, neither of which this page produces. And the lines carry no comments, so a large set benefits from grouping when it is pasted.\n\nBeing clear about the boundaries helps too: the output is a block of declarations rather than a file, so it needs a home inside an existing extension before it compiles. There is no asset-catalogue export, no dark-mode variant, and no wider-gamut initialiser, so a design system that relies on any of those will need edits after pasting. Compared with the other native exporters, this one sits alongside Android resources, Flutter constants and Figma tokens, sharing the same row interface with a different output. Used as an ios swift color generator, it removes the arithmetic that would otherwise be done by hand for every token: name the colours, copy the swift uicolor code, and paste the ios color constants into a swift color palette code file with the uicolor from hex conversion already done.",
    howTo: [
      { step: "Type the token names in the left column, using valid lowerCamelCase Swift identifiers." },
      { step: "Set each colour with the field beside its name, or add rows with Add." },
      { step: "Copy the declarations and paste them inside a UIColor extension or namespace struct." },
    ],
    whenToUse:
      "Use this when an iOS project needs a block of colour constants converted from a palette. Use the Flutter or Android exporters for those platforms, or the design token generator when the colours need to travel as a document instead of as code. Before the hex becomes a UIColor literal, the {{color-format-converter|color format converter}} shortens the checking, and a palette that arrives as a token document rather than rows is the {{figma-token-generator|figma token generator}}'s output.",
    faqs: [
      {
        q: "Why are the components decimals instead of hex?",
        a: "UIKit takes red, green and blue as fractions between zero and one, so each channel of the hex value is divided by 255. Three decimal places is finer than a screen can show.",
      },
      {
        q: "Is the conversion colour-managed?",
        a: "No. Each channel is simply divided by 255, which matches the sRGB interpretation a hex value from a design tool normally carries. Wider-gamut colour spaces need a different initialiser.",
      },
      {
        q: "Can I output translucent colours?",
        a: "Not here — every line carries an alpha of one. Apply opacity at the point of use in Swift when a translucent variant is needed.",
      },
      {
        q: "Does it handle dark mode?",
        a: "No. Each colour is a single static value. Dynamic colours that differ by appearance need a dynamic initialiser or an entry in an asset catalogue.",
      },
      {
        q: "Do the declarations have to live in an extension?",
        a: "They are top-level static lets, so they need a home — an extension on UIColor or your own enum namespace — before they compile. The block itself carries no type declaration.",
      },
    ],
  },
};
