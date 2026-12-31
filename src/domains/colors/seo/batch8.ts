import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 8 (alphabetical slugs 69-75).
 *
 * The three exporter slugs here became distinct tools when the shared
 * PaletteExporter was split into per-format factories, so each documents a
 * genuinely different artefact (JSON data, a PNG strip, SVG markup).
 *
 * Skipped from this window:
 *  - color-picker-with-favorites — still flagged: the slug advertises saved
 *    favorites but the ColorPicker component has no favorites feature at all.
 *  - color-picker-with-history — renders the identical ColorPicker as
 *    color-picker, whose Recent history is documented on the canonical page.
 */
export const SEO_BATCH_8: Record<string, ToolSeo> = {
  "color-palette-json-exporter": {
    keywords: [
      "color palette json exporter",
      "palette to json array",
      "export palette as json",
      "hex array json",
    ],
    intro:
      "The color palette JSON exporter turns an editable palette into a pretty-printed JSON array of uppercase hex values, ready to paste into code.",
    content:
      "The color palette JSON exporter edits a palette and writes it out as JSON. You keep a list of colors and the panel beside it shows the result: a JSON array in which each entry is an uppercase six-digit hex string, indented two spaces and spread one value per line. A copy button lifts the whole thing onto the clipboard. It is the direct answer to a recurring chore, which is taking colours you chose visually and getting them into a place where code can read them without hand-typing hashes and commas.\n\nThe exact shape is worth stating because it decides where the output can be used:\n\n- What comes out is a JSON array, not an object: it opens with a square bracket, holds a string per colour, and closes.\n- The values are uppercased for consistency and indented two spaces, one per line, so the result reads cleanly in a diff.\n- Because it is an array, order is preserved exactly as you arranged it, which is what a ramp, a chart series or anything positional depends on.\n\nThat array-versus-object distinction is the one real design choice in an exporter like this. An array keeps sequence, which is what you want for a ramp, a chart series or anything positional where the first colour means something different from the fourth. An object lets you reach a colour by name, which is what you want once values have roles attached. This tool produces the array form. If your target needs keys, the object and token generators cover that direction, and the CSS exporter produces declarations rather than data.\n\nIn practice the palette-to-json array route shows up wherever a list of values has to be consumed programmatically. Charting libraries take a series palette as an array. Test fixtures often snapshot a palette. Canvas and WebGL pipelines want plain values. Documentation sites generate colour tables from a JSON file. In all of those cases the array is exactly the right container, and generating it here removes the class of bug where a stray comma or a missing quote breaks a parse.\n\nThe workflow is deliberately short: edit the palette, watch the output update, copy it, paste it where it belongs. Because the editor is live there is no export step to remember, and the output can never disagree with what is on screen. Keeping the palette in one generated file rather than scattering literals through a codebase is the maintenance benefit, and starting from generated output rather than typing it by hand is what removes the typographic risk.\n\nTwo limits are worth knowing before you commit to this format:\n\n- The output carries no names, so nothing in the file says which colour is a surface and which is an accent; that meaning lives only in the order and in your own documentation.\n- It records hex only, with no rgb or hsl equivalents and no alpha channel, so a pipeline that needs those has to convert downstream.\n\nFor a clean palette to json array that code can read immediately, that narrowness is exactly what makes it paste-ready, so it remains the fastest way to export palette as json when the consumer expects a plain list of hex values, and where a target simply wants a hex array json file and nothing else, this produces it in one copy.\n\n",
    howTo: [
      { step: "Edit the palette in the left-hand card, adding or removing rows as needed." },
      { step: "Read the JSON array in the panel beside it — it updates with every change." },
      { step: "Copy the array into a .json file, a module, a fixture or a build script." },
    ],
    whenToUse:
      "Use this exporter when a list of colour values needs to be machine-readable as an array. Use the object or token generators when keys and types are required, and the CSS exporter for stylesheet declarations. When keys and types are needed, the {{color-object-generator|object generator}} and the {{color-token-generator|token generator}} cover that direction, and the {{color-palette-css-exporter|CSS exporter}} produces declarations rather than data.",
    faqs: [
      {
        q: "Is the output an array or an object?",
        a: "An array. It is a square-bracketed list of uppercase hex strings, indented and one per line, which preserves the order you arranged.",
      },
      {
        q: "Are the hex values uppercase?",
        a: "Yes. Values are normalised to uppercase six-digit hex for consistency wherever a case-sensitive comparison might be made.",
      },
      {
        q: "Does it record colour names or roles?",
        a: "No. The array holds values only, so any meaning such as surface or accent lives in the order and in your own documentation.",
      },
      {
        q: "Can I paste it directly into a config file?",
        a: "Yes, for any target that accepts a JSON array of strings — a chart palette, a fixture, a build script or a documentation source.",
      },
      {
        q: "Does the array keep the order I arranged?",
        a: "Yes. It is an array rather than an object, so the sequence is preserved exactly as the rows stand, which is what a ramp or a chart series depends on.",
      },
    ],
  },

  "color-palette-png-generator": {
    keywords: [
      "color palette png generator",
      "palette strip image",
      "export palette as png",
      "color ramp image download",
    ],
    intro:
      "The color palette PNG generator renders your palette as a horizontal strip image and downloads it, with the on-screen preview drawn from the exact same canvas.",
    content:
      "The color palette PNG generator turns a palette into a picture. You edit a list of colours, and the tool draws them as a single horizontal strip with one solid block per colour, then offers the result as a downloadable PNG, laying the palette out as a palette strip image rather than as data or markup. Because the preview on screen is the canvas that gets exported rather than a separate mock-up, what you see is precisely what lands in the file, which is a small thing that removes a lot of doubt when a swatch has been handed to someone else.\n\nThe geometry is fixed and predictable:\n\n- Each colour occupies a cell one hundred and sixty pixels wide, the strip is two hundred pixels tall, and the total width is the cell width multiplied by the number of colours.\n- A six-colour palette therefore produces a nine-hundred-and-sixty by two-hundred image, and a five-colour palette produces eight hundred by two hundred.\n- The image is redrawn whenever the palette changes, so adding or removing a colour re-proportions the strip immediately instead of leaving a stale preview behind.\n\nChoosing PNG over the other export formats is a decision about where the artefact is going. A PNG is understood everywhere and needs no viewer, no stylesheet and no markup: it drops into a slide deck, a documentation page, a pull request description, a design hand-off or a chat message and looks the same for everyone. Raster also means the pixels are final, so there is no question of how a renderer might interpolate the edges. If the destination is a document rather than a codebase, a strip image is usually the format people actually want.\n\nThere are two related jobs this covers well. The first is illustration: a header or divider that shows a scheme at a glance. The second is verification, because a strip laid out end to end is a much better way to judge whether a palette progresses evenly than a scatter of swatches seen one at a time. Adjacent steps that are too close together, or a jump that breaks the sequence, become obvious when the colours share an edge.\n\nIt is worth knowing what the image deliberately leaves out:\n\n- The strip is unlabelled: no hex values, no names and no borders between the blocks, which keeps it clean for visual use but means it is not a specification sheet.\n- The height and cell width are fixed, with no spacing, padding or label controls.\n- It is a plain raster, so for editable markup the SVG exporter is the vector route and for printed codes the labelled swatch export carries them.\n\nTreat it as a color palette png generator in the straightforward sense: edit the list, preview the strip, download the file. Keeping the palette in the tool rather than in an image editor means the strip can be regenerated the moment a value changes, which is precisely the point of generating the color ramp image rather than cutting one out of a screenshot and shipping it with stale colours. When the deliverable is a plain picture, that is the shortest route to export palette as png, and the fact that the strip is regenerated on every edit is what makes a color ramp image download worth generating rather than recreating.",
    howTo: [
      { step: "Edit the palette until the strip looks right." },
      { step: "Check the preview, which is the canvas that gets exported rather than a mock-up." },
      { step: "Press Download .png to save the strip." },
    ],
    whenToUse:
      "Use this generator when the palette needs to travel as a plain image — slides, docs, hand-offs or chat. Use the labelled swatch export when the values must be printed on the artefact, and the SVG exporter when you need editable vector markup. The {{color-palette-svg-exporter|SVG exporter}} produces editable vector markup instead of pixels, and the {{color-swatch-png-generator|labelled swatch export}} prints each value on its own card.",
    faqs: [
      {
        q: "What size is the exported image?",
        a: "Each colour gets a cell one hundred and sixty pixels wide and the strip is two hundred pixels tall, so the width is that cell width multiplied by the number of colours.",
      },
      {
        q: "Does the preview match the download?",
        a: "Yes. The on-screen preview is drawn from the same canvas that produces the PNG, so the file matches what you see exactly.",
      },
      {
        q: "Are the hex values shown on the image?",
        a: "No. The strip is unlabelled. Use the labelled swatch export if the codes need to appear on the artefact itself.",
      },
      {
        q: "Is it updated when I change a colour?",
        a: "Yes. The image is redrawn whenever the palette changes, so the strip re-proportions and recolours immediately rather than going stale.",
      },
      {
        q: "What are the exact pixel dimensions of the strip?",
        a: "Each colour is 160 pixels wide and the strip is 200 pixels tall, so the width is 160 times the number of colours — 960 by 200 for six colours, 800 by 200 for five.",
      },
    ],
  },

  "color-palette-svg-exporter": {
    keywords: [
      "color palette svg exporter",
      "palette to svg",
      "svg swatch strip",
      "export palette as svg code",
    ],
    intro:
      "The color palette SVG exporter writes your palette as vector markup — one rectangle per colour — which you can copy or download as an .svg file.",
    content:
      "The color palette SVG exporter converts a palette into vector markup rather than pixels. Edit the list of colours and the tool produces an SVG document containing one rectangle per colour, laid out left to right, with each rectangle carrying its fill value. You can copy the markup or download it as a file, and because the output is text it behaves like text everywhere: it can be read, edited, reviewed in a diff and committed to a repository.\n\nThe markup is deliberately minimal:\n\n- The document declares the SVG namespace, sets a width and height, and includes a viewBox so the strip scales predictably.\n- Each rectangle is ninety-six pixels square and positioned at an x offset equal to its index multiplied by ninety-six, so the strip grows one cell at a time as colours are added.\n- There are no groups, no transforms and no embedded styles — just filled rectangles in document order, which keeps the file simple enough to hand-edit.\n\nThe reason to choose SVG over a raster export is resolution independence. A vector strip can be scaled to a hero banner or shrunk into a favicon without any loss of edge quality, which matters for anything that will be displayed at different sizes. Because it is text, it can also be inlined directly into an HTML document, which avoids a separate network request, or assigned as a CSS background image with the markup embedded as a data URI. Neither trick works with a PNG.\n\nThree uses come up repeatedly. Display assets, where a crisp strip is needed at an unpredictable size. Inline decoration, where a small vector block is cheaper than a round trip for an image. And generation, where a build step or a template needs markup it can assemble rather than a binary it has to bundle. In each case the value is that the artefact stays editable and diffable instead of being a frozen bitmap.\n\nThere are a few deliberate omissions:\n\n- The markup carries no text labels, so the hex values are not printed on the artwork and a viewer sees only the colours.\n- The layout is a single row of equal squares with no spacing, padding or borders, so gaps between the blocks are edits you make to the rectangles' coordinates.\n- Only rectangles are emitted, with nothing for rounded corners or gradients, which keeps the output legible but leaves styling to you.\n\nFor producing a colour SVG swatch strip, then, the tool is at its most useful as a starting point: generate the markup, then either take it as-is or open it and adjust. Copying the source rather than downloading a file is often the better habit, because the markup is short enough to read at a glance and small enough to paste straight into a stylesheet or a component, which is exactly where an editable vector artefact earns its keep. For a palette to svg conversion you intend to keep in a repository, the markup is the durable form: readable in review, diffable between changes and rebuildable at any size. And when someone asks you to export palette as svg code that they can edit themselves, that editability — not the file itself — is the real deliverable.",
    howTo: [
      { step: "Edit the palette until the colours are right." },
      { step: "Read the SVG markup beside it, which updates as the list changes." },
      { step: "Copy the markup or press Download .svg." },
      { step: "Adjust the rectangle coordinates or sizes in the markup when the layout needs changing." },
    ],
    whenToUse:
      "Use this exporter when you need a scalable, editable representation of a palette for the web or for version control. Use the PNG generator when a plain image is more convenient, and the labelled swatch export when the values must be visible. When a plain image is more convenient the {{color-palette-png-generator|PNG palette generator}} draws the strip as pixels, and when the codes have to be visible the {{color-swatch-png-generator|labelled swatch export}} prints them.",
    faqs: [
      {
        q: "What does the markup look like?",
        a: "An SVG document with the namespace, width, height and a viewBox, followed by one ninety-six pixel square rectangle per colour, each filled with its value and positioned left to right.",
      },
      {
        q: "Why use SVG instead of a PNG?",
        a: "A vector strip stays sharp at any size, and because it is text it can be inlined in HTML, embedded as a CSS background, reviewed in a diff and version-controlled.",
      },
      {
        q: "Are the hex codes printed on the artwork?",
        a: "No. The output is rectangles only, so the values are not shown. Add text elements yourself if the artwork needs to display them.",
      },
      {
        q: "Can I adjust the layout?",
        a: "Yes. The markup is short and plain, so the rectangle coordinates, sizes or spacing can be edited directly after copying it.",
      },
      {
        q: "Can the strip be scaled to any size?",
        a: "Yes. It is vector markup with a viewBox, so it stays crisp from a favicon up to a hero banner, and the file can be inlined into HTML or embedded as a CSS data URI.",
      },
    ],
  },

  "color-picker": {
    privacy: "Color Picker computes the preview in the page and saves Recent colors in this browser’s localStorage under racira-recent. That history can survive closing the tab; clearing this site’s stored data removes it. The picker code does not send color selections to an API.",
    keywords: [
      "color picker",
    ],
    intro:
      "Choose a HEX color and preview it beside a Recent history of up to 12 colors. The color picker accepts typed HEX values or the browser’s color control.",
    content:
      "The color picker combines a Color field, a large preview rectangle and a Recent section. It is useful when you already have a HEX value to inspect or want to choose a color visually and return to it later. Changes appear immediately after a complete value is accepted; there is no Generate or Apply button. The preview shows one solid color rather than a sample layout, image or text contrast result.\n\nUse the small colored square beside Color to open the browser’s native color chooser. Its appearance and available controls depend on the browser and operating system. Alternatively, type three or six hexadecimal digits in the text box, with or without a leading hash. Letters A through F may be uppercase or lowercase. Three-digit shorthand repeats each digit, so #0F0 expands to #00FF00. The input is styled in uppercase, even though normalized values used internally can be lowercase.\n\nWorked example: enter #0F0 in Color. The tool’s HEX acceptance check returns true, and its normalization function returns #00ff00. The large rectangle therefore becomes the same green as #00FF00. After the change, the green color joins Recent. Select a different color and click that green Recent tile to restore it to the preview. This example checks shorthand expansion; the tool does not display an RGB conversion row or a separate calculated output panel.\n\nRecent is maintained as a list with the current value first. When the same stored value is selected again, the matching entry is removed from its earlier position before being placed at the front. The list is cut off after 12 entries, so older entries disappear as more colors are chosen. The code compares stored strings directly rather than deduplicating by a perceptual color distance. Treat the tiles as a short working history rather than a permanent palette collection with named slots.\n\nHistory is loaded from the browser’s localStorage entry named racira-recent after the page mounts. Updates are written back there, which allows colors to remain after closing and reopening the page in the same browser profile. A private browsing session or clearing site data can remove that history. There is no on-page clear-history button, favorites list, account synchronization or palette download. If a color matters beyond the next few selections, record its HEX text separately.\n\nAn unfinished value stays visible in the text box and produces an input warning while the preview keeps the last accepted color. For example, #12 is incomplete and does not replace the active color. CSS names, rgb() text, hsl() text and eight-digit alpha HEX are outside this field’s accepted input forms. An empty field also raises a prompt to enter a HEX color. Finish the value before judging whether the preview has updated.\n\nThe preview is a visual aid for a solid screen color. It does not calculate accessibility, simulate printing, identify a nearest name or offer a Copy button. Selecting an appealing tile says nothing about its contrast against a page background. When transferring a choice into another application, use the text field’s value and check the destination’s background separately. Browser display settings can also affect how the same numeric color looks.",
    howTo: [
      { step: "Enter a complete three- or six-digit HEX value in Color, or open the colored square’s chooser." },
      { step: "Inspect the large solid preview after the value is accepted." },
      { step: "Click a tile in Recent to reuse an earlier color; select and copy the Color text when you need its value elsewhere." },
    ],
    whenToUse:
      "Use this picker for a solid color you can type or choose visually. For a coordinate inside a file, open {{image-color-picker|Image Color Picker}}; for a foreground and background decision, use {{contrast-checker|Contrast Checker}}.",
    faqs: [
      {
        q: "Why are my Recent colors still here after reopening the page?",
        a: "Color Picker writes its 12-entry history to racira-recent in localStorage. It persists in the same browser profile until replaced or removed through site-data controls.",
      },
      {
        q: "Where is the Copy button in Color Picker?",
        a: "This picker has no Copy button. Select the HEX text in Color and copy it using your keyboard or context menu.",
      },
      {
        q: "Why does the preview stay green while I type #12?",
        a: "The field commits only complete three- or six-digit HEX input. #12 remains an invalid draft, so the preview continues to show the previous accepted value.",
      },
      {
        q: "Can Color Picker save a named favorite?",
        a: "Recent tiles have no names or favorite setting. The list holds at most 12 stored values, with new selections displacing older ones.",
      },
    ],
  },

  "color-preview-on-background": {
    keywords: [
      "color preview on background",
      "preview a color on a background",
      "color over background preview",
      "check a color against a background",
    ],
    intro:
      "The color preview on background places any color onto a background you choose, showing it as a filled block and as text so the pairing can be judged as it will really appear.",
    content:
      "The color preview on background is a two-input pairing check. You set a colour and a background, and the tool renders the two together at a size you can actually judge: a solid block of the colour sitting on the background, plus two lines of sample text in that same colour on that same surface. Beneath sits a readout of both values. It answers a question that is genuinely hard to settle from memory, which is whether a colour still works once it is surrounded by something else instead of sitting alone on a neutral swatch.\n\nThe reason a pairing has to be seen rather than reasoned about is that colour is judged relative to its surroundings. The same blue reads as bright against charcoal and as heavy against cream, and a mid grey that looks balanced on white can look almost black on a dark surface. Two values that seem identical when examined one at a time can shift in the company of a third, so the reliable way to preview a color on a background is to use the surface it will actually live on rather than an approximation.\n\nThe two parts of the sample are doing different jobs, and it is worth understanding which one you are reading:\n\n- The filled block is the colour as an area — a button, a panel, a chart series, a border — and shows whether the colour separates from its surroundings or quietly disappears into them.\n- The text lines show the same value used as type, at a heading size and at a body size, which is where pairings most often fail: thin strokes deliver far less of the colour to the eye than a solid area does.\n- A readout beneath the sample reports both values as hex, updating as you work.\n\nIn practice the background is the constraint, so set it first. If a design already fixes the surface — a cream page, a dark dashboard, a tinted panel over a photograph — then the question is not what the background should be but which foreground survives it, and fixing the surface first turns the tool into a search rather than a compromise. From there, tuning the colour is quick, because the sample updates as you work and both values stay visible as hex. Ordering a color over background preview this way also makes it obvious early when no single colour will do and the surface itself has to move.\n\nWhat it will not do is grade the result:\n\n- No contrast ratio is shown, so the tool will cheerfully display a pairing that is technically unreadable and the judgement stays with you.\n- One pairing at a time — comparing three candidates means three separate passes rather than a row of alternatives.\n- Both inputs are colours rather than arbitrary CSS, which places gradients and other background syntaxes outside its scope.\n\nWhich leaves the question of when to reach for it. It is at its best whenever a colour and a surface have to be chosen together: picking an accent that must hold up on an existing brand background, checking that a new section fill does not swallow its own text, or settling a subtle border that only reads if it sits a shade or two off the surface. Because it shows the pairing in context and nothing else, it is the fastest way to check a color against a background before that combination is committed to a token file, and the block-plus-text sample covers the two ways a colour is almost always used.",
    howTo: [
      { step: "Set the background first, since the surface is usually the constraint the pairing has to survive." },
      { step: "Set the colour you are testing as the foreground value." },
      { step: "Judge the filled block for area use and the two text lines for type use." },
      { step: "Read both hex values from the pairing card and copy whichever one you need." },
    ],
    whenToUse:
      "Use this preview when a color and a surface have to be chosen together and the result needs judging by eye. Use a contrast checker when you need the ratio, and the format validator when you want an explicit valid or invalid verdict. For the ratio itself use the {{contrast-checker|contrast checker}}, and for a single CSS background value the {{css-background-color-preview|CSS background preview}} renders it without a foreground colour to pair against.",
    faqs: [
      {
        q: "How do I set the two colors?",
        a: "Both are color fields, so you can type a hex value or pick by eye. The pairing panel then records both values so the combination can be copied exactly.",
      },
      {
        q: "Does the preview tell me whether the text is readable?",
        a: "Only visually. No contrast ratio is calculated, so a pairing that is technically unreadable will still render happily. Use a contrast checker when you need the number.",
      },
      {
        q: "Can I put a gradient behind the color?",
        a: "No. Both inputs are single colors rather than arbitrary CSS, so gradients and other background syntaxes are outside its scope. The single-value CSS previewer covers those.",
      },
      {
        q: "Can I compare several candidates at once?",
        a: "No. One pairing is shown at a time, so comparing three candidates means three separate passes rather than a single row of alternatives.",
      },
      {
        q: "Does it tell me whether the pairing is readable?",
        a: "No. No contrast ratio is shown, so the judgement stays with you; a pass or fail verdict is what the contrast checkers are for.",
      },
    ],
  },
};
