import { PRIVACY_SECURITY_TEXT } from "../privacy";
import type { ToolSeoEntry } from "../tool-seo";

/** Racira Fonts SEO content — batch 3 (CSS & web, decorative, preview). */
export const typographySeoBatch3: Record<string, ToolSeoEntry> = {
  "css-font-stack-builder": {
    keywords: [
      "css font stack builder",
      "fallback chain",
      "generic family",
      "emoji fallback",
    ],
    intro:
      "The CSS font stack builder assembles a font-family declaration in the order it is read: primary face, optional second face, generic family, and an optional emoji tail. The chain only ever shows itself when something is missing, which is exactly when it matters.",
    content:
      "The CSS font stack builder assembles a font-family declaration from four slots and previews it on real text. The order is the whole structure, and each slot has a job.\n\n- Primary face, chosen from the catalogue and quoted with its own stack, so the declaration can be pasted into any project.\n- An optional second face for the fallback chain, reduced to a bare family name so it does not drag the first face's generic families along with it.\n- The generic family last, which is the promise the browser can always keep: sans-serif, serif, monospace, system-ui or cursive.\n- An optional emoji fallback of three colour-emoji families, appended after the generic family so a glyph that no text face carries still renders as an emoji.\n\nA font stack is read left to right, and each entry is tried per character rather than per page. That is why the chain is invisible most of the time and suddenly visible in three situations: the primary face has not loaded yet, it is missing a glyph the copy needs, or it fails to load at all. The generic family at the end is not decoration — it is the entry that decides which metric the browser falls back to, so choosing serif under a sans primary produces a visibly different page during the swap period.\n\nThe panel reports the face count, the terminal family and the primary face's category, which together answer the question the declaration raises: how far does this chain have to stretch. The emoji tail is a good example of a decision that costs nothing when it is not needed and rescues a page when it is: a dingbat, a flag or a pictogram outside the text face renders as a coloured glyph rather than a blank box. The exported declaration is a single font-family line, and the preview shows the stack at two sizes, since a fallback that reads acceptably at 28 pixels can look wrong at 15.\n\nFour limits come with a one-line declaration, and each one explains why a particular problem moves to another tool.\n\n- It cannot express a unicode-range, so a stack cannot tell the browser which characters should come from which face; that belongs in the at-rules for the webfont.\n- It offers no metrics matching, so a fallback with different proportions still shifts the layout when the primary lands, which is a job for the size-adjust descriptor.\n- The catalogue is the only source of faces, so a project with a licensed family pastes the declaration and edits the first entry by hand.\n- The emoji fallback is all or nothing: three entries are added or none, so a page that needs a single symbol family carries the whole group.\n- Nothing limits the length of the chain, and a stack can grow until no one can say what each entry contributes, which is the failure this tool exists to make visible.\n\nWhat it does not need to do is verify anything: the declaration is valid CSS whatever the faces are, and the browser resolves it at render time. The discipline is in the order and in quoting names that contain spaces or a reserved word, which is the one place a hand-written stack usually breaks.",
    howTo: [
      { step: "Choose the primary face and note the category the panel reports, since that is the metric the generic family should match." },
      { step: "Add a second face only if there is a specific gap to fill, and check the face count readout rather than extending the chain for its own sake." },
      { step: "Set the generic family to match the primary's category, then decide whether the emoji fallback is worth its three entries." },
      { step: "Copy the declaration and paste it into the stylesheet, then confirm in the browser that a missing glyph and a blocked webfont both land where the chain intends." },
    ],
    whenToUse:
      "Reach for it when a font stack has grown by accident and nobody can say what each entry is for, when a page shows blank boxes for a symbol the text face lacks, or when a webfont swap has to be made less jarring and the generic family is the only lever available. The order is the transferable lesson. For the metric matching that removes the jump, the {{css-variable-font-builder|CSS variable font builder}} covers size-adjust; the {{system-font-stack-generator|system font stack generator}} builds the zero-download alternative, and the {{font-face-generator|font-face generator}} writes the declarations the stack refers to.",
    faqs: [
      {
        q: "How does a browser choose from a font stack?",
        a: "Per character and left to right. For each glyph the browser tries the first family, then the next, and so on until one resolves; the generic family at the end guarantees that something always does. That is why a stack can look correct for months and then show a fallback for a single character.",
      },
      {
        q: "Why put the generic family last?",
        a: "Because everything after it is unreachable. A generic family always resolves, so an entry listed after sans-serif never gets a chance. That is also why the emoji tail is appended after the generic family in this tool: the emoji families are reached for characters the earlier entries cannot supply.",
      },
      {
        q: "What does the emoji fallback add?",
        a: "Three colour-emoji families appended to the chain. Without them a pictogram outside the text face can render as a blank box, depending on the platform. With them the character resolves to a coloured glyph, at the cost of three entries that most stacks never need to use.",
      },
      {
        q: "Does the fallback affect layout?",
        a: "It can. Each family has its own metrics, so text rendered in the second face occupies different line lengths and heights from the same text in the first. Matching those metrics is what the size-adjust descriptor is for; a stack cannot do it, since the chain has no place to state a size adjustment.",
      },
      {
        q: "When do I need to quote a family name?",
        a: "Whenever the name contains a space or a word that could be read as a keyword. Quoting is always safe, so the tool quotes every named family. The one case worth care is a name that also matches a generic family, such as a family literally called monospace, which needs quoting to be treated as a name.",
      },
    ],
  },

  "system-font-stack-generator": {
    metaDescription: "Compare six system font stacks, preview your own text, and copy a CSS fallback sequence for interface, serif or monospace typography.",
    privacy: "The specimen applies a local system stack and does not load the Typography preview catalog. Your phrase stays in the preview, while the site's regular assets load separately.",
    keywords: [
      "system font",
      "fallback",
      "monospace",
    ],
    intro:
      "System Font Stack Generator previews six ordered CSS family lists for interfaces, prose and code. It gives you the same stack as a font-family declaration for a project where you want to use locally available faces.",
    content:
      "A system font stack gives a browser an ordered list of faces to try on the device. The first available family can vary by operating system, and a later entry may be used when the first family does not cover a specific character. The final generic family gives the browser a choice to use when earlier names cannot serve the text. In this tool, the selectable stack includes both the names and that fallback. The readout shows how many entries are listed and which generic or terminal entry completes the sequence.\n\nChoose Modern UI for a system-oriented interface stack. It starts with system-ui and includes alternatives such as Segoe UI, Roboto and Arial. Humanist and Neo-grotesque name particular families suitable for trying a different sans look, and Transitional serif prioritizes Charter and other serif options. Slab serif starts with Rockwell and includes other choices before the generic serif fallback. Monospace invites comparison of code, identifiers and aligned digits. Preview text can be changed to match the part of a project you are planning.\n\nFor a concrete example, choose Monospace. The readout shows seven entries, and the final family is monospace. The CSS is font-family: ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace;. Both specimen lines use that fallback ordering. If the first system generic resolves to a suitable font, there may be no visible effect from the other names. On a different machine or for glyphs the chosen face lacks, a later member may supply the needed outline. Copy the whole declaration if you want to retain the sequence.\n\nA safe font stack in one design can change the fit of another. For example, a flexible navigation row may accept either of two sans options without trouble, while labels constrained to a fixed width may wrap with one face and fit with another. A serif chapter opener can also change character when its first available face differs. Try a specimen that includes real sentence lengths and any symbols or numbers that affect alignment. The preview represents how your current browser resolves the list, not a picture of the same stack on multiple operating systems.\n\nThe stack itself has no font download rule. A consuming site can still introduce a webfont by adding a face with one of those names, and site assets have their own network behavior. CSS generic families and installed fonts may also vary with browser preferences, languages and user settings. Use the output when that flexibility is acceptable. Where identical metrics are essential, plan font distribution and fallback behavior within the consuming project so typography choices can be tested across its supported devices.",
    howTo: [
      { step: "Select the stack family that matches the design role, such as modern UI for navigation or monospace for a console." },
      { step: "Enter your own words in Preview text. Compare the selected stack with another choice on the same sample." },
      { step: "Review the final fallback and copy the declaration. Apply it to the appropriate selector and examine how the destination behaves on its target systems." },
    ],
    whenToUse:
      "Use the {{font-previewer|Font Previewer}} for adjustable specimens from a fixed webfont catalog. The {{google-fonts-css-generator|Google Fonts CSS Generator}} writes the stylesheet link when a project deliberately uses Google-hosted resources.",
    faqs: [
      {
        q: "Why does this look different on two operating systems?",
        a: "They can supply different installed families or resolve the system generic to different fonts.",
      },
      {
        q: "Do all names get applied at the same time?",
        a: "The browser uses the ordered list and moves further down when a family is unavailable or lacks a needed glyph.",
      },
      {
        q: "What does the Terminal family readout mean?",
        a: "It shows the last entry in the fallback list, which provides a default when earlier entries do not cover the text.",
      },
      {
        q: "Will this make code columns line up?",
        a: "A monospace face supports equal-width characters for covered glyphs. Verify alignment where the text includes uncommon symbols or fallback.",
      },
      {
        q: "Can I copy the sample phrases with the CSS?",
        a: "The Copy button on the output takes the CSS declaration. Select sample text separately if you need it.",
      },
    ],
  },

  "font-face-generator": {
    metaDescription: "Write a CSS @font-face rule with an installed-font lookup or file path, format hint, weight range, style, loading behavior and optional Unicode coverage.",
    privacy: "This tool treats the file address as generated code content. It does not make a request to that address or send the family, range or weight fields to a font provider.",
    keywords: [
      "font-family",
      "unicode-range",
      "font-display",
    ],
    intro:
      "Font Face Generator helps declare a font file or installed face and gives you the matching font-family usage. It shows how the descriptors fit together before you paste the rule into a stylesheet.",
    content:
      "An @font-face declaration gives a font a family name and tells the browser where that face can be found. This name is an alias you will use in ordinary font-family declarations. It can match a face's marketed name or be chosen to identify a project resource. An optional local name looks for an installed face. When you provide both sources, the browser considers the local name first and the file URL after it. Keeping only the file is useful if you want to avoid an older local copy that could differ from the version you distribute.\n\nThe Format menu writes the CSS format hint for the resource. Choose woff2, woff, truetype or opentype according to the actual file. Weight accepts a single number from 1 through 1000 or an ascending pair to describe a range. A range can describe a variable font that actually supports it. The style menu chooses normal, italic or oblique as a descriptor. Font-display controls part of the browser's loading and fallback behavior, with options including swap, block, fallback, optional and auto. Loading outcomes also depend on the browser, the cache and the speed of the font resource.\n\nFor a worked example, set font-family to Atlas Text, clear the local name and enter /fonts/atlas-text.woff2. Choose woff2, enter a weight range of 100 900, leave style normal and choose swap. Put U+0020-007E into the unicode-range field. The declaration includes a quoted Atlas Text alias, a url source with format(\"woff2\"), font-weight: 100 900 and unicode-range: U+0020-007E. The usage panel shows the family with a sans-serif fallback and uses a weight of 100 as a concrete example within the range. Choose a different matching weight in your own component as needed.\n\nThe local system specimen uses the entered family alias with a generic fallback. It does not fetch the supplied URL, test its headers or try to read the font file. That distinction matters when the default file path is an example or the font is not installed. Check that your project's stylesheet and asset URLs are resolved in the intended environment. A relative source path resolves in relation to the stylesheet using it. An HTTP resource may also depend on hosting configuration and policies for loading fonts across origins.\n\nThe optional unicode-range limits the code points associated with the CSS face. It does not carve a subset out of a font file. Specify the positions actually supported by your face and leave the field empty when there is no intended scope. Very broad or mismatched ranges can affect fallback and can cause the browser to consider a source for content the font cannot render. Copy the generated rule and usage together so your selectors and the font descriptors stay consistent.",
    howTo: [
      { step: "Enter the family alias and a local name, a font file URL, or both. Select the format that matches the file when using a URL." },
      { step: "Set the weight or weight range and style. Choose a loading strategy and enter a Unicode range only if it reflects your planned coverage." },
      { step: "Copy the font-face rule and the usage example into the destination CSS. Validate the resource and its rendered text in that project." },
    ],
    whenToUse:
      "Use the {{font-base64-encoder|Font Base64 Encoder}} to wrap a local file into a CSS data URI. The {{variable-font-sliders|Variable Font Sliders}} can help compare manual axis settings on the catalog faces.",
    faqs: [
      {
        q: "Does the local name have to equal my family alias?",
        a: "It has to identify the installed font you intend the browser to try. The alias is the name you use in your own CSS.",
      },
      {
        q: "Can I generate a rule for a single weight of 600?",
        a: "Enter 600 in font-weight and select a matching source file.",
      },
      {
        q: "Do I have to fill unicode-range for Latin text?",
        a: "No. Omit it if you do not need to restrict the declaration to particular code points.",
      },
      {
        q: "Why might the local specimen look like a default system font?",
        a: "A face matching your alias may be unavailable on the device. The specimen then uses a generic fallback.",
      },
      {
        q: "Does a format hint convert a TrueType file to WOFF2?",
        a: "The hint describes a resource. Use a file that is already encoded in the selected format.",
      },
    ],
  },

  "google-fonts-css-generator": {
    metaDescription: "Generate Google Fonts CSS2 link tags and matching family rules for catalog choices, selected weights, optional italics and a font-display strategy.",
    privacy: "This generator creates Google URLs as plain output. It makes no Google Fonts request itself. A page that includes the generated stylesheet link may send the visitor's network and browser information to Google.",
    keywords: [
      "Google Fonts",
      "CSS2",
      "font-display",
    ],
    intro:
      "Google Fonts CSS Generator writes the stylesheet URL, HTML link tags and CSS rules for settings you choose from a fixed catalog. You can review the output without requesting those files on this page.",
    content:
      "A Google Fonts CSS2 request lists the families that a page wants and the styles to load for each one. The generator uses family checkboxes and weight buttons so the URL contains only catalog names and supported selections. It encodes spaces in multiword family names as plus signs. Weight values are ordered numerically before they are placed in the query. Selecting italics adds a separate axis, with upright tuples first and italic tuples after them. The family CSS rules refer back to those choices with an appropriate generic fallback for each catalog family.\n\nUse only the weights that the consuming page actually uses. A request for additional styles can add font transfers when those styles appear in the page, and unnecessarily broad requests can make the chosen fonts harder to account for. A website that uses a regular paragraph face and bold heading might need only two weights. If you use rich text with italic emphasis, you may want italics in the request as well. In this catalog, the generator shows a message when a selection combines italics with Space Grotesk or Manrope. It also rejects 300 when Playfair Display is selected.\n\nFor a worked example, select Inter alone and turn on weights 400 and 700. Enable Include italic styles and keep display at swap. The URL shown is https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,700;1,400;1,700&display=swap. The tags output encodes the ampersand for HTML source. Its usage block supplies an Inter class with a sans-serif fallback. If you turn off italics while retaining both weights, the family parameter changes to Inter:wght@400;700. The tuple count changes from four to two.\n\nThe generated HTML includes preconnect hints for the stylesheet and asset hosts along with the stylesheet link. Place these in an appropriate part of the document, then use one of the generated family rules or put the stack into application styles. The links only provide the requested faces. The CSS rule and your own selector determine which elements receive them. The menu's display value sets the font-display option in the Google Fonts stylesheet request and helps determine how the receiving page handles fallback during loading.\n\nCopying either output only puts text on the clipboard. A visitor to a page that includes the HTML can make requests to Google for styles and font files. Determine whether that deployment behavior fits your project. The tool uses a defined list of families and does not query Google's current catalog or confirm the availability of the stylesheet over the network. Test the final result in the environment where you use the links, especially for language coverage, fallback and changing support from the provider.",
    howTo: [
      { step: "Select the catalog families your page will use. Toggle the weight buttons to match the font styles in your design." },
      { step: "Choose whether to request italics, and select the display strategy. Resolve any catalog compatibility message before copying." },
      { step: "Copy the tags to the receiving HTML and the family rules to its stylesheet. Apply the rule to the parts of the page that use each family." },
    ],
    whenToUse:
      "Use the {{font-face-generator|Font Face Generator}} when you have your own hosted file. The {{system-font-stack-generator|System Font Stack Generator}} creates a family declaration based on locally available system fonts.",
    faqs: [
      {
        q: "Why does the HTML show an escaped ampersand?",
        a: "In an HTML attribute the ampersand is written as an entity. The parsed link has the ordinary query separator.",
      },
      {
        q: "What happens if I turn off every weight?",
        a: "The tool asks for at least one weight and stops producing tags until the selection is valid.",
      },
      {
        q: "Does Include italic styles keep the upright variations?",
        a: "The CSS2 query includes both the 0 and 1 ital values at the selected weights.",
      },
      {
        q: "Can the tool search for a family outside the checkboxes?",
        a: "This generator supports its displayed catalog. It does not query or autocomplete the full Google Fonts collection.",
      },
      {
        q: "Do two families get different weights in one output?",
        a: "All selected families use the same active weights and italic setting. Generate separate links if each family needs different settings.",
      },
    ],
  },

  "css-clamp-calculator": {
    metaDescription: "Calculate a responsive CSS clamp rule from two font sizes and viewport widths. Copy rem or pixel output and inspect five points across the fluid range.",
    privacy: "The interpolation and code formatting run on the device. The values in the five endpoint fields are not appended to the page URL or sent to a calculation service.",
    keywords: [
      "clamp()",
      "viewport",
      "root size",
    ],
    intro:
      "The CSS Clamp Calculator converts two viewport and size endpoints into a CSS expression. It gives a rem output, a pixel variant and a table showing the interpolation between your chosen widths.",
    content:
      "Responsive dimensions do not always need separate media queries for each size. If you want a value to grow steadily over a chosen width interval, two points define a line. The calculator determines how much the size grows for each pixel of viewport width and where that line would intersect at zero width. It expresses the constant portion in rem or pixels and supplies the viewport portion in vw. CSS clamp() applies the lower bound, the preferred expression and the upper bound in one declaration.\n\nThe Min viewport field is the width at which the design should use the smaller size. The Max viewport is the corresponding width for the larger size. The width values must be at least a pixel apart, and the size values can stay equal or increase. The root size field is a conversion reference. A root reference of 16px makes a size of 16px equal to 1rem. If you want to reason about the equation entirely in pixel units, copy the px variant and compare it with the rem form before deciding which better fits the destination.\n\nFor a checked example, enter Min font size 16px, Max font size 24px, Min viewport 320px and Max viewport 1280px. Keep the root size at 16px. The growth is 8px across a width difference of 960px. The preferred value begins at approximately 13.3333px when the width is zero, and the vw coefficient is approximately 0.8333. The rem variant is clamp(1rem, 0.8333rem + 0.8333vw, 1.5rem). At the midpoint, 800px, the unrounded preferred line gives 20px and the behavior table shows 20px as the rendered value in the model.\n\nCheck the endpoints against the device range you actually intend to cover. A common mistake is to use the width of a content column as one of the viewport numbers. The CSS uses the width of the browser viewport, which can remain large even when a panel is narrow. A second source of differences is the root font size. If users have a larger root size or the site's styles change it, the rem bounds and the rem portion of the preferred value can change their pixel equivalents. The table shows the model at your supplied reference, not an inspection of another page.\n\nThe generator gives a custom property and a sample class applying the rem rule, with a fixed-pixel fallback declaration before it. Exported coefficients are rounded to make the rule readable, so small differences from the unrounded model can occur near the endpoints. Test the applied property in its surrounding layout and with your actual content. For a whole type hierarchy, deriving every role from the same body pair can be easier to maintain than collecting unrelated clamp values.",
    howTo: [
      { step: "Enter the desired size at each viewport endpoint, moving from the narrower viewport to the wider one." },
      { step: "Set the root size used for the rem calculation. Read the preferred term and compare the sample rows at the endpoints and midpoint." },
      { step: "Copy the CSS rule or px variant and use it for the property in your design. Verify it at widths inside and outside the interval." },
    ],
    whenToUse:
      "Use the {{fluid-type-scale-builder|Fluid Type Scale Builder}} to derive five role variables from one pair. The {{type-scale-generator|Type Scale Generator}} gives a fixed modular hierarchy when sizes do not need to change with viewport width.",
    faqs: [
      {
        q: "Can the minimum and maximum font sizes be equal?",
        a: "This produces a zero slope and a constant size.",
      },
      {
        q: "Why do I see a negative constant in some clamps?",
        a: "A steep line can cross below zero before the smaller viewport. Positive bounds constrain the CSS result to the chosen range.",
      },
      {
        q: "How many intermediate viewport samples are shown?",
        a: "There are five rows including the endpoints and the three quarter-interval positions between them.",
      },
      {
        q: "When would the px variant be useful?",
        a: "It lets you model or compare sizes without a rem conversion. For text, also test how enlarging text preferences affects the consuming design.",
      },
      {
        q: "Does the generated fallback pick the smaller size?",
        a: "The fixed fallback in the sample class uses the midpoint of the two sizes.",
      },
    ],
  },

  "text-shadow-builder": {
    metaDescription: "Design layered CSS text shadows with horizontal and vertical offsets, blur and hex colors with alpha. Preview on your chosen background and copy the CSS.",
    privacy: "The sample, colors and layer list are processed in the browser. CSS copy is local to the clipboard and the tool makes no requests based on your layer settings.",
    keywords: [
      "text-shadow",
      "blur",
      "layer",
    ],
    intro:
      "Text Shadow Builder combines independent shadow layers into one CSS declaration. Adjust their distance, softness and colors while comparing them on a specimen.",
    content:
      "A text shadow is painted from an offset silhouette of each glyph. Horizontal and vertical offsets define the direction and distance from the original text. A positive horizontal offset moves the shadow to the right, and a positive vertical offset moves it down. A negative offset has the opposite effect. Blur spreads the projected ink away from its sharp boundary. A blur of zero keeps the shape crisp and is useful for hard graphic effects or for checking exactly where the layer lands.\n\nMultiple shadows can contribute different effects. A compact layer close to the text can make edges appear distinct, while a larger translucent layer can create a softer impression of depth. The order in the list is the order exported in CSS, with the first shadow painted over later shadows. Add layer appends a layer, and Remove deletes the layer attached to that button. The color picker supplies an opaque color, while the companion hex field accepts three or six digits for opaque color or four or eight digits to include alpha. Hex alpha follows red, green and blue.\n\nThe default example uses two layers, a 0px horizontal and 2px downward offset with 4px blur in #0f172a, followed by 0px horizontal, 6px downward and 18px blur in #0f172a55. The CSS starts its text-shadow list with “0px 2px 4px #0f172a,” followed by the longer, more transparent layer. Remove the first layer and the second becomes the only declaration. If you remove both, the generated rule says text-shadow: none. Replacing the second color with #0008 creates a transparent black shadow with a single repeated alpha digit.\n\nText, Font size, Text color and Background allow you to see the setting on a sample. The CSS includes the same size, weight and colors where the class is applied. A pale shadow can be visible on a saturated sample background and disappear on a different one. Conversely, a heavy dark layer may be visually noisy at small sizes even if it gives a display heading the intended effect. Test the smallest relevant size and the real background before borrowing a treatment from a large headline.\n\nAn invalid hex draft hides the shadow and withholds the CSS until the values are corrected. The editor supports up to twelve layers and bounds offsets and blur, which makes it easier to find visually meaningful effects. The export does not animate shadows or test the resulting contrast against accessibility criteria. Altering blur and transparency also changes the edge appearance, so the same color pair can require a closer look when you move it to a small control, a label or a background with texture.",
    howTo: [
      { step: "Enter the sample and set its size, foreground and background before tuning the shadows." },
      { step: "Edit each layer's offsets, blur and color. Use the hex field for alpha, and add or remove layers to test their individual contribution." },
      { step: "Copy the CSS once all colors are valid. Apply the class in the destination and compare the result on its actual background." },
    ],
    whenToUse:
      "Use the {{text-gradient-maker|Text Gradient Maker}} for color changes within the letter shapes. The {{contrast-text-checker|Contrast Text Checker}} lets you compare the underlying opaque text and background pair.",
    faqs: [
      {
        q: "Which shadow sits above the others?",
        a: "The first entry is painted above later shadows, while the text sits above the resulting shadow stack.",
      },
      {
        q: "Can I remove every shadow?",
        a: "The output uses text-shadow: none when there are no layers.",
      },
      {
        q: "What does the last pair of digits in #0f172a55 do?",
        a: "It specifies alpha and makes the shade more transparent than the opaque #0f172a variant.",
      },
      {
        q: "Can the horizontal value be negative?",
        a: "A negative X moves the shadow to the left.",
      },
      {
        q: "Does the generated class use my preview background?",
        a: "It sets the background color along with the text color, size, weight and shadow treatment.",
      },
    ],
  },

  "outlined-text-generator": {
    keywords: [
      "outlined text generator",
      "text stroke",
      "paint order",
      "hollow text",
    ],
    intro:
      "The outlined text generator produces hollow lettering with CSS, where the outline is drawn by a text stroke and the paint order keeps that stroke from eating into the glyph. The paint order is the part that makes thick outlines look right rather than eroded.",
    content:
      "The outlined text generator takes a string, a size, a text stroke width and two or three colours, then renders the result and exports the CSS that produces it.\n\n- The stroke width runs from half a pixel to 8px, reported both in pixels and as a percentage of the em so the weight of the outline can be related to the type size.\n- The fill can be transparent for a hollow letter, white, near-black or amber, and the background is a separate colour so the hollow can be judged against the surface it sits on.\n- Size spans 24px to 160px and letter spacing from 0 to 0.2em, which is the range hollow caps need, since a stroke makes letters look tighter than a solid fill does.\n- The readout states the paint order as stroke then fill, which is the setting that stops the stroke from cutting into the counters.\n- Browser support is reported as complete for the stroke property across modern browsers, which is why it is the technique used here rather than an SVG outline.\n\nThe order of painting is the whole trick. A stroke is centred on the glyph outline, so half of its width falls inside the letter and, painted over the fill, it erodes the shape from within. Setting the paint order to stroke first, fill second puts the fill back on top of the inner half, which leaves the outline sitting outside the letterform at its intended weight. That matters most at thick widths in hollow text, where an eroded cap can close its counters entirely. The stroke is also reported as a share of the em, because a 2px outline on a 64px letter is a fine line while the same 2px on a 24px letter is a heavy frame, and the ratio is what tells you which you are looking at.\n\n- The preview sets the weight to 800 regardless of the chosen face, since hollow lettering needs heavy forms to stay legible, so the result is not a preview of a light or regular weight.\n- Nothing checks the stroke colour against the background, so an outline in a colour close to the surface can be produced and will be hard to read.\n- Fill options are a fixed list of four, so an arbitrary fill colour has to be typed into the CSS after copying.\n- Descenders and fine terminals can still look pinched at the heaviest stroke widths, and the preview is the place to notice it.\n- The output is CSS only: no image export, and nothing rasterises the result for use where a picture is required.\n\nUse it for display caps where the hollow form is the design: a hero heading, a section number, a poster line. Keep the stroke width at a small share of the em for anything that has to be read at a distance, and check the outline colour against the background rather than trusting the preview's contrast. Where the letter needs depth rather than an edge, the shadow text generator stacks soft layers, the 3D text effect preview builds an extrusion, and a fill that changes across the letter is the text gradient maker's job.",
    howTo: [
      { step: "Type the words in caps, since hollow lettering is nearly always a display setting and lowercase forms lose their counters first." },
      { step: "Set the size, then raise the stroke width and watch the percentage of em readout rather than judging the outline by eye alone." },
      { step: "Choose the fill and the background together, which is where a hollow letter is either legible or invisible." },
      { step: "Copy the CSS and paste it into the component, remembering that the paint order declaration is what keeps the stroke outside the letterform." },
    ],
    whenToUse:
      "Reach for it when a display heading wants a hollow treatment, when a poster or a section number needs an outlined figure, or when someone has produced an outlined heading with a stroke that has eaten the letters and the fix has to be explained. The paint order line is usually the whole answer. Line heights and page placement can be checked against the same specification with the {{type-scale-generator|type scale generator}}, while the {{shadow-text-generator|shadow text generator}}, the {{3d-text-effect-preview|3D text effect preview}} and the {{text-gradient-maker|text gradient maker}} cover the other display treatments.",
    faqs: [
      {
        q: "Why does an outlined heading look eroded at thick widths?",
        a: "Because the stroke is centred on the glyph outline rather than drawn outside it, so half of its width lands inside the letter. Painted after the fill it covers that inner half and thins the form. Setting the paint order to stroke first and fill second restores the letter and leaves the outline outside, which is why the generated CSS includes it.",
      },
      {
        q: "Why is the preview always at weight 800?",
        a: "Because hollow lettering needs heavy forms. A light weight has thin strokes to begin with, and an outline drawn on top of a hairline stem leaves a shape that reads as two parallel lines rather than a letter. The preview therefore shows the setting at a weight that works, and the CSS leaves the weight to the component it is pasted into.",
      },
      {
        q: "Is a transparent fill the same as no fill?",
        a: "For the hollow look it is, and the difference appears when the background is not flat. A transparent fill lets whatever is behind the text show through the counters, while a fill set to the background colour blocks it. On a flat surface the two are identical; over an image they are not.",
      },
      {
        q: "What stroke width should I use?",
        a: "Judge it as a share of the em rather than in pixels. A stroke of about 1 to 3 percent of the em reads as a fine outline, while 5 percent and above starts to look like a frame, and the readout reports the ratio for the values you enter. Large display sizes tolerate a heavier stroke than small ones for the same reason.",
      },
      {
        q: "Can I outline text with a gradient stroke?",
        a: "Not with this property, since the stroke takes a single colour. A gradient outline needs the text rendered as an SVG path with a stroked shape, or the gradient applied to the fill instead. The text gradient maker covers the fill case, which is the one that usually looks better anyway.",
      },
    ],
  },

  "neon-text-previewer": {
    keywords: [
      "neon text previewer",
      "text glow",
      "glow intensity",
      "8-digit hex",
    ],
    intro:
      "The neon text previewer layers a glow around a bright core, which is what makes CSS neon read as a lit tube rather than as coloured blur. The halo and the core are separate layers, and a white highlight at the centre is what completes the effect.",
    content:
      "The neon text previewer builds six stacked glow layers around white type and exports the CSS that produces the tube effect.\n\n- The text glow stack is six layers: a white highlight at a four-pixel blur, then two full-colour layers at seven and twenty-one pixels, then three progressively larger layers at 42, 82 and 102 pixels with their alpha baked into the colour.\n- Glow intensity runs from 0.2 to 2 and scales every blur radius and every alpha together, so the tube can be dialled from a faint edge to a heavy bloom.\n- The glow colour accepts a picker or a typed hex value, and the outer radius is reported as the largest blur multiplied by the intensity.\n- The background defaults to a very dark navy, and it is adjustable, because the effect depends on a dark ground more than on any other single setting.\n- The text itself stays white at weight 600 with a little tracking, which is what a lit tube looks like at its core.\n\nThe layering is the technique. A single coloured shadow around white text reads as a soft smear; what makes neon convincing is the progression from the hot white centre out through the full-strength colour and into progressively larger halos with falling alpha. The alphas are written as 8-digit hex colours, which is the compact way to express a colour and its transparency together, and they are computed from the intensity so the whole glow scales from one control rather than six. The panel also states the readability caveat: the glow decorates, and a solid core is what keeps the text legible. At high intensity the halo bleeds into the letter spacing and the effective contrast of the letters against their ground drops, which is why the core stays white rather than taking the glow colour. The generated declaration sets the type to white and carries the six layers in order, leaving the background to whatever element it is applied to rather than baking in the dark navy shown in the preview.\n\n- The eight-digit hex alpha form is well supported in modern browsers, but it is the reason the exported CSS is not suitable for a target that requires older syntax.\n- Only one glow colour is produced, so a two-tube sign in contrasting colours needs two elements.\n- High intensity values bloom into the gaps between letters and reduce legibility, and nothing enforces a maximum beyond the slider's range.\n- Six blurred shadows on large text is a heavy paint cost, and the panel does not report it the way the extrusion tool does.\n- The effect assumes a dark background: on a light surface the glow washes out the letters rather than surrounding them.\n\nUse it for signage-style headings, a night-mode hero, or a seasonal treatment where the glow is the point, and keep the intensity low when the words have to be read rather than admired. Where the letter needs shade rather than light, the shadow text generator covers depth, the 3D text effect preview covers extrusion, and a fill that changes across the letter is the text gradient maker's job.",
    howTo: [
      { step: "Type the words and set the size, then choose a background dark enough for the glow to read against." },
      { step: "Pick the glow colour, which is the tube's colour, and leave the text itself white since the highlight is what reads as the lit core." },
      { step: "Raise the intensity and watch the outer glow radius readout, stopping before the halo bleeds into the word spacing." },
      { step: "Copy the CSS and re-check the letters at their final size, since legibility falls as the glow grows." },
    ],
    whenToUse:
      "Reach for it when a heading wants a sign-like glow, when a dark theme needs an accent treatment for a few words, or when an existing neon effect looks like coloured blur rather than a lit tube and the layer structure needs explaining. Where the effect is depth rather than light, the {{shadow-text-generator|shadow text generator}} stacks soft shadows, the {{3d-text-effect-preview|3D text effect preview}} builds an extrusion, and the {{outlined-text-generator|outlined text generator}} produces the hollow form that a glow sits well inside.",
    faqs: [
      {
        q: "Why is the text white when the glow is coloured?",
        a: "Because a lit tube is brightest at its centre. The eye reads a white core surrounded by coloured light as a glowing object, while text set in the glow colour reads as coloured text with a soft edge. Keeping the type white is also what preserves legibility as the intensity rises.",
      },
      {
        q: "What does the intensity control actually change?",
        a: "Every blur radius and every alpha in the stack, in proportion. At 0.2 the effect is a faint edge around the letters; at 2 the outermost layer is blurred by more than two hundred pixels. Because it scales the whole stack rather than one layer, the relationship between the core and the halo stays intact as the tube gets brighter.",
      },
      {
        q: "How do the fading layers get their transparency?",
        a: "From eight-digit hex colours, which carry the alpha in the last two digits alongside the colour. That is what allows the outer layers to be the same colour as the tube while fading smoothly, and it is also why the exported CSS needs a renderer that supports the eight-digit form.",
      },
      {
        q: "Should I use this for body text?",
        a: "No. Glow is a display treatment: large text with a bright halo loses its edge definition and the letters start to merge where the halos overlap. Headings, a logo lockup or a single amplified word are the cases it suits. For readable text on a dark ground, a high-contrast pair without glow is the better answer.",
      },
      {
        q: "How do I get two colours in one sign?",
        a: "Set two elements, each with its own glow colour, rather than trying to combine both in one stack. The layer structure is generated from a single colour, so a second colour needs its own declaration. Placing the two words side by side and letting their halos overlap is what produces the mixed-light look.",
      },
    ],
  },

  "waterfall-font-preview": {
    metaDescription: "Render one font sample at up to 14 custom pixel sizes. Compare fit and weight down a waterfall and copy CSS selectors for your chosen size ladder.",
    privacy: "This page loads the fixed Google Fonts preview catalog. Your specimen and size ladder are held in the browser and are not included in requests for those files.",
    keywords: [
      "size ladder",
      "font weight",
      "specimen",
    ],
    intro:
      "Waterfall Font Preview compares one specimen across an editable size ladder. It is useful when a family looks promising at display size and you need to see how it behaves in a caption or short label.",
    content:
      "A designer can adjust a single size repeatedly to see what changes, but a waterfall holds all the comparison rows together. The typeface and font weight remain fixed across the rows. That makes the change in scale easier to isolate and preserves useful comparisons between a caption, a navigation label and a headline. Bring a specimen that includes the troublesome letters you expect in the project. A route label with a mix of long words and numbers may tell a different story from a short word that happens to fit easily at any size.\n\nThe size input accepts a sequence of numeric CSS pixels separated by commas or whitespace. Enter values from 1 to 300 and use up to fourteen sizes. The sequence can run in either direction or group related roles together. The rendered strip follows your entry order, while Range reports the lowest and highest values. A repeated value is allowed, which can be convenient when documenting a design scale whose two roles share a size. For evaluating a family visually, you usually get more information from distinct sizes spaced around a likely transition.\n\nAs a worked example, select Inter and set Weight to 600. Set the Size ladder to 12, 16, 24 and 48. Four rows appear in that order, and the reported range is 12 to 48px. The output supplies a shared waterfall class containing Inter and weight 600, then a numbered class for each row. The fourth rule assigns font-size: 48px to the fourth class. If you swap 24 and 48 in the input, the 48px selector moves to the third slot. That order is intentional so you can reconstruct the sequence in your own specimen markup.\n\nThe rows are single-line views, and long text can be visibly truncated at higher sizes. Large text can also expose small details that are less distinct at reading size. Evaluate the contours and spacing near the start of a long clipped row. To compare the entire wording in a tight space, first shorten the sample to a representative phrase or inspect a wrapping preview. The waterfall itself does not tell you the maximum number of characters that will fit on another page.\n\nThe displayed weight is the requested CSS weight, so it may be matched or synthesized according to the available font faces. A family with a single supplied style will give a different comparison from one offering many weights. Also check which face handles specialized symbols in your sample. The same specimen can contain fallback glyphs even when the selected family is available. The CSS block reproduces the family, weight and sizes. You supply the markup, preview width, and font loading when you use it elsewhere.",
    howTo: [
      { step: "Enter a short phrase with the letters or numbers you need to compare across the size ladder." },
      { step: "Select the family and weight, then paste a comma-separated sequence of positive sizes up to 300px." },
      { step: "Compare the rows and read the range. Copy the CSS and attach the numbered classes to rows in your own specimen when needed." },
    ],
    whenToUse:
      "For independent controls over wrapping, leading and tracking, use the {{font-previewer|Font Previewer}}. Use the {{type-scale-generator|Type Scale Generator}} if you need help deriving the number sequence itself.",
    faqs: [
      {
        q: "Can I put display sizes first?",
        a: "Enter them before the other sizes and the output follows the order you typed.",
      },
      {
        q: "Can the size ladder contain decimals?",
        a: "Use decimal points in numeric sizes and commas or spaces as separators.",
      },
      {
        q: "What causes the ends of rows to disappear?",
        a: "The rows intentionally occupy one line. The available preview width and measured font size determine where the visible sample clips.",
      },
      {
        q: "What if a listed size is outside the allowed range?",
        a: "The tool withholds the ladder and displays the accepted range for the entire list.",
      },
      {
        q: "Why does the CSS have several numbered selectors?",
        a: "Each selector corresponds to a position in the size ladder, so repeated or reordered sizes can be used in the same order elsewhere.",
      },
    ],
  },
};
