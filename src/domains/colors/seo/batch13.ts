import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 13 (alphabetical slugs 106-118).
 *
 * Skipped from this window:
 *  - css-custom-properties-exporter — renders the same CssVariablesExporter as the
 *    already-authored color-palette-css-exporter.
 *  - css-gradient-to-image-exporter — flagged in the audit; the shared
 *    CSSGradientExporter emits CSS text, not a downloadable image.
 *  - css-hex-color-generator / css-hsl-color-generator / css-rgb-color-generator —
 *    all three are flagged and all three render the identical CssColorGenerator as
 *    css-color-formatter, which is authored here, so each promises a single-format
 *    page while the component returns every format.
 *  - css-text-color-preview — renders the same CssColorPreview as the authored
 *    css-background-color-preview.
 *  - daily-color-generator / daily-color-palette-generator — flagged; both render
 *    the plain random-hex grid / random palette pair.
 */
export const SEO_BATCH_13: Record<string, ToolSeo> = {
  "css-color-formatter": {
    keywords: [
      "css color formatter",
      "format a color as css",
      "css color values",
      "css notation",
    ],
    intro:
      "The css color formatter writes one picked colour as five ready-to-paste strings — upper-case hex, rgb(), rgba(), hsl() and oklch() — so whichever css notation a stylesheet needs is one copy away.",
    content:
      "The css color formatter is the wide page in the notation cluster: rather than producing a single format, it produces five at once. One colour field sits above a panel of five rows — hex, rgb, rgba, hsl and oklch — and every row shows its value in monospace with a copy button beside it. The panel updates as the field changes, so the strings are never stale, and because all five are built from one parsed value they cannot disagree with each other.\n\n- hex — six digits, upper case, the form tokens and diffs are written in.\n- rgb — decimal channels with a space after each comma, as a person would type them.\n- rgba — the four-argument form with the alpha fixed at 1, because the field has no alpha control.\n- hsl — hue in degrees with saturation and lightness as percentages.\n- oklch — perceptual lightness, chroma and hue, printed as native CSS.\n\nThe implementation is deliberately thin, because there is nothing to decide. The five strings come from the same conversion the rest of this domain uses, and the field itself normalises what you type: a three-digit shortcut, a named colour or a pasted rgb() value is parsed and reduced to one six-digit base before any row is rendered. That is why the panel is trustworthy for a handoff document — it cannot print a value it did not parse, and it cannot print five notations of five different colours.\n\nThe page exists for the moment someone needs to format a color as css rather than to convert a colour between systems: five css color values, one source value, and no decisions left to make. When a hand-off document, a README and a stylesheet comment all quote from the same panel, the code that ships and the note that describes it stay in step, and a reviewer comparing the two is comparing two spellings of one colour rather than two colours.\n\nIts limits are the limits of a formatting page.\n\n- No alpha control anywhere, so translucent values are out of scope and the rgba row always reads 1.\n- Bare values, not declarations: the panel hands over the string and leaves the property name to you.\n- No preprocessor or component syntax. SCSS and LESS variable blocks and CSS-in-JS objects belong to the output family rather than to this page.\n- Alpha in an input is discarded rather than shown, because the field normalises to six-digit hex before the rows are built.\n\nReach for this page when a note, comment or README has to quote the same colour in more than one css notation, and reach for a single-notation generator when only one format matters and four of the five rows would be noise. Where the destination needs hwb, lab, lch or a packed integer as well, the format converter covers more ground; where a value already exists and needs checking rather than formatting, the validator is the right gate. The reason to keep this page open during a build is narrower but real: it makes the copy in the document and the value in the stylesheet the same string, which is the failure this family of tools exists to prevent. Five strings from one source colour is a small promise, but it is the promise that stops a token and its documentation from drifting apart.",
    howTo: [
      { step: "Pick the colour with the field at the top of the page." },
      { step: "Scan the five rows — hex, rgb, rgba, hsl and oklch all update together." },
      { step: "Copy the notation your stylesheet or document needs with that row's button." },
      { step: "Paste the value and write the property name yourself; the panel returns strings, not declarations." },
    ],
    whenToUse:
      "Use this when a document or comment needs the same colour in more than one css notation. The {{css-hex-color-generator|HEX generator}}, the {{css-rgb-color-generator|RGB generator}} and the {{css-hsl-color-generator|HSL generator}} are the same panel narrowed to a single expected format, and the {{color-format-converter|format converter}} adds hwb, lab, lch and the packed integer when the destination needs them.",
    faqs: [
      {
        q: "How many formats does the panel produce?",
        a: "Five: upper-case six-digit hex, rgb(), rgba() with an explicit alpha of 1, hsl() and oklch(). All five are generated from the same parsed colour in one pass.",
      },
      {
        q: "Can I paste a colour value in rather than picking one?",
        a: "Yes. The field parses a three-digit or named colour, an rgb() string or a hex value and normalises it to six-digit hex before the rows are built, so the panel always describes one value.",
      },
      {
        q: "Why does the rgba row never carry real transparency?",
        a: "The colour field has no alpha control, so every value it produces is opaque. The four-argument form is still printed because some templates, linters and older codebases insist on it.",
      },
      {
        q: "Is oklch safe to paste into a stylesheet today?",
        a: "Current evergreen browsers render it natively. Older engines will not parse it, so pair it with a fallback declaration in the same rule if those browsers are still in scope.",
      },
      {
        q: "Where are the SCSS and JavaScript outputs?",
        a: "Not on this page — it formats CSS colour values only. Variable blocks and component objects are produced by the CSS variable and export tools in the same domain.",
      },
    ],
  },

  "css-color-variables-generator": {
    privacy: "Variable names and solid colors are held in component state and serialized in the page. Add variable generates its color locally; Copy writes the current :root text without saving a variable library or modifying project files.",
    keywords: [
      "css color variables generator",
    ],
    intro:
      "CSS Color Variables Generator formats editable name/color rows into a :root block. Add variable appends a random color, and Copy exports the current declarations.",
    content:
      "The css color variables generator organizes named solid colors into CSS custom properties. Its Variables section contains one name input, one HEX color control and a multiplication-sign removal button per row. The CSS section shows a :root rule with those declarations and provides Copy. Initial rows are primary #3B82F6, background #FFFFFF and foreground #0F172A; their names are editable text rather than fixed reserved theme roles.\n\nEdit a row’s name without adding the leading two hyphens: the formatter supplies those. Use the color chooser or enter complete three- or six-digit HEX for its value. Add variable appends a randomly generated HEX with a suggested name based on the current row count. The removal control deletes its row immediately. There is no Generate button, import field, reorder handle or Reset action, and removing every row is allowed.\n\nThe method maps each row to two spaces, two hyphens, the raw name, a colon, the current color value and a semicolon. It joins those lines with newlines and wraps them in :root braces. The color entry uses the shared HEX acceptance gate, but the variable-name input has no corresponding identifier validation or sanitization step. Its contents are inserted as entered rather than transformed into a safe naming convention.\n\nWorked example: keep one row, name it primary and set its value to #FF0000. Executing the component’s actual CSS expression produces a :root rule containing the declaration --primary: #FF0000; and a closing brace on the next line. This checked output declares a variable; applying it to an element still requires a consuming property such as color: var(--primary). The generator does not automatically assign the variable to text, backgrounds or buttons.\n\nNames matter because they become part of stylesheet syntax. A name already beginning with two hyphens receives two more, spaces or punctuation are not repaired, and duplicate names remain duplicate declarations. In a valid CSS rule, later declarations of the same custom property can override earlier ones. Add variable’s count-based suggestion can also reuse a name after rows have been removed. Inspect the list instead of assuming names are unique or syntactically valid.\n\nThe output is a :root block only. There is no dark-theme override, media query, fallback value, reference graph or framework token conversion. It emits solid HEX strings rather than RGB channel triplets, HSL components or wide-gamut OKLCH values. A color draft that is incomplete leaves the preceding accepted row value in the CSS with a field warning. This behavior differs from the freely editable name field, where the current text reaches the output immediately.\n\nCopy transfers the entire current rule without changing a file in your project. Paste it into a stylesheet and verify how its scope interacts with existing variables. The generator does not test contrast between a variable named foreground and one named background, nor validate semantic roles from their names. It also does not retain a saved library, undo removed rows or export a downloadable token package. Save the copied block externally before changing the list when you need to retain a particular named palette.",
    howTo: [
      { step: "Edit each variable name without a leading -- and set its solid HEX value." },
      { step: "Use Add variable or the row removal buttons to adjust the list, checking names for validity and uniqueness." },
      { step: "Press Copy in CSS and place the generated :root rule in your stylesheet." },
    ],
    whenToUse:
      "Use this editor when you want to choose custom-property names yourself. {{tailwind-css-color-exporter|Tailwind CSS Color Exporter}} emits a configuration object, while {{contrast-checker|Contrast Checker}} can test the values behind a foreground/background naming scheme.",
    faqs: [
      {
        q: "Should a variable name include its leading two hyphens?",
        a: "The formatter adds -- automatically. Entering them in the name field adds another pair.",
      },
      {
        q: "Does Add variable guarantee a unique name?",
        a: "Its suggestion is based on the current row count. Names are not deduplicated, and a previously used name can reappear after row removal.",
      },
      {
        q: "Are custom-property names validated before copying?",
        a: "The name field is inserted as entered. The generator does not repair whitespace, punctuation or duplicate identifiers.",
      },
      {
        q: "Does naming rows foreground and background run a contrast check?",
        a: "The names only become CSS identifiers. No contrast or semantic-role validation is performed.",
      },
    ],
  },

  "css-filter-generator": {
    privacy: "Filter settings produce CSS and a local preview from in-memory slider values. This tool has no image upload or remote filter operation. Copy transfers the stylesheet declaration without storing previous configurations.",
    keywords: [
      "css filter generator",
      "css filter color formula",
      "generate css filter",
      "css filter for images",
      "hue rotate css filter",
    ],
    intro:
      "Compose a CSS filter declaration from Blur, Brightness, Contrast, Saturate and Hue rotate. The fixed gradient preview and copied CSS use the same five-function sequence.",
    content:
      "- The CSS filter generator gives you five sliders and a preview panel: blur runs from 0 to 20 pixels; brightness, contrast and saturation each run from 0 to 200 percent; hue-rotate runs from 0 to 360 degrees.\n- The preview is a fixed diagonal gradient of rose, violet and sky, chosen because it carries a wide spread of hues and mid-range tones — so every slider's effect is visible at once.\n- Under the preview, a card holds the finished declaration on a single line with a copy button.\n\nAll five functions are always printed, in a fixed order: blur, then brightness, contrast, saturate and hue-rotate. That makes the output stable and easy to diff — the string changes only where the numbers change — at the cost of being longer than a hand-written one. It also means the neutral values are spelled out, so the checked initial-settings example emits filter: blur(0px) brightness(100%) contrast(100%) saturate(100%) hue-rotate(0deg). You can delete the functions you do not need once pasted.\n\nThe output order is fixed by this component: Blur, Brightness, Contrast, Saturate and Hue rotate. The preview applies that same serialized sequence. Filter operations are composed in order, and some combinations can change when reordered; this tool neither searches for an optimal order nor lets you rearrange it. To reproduce the preview, preserve the generated sequence when placing the declaration inside your element’s selector.\n\n- Hue-rotate deserves a caution, because it is the slider most likely to disappoint.\n- The rotation is a matrix approximation in RGB rather than a true conversion into a perceptual colour space, so it can nudge saturation and perceived lightness as well as hue — shifting a saturated blue by 120 degrees will not always land on the green you expect.\n- For precise hue changes a colour value is more predictable, so treat a hue rotate css filter as a quick approximation, best used on something you cannot edit such as a photograph or a third-party asset.\n\nFor a css filter for images workflow, adjust these controls to obtain a starting declaration, then inspect its effect on your actual asset. The preview is a gradient rather than your own image, so the last ten percent of tuning — how a particular skin tone or sky reacts — is best done in the browser's developer tools, where the same declaration can be typed into the styles panel and adjusted live. The page does not load your photo, sample a target HEX or solve for a filter that matches a chosen color. Its CSS filter color formula is assembled directly from the five displayed numbers.\n\nA few limits belong on the label. The ranges stop at 200 percent, so extreme values cannot be expressed; grayscale, sepia, invert, drop-shadow and opacity are absent from the interface even though filter supports them; and the output is always in pixels and percentages, never in other units. Filters also create a new stacking context and can be expensive to animate on large surfaces. Within those boundaries, this is a fast way to generate css filter declarations and to see a css filter color formula settle into place before you commit it to a stylesheet.",
    howTo: [
      { step: "Drag the five sliders to build the filter, watching the gradient preview update live." },
      { step: "Copy the single-line declaration from the CSS card." },
      { step: "Paste it into your stylesheet and delete any functions left at their neutral values." },
    ],
    whenToUse:
      "Use element filters for a treatment applied to the element’s rendered contents. {{css-backdrop-filter-generator|CSS Backdrop Filter Generator}} affects content behind a layer; {{hsl-channel-adjuster|HSL Channel Adjuster}} constructs a solid color instead of a filter stack.",
    faqs: [
      {
        q: "Why does the output always contain all five functions?",
        a: "It is generated from a fixed template, so the string is stable and diff-friendly. Neutral entries such as contrast(100%) are harmless and can be deleted after pasting.",
      },
      {
        q: "Does the order of the filter functions matter?",
        a: "Yes. Each function receives the output of the previous one, so the same five numbers in a different order can produce a visibly different result. The preview shows the fixed order used in the output.",
      },
      {
        q: "Why is the preview a gradient rather than my image?",
        a: "The page has no image input. The gradient spans many hues so every slider is visible at once; for fine tuning against a specific photo, paste the declaration into your browser's developer tools.",
      },
      {
        q: "Can I apply grayscale or sepia here?",
        a: "Not from the interface — only blur, brightness, contrast, saturate and hue-rotate have sliders. You can add those functions manually to the copied declaration.",
      },
      {
        q: "Does the filter apply to the element's children too?",
        a: "Yes — a filter on an element affects everything painted inside it, text and images included, which is why a wrapper with a blur takes its whole contents with it. Filtering only what sits behind an element is what backdrop-filter does instead.",
      },
    ],
  },

  "css-gradient-animation-generator": {
    privacy: "This page’s animation code is an embedded constant rather than submitted user input. Copy puts that stylesheet text on the clipboard; the component does not record preview frames or save customized animations.",
    keywords: [
      "css gradient animation generator",
    ],
    intro:
      "CSS Gradient Animation Generator provides a fixed moving-background example. Copy exports its keyframes and .animated-bg rule without color, duration or easing controls.",
    content:
      "The css gradient animation generator is a fixed template with a moving gradient preview and a CSS panel. It has no interactive color fields, duration slider, direction selector or stop editor. The word generator refers to supplying a reusable code example here, rather than building a custom animation from inputs. The page’s only output action is Copy beneath the displayed stylesheet text.\n\nThe template uses a linear gradient at 270 degrees with colors #3B82F6, #A855F7 and #EF4444. Its background size is 600% by 600%, larger than the element’s visible box. The animation named shift moves the background position over twelve seconds with ease timing and infinite repetition. The preview uses those same colors, size and animation settings, together with an inline keyframes definition for the named animation.\n\nThe keyframes set background-position to 0% 50% at the beginning, 100% 50% at the halfway point, and 0% 50% at the end. This means the position travels out and returns within one complete cycle. It does not rotate the hue, alter color-stop values or animate an element’s opacity. The copied text includes a class rule .animated-bg that applies the gradient, enlarged background and animation to an element using that class.\n\nWorked example: copy the page’s unchanged CSS. Executing its actual source expression yields a shift keyframes block with those three positions and .animated-bg containing background: linear-gradient(270deg,#3B82F6,#A855F7,#EF4444); background-size:600% 600%; animation: shift 12s ease infinite;. That is the complete fixed example produced by this implementation. There is no input you can set to make the page generate a different duration or a red-to-blue pair instead.\n\nTo use the template, retain both the keyframes and the class rule, and apply animated-bg to an element with visible dimensions. The component’s preview height does not become a copied CSS height declaration. If your project already uses an animation named shift or a class named animated-bg, review naming before inserting the snippet because the output does not namespace those identifiers. Copying the class without its referenced keyframes leaves the animation definition incomplete.\n\nThe output does not include a reduced-motion media query, pause control, focus behavior or a static fallback for users who prefer less movement. Review those requirements in the consuming project rather than assuming this short example handles them. It also performs no text contrast analysis across the moving background. A foreground that is readable on one visible region can need review as another part of the gradient moves behind it.\n\nThis route does not download video, GIF or raster frames, record the animation, or export SVG. Its preview is a browser-rendered background, and the copied artifact is stylesheet text. No seed, saved template history or customized state exists because the code remains constant. If you need different colors or timing, edit the copied stylesheet in your own project or use a separate stop builder for a static gradient; the controls to make those changes are not present on this page.",
    howTo: [
      { step: "Inspect the fixed moving-background preview and CSS panel." },
      { step: "Press Copy to obtain both shift keyframes and the .animated-bg rule." },
      { step: "Add the stylesheet to your project and apply the class to a sized element, reviewing naming and motion preferences there." },
    ],
    whenToUse:
      "Use this route for a ready-made animation template. {{linear-gradient-generator|Linear Gradient Generator}} allows static stop and angle editing; {{text-gradient-generator|Text Gradient Generator}} supplies a static text treatment.",
    faqs: [
      {
        q: "Where is the duration slider in this animation generator?",
        a: "There are no editing controls. The copied template fixes the cycle at 12 seconds with ease timing and infinite repetition.",
      },
      {
        q: "Does the animation change its color-stop values over time?",
        a: "The colors remain fixed while background-position moves from one side to the other and back.",
      },
      {
        q: "Does Copy include the preview’s height?",
        a: "The stylesheet includes gradient, background size, animation and keyframes, but no element height. Give the consuming element its own dimensions.",
      },
      {
        q: "Is reduced-motion handling included in the template?",
        a: "The source emits no prefers-reduced-motion rule or pause mechanism. The consuming project must address its motion requirements separately.",
      },
    ],
  },

  "css-in-js-color-object-generator": {
    keywords: [
      "css in js color object generator",
      "styled components colors",
      "javascript color object",
      "generate colors object",
      "styled-components palette",
    ],
    intro:
      "The CSS-in-JS color object generator turns a list of named colors into a JavaScript module exporting a colors object, ready for styled-components and other CSS-in-JS setups.",
    content:
      "- The CSS-in-JS color object generator works from a pair of rows — primary and danger by default — where each row pairs a name field with a colour field and a delete button.\n- Add appends another row named color plus a number, seeded with a random colour.\n- The panel on the right, headed STYLED, shows the module the current rows produce: an import line for styled-components, then an exported colors object with one single-quoted value per row.\n\nWhat you get out is a plain ES module. Drop it into a theme file and import the object wherever a component needs a token; the keys you typed become the accessors, so a row named primary is reached as colors.primary. That is the whole contract, and it keeps the colour source in one place rather than scattered through component files as literals.\n\n- Two details in the generated code deserve attention before you ship it, and the first is the import line.\n- It brings in css from styled-components, but the exported object uses nothing from that package — the import is scaffolding that matches the conventional look of a theme file rather than something the object needs, so delete it if the file does not otherwise use the tagged template helper.\n- The second is more consequential: the keys are emitted unquoted, so every name has to be a valid JavaScript identifier, and a hyphen breaks it.\n- That bites the moment you press Add, because the generated name is color-3 style — paste that output without renaming and the module will not parse. Rename to camelCase or snake_case, and treat any name you type that would not survive as an unquoted key the same way.\n\nValues are always single-quoted hex strings, so the object is portable between bundlers and needs no runtime parsing. There is no nesting, no theme provider wiring, no dark and light variants and no alpha. If you need those, the object is a starting point rather than a finished theme — which is a reasonable division of labour, since the colours are the part that changes most often and the structure around them is usually project-specific.\n\nCompared with its neighbours, this generator is aimed squarely at JavaScript consumers. The SCSS and LESS variable generators in this domain share the same row interface but emit preprocessor syntax, the native export generators emit Android, iOS, Flutter and Figma formats, and the design token generator writes the W3C JSON shape. As a css in js color object generator it is the shortest route to a styled components colors object, a styled-components palette or a javascript color object in a file you can import immediately, and it keeps the naming decision in your hands rather than deriving names from position. If the thing you actually need is to generate colors object entries for a theme file, the row interface here does that directly, one name and one value at a time.\n\nOne thing to plan for if the file is TypeScript: the output is untyped, so you will want as const on the object or an explicit interface if other code relies on the key names. Beyond that, the output is exactly what it looks like — an import, an object, and your colours, ready to copy.",
    howTo: [
      { step: "Rename the default primary and danger rows, or add new ones, using names that would be valid as unquoted JavaScript keys." },
      { step: "Set each colour with the field beside its name." },
      { step: "Copy the module from the STYLED panel." },
      { step: "Paste it into a theme file and delete the import line if styled-components is not otherwise used there." },
    ],
    whenToUse:
      "Use this when colours need to reach components through JavaScript — a styled-components theme, an emotion object or a plain config module. Use the SCSS or LESS generators for preprocessor syntax, or the design token generator for the W3C JSON format. A lighter JavaScript shape for the same values is the {{color-object-generator|color object generator}}, and when the object becomes a component library's theme rather than a palette, the {{chakra-ui-color-exporter|chakra ui color exporter}} writes that dialect.",
    faqs: [
      {
        q: "Which syntaxes are supported?",
        a: "This page emits a JavaScript module for styled-components. The same row interface also exists for SCSS and LESS variables, and for Android, iOS, Flutter and Figma exports, on their own pages.",
      },
      {
        q: "Why did my copied object fail to parse?",
        a: "Because the keys are written unquoted, so they must be valid JavaScript identifiers. A hyphenated name such as the auto-generated color-3 is invalid — rename it to camelCase or snake_case.",
      },
      {
        q: "Do I need the styled-components import?",
        a: "No. The object itself uses nothing from styled-components, so the import line is boilerplate and can be deleted unless the same file uses the tagged template helper.",
      },
      {
        q: "Can I express lighter and darker variants?",
        a: "Not in this output. Every row becomes one flat hex value. For tints and shades of the same token, generate them separately and add them as extra rows.",
      },
      {
        q: "Can the object hold nested groups rather than one flat list?",
        a: "Not from the rows — one row is one key at the top level. Nesting is a manual edit of the copied object, where a second level of braces is all it takes.",
      },
    ],
  },

  "css-named-colors-reference": {
    privacy: "The search filters an embedded named-color table within the page. It does not send the query to a lookup endpoint or save a search history; each card’s copy control writes its HEX value to the clipboard.",
    keywords: [
      "css named colors reference",
      "css color names",
      "search color names",
      "named color values",
    ],
    intro:
      "Browse the 141 entries in this tool’s embedded CSS name table. Search by a name fragment, inspect its HEX and copy the value from the matching card.",
    content:
      "The css named colors reference displays the 141 entries bundled with this tool, rather than claiming to list every color keyword accepted by CSS. Names sit in a responsive grid — two columns on a phone, six on a wide screen — and each card shows the swatch, the name and its hex value with a copy button beside it. A search field above the grid filters the list as you type.\n\nThe search is a substring match over the name, which is exactly the behaviour you want when the name is half-remembered. Typing sky finds skyblue and lightskyblue and darkskyblue but not a colour whose name merely means sky, and typing dark narrows the list to the dark-prefixed family — the darkolivegreen and darkseagreen entries alongside the rest. Because the filter runs on every keystroke, the grid is a practical way to answer questions like which two names share a value or what the hex of aliceblue actually is, without leaving the page for a specification document.\n\nWhen writing css color names into a stylesheet, check the card spelling and value together. The input only searches names: entering a HEX value or a description such as pale blue does not trigger a reverse lookup or fuzzy match. Search color names by the fragment you remember and the grid narrows to a handful of swatches, so darkseagreen and mediumseagreen can be compared by eye rather than by argument. The same habit runs in reverse when you need named color values to paste into a token file: type the family, read the hex off the card, copy it.\n\nWhat the build's table contains is worth stating precisely, because a reference is only as good as its list.\n\n- 141 names, ordered alphabetically from aliceblue to yellowgreen.\n- Two values with two names each: aqua and cyan both mean #00FFFF, and fuchsia and magenta both mean #FF00FF.\n- The gray spelling only. grey, darkslategrey and the other British spellings are not part of this table, though CSS accepts them.\n- No transparent or currentcolor entries: those are keywords a browser understands, not fixed named values, and nothing here pretends otherwise.\n\nThe strengths and the limits are the same fact seen twice: a name is shorter to remember than a hex string and says nothing about how the colour should be used. Nothing in this table tells you whether a name is safe for text, which names are old and which were added later, or how a value behaves under a colour-vision deficiency. It lists values, and the rest of the domain exists for the other questions — the lookup names an arbitrary colour, the finder snaps one to this table, and the contrast tools measure what happens when two of these values meet.\n\nUse the card name when the destination expects a CSS keyword, or copy its HEX when the destination accepts that notation. The copy icon transfers the value, not the name. HEX syntax is not accepted unchanged by every language or file format, so confirm the destination’s color notation. An empty search restores the full bundled list; search text is lowercased but not trimmed, and surrounding spaces can prevent a match.\n\nWorked example: searching tomato filters the source table to the tomato card, with HEX #FF6347. Executing the component’s substring-filter expression confirms that one result. The card’s copy control transfers its HEX rather than the search word.",
    howTo: [
      { step: "Type part of a name into the search field to filter the grid." },
      { step: "Scan the swatches to find the value you meant rather than the name you remembered." },
      { step: "Use the copy button on a card to take its hex value for a stylesheet or a token file." },
      { step: "Clear the filter to read the list in alphabetical order when browsing rather than searching." },
    ],
    whenToUse:
      "Use the table to check a bundled name and its fixed value. {{color-name-lookup|Color Name Lookup}} searches in the other direction from a HEX, and {{contrast-checker|Contrast Checker}} measures two chosen colors without inferring readability from their names.",
    faqs: [
      {
        q: "How many names does the table hold?",
        a: "There are 141 embedded entries, ordered from aliceblue to yellowgreen. Some valid CSS keywords and spelling aliases are absent, so no result here does not establish that a browser rejects the word.",
      },
      {
        q: "Why are the British spellings missing?",
        a: "This build's table carries the gray spelling family only, so grey and darkslategrey are absent. Browsers still accept those keywords; the reference simply does not list them.",
      },
      {
        q: "Why do aqua and cyan both appear with the same value?",
        a: "Both aqua and cyan map to #00FFFF in the embedded table. Fuchsia and magenta likewise share #FF00FF; copying either card in a pair yields the same HEX.",
      },
      {
        q: "Is it better to write a name or a hex value in CSS?",
        a: "Use the notation your destination expects. The icon copies HEX, while the displayed name can be entered as a CSS keyword. Neither form alone determines whether a text pairing has sufficient contrast.",
      },
      {
        q: "Does the search handle misspellings?",
        a: "No. Filtering is a plain substring match on the name, so a typo returns an empty grid rather than a suggestion. The rest of the name usually still finds it.",
      },
    ],
  },

  "cultural-color-palettes": {
    keywords: [
      "cultural color palettes",
      "palettes from world cultures",
      "japanese color palette",
      "traditional color palettes",
      "indian color palette",
    ],
    intro:
      "Cultural color palettes presents five curated palettes drawn from world cultures — Japanese, Scandinavian, Indian, Mexican and Moroccan — each rendered as five swatches with copyable hex values.",
    content:
      "Cultural color palettes is a browse-only page: five labelled cards, one per tradition, each holding five swatches. Every swatch shows its hex value and a copy button, so a colour can be lifted out of a set and used on its own. There are no controls and nothing to configure, which suits a page whose job is to hand you a direction rather than a computation.\n\nThe Japanese set pairs a strong vermilion with a golden yellow, a deep navy, a near-black and a warm off-white — red, gold, indigo, ink and paper, which is a recognisably traditional overlap of lacquerware and indigo dyeing. The Scandinavian palette runs almost the other way: a warm paper white and a soft sage are the two colours with any personality, supported by charcoal, a muted terracotta and a pale straw. It is the quietest of the five, and the only one whose accents are desaturated.\n\nThe Indian palette is built on contrast — a bright red and a warm orange set directly against a teal and a dark slate, with a saturated yellow available to lift any composition. The Mexican palette carries the same red as its loudest note but surrounds it with near-white, pale aqua, a mid steel blue and a deep navy, which cools the whole set and makes the red read as accent rather than theme. Sharing a colour across two palettes is a useful reminder that a palette is defined by its relationships, not its ingredients.\n\n- The Moroccan set uses a different strategy again: two blues at very different lightnesses, a pale mint, a warm orange and a saturated crimson.\n- It reads as tilework — a cool field with warm incident — and it is the most evenly weighted of the five, with no single colour claiming the foreground.\n\nIn practice the page is a mood board with exact codes attached. Pick the tradition whose character matches the brief, copy two or three values and use them as fixed points while the rest of the interface falls into place. Because each set includes at least one neutral and one accent, a palette is usually enough to establish a tonal hierarchy without adding anything, and the neutrals in each are the values most worth copying first, since they are the hardest to invent convincingly.\n\n- A word of care about the framing, because it is the honest part of working with this material.\n- A culture is not a palette, and colour symbolism is regional, contested and frequently inverted — white signals mourning in parts of East Asia while reading as celebration elsewhere, and red moves between prosperity and danger depending on context and era.\n- These five sets are design interpretations with a regional flavour, chosen for how well they work together rather than as scholarly references, and they should be treated as traditional color palettes in the loosest sense: starting points for a mood.\n- Used that way — as five usable palettes from world cultures, with a japanese color palette to hand when you need one instantly — the page does its job.\n- Treat any single one as a claim about an indian color palette or about how a whole region uses colour and it will mislead you.",
    howTo: [
      { step: "Find the group you want — Japanese, Scandinavian, Indian, Mexican or Moroccan." },
      { step: "Read the five-swatch row for that group." },
      { step: "Copy the values that fit the project." },
      { step: "Treat a group as a starting point rather than a specification of any culture's palette." },
    ],
    whenToUse:
      "Use this when a project needs a regional or cultural mood and you want concrete values to start from. Use the flag colour extractor for national flags specifically, or the seasonal and dessert palette generators when the imagery is thematic rather than cultural. For the neighbouring steps, see the {{flag-color-extractor|flag color extractor}} and the {{brand-color-library|brand color library}}.",
    faqs: [
      {
        q: "Can I edit or shuffle these palettes?",
        a: "No. The page is a reference — five fixed sets, each with five swatches. The copy button on each swatch is the only interaction.",
      },
      {
        q: "Do the palettes repeat any colours?",
        a: "Yes. Indian and Mexican share the same red, #E63946, which is a useful illustration of how much context changes the role a colour plays.",
      },
      {
        q: "How should I use a palette like this?",
        a: "Treat it as direction rather than a finished scheme. Each set contains at least one neutral and one accent, so it is usually enough to establish a tonal hierarchy in a first pass.",
      },
      {
        q: "Is this an authoritative cultural reference?",
        a: "No. These are design interpretations with a regional flavour. Colour symbolism varies by region, era and context, and often carries opposite meanings in neighbouring cultures.",
      },
      {
        q: "What does the cultural color palettes not do?",
        a: "A culture is not a palette, and colour symbolism is regional, contested and frequently inverted — white signals mourning in parts of East Asia while reading as celebration elsewhere, and red moves between prosperity and danger depending on context and era. These five sets are design interpretations with a regional flav",
      },
    ],
  },
};
