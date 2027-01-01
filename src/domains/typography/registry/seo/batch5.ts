import { PRIVACY_SECURITY_TEXT } from "../privacy";
import type { ToolSeoEntry } from "../tool-seo";

/** Racira Fonts SEO content — batch 5 (conversion, glyphs, text rendering). */
export const typographySeoBatch5: Record<string, ToolSeoEntry> = {
  "font-base64-encoder": {
    metaDescription: "Validate a WOFF2, WOFF, TTF or OTF file locally, encode its original bytes as Base64, and copy a complete data URI or download ready-to-use font-face CSS.",
    privacy: "The browser reads and validates the font locally. The file name and bytes stay in the tab and are never sent in a request. The generated URI is output text for your stylesheet.",
    keywords: [
      "Base64",
      "data URI",
      "MIME",
    ],
    intro:
      "The Font Base64 Encoder turns a supported font file into a data URI and writes a complete CSS declaration that uses it. The bytes stay the same when the encoded payload is decoded.",
    content:
      "Base64 represents binary data with printable ASCII characters. It is a way to move the contents of a font file as text, for example inside an otherwise self-contained stylesheet. It does not compress the font, change the glyphs or convert the file to another font format. The encoder validates a WOFF2, WOFF, TrueType or OpenType file and then packages the original bytes. Choose a file up to 1 MiB. It checks the file contents and asks the browser to decode them before enabling the export.\n\nThe MIME selector normally uses automatic detection. That keeps the data URI media type and the format hint consistent with the file. Use the manual selector when a project calls for an explicit selection and match it to the detected value. A mismatch is flagged and blocks the export because editing the media type does not change the underlying bytes. The CSS family name can be your chosen alias, which you can then reference in a regular font-family declaration. Changing the alias changes the CSS text without changing the encoded font.\n\nConsider a valid WOFF2 file of 12,288 bytes. Automatic detection uses font/woff2. The encoder groups bytes in threes and writes four characters per group, so the payload is exactly 16,384 characters and the Base64 size readout reports an increase of 33.3%. The complete data URI begins with data:font/woff2;base64, and the CSS uses format(\"woff2\"). The size ratios can vary slightly because the last group may need padding. When verifying a transfer, compare decoded bytes with the source rather than comparing the length of two displays.\n\nThe visible output may be shortened to keep the page responsive. The Copy buttons still transfer the complete underlying values. Download CSS saves the full rule as a local file and is useful for supplies large enough that a clipboard or editor becomes unwieldy. Avoid manually copying a shortened value from the visible code block. A single missing character or extra placeholder at the end of a data URI can prevent decoding in the destination. Clear removes the current selection and output, and it also cancels the display of a pending read.\n\nInlining can remove an independent network request in a document that otherwise has to fetch the font. It can also make the containing asset larger and prevent independent caching and reuse of the font file. The result depends on browser and deployment settings, including whether the site's policy allows font sources from data URIs. A project must also have permission to embed the particular file. Check its license in context, and use a separately served font when caching or maintaining one shared resource is more important.",
    howTo: [
      { step: "Choose automatic detection, then select a supported font file with Choose font file. Check that the detected format agrees with what the project expects." },
      { step: "Enter the family name you will reference from CSS. Review the binary size, encoded length and relative overhead before committing to embedding." },
      { step: "Copy the complete data URI or full declaration, or download the CSS. Clear the selected file before starting over if you want the previous result removed." },
    ],
    whenToUse:
      "For a declaration pointing to a separately hosted file, use the {{font-face-generator|Font Face Generator}}. The {{font-previewer|Font Previewer}} is suited to assessing a face from the preview catalog rather than packaging a file.",
    faqs: [
      {
        q: "Can this encode a font with a misleading extension?",
        a: "Detection reads the contents. A valid file may be recognized if you can select it, and a damaged file with a valid-looking extension is rejected.",
      },
      {
        q: "What happens when the final byte group has only one or two bytes?",
        a: "Base64 uses padding characters at the end, keeping the encoded length a multiple of four.",
      },
      {
        q: "Does Download CSS use the shortened version I see?",
        a: "The saved file contains the complete CSS and Base64. The shortening affects only the visible excerpt.",
      },
      {
        q: "Can I force font/woff2 for a TrueType file?",
        a: "A mismatching choice blocks output. Use automatic detection or the MIME for the validated source.",
      },
      {
        q: "Why is the binary size smaller than the Base64 length?",
        a: "The ASCII representation uses four encoded characters for every group of up to three source bytes.",
      },
    ],
  },

  "font-css-generator": {
    keywords: [
      "font css generator",
      "@font-face block",
      "self-hosted family",
      "font preload link",
    ],
    intro:
      "The font CSS generator turns a self-hosted family's file list into a complete set of @font-face rules plus a preload hint for the weight used above the fold. Each weight and italic is declared as its own face.",
    content:
      "The font CSS generator builds the whole @font-face block for a self-hosted family from a short table of faces. You set the CSS family name, the directory slug the files live under, the file format, the font-display value and the weight to preload, then describe each face as a weight, a style and a file suffix. The output is one declaration per face in the order you listed them, followed by a font preload link for the chosen weight. The readout counts the declarations, the distinct files referenced and the directory the URLs are built from.\n\n- Formats: woff2, woff and ttf, applied to every face in the table at once.\n- font-display values: swap, block, fallback and optional, each labelled with its behaviour during load.\n- Preload weight options: 300, 400, 500, 600 and 700.\n- Face weights run the full 100 to 900 range, with normal or italic styling per face and a free-text file suffix.\n- The table opens with five faces — 300 normal, 400 normal, 400 italic, 500 normal and 700 normal — and Add face appends a 600 normal entry you can edit.\n\nEvery declaration is assembled from the same three inputs, so the URLs follow one predictable shape: /fonts/<slug>/<slug>-<face-suffix>.<format>. The format value is written twice, once inside url() and once as the format() hint, which is what lets the browser skip a file it cannot decode before downloading it. The preload tag is generated separately: it looks up the first normal-style face whose weight matches the preload selection and emits a link with as=\"font\", the matching type attribute and crossorigin, which is required because font fetches are always CORS-mode even on the same origin. Italic faces are declared with font-style: italic rather than a separate family, so an italic run inside a paragraph switches to the italic file without any extra CSS.\n\n- One format for the whole set. A mixed deployment — woff2 with a woff fallback — has to be generated as two passes and merged by hand.\n- URLs are composed from the naming convention. If your build emits different filenames, the suffixes in the table must be edited to match exactly.\n- No unicode-range descriptor, so a family split into subsets across several files cannot be expressed here.\n- The preload tag covers one weight and always the normal style; italic and additional weights are not preloaded.\n- Directory slug, format and font-display are global, and nothing verifies that the referenced files exist at those paths.\n\nUse it when a family is genuinely self-hosted and the deployment naming is predictable — the common case for a design system that ships woff2 files from a single folder and wants one declaration per face with an honest font-display value. Pair it with a preload for the single weight that renders above the fold, and leave the rest to load on demand. When one declaration with metric overrides is the real requirement, the @font-face declaration builder covers that case; when the family comes from Google's CDN rather than your own directory, the Google Fonts CSS generator is the right source of markup.",
    howTo: [
      { step: "Enter the CSS font-family value and the directory slug the font files are served from." },
      { step: "Choose the file format and the font-display behaviour, then set the weight to preload." },
      { step: "Describe each face in the table — weight, normal or italic, and the file suffix — adding rows for any weight the family ships." },
      { step: "Copy the @font-face rules and the preload link into the document head." },
    ],
    whenToUse:
      "This is the page for a family you host yourself and want declared face by face. For the single-declaration case with size-adjust and ascent overrides, the {{font-face-declaration-builder|@font-face declaration builder}} is the tighter fit, and the {{font-base64-encoder|font base64 encoder}} is the alternative when the font has to travel inside the document instead of beside it. When the family comes from a hosted collection, the {{google-fonts-css-generator|Google Fonts CSS generator}} writes the request markup, and the {{font-loading-strategy-builder|font loading strategy builder}} is where preload, font-display and fallback decisions get planned as a whole.",
    faqs: [
      {
        q: "Why does every face get its own @font-face rule?",
        a: "A weight or an italic is a separate file, and each file needs its own declaration. One family name with several descriptors is what lets a font-weight value and an italic run select the right file without extra CSS.",
      },
      {
        q: "What does the preload tag actually change?",
        a: "It starts the font download earlier than the CSS would, which shortens the swap for the weight that renders above the fold. It covers one weight and the normal style, so preloading more than that is a manual edit.",
      },
      {
        q: "Can I generate a woff2 rule with a woff fallback?",
        a: "Not in one pass. The format applies to the whole set, so produce the woff2 set, then generate the woff set and merge the two declarations for a family that needs a legacy path.",
      },
      {
        q: "Where do the file URLs come from?",
        a: "They are composed from the directory slug and each face's file suffix as /fonts/<slug>/<slug>-<suffix>.<format>. If your build names files differently, edit the suffixes to match.",
      },
      {
        q: "Which font-display value should I pick?",
        a: "swap keeps text visible immediately and swaps when the font arrives; optional may skip the webfont entirely on a slow connection, and block and fallback trade a period of invisible or fallback text for a shorter swap. The consequences are labelled on each option.",
      },
    ],
  },

  "font-face-declaration-builder": {
    keywords: [
      "@font-face declaration builder",
      "metric overrides",
      "size-adjust",
      "font-display",
    ],
    intro:
      "The @font-face declaration builder writes a single declaration with the descriptors that decide production behaviour — font-display, optional unicode-range, and the size-adjust, ascent-override and descent-override trio that metrics-matches a fallback so the swap does not shift layout.",
    content:
      "The @font-face declaration builder assembles one declaration from a family name, a src URL, a format, a weight value, a font-display choice and an optional unicode-range, then adds the three metric overrides that control how much space the face occupies. The readout translates those overrides into numbers instead of leaving them abstract: the overridden em box, what a line-height of 1.0 renders as before size-adjust, and the same value after size-adjust is applied. A second output writes the matching fallback declaration, which reuses the same overrides on a local font.\n\n- Formats offered: woff2, woff, truetype and opentype, written into the format() hint.\n- font-display values: auto, block, swap, fallback and optional.\n- font-weight accepts a single value or a range, so 400 and \"400 700\" both work — the range form is what a variable file needs.\n- Metric override ranges: size-adjust and ascent-override from 50% to 200%, descent-override from 0% to 100%, each clamped in code before it reaches the CSS.\n- The fallback declaration resolves through local(\"Arial\"), local(\"Helvetica\") and local(\"Liberation Sans\").\n- Reference metrics for common fallbacks are printed in the panel: Arial at 90.5 ascent and 21.2 descent, Georgia at 91.7 and 21.9, Segoe UI at 107.9 and 26.8.\n\nThe arithmetic is the point of the readout. The natural box is ascent plus descent as a percentage of the em, so 100 and 25 describe a 125% box; size-adjust scales the glyphs, and the adjusted figure multiplies the two together. Setting a webfont's box to match the fallback it replaces is what stops the layout from jumping when the file arrives — the fallback is temporarily rendered with the webfont's own metrics, so line heights computed during the swap are the values the final render keeps. The overrides work on any face, including a font that is not being swapped, and they are the supported alternative to rewriting every line-height in a stylesheet.\n\n- The metrics are yours to supply. The tool does not read them out of a font binary, so the numbers come from the reference list, from documentation, or from another tool that inspects the file.\n- The src URL and weight value are free text. Nothing checks that the file exists or that the weight matches the file's real axis.\n- unicode-range is passed through verbatim. A malformed series is written into the CSS exactly as typed.\n- One declaration per run, and the fallback uses a fixed three-family local() stack rather than a platform-specific one.\n- The em box figures model the overrides, not the rendered text, so they describe spacing behaviour rather than appearance.\n\nReach for it when a self-hosted face has to slot into an existing layout without a visible reflow: a brand font replacing a system face in body copy, a heading face with unusual vertical metrics, or a subset loaded through a unicode-range window. Copy the fallback declaration alongside the main one — the pair is what makes the swap invisible, and shipping only the first half is the usual mistake. Where a whole family needs declaring, the font CSS generator writes the full set of rules; where the concern is the loading sequence rather than the metrics, the font loading strategy builder plans preload, display and fallback together.",
    howTo: [
      { step: "Set the font-family name, the src URL and the format the file is served in." },
      { step: "Enter the font-weight value — a single number, or a range such as 400 700 for a variable file." },
      { step: "Pick a font-display behaviour and, if the face is a subset, paste its unicode-range." },
      { step: "Move the size-adjust, ascent-override and descent-override sliders until the adjusted em box matches the fallback, then copy both declarations." },
    ],
    whenToUse:
      "Use this when one face has to land in an existing layout without a reflow, or when a subset should load only for the ranges it covers. It pairs with the {{font-css-generator|font CSS generator}}, which declares a whole family face by face, and with the {{font-base64-encoder|font base64 encoder}} when the file is inlined rather than served. If the loading order itself is the problem, the {{font-loading-strategy-builder|font loading strategy builder}} plans preload and display across the page, and the {{font-character-extractor|font character extractor}} produces the unicode-range list a subset needs in the first place.",
    faqs: [
      {
        q: "What do the three overrides actually do?",
        a: "size-adjust scales the glyphs, and ascent-override plus descent-override redefine the vertical box the line box is measured against. Applied together they make a webfont occupy the same space as the fallback it replaces, which removes the layout shift at swap time.",
      },
      {
        q: "Where do I get the real metric values?",
        a: "The tool does not read them from the font file, so use the reference values in the panel — Arial, Georgia and Segoe UI are listed — or take them from the font's documentation or an inspector that reads its tables.",
      },
      {
        q: "Should I ship the fallback declaration too?",
        a: "Yes. The fallback is the half that stops the shift: it renders the temporary text with the webfont's metrics. Shipping the main declaration alone leaves the layout moving when the file arrives.",
      },
      {
        q: "Can font-weight be a range here?",
        a: "It can. The field accepts a single value or a range such as 400 700, and the range form is the correct descriptor for a variable file that spans those weights.",
      },
      {
        q: "Is the unicode-range checked?",
        a: "No. The value is written into the descriptor exactly as typed, so a mistyped series reaches the stylesheet unchanged. The range notation produced by the font character extractor is the safe source for it.",
      },
    ],
  },

  "special-character-picker": {
    metaDescription: "Find typographic punctuation, quotes, primes, math signs and arrows. Copy one mark or build a string by adding characters in the order you need.",
    privacy: "Filtering and composing a symbol string use the local catalog. Only the explicit Copy controls write to the device clipboard.",
    keywords: [
      "character",
      "string",
      "HTML entity",
    ],
    intro:
      "Special Character Picker provides named punctuation and symbols in four groups, with a way to copy any mark on its own or assemble a custom string.",
    content:
      "A dash, quote or prime is easy to select by appearance and just as easy to mistake for a different character. The picker shows the mark next to its name and the HTML entity or numeric reference. Compare the visible shape and the label together. A prime can mark minutes or feet in suitable notation, for example, where a closing single quotation mark represents something different. Curly quotation marks can also affect line breaks and change how an imported string matches another text source. Use the named entries to keep a style choice consistent.\n\nThe group selector covers typographic punctuation; quotes and primes; legal, math and unit marks; and arrows and marks. The Filter field searches the current group by character, name and reference. Switching group leaves the filter in place, so a search that made sense for punctuation may show an empty table in the arrows group. Clear or change the filter to broaden the visible results. Searching for a numeric reference is useful when you have copied the reference from a spec and want its display character.\n\nThe Add button on each row appends the displayed mark to Build a string. You can type into that field as well, and you can edit or reorder your selection there using ordinary text entry. Copy at the end of an individual row takes that one character to the clipboard. Copy string takes the current contents of the builder, in the order you see. The table contributes only the marks you have added. A clear button empties the builder so you can begin a new sequence. Strings in the builder are capped to keep large pastes manageable.\n\nTry making a short publication marker. In Typography punctuation, filter for en dash and add the – entry. Clear the filter, switch to Legal, math & units, and search for copyright. Add ©, then put a space between the two characters in Build a string. Copy string now produces “– ©” without the surrounding quotation marks. The first character is an en dash, whose decimal reference in the table is &#8211;. If you click Copy on the © row, the clipboard instead contains the single copyright mark. This difference matters when the output will be inserted at a cursor in an editing application.\n\nThe catalog is intentionally short. It covers marks that have common uses in typography, measurements, editorial copy and notation. It does not derive a context-specific punctuation rule or resolve which quote convention applies to a language. You can use the builder to carry your own text alongside marks from the table. Keep in mind that a page that renders a character directly needs a font that covers it, while an HTML entity is interpreted only by a suitable parser.",
    howTo: [
      { step: "Pick the group that matches the mark you need. Narrow the table with a name, literal sign or HTML reference." },
      { step: "Use the row's Copy button for a single character. Use Add when you want the character appended to your working string." },
      { step: "Edit the working string in its field, then choose Copy string or Clear string as needed." },
    ],
    whenToUse:
      "If the sign is outside these groups, try the {{unicode-character-explorer|Unicode Character Explorer}}. To see exact code points and byte sequences after combining marks, use the {{character-code-converter|Character Code Converter}}.",
    faqs: [
      {
        q: "Will Filter find symbols from another group?",
        a: "It searches the active group. Switch to the likely group or clear the filter when exploring.",
      },
      {
        q: "When should I use the numeric reference as shown?",
        a: "A numeric reference is useful in HTML source when you want the parser to emit the corresponding character.",
      },
      {
        q: "Why does the builder include characters I typed by hand?",
        a: "Build a string is an editable field. It preserves the text you add either from the keyboard or a table row.",
      },
      {
        q: "Can I copy a character twice into one string?",
        a: "Each Add click appends another occurrence in the current order.",
      },
      {
        q: "Does the picker replace smart quotes in existing paragraphs?",
        a: "It copies and assembles signs. Editing quotation marks throughout a document is done in the destination editor.",
      },
    ],
  },

  "dingbat-and-symbol-explorer": {
    keywords: [
      "dingbat and symbol explorer",
      "symbol blocks",
      "code point",
      "paged grid",
    ],
    intro:
      "The dingbat and symbol explorer walks Unicode's symbol blocks in a paged grid, showing each code point with its hexadecimal value and a copy button. Blocks are the reliable unit here: unlike emoji, dingbats and marks are single code points with stable shapes.",
    content:
      "The dingbat and symbol explorer pages through the symbol blocks of Unicode, ninety-six characters at a time, with the block's range and purpose stated beside the grid. It is the tool for the case where a symbol has been seen in a design and has to be identified and reused.\n\nEight blocks are indexed, each chosen because it turns up in real work.\n\n- Arrows and mathematical operators, for flows, notation and set symbols.\n- Geometric shapes and miscellaneous symbols, which are the shape vocabulary of diagrams plus weather, chess and card marks.\n- Dingbats, holding check marks, crosses, stars, scissors and envelopes.\n- Miscellaneous symbols and arrows, the extra stars and arrows that icon work tends to reach for.\n- Box drawing and braille patterns, the latter doubling as a block-shading trick in terminal work.\n\nEach cell carries the character, its code point in the U+ format and a copy button, and the grid pages rather than scrolls so a block of several hundred characters stays readable. Filtering by code is the fastest way to confirm a specific character: type part of a U+ value and the grid narrows to the matches, resetting to the first page. The block selector shows each block's size, which is useful context — the arrows block and the dingbats block are the same order of magnitude, while braille offers exactly two hundred and fifty-six patterns and nothing else.\n\nThe caveats table is the part worth reading before a symbol ships. A glyph may render as a box when the current font lacks the code point, in which case the browser either falls back or draws the notdef glyph. Some marks in the miscellaneous symbols and dingbats ranges have emoji variants, selected by a variation selector, and are drawn in colour on platforms that prefer the emoji presentation. Width varies: symbols taken from East Asian fonts are often full-width, which breaks alignment in a monospaced context. And the copy target matters, since pasting into plain text carries the character while an HTML document may be better served by the numeric reference; both forms are safe, and only one of them survives an encoding mishap.\n\nFour limits are structural rather than incidental.\n\n- The index is a curated set of symbol blocks rather than the whole plane, so a specialised block has to be reached through a general Unicode reference.\n- The paged grid shows what a code point is, not whether a particular font contains it, so coverage stays a separate question.\n- Paging is fixed at ninety-six characters per page, which keeps a large block readable at the cost of a few clicks when the target sits near the end of a range.\n- The filter matches on the code point alone, since a symbol has no reliable name to search by until it has been identified.\n\nRead the grid as the identification tool and the caveats table as the shipping checklist: between them, most of the surprises a borrowed symbol produces have already been named.",
    howTo: [
      { step: "Choose the block closest to the kind of symbol you need, then read its note to confirm the range covers the character." },
      { step: "Filter by a partial code point when you know roughly where the symbol lives, and use the paging controls to walk a large block." },
      { step: "Copy the character from the grid, then check the caveats table for the width and presentation traps that apply to that range." },
      { step: "Confirm in the destination page that the symbol renders from the intended font rather than a colour emoji or a fallback box." },
    ],
    whenToUse:
      "Reach for it when a symbol in a mock-up has to be identified and handed over, when an icon candidate is being chosen from the text repertoire rather than from an icon set, or when a mark renders as a box or a colour emoji and the reason has to be found. The caveats table is the diagnostic. For arbitrary characters outside the symbol blocks the {{unicode-character-explorer|Unicode character explorer}} inspects anything pasted, the {{unicode-block-explorer|Unicode block explorer}} shows which plane a block sits in, and the {{special-character-picker|special character picker}} covers the punctuation typists reach for daily.",
    faqs: [
      {
        q: "Why is a symbol showing as a box?",
        a: "Because the font in use does not contain that code point, so the browser either substitutes a fallback face or draws the missing-glyph box when no fallback has it either. The character is correct; the coverage is the problem, and the fix is a font that carries the block or a numeric reference with a fallback declared.",
      },
      {
        q: "Why did a black-and-white symbol turn into colour?",
        a: "Because several ranges, notably miscellaneous symbols and dingbats, have emoji variants. A variation selector can force the text presentation, and some platforms choose the emoji form by default. The caveats table names the range so the behaviour can be anticipated rather than discovered in production.",
      },
      {
        q: "What is braille doing in a symbol explorer?",
        a: "Its patterns are used as a block-shading hack in terminal interfaces, where a two-by-four grid of dots produces smoother bars than the shade blocks allow. That is why the block is listed with its exact size rather than as a note about accessibility.",
      },
      {
        q: "Why does a copied symbol shift the layout?",
        a: "Because symbol widths differ and East Asian fonts often render them full-width. In a monospaced context, or inside a table column of fixed width, a full-width symbol changes the alignment of everything beside it. Checking the width in the destination is the only reliable test.",
      },
      {
        q: "Is it safe to use these characters instead of an icon font?",
        a: "For simple marks it is often better: the character needs no extra file and inherits the text colour and size. The trade is coverage across fonts and platforms, so the safe approach is a handful of very common marks, with anything decorative drawn as an icon rather than borrowed from Unicode.",
      },
    ],
  },

  "glyph-comparison-tool": {
    keywords: [
      "glyph comparison tool",
      "comparison presets",
      "old-style figures",
      "x-height",
    ],
    intro:
      "The glyph comparison tool renders the same characters in several families at once, so a pairing decision is made on evidence rather than on specimens seen separately. Five comparison presets cover the characters that usually decide the question.",
    content:
      "The glyph comparison tool sets one string of characters in as many faces as you select, at a common size and weight, so the differences are visible side by side rather than remembered from separate previews.\n\nThe five comparison presets are chosen for what they expose.\n\n- Alphabet, which shows proportions and the general texture of a face in two lines.\n- Numerals, which reveals whether the figures are lining or old-style and whether the family carries more than one figure set.\n- Ambiguous, a string of easily confused character pairs — capital O and zero, capital I, lower-case l and the digit one, S and five, Z and two, B and eight, G and six, plus r followed by n — which is where a face's legibility under strain is decided.\n- Punctuation, which shows the quotes, dashes, ellipsis and symbols a face draws and how it draws them.\n- Lower-case shapes, a short set of the letters whose forms vary most between grotesque, humanist and geometric traditions.\n\nThe settings are deliberately narrow so the comparison is fair. Size runs from 12 to 160 pixels and weight from 300 to 700, and both apply to every selected family at once, which means the comparison is like for like rather than each face at its own best setting. The layout switches between stacked rows and two-column groups, and the family chips add or remove faces from the set, so the same characters can be compared across a longlist and then a shortlist.\n\nThe table beside the comparison is the reading guide, and it names the five things worth looking at. The x-height decides how large a face appears at a given nominal size, so two candidates with different x-heights should be compared by adjusting the size until they look equal rather than by trusting the number. The single or double-storey form of g and a changes the texture of body copy and how neutral the face reads. The numeral style decides whether figures sit inside the text flow or align with capitals, with tabular lining figures the requirement wherever numbers are compared in columns. Terminal cuts carry the voice: horizontal terminals read technical and angled ones humanist. And the contrast axis decides the size at which a face stops being comfortable, since a high-contrast design needs a larger setting than a low-contrast one.\n\nWhat the tool does not do is measure, and three further limits follow from comparing by rendering.\n\n- Every entry in the guidance table is a judgement made by eye, so a decision about widths, coverage or metrics belongs with the measuring tools.\n- The catalogue is the source of faces, so a licensed family has to be judged from its own specimen rather than here.\n- Weight is uniform across families, which means a face without the requested weight is drawn with a synthesised version that will not match its real forms.\n- There is no overlay or superposition mode, so old-style figures, x-heights and terminal cuts are compared across rows rather than stacked on top of one another.\n\nThat last limitation is deliberate: reading the same string in two faces shows the difference a page will present, while stacking outlines shows a difference only a designer would see.",
    howTo: [
      { step: "Pick the preset that matches the question, since the ambiguous string and the numerals string answer different concerns." },
      { step: "Select the faces to compare and keep the longlist long enough to see the range before narrowing it." },
      { step: "Set a size and weight that apply to every face, then adjust the size so faces with different x-heights appear equal before judging anything else." },
      { step: "Read the comparison against the guidance table, then take the two finalists into a measuring or pairing tool for the decisions a preview cannot settle." },
    ],
    whenToUse:
      "Reach for it when a shortlist of faces has to be narrowed on the characters that actually differ, when a face that looked right in a specimen fails in a layout and the reason has to be found, or when two families are being considered for one page and their numerals or lower-case forms need to be seen together. The preset strings are the useful part. For a whole page of faces at once the {{multi-font-comparison|multi-font comparison}} sets running text in parallel, the {{font-pairing-suggester|font pairing suggester}} proposes combinations, and the {{glyph-browser|glyph browser}} reports the advance widths the comparison cannot measure.",
    faqs: [
      {
        q: "Why compare at the same size when faces differ in apparent size?",
        a: "Because the first pass should be fair. Once the faces are side by side, adjusting the size so the x-heights match is what shows the real difference in proportions. Comparing a face at its ideal size against another at a poor one is how a good candidate gets eliminated for the wrong reason.",
      },
      {
        q: "What does the ambiguous string test?",
        a: "It tests legibility under the conditions that actually cause misreadings: a capital O against a zero, a lower-case l against a digit one, S against five, and so on. A face that survives that string at a small size is much less likely to produce a confusing identifier, password or model number.",
      },
      {
        q: "How do I tell lining figures from old-style ones?",
        a: "By height and alignment. Lining figures are all the same height and sit on the baseline, so they align with capitals; old-style figures have ascenders and descenders and sit within the text flow, which reads more comfortably in prose but breaks the alignment of a column of numbers.",
      },
      {
        q: "Does the tool measure the faces it shows?",
        a: "No, it renders them. Everything in the guidance table is judged by eye, and the numbers that a design decision may depend on — advance widths, coverage, pair adjustments — come from the measuring tools. That division is deliberate: measurements without a rendering are hard to interpret, and renderings without measurements hide the facts.",
      },
      {
        q: "Why is there no overlay mode?",
        a: "Because the useful comparisons here are between characters as they read, not between outlines. Overlaying two faces shows structural differences, which matters when designing a companion, while reading the same string in two faces shows the difference a page will actually present.",
      },
    ],
  },

  "unicode-block-explorer": {
    keywords: [
      "unicode block explorer",
      "plane",
      "utf-16",
      "code points",
    ],
    intro:
      "The Unicode block explorer is a searchable index of the blocks most often met in typography work, with each block's range, plane and size. The plane column is the one that explains string-length surprises, because planes beyond the first cost two UTF-16 units per character.",
    content:
      "The Unicode block explorer indexes a representative set of Unicode blocks with their ranges, planes and sizes, filterable by name, by note and by plane. It answers the structural question that a character lookup raises: where does this block sit, and what does that imply for storage and string handling.\n\nThe plane filter is the part that carries the most information.\n\n- Plane zero, the basic multilingual plane, holds the Latin, Greek, Cyrillic, Hebrew, Arabic, Devanagari, CJK and symbol blocks that cover almost all western and Japanese text, and every character in it costs one UTF-16 unit.\n- Plane one is the supplementary multilingual plane, where the emoji blocks and a few historic scripts live; characters here are outside the basic plane and cost two units each.\n- Plane two is the supplementary ideographic plane, holding the rare Han extensions that a specialist font may include and a general one will not.\n- The all-planes view reports the total across the indexed blocks, which is the figure to quote when the scope of the index is being described rather than a specific range.\n\nThe table gives each block its range in hexadecimal, its plane number, its size in code points, its UTF-16 cost and a note naming the characters or scripts it holds. Two of the rows exist to make points rather than to be looked up. The private use area is listed with the note that its code points carry no assigned meaning, which is where icon fonts put their glyphs and why a private use character is meaningless outside the font it was designed for. The Hangul syllables block is listed with its exact size, eleven thousand one hundred and seventy-two code points, as an illustration of how a precomposed script can occupy a large contiguous range.\n\nThe framing note states the scale the index sits within, which is useful context for a curated list: Unicode assigns its characters across several hundred blocks, and this index covers the blocks encountered in web and editorial typography. Searching works on the block name and on the note, which is how a character is traced back to its block when only its purpose is known — typing emoji, math or CJK narrows the index to the relevant rows immediately.\n\nFour limits apply, and each one is a boundary the index respects deliberately.\n\n- The index is a slice rather than the whole standard, so a specialist script may simply not be listed.\n- The size column counts code points in the block's range, including unassigned slots, so it is not a count of characters a font would have to draw.\n- The totals readout covers the indexed blocks rather than the standard, so a figure taken from it describes this list and not Unicode as a whole.\n- There is no per-character drill-down, because reading characters is a different job from reading the map.\n\nThe character explorer and the block explorer are complementary rather than overlapping: one identifies a single code point, the other explains the neighbourhood it lives in.",
    howTo: [
      { step: "Filter by the plane you care about first, since the UTF-16 cost and the character repertoire both change above the basic multilingual plane." },
      { step: "Search by name or by the kind of character you need, then read the note column to confirm the block holds what you expect." },
      { step: "Read the UTF-16 cost column before writing string-handling code, because it decides whether character counts and code-unit counts agree." },
      { step: "Take the range from the table and use the character explorer when a specific code point inside the block has to be identified." },
    ],
    whenToUse:
      "Reach for it when string lengths behave unexpectedly because the text contains emoji or rare ideographs, when a face's script coverage is being scoped, or when a private use character from an icon font has to be understood as something that only works with its own font. The plane and UTF-16 columns are the diagnostic. For a single character the {{unicode-character-explorer|Unicode character explorer}} identifies it, the {{emoji-unicode-mapper|emoji Unicode mapper}} explains multi-code-point sequences, and the {{dingbat-and-symbol-explorer|dingbat and symbol explorer}} walks the symbol blocks character by character.",
    faqs: [
      {
        q: "What is a plane?",
        a: "A plane is a group of sixty-five thousand five hundred and thirty-six code points. The first, the basic multilingual plane, covers scripts and symbols used almost everywhere; planes beyond it hold emoji, historic scripts and rare ideographs. The plane a character sits in decides how many code units it costs.",
      },
      {
        q: "Why does an emoji make a string longer in JavaScript?",
        a: "Because JavaScript counts UTF-16 code units, and characters outside the basic plane need two of them. A string of ten emoji therefore reports a length of twenty. Iterating by code point instead of by index gives the count a person would make, which is what the character converter demonstrates.",
      },
      {
        q: "What is the private use area for?",
        a: "Nothing by itself, which is exactly its purpose. Its code points have no assigned meaning, so a font can map glyphs to them without colliding with real characters. Icon fonts use it, and the consequence is that those characters render as boxes unless the icon font is loaded.",
      },
      {
        q: "Why is the whole Unicode standard not listed?",
        a: "Because the index is curated for typography and web work rather than exhaustive. It covers the blocks that turn up in real projects, and a specialist script that is missing can be found in the Unicode standard itself, where every block has an official range and name.",
      },
      {
        q: "Does a large block mean a font has to include all of it?",
        a: "No. Blocks are ranges, and a font may cover a subset — a few hundred Han characters rather than the whole ideographic block, for instance. Coverage is a property of a file, not of a block, which is why the size column describes the range rather than any particular font.",
      },
    ],
  },

  "emoji-unicode-mapper": {
    keywords: [
      "emoji unicode mapper",
      "code points",
      "zwj sequence",
      "variation selector",
    ],
    intro:
      "The emoji Unicode mapper decodes what an emoji actually is in memory: its code points, its UTF-16 units, which is what a JavaScript length counts, and its UTF-8 bytes. It separates the three cases that behave differently in code.",
    content:
      "The emoji Unicode mapper takes an emoji and reports the sequence it is built from, which matters because the characters that look like single glyphs are often several code points long.\n\nThree cases cover almost every emoji, and they behave very differently in code.\n\n- A single code point, such as the party popper, which is one scalar value and one grapheme.\n- A base character with a variation selector, where U+FE0F forces the emoji presentation rather than the text one; the red heart and the warning sign are the common examples.\n- A zero-width joiner sequence, where several code points are joined by U+200D and render as one glyph, which is how the rainbow flag and the technologist emoji are built.\n\nTwo further variants are handled by the same model: a regional indicator pair, where two letters combine into a national flag, and a keycap, where a digit is followed by a variation selector and an enclosing mark. The readouts per emoji are the code point list in the U+ format, the count of code points, the UTF-16 unit count that JavaScript's length reports, the UTF-8 byte count that the network carries, the number of zero-width joiner joins and the number of variation selectors present, with a note explaining what each number implies. Copy buttons then take the emoji itself, its JavaScript escapes or its HTML entities, which is the escape route for storing an emoji safely in source.\n\nThe bulk mapper does the same work for a pasted list, and it uses grapheme segmentation to decide where one emoji ends and the next begins, which is the same unit a text cursor moves through. That matters because splitting a joined sequence on code points destroys it: half a rainbow flag is two code points that render as separate letters. The known-emojis table names fifteen common characters, including the joined sequences and the keycap, which is enough to make the segmentation output readable at a glance.\n\nFour limits are worth knowing, and they are the reason the numbers are shown rather than summarised.\n\n- Segmentation depends on the Unicode data the engine was built with, so an older browser can split a newer sequence, including a zwj sequence that a current engine reads as one grapheme.\n- The name list is small, so anything outside it is shown with a dash rather than a name.\n- Nothing here tests rendering, and a joined sequence can fall back to its components on a platform whose emoji font does not carry it, which turns one glyph into three.\n- The escape buttons concatenate code points without separators, which is right for source code and wrong for a case where each unit has to be read individually.\n\nThe code point count is not the number a reader perceives — a single flag can be two code points, four UTF-16 units and eight UTF-8 bytes, and separating those three figures is the whole purpose of the tool, as well as the reason a length limit written for characters rejects a perfectly valid emoji.",
    howTo: [
      { step: "Paste the emoji into the input, or pick one from the common set, and read the code point list before anything else." },
      { step: "Check the joiner and variation selector counts, since they explain why an emoji that looks like one glyph is several code points." },
      { step: "Compare the UTF-16 and UTF-8 counts against the number of code points to see which measure the code in front of you is using." },
      { step: "Copy the escape form the destination needs, and use the bulk mapper to segment a list rather than splitting it by character index." },
    ],
    whenToUse:
      "Reach for it when a validation rule rejects an emoji as too long, when a truncation function cuts one in half, or when an emoji has to be stored or compared in code and its sequence length has to be known rather than guessed. The three structural cases are the part worth learning. For the surrounding repertoire the {{unicode-block-explorer|Unicode block explorer}} shows the planes emoji live in, the {{character-code-converter|character code converter}} lists every encoding of a single character, and the {{special-character-picker|special character picker}} covers the punctuation marks that sit beside emoji in real text.",
    faqs: [
      {
        q: "Why is one emoji several code points?",
        a: "Because modern emoji are sequences rather than single characters. A flag is two regional indicators, a skin-toned or gendered emoji is a base plus modifiers, and a composed image such as a rainbow flag joins several elements with a zero-width joiner. Only the simplest emoji are single scalars.",
      },
      {
        q: "What does the variation selector do?",
        a: "It chooses which presentation a character takes when both are possible. Adding U+FE0F asks for the emoji form, which is why the red heart and the warning sign are written with a selector. Without it, a platform may render the older monochrome text form instead.",
      },
      {
        q: "Why does my string length show double the emoji?",
        a: "Because the length property counts UTF-16 code units, and anything outside the basic multilingual plane uses two of them. Counting graphemes, which is what a cursor does, gives the number a reader would count; the bulk mapper segments on exactly that boundary.",
      },
      {
        q: "Is it safe to split an emoji by index?",
        a: "No. Splitting mid-sequence produces an invalid fragment, and cutting a joined sequence in half leaves separate characters that render as letters or boxes. Truncation has to work on grapheme boundaries, which is what the segmentation in the bulk mapper demonstrates.",
      },
      {
        q: "Why might an emoji look different on another device?",
        a: "Because emoji drawings are supplied by the platform rather than the webfont, so the same sequence is drawn by a different typeface on each operating system. A joined sequence on a platform that lacks the combined glyph can even fall back to its individual components.",
      },
    ],
  },

  "text-justification-previewer": {
    keywords: [
      "text justification previewer",
      "justified text",
      "space stretch",
      "hyphenation",
    ],
    intro:
      "The text justification previewer renders one paragraph under each alignment and models the space stretch justified text needs on every line. You set the alignment, the hyphenation mode, the measure and the size, and the panel returns an approximate characters-per-line figure, a stretch multiplier and a verdict on whether the measure can carry justification at all.",
    content:
      "The text justification previewer works on a single paragraph. You paste the copy, choose an alignment, set the measure in characters and the size in pixels, and decide how hyphenation should behave; the preview redraws immediately while a reference table pairs the measure with an approximate characters-per-line count, a space stretch multiplier and a verdict. The generated stylesheet rule is written at the same time, so the readouts and the CSS always describe the same settings.\n\n- Alignment modes: ragged right, justified, centred and ragged left.\n- hyphens values: auto for language-aware hyphenation, manual for soft hyphens only, and none.\n- Measure from 28ch to 110ch, defaulting to 62ch, and size from 12px to 24px, defaulting to 16px.\n- A consecutive-hyphen switch that adds hyphenate-limit-lines: 2 when it is on; the rule always carries hyphenate-limit-chars: 6 3 3.\n- Faces come from the shared preview catalogue, with Lora as the default.\n- The reference table reports the measure, the approximate characters per line, the stretch multiplier and a verdict of too narrow, workable or too wide.\n- A second table row states whether rivers of white are likely, which depends only on the hyphenation mode.\n\nThe stretch figure is a model rather than a measurement of the rendered paragraph. With justification off it stays at 1.00x; with justification on and hyphens set to none it rises to 1.18x, because a line with no legal break point must absorb its leftover space in the gaps between words; with any hyphenation mode available it settles at 1.06x. The characters-per-line estimate divides the measure by 3.1% of the pixel size, a rough average advance for a text face, so a 62ch measure at 16px reads as about 125 characters. The verdict comes from the measure alone: below 45ch the panel reports too narrow to justify, above 85ch too wide, and in between workable. The rule also carries overflow-wrap: break-word, so an unbreakable string cannot push the line wider than the measure that was set.\n\n- The stretch multiplier is a fixed value per hyphenation mode, not a measurement of the paragraph you paste.\n- The characters-per-line estimate assumes an average advance, so wide or condensed faces drift from it.\n- Justification quality depends on the browser's hyphenation dictionary, which the panel cannot see or report on.\n- Centred and ragged-left alignments are drawn for comparison, but the stretch and rivers rows describe justification only.\n- The generated rule fixes line-height at 1.6 and hyphenate-limit-chars at 6 3 3, and neither is adjustable here.\n\nUse it to decide whether a measure can carry justified text before the stylesheet is written, and to see what switching hyphenation on does to the texture at that width. Once the decision is made, the hyphenation controls themselves belong to the tester that exercises hyphens, hyphenate-limit-chars and language selection. A measure that spans several columns should be checked in the column layout builder, and when the real problem is a line that ends with a single stranded word, the widow and orphan detector measures where that word will actually fall.",
    howTo: [
      { step: "Pick an alignment; justified is the mode the space-stretch model describes." },
      { step: "Set hyphens to auto, manual or none and watch the rivers row change with the mode." },
      { step: "Drag the measure and size sliders until the verdict reads workable for the copy you pasted." },
      { step: "Copy the generated rule, which carries the text-align, hyphens and hyphenate-limit-chars values." },
    ],
    whenToUse:
      "Reach for it when a wide measure has to be justified and you want to see the cost in space stretch before committing to a stylesheet. The hyphenation that makes justification survivable is exercised in the {{hyphenation-tester|hyphenation tester}}, where the language, the character limits and the consecutive-line cap are all adjustable. A measure that will span several columns belongs to the {{text-column-layout-builder|text column layout builder}}, and a single stranded word at the end of a paragraph is what the {{widow-and-orphan-detector|widow and orphan detector}} reports from real font metrics.",
    faqs: [
      {
        q: "Why does the stretch figure jump when I turn hyphenation off?",
        a: "A justified line with no legal break point has to absorb all its leftover space between words, and the panel models that as 1.18x against 1.06x when hyphenation is available. That increase is the mechanical cause of the rivers a narrow measure shows.",
      },
      {
        q: "Is the space stretch a real measurement of my paragraph?",
        a: "No. It is a fixed multiplier per hyphenation mode rather than a read of the rendered lines. Use it to compare settings and see the direction of the change, and judge the final texture in the preview.",
      },
      {
        q: "What does the verdict column actually check?",
        a: "The measure alone: below 45ch it reports too narrow to justify, above 85ch too wide, and between the two workable. It never inspects the words in your paragraph, so a workable measure can still produce a bad line.",
      },
      {
        q: "Can I justify text without hyphenation?",
        a: "You can, but the word gaps widen and rivers become likely on anything but a very wide measure. Leaving hyphens on auto keeps the spaces tighter, and the rivers row states which of those outcomes to expect.",
      },
      {
        q: "Why is the generated line height fixed?",
        a: "The rule fixes line-height at 1.6 and hyphenate-limit-chars at 6 3 3 so the output stays predictable. Edit those two declarations in the stylesheet when the design calls for different values.",
      },
    ],
  },

  "running-head-previewer": {
    keywords: [
      "running head previewer",
      "recto and verso",
      "folio",
      "head size",
    ],
    intro:
      "The running head previewer renders the small line at the top of a book page and alternates it across a two-page spread. You set the book title for the recto, the chapter for the verso, the page layout, the head face, the head size, the outside margin and the head weight, and the tool draws both pages so the folio's position on the outer edge is visible rather than described.",
    content:
      "The running head previewer is a print mock rather than a code generator. It takes the two texts a two-sided book needs, the layout mode, the head face, the head size in pixels, the outside margin in millimetres and a head weight, then draws the pages with a head line, a body block and a footer that echoes the margin. In two-sided mode two panels are rendered, and the alternation between the chapter head and the book head is the point of the exercise.\n\n- Page layouts: two-sided, with recto and verso alternation, or single-sided with one head.\n- Head size from 8px to 20px, defaulting to 16px, with the point equivalent reported.\n- Outside margin from 2mm to 40mm, defaulting to 12mm, with the inch equivalent reported.\n- Head weight from 300 to 700 in hundred-unit steps, defaulting to 400.\n- In two-sided mode the verso page 42 carries the chapter head with the folio on the left, and the recto page 43 carries the book title with the folio on the right, so the number always falls on the outer edge.\n- The head face comes from the shared catalogue, defaulting to Source Serif 4.\n- A footer line on each panel states the outer margin value and repeats the folio.\n\nThe arithmetic is the part a print specification keeps. The head size is set in pixels and reported in points by multiplying by 0.75, and the outside margin is converted from millimetres to inches by dividing by 25.4, which is what happens when type is chosen on screen but the page is specified on paper. The head sits above a rule and the body copy begins below it, separated by the margin rather than by another rule, which is the convention these panels demonstrate. At the default 16px the head line converts to 12pt, a common size for a book head, and the default 12mm margin is just under half an inch. Each page panel also prints an explanation of the head's size and weight in the context of the body copy, so the comparison does not have to be held in memory.\n\n- The page numbers are fixed at 42 and 43; nothing here paginates a real document.\n- The tool previews only. It exports no CSS, no paged-media markup and no print stylesheet.\n- Single-sided mode drops the chapter alternation, so the verso head cannot be judged from it.\n- The weight control moves in hundred-unit steps and assumes the chosen face carries those weights.\n- Nothing enforces a minimum clearance between the head line and the text block; the margin is a value, not a constraint.\n\nUse it to settle the two decisions a running head always raises: which text goes where, and where the folio falls on the outer edge. Judge the head size against the body copy and keep the head lighter than the chapter title below it, since a bold running head competes with the page's own hierarchy. The planning side of the same problem, what each page carries and how sections alternate, belongs to the running head planner, and the numbers chosen here are recorded for production in the print type specification sheet.",
    howTo: [
      { step: "Enter the book title for the recto head and the chapter for the verso head." },
      { step: "Choose the two-sided or single-sided layout and the face for the head line." },
      { step: "Set the head size, the outside margin and the head weight, then read the point and inch conversions." },
      { step: "Check both pages in the preview to confirm the folio falls on the outer edge before recording the specification." },
    ],
    whenToUse:
      "Use it before a book interior is specified, when the placement of the head and the folio still has to be agreed. The preview answers the two-page question visually, which is faster than reading a description of recto and verso rules. The surrounding page plan, including what each section carries, is the {{running-head-planner|running head planner}}'s job, and the full specification of head size, margin and weight belongs in the {{print-type-specification-sheet|print type specification sheet}}. The book-level layout this head sits in is previewed by the {{book-interior-layout-preview|book interior layout preview}}.",
    faqs: [
      {
        q: "Which head goes on which page?",
        a: "In a two-sided layout the verso carries the chapter or part title and the recto carries the book title. The folio always sits on the outer edge, left on the verso and right on the recto.",
      },
      {
        q: "How large should a running head be?",
        a: "One or two steps smaller than the body text is the usual answer, and the panels make that comparison in context. The point conversion is reported so the chosen value can be recorded in a print specification.",
      },
      {
        q: "Why is there no exported CSS?",
        a: "A running head belongs to a paged-media context, and the tool is a mock rather than a generator. Its purpose is to settle placement and relative size before a print stylesheet or a layout application takes over.",
      },
      {
        q: "Does the tool paginate my document?",
        a: "No. The two pages are fixed examples at 42 and 43, and the alternation is what is being demonstrated rather than a real page sequence.",
      },
      {
        q: "Should the running head be bold?",
        a: "Usually not. A lighter weight keeps the head from competing with the chapter title, and the weight control makes that difference visible against the body copy.",
      },
    ],
  },

  "optical-margin-alignment-preview": {
    keywords: [
      "optical margin alignment",
      "hanging punctuation",
      "sidebearing",
      "text-indent",
    ],
    intro:
      "The optical margin alignment preview shows the same line aligned to its box edge and then hung by the amount a glyph's ink sits inside its advance width. You choose the face, paste a line, set the size and the hang amount, and the panel reports the first character's code point, whether it appears in the measured table and the offset that is applied.",
    content:
      "The optical margin alignment preview exists because a text block aligned on its box edge looks ragged wherever a glyph's ink starts inside its advance width. A quotation mark, a bullet, a pointed capital and the numeral 1 all open a visible notch, and hanging punctuation pulls that ink out to the true edge. The tool renders the box-edge and optically hung versions of the same line side by side, with dashed guides marking the edge, and reports which character is at the start and what hang it is given.\n\n- A measured table of starting values: the opening double quote at 0.36em, the single quote at 0.26em, the bullet at 0.30em, the em dash at 0.12em, the numeral 1 at 0.08em, and the capitals A, V, T and J between 0.06em and 0.04em.\n- Hang amount from 0 to 0.6em in hundredth steps, defaulting to 0.36em for a line that opens with a double quote.\n- An on and off switch that renders both states at once.\n- hanging-punctuation values of first last, first or none, written into the generated rule and noted as Safari-supported.\n- Line size from 12px to 64px, defaulting to 22px, with Fraunces as the default face.\n- Readouts: the first character, its code point, its label in the measured table or a note that it is not covered, and the applied offset.\n- Per-character overrides keyed on a data-first attribute, so a quote can hang further than a capital without changing the markup.\n\nThe portable construction is a negative text-indent paired with equal padding, so the hung ink sits outside the box while the block keeps its width and nothing downstream reflows. The measured table supplies per-glyph starting points rather than one value for everything, because the ink of a quotation mark sits much further inside its advance than the ink of a capital A. The generated rule writes the hanging-punctuation property first and leaves it in place for engines that support it, which is why the preview works even where that property is ignored: the indent does the visible work.\n\n- The sidebearing figures are typical fractions for text faces, not values read from the selected font's tables.\n- hanging-punctuation support is limited, which is why the negative indent is the portable path.\n- Only the first glyph is hung; a line that opens with two marks receives a single offset.\n- One amount applies to the whole line unless the per-character overrides are used, so different glyph classes need the extra rules.\n- The comparison is drawn at one size, while optical alignment at display sizes usually needs a different amount than at text sizes.\n\nUse it on any block whose edge is judged by eye: a quotation opening with a mark, a list whose bullets appear to sit inside the margin, a heading that starts with a pointed capital. The adjustment is small and the panel is honest about where the numbers come from, so keep the amount adjustable per face rather than fixing it once. The designed quotation component is the pull quote designer's territory, and the contour case, where the text edge follows a shape rather than a glyph, is what the text box shape wrapper builds.",
    howTo: [
      { step: "Choose the face and paste the line, starting it with the punctuation or capital that should hang." },
      { step: "Set the size and switch optical alignment on to see the hung version beside the box-edge version." },
      { step: "Adjust the hang amount, or take the value for the starting character from the measured table." },
      { step: "Copy the rule, including the hanging-punctuation declaration and the per-character overrides, and keep the amount adjustable per face." },
    ],
    whenToUse:
      "Use it wherever a text edge is judged visually and a glyph's ink refuses to reach it: a pull quote that opens with a mark, a bulleted list, a display heading that starts with a capital. The difference is a fraction of an em, and that is exactly why it is worth measuring rather than guessing. A designed quotation belongs to the {{pull-quote-designer|pull quote designer}}, while the case where the edge follows an image or a shape is the {{text-box-shape-wrapper|text box shape wrapper}}. When a whole block of ragged-right text has an uneven edge, the fix is usually the measure, and that is what the {{text-justification-previewer|text justification previewer}} and the {{paragraph-width-optimizer|paragraph width optimizer}} examine.",
    faqs: [
      {
        q: "Why do quotation marks need a larger hang than capitals?",
        a: "The ink of a quotation mark sits much further inside its advance width than the ink of a capital. A pointed capital like A overhangs by a few hundredths of an em, while an opening double quote needs about a third of an em to reach the same visual edge.",
      },
      {
        q: "Where do the table's figures come from?",
        a: "They are typical sidebearing fractions for text faces, not readings from the selected font. Treat them as starting points and adjust the amount for the face in front of you.",
      },
      {
        q: "What does hanging-punctuation support look like in practice?",
        a: "The property is written into the generated rule and works in Safari. Elsewhere it is ignored, and the negative indent is what produces the visual hang, so the effect does not depend on that support.",
      },
      {
        q: "Does hanging a glyph change the layout?",
        a: "No. The block keeps its width and only the ink moves outside it, so nothing after the block reflows. That is the difference between optical alignment and a true outdent into the margin.",
      },
      {
        q: "Do I need the per-character overrides?",
        a: "Only when the opening glyph varies. A single amount is enough for a fixed template, while a component that can start with a quote, a bullet or a numeral needs the data-first rules to hang each class correctly.",
      },
    ],
  },

  "text-column-layout-builder": {
    metaDescription: "Simulate a multi-column text layout with a target width or fixed count, a gutter, rule and fill mode. Preview at a chosen width and copy the CSS.",
    privacy: "The layout itself is calculated in your browser. The preview loads a fixed Google Fonts catalog, whose requests do not receive the text in your columns.",
    keywords: [
      "column width",
      "column gap",
      "multi-column",
    ],
    intro:
      "Text Column Layout Builder shows how a text sample flows across CSS columns. It produces a rule for fixed-count or width-based layout and estimates the measure from your chosen container.",
    content:
      "Columns give a wide reading area shorter line lengths. Artists and editors control both the width of the text and the blank space between columns. In CSS multi-column layout, a target column width tells the browser how many columns can fit, then the used widths expand to make use of available space. A fixed count asks for a specific number of columns and can create narrow measures in a tight container. These are useful alternative models depending on whether keeping a minimum reading width or showing a set number of columns is your first priority.\n\nColumn gap is measured in rem. If you want to show the division more clearly, add a solid, dashed or dotted rule in the gap. This rule is drawn between columns and uses the current text color. Balance lets the browser distribute content toward similar column heights. Auto uses sequential filling and a 24rem block height in the exported and preview styles. Very long text in auto mode can generate additional columns beyond the visible width of the block. Browser hyphenation depends on language, and the preview uses English for that setting.\n\nFor example, select width mode and set Column width to 26rem, Column gap to 2rem, and Container width to 900px. At the 16px root used for estimates, those inputs correspond to a 416px target and a 32px gap. Two columns fit because 2 × 416 plus 32 equals 864px. The browser distributes the remaining 36px across the two columns, giving an estimated 434px each. The readout estimates approximately 54 characters using half a 16px em as an average. The exported CSS declares columns: 26rem and column-gap: 2rem. Your project keeps control of the outer width.\n\nAt a narrow window the preview can be scrolled horizontally inside its panel to show the selected simulated width. This lets you compare a wide text block without widening the page. A real page uses the width available to its column container. When testing a phone layout, consider whether layout that looks balanced across multiple columns at a wide measure becomes difficult to read in a narrow block. In a fixed model, also check what happens when a large gutter consumes much of the available space.\n\nThe character count is approximate. It does not measure glyphs in the selected font or account for hyphenation, language, punctuation and actual word lengths. Very short passages may yield fewer visibly occupied columns than a width estimate predicts. A multi-column article may also contain headings or images that need their own fragmentation rules. Use the preview with the actual paragraphs to judge flow, then confirm the result with the content and elements in the destination.",
    howTo: [
      { step: "Choose width or count mode and enter the target column width or number of columns. Set Container width to model the space available." },
      { step: "Set the column gap, rule and fill, then choose a face and enter the prose you want to test." },
      { step: "Compare the estimated column width with the preview, scroll it if necessary, and copy the rule into your own stylesheet." },
    ],
    whenToUse:
      "The {{baseline-grid-calculator|Baseline Grid Calculator}} is useful for spacing around multi-column articles. Use the {{readability-score-calculator|Readability Score Calculator}} to evaluate the wording of a prose sample independently from its layout. For front matter with aligned page numbers instead of flowing prose, lay out the entries in the {{table-of-contents-typesetter|Table of Contents Typesetter}}.",
    faqs: [
      {
        q: "Why is the estimated width larger than the target in width mode?",
        a: "The browser determines how many targets fit, then distributes available space among those columns.",
      },
      {
        q: "Will CSS include the simulated container width?",
        a: "The preview uses that width for modeling. Apply the generated multi-column rule where the destination sets its own width.",
      },
      {
        q: "Why might Auto extend beyond the preview?",
        a: "Sequential fill uses 24rem of block height and can create extra columns when the passage exceeds the space.",
      },
      {
        q: "Does the approximate character count include glyph measurements?",
        a: "It uses an average width of half an em at 16px. Actual text can occupy substantially different space.",
      },
      {
        q: "What difference does a column rule make to text width?",
        a: "The rule lies inside the gap. The gap, count and available width govern the estimate.",
      },
    ],
  },

  "hyphenation-tester": {
    keywords: [
      "hyphenation tester",
      "hyphenate-limit-chars",
      "soft hyphen",
      "language-aware hyphenation",
    ],
    intro:
      "The hyphenation tester renders a paragraph with the CSS hyphenation controls applied and names the dictionary the browser needs for the selected language. You set the face, the language, the hyphens value, the character limits and the measure, and the readouts translate those choices into before and after minimums, the required dictionary and whether the measure makes hyphenation essential.",
    content:
      "The hyphenation tester is built around the controls that actually change output: hyphens, hyphenate-limit-chars, hyphenate-limit-lines and the measure of the container. The language-aware hyphenation that browsers implement requires a dictionary for the declared language, and the tool states which dictionary is needed rather than implying that any face will hyphenate correctly on its own. Alongside the automatic path, a separate panel converts a hyphenated word such as trans-contin-ental into invisible soft hyphen characters, which is the manual route for headlines and brand terms.\n\n- hyphens values: auto for the browser dictionary, manual for soft hyphens only, and none.\n- Languages: en-US, en-GB, de-DE labelled for long compounds, fr-FR, es-ES and pt-BR.\n- hyphenate-limit-chars presets: 5 2 2 aggressive, 6 3 3 balanced, 8 4 4 conservative and 10 5 5 minimal.\n- Consecutive hyphenated lines from 1 to 5, written as hyphenate-limit-lines.\n- Measure from 16ch to 90ch, defaulting to 34ch, with the readout calling hyphenation essential below 30ch and optional above it.\n- Justify is a separate switch that changes the paragraph to text-align: justify.\n- The manual panel renders the entered word with the hyphens replaced by U+00AD, so the soft hyphen positions can be checked in the chosen face.\n\nThe generated rule carries the standard hyphens property, the -webkit- prefixed copy for engines that still need it, the character limits, the consecutive-line cap and two max-width declarations, the second being min(100%, the measure in characters) so the block cannot overflow a narrow container. The limit readout splits the preset into its parts: 6 3 3 requires a word of at least six characters with three characters before the hyphen and three after it, which is why a word shorter than the combined minimum cannot break at all. With hyphens set to manual nothing hyphenates until a soft hyphen is inserted, because a browser will not infer a break point from spelling alone; that is the switch that keeps a brand term whole.\n\n- The dictionary comes from the browser or the operating system; the tool only declares the language.\n- Soft hyphens are invisible in most editors and are lost when copy passes through some tools.\n- Automatic hyphenation can break a proper noun or a product name in a way no dictionary check prevents.\n- The language selector must match the paragraph's real language, or the break points come from the wrong dictionary.\n- The preview paragraph is rendered at a fixed 16px, so behaviour at other sizes has to be judged elsewhere.\n\nUse it when ragged-right text is producing a loose edge or when justified text needs tighter spacing, and treat the language setting as the switch that matters most rather than the character presets. When the measure itself is the variable, the same test belongs beside the justification model or the multi-column layout, where width and column count move together. If the goal is avoiding a short last line rather than breaking words at all, the widow and orphan detector measures the paragraph and flags the stranded line directly.",
    howTo: [
      { step: "Choose the face and the language whose hyphenation dictionary should apply." },
      { step: "Set hyphens to auto, manual or none, then pick the hyphenate-limit-chars preset." },
      { step: "Cap the consecutive hyphenated lines and set the measure until the readout calls hyphenation essential or optional." },
      { step: "Paste the copy, check the rendered paragraph, and copy the CSS block including the language declaration." },
    ],
    whenToUse:
      "Open it when a narrow measure is leaving a ragged edge or when justified text needs the tighter spacing that hyphenation supplies. The character presets are a convenience, but the language switch is the one that decides whether break points come from a dictionary at all. When the paragraph's width is the open question rather than its breaks, the {{text-justification-previewer|text justification previewer}} models the space stretch and the {{text-column-layout-builder|text column layout builder}} checks the measure across columns. A paragraph that breaks cleanly but still ends with one stranded word is the case the {{widow-and-orphan-detector|widow and orphan detector}} measures directly.",
    faqs: [
      {
        q: "Why does nothing hyphenate while hyphens is set to manual?",
        a: "Manual mode breaks a word only where a soft hyphen already exists, because browsers do not infer break points from spelling. The paragraph stays unhyphenated until you insert U+00AD characters with the panel below it.",
      },
      {
        q: "Which character preset should I start from?",
        a: "6 3 3 balanced is the middle ground: at least six characters in the word, three before the break and three after. Move to 5 2 2 for tight measures, where more breaks are wanted, and to 10 5 5 when breaks should be rare.",
      },
      {
        q: "Does the tool ship hyphenation dictionaries?",
        a: "No. It declares the language and the browser or operating system supplies the dictionary. A missing dictionary is the usual reason automatic hyphenation looks random on one machine and correct on another.",
      },
      {
        q: "Why does the generated rule repeat max-width twice?",
        a: "The second declaration is min(100%, the measure), so the block respects the container on small screens while continuing to honour the character measure when the room is there. The first declaration is the plain measure for older engines.",
      },
      {
        q: "Can hyphenation break my brand name?",
        a: "It can, because the browser follows the dictionary rather than your naming rules. Use manual mode and place soft hyphens yourself for terms that may break only at approved points.",
      },
    ],
  },

  "drop-cap-generator": {
    metaDescription: "Style a paragraph's opening letter by choosing a cap face, line span, body size, line height and color. Preview modern initial-letter CSS or a float fallback.",
    privacy: "Rendering the specimen uses a fixed Google Fonts catalog. The paragraph you type and the colors and measurements you pick stay in the page during preview.",
    keywords: [
      "drop cap",
      "initial-letter",
      "line height",
    ],
    intro:
      "The Drop Cap Generator builds a large first letter for the opening of a paragraph. It lets you see a native initial-letter style with a fallback or work with a float-based implementation directly.",
    content:
      "An opening letter can do some of the work of a small heading without separating it from the paragraph. A drop cap sits across several body lines and leaves an indent beside those lines. This makes the shape, weight and position of the first letter unusually important. A letter with a large curved bowl can feel close to the surrounding words even with the same nominal margin as a narrow stem. Try the actual opener from the article or chapter so you can judge the spacing where the design will be used.\n\nChoose Cap face from the preview catalog, select two through five lines, and set Body size and Body line height. Cap colour changes the first letter's ink while the body stays readable in the white preview panel. Technique controls the CSS output and preview. The modern option asks supporting browsers to place the first letter with initial-letter and includes the same float rule as the base. The portable option uses the float rule alone. In both cases the paragraph carries the selected size and leading so the surrounding line boxes use the intended spacing.\n\nA numerical example starts from Body size 16px, Body line height 1.6, and Lines spanned 3. Each body line box measures 25.6px. The float calculation targets three such boxes, 76.8px, and assumes a cap height around 0.7 times the font size. The float's estimated font size is about 109.7px or 6.86em in the readout. If you choose Technique float, the exported CSS uses 6.8571em and a 0.7 line-height for the floated first letter. In the modern choice, supported browsers get initial-letter: 3 in the feature query.\n\nUse the best-supported approach for the publishing context. A float uses the estimated cap-height ratio and depends on the actual metrics of the chosen cap face. Optical alignment can differ from the approximation, particularly with unusual serifs, punctuation or a fallback font. The browser's first-letter pseudo-element determines which initial punctuation belongs with the first letter. A sample beginning with a quotation mark is worth checking before you use the style throughout an article.\n\nShort paragraphs can leave the drop cap alongside only a few words. The CSS gives the paragraph its own flow root so a floated initial remains contained. You may still need to adjust the technique or line span for narrow placements and for different language or writing directions. The tool supplies paragraph CSS and a font-family reference. If you deploy the setting in another project, arrange for that font to load and verify that the alignment agrees with the production paragraph's actual typography.",
    howTo: [
      { step: "Paste the paragraph opener and choose the face and color that suit its first letter." },
      { step: "Set Body size and Body line height, then select the number of lines the initial should occupy." },
      { step: "Compare the two techniques in the preview and copy the rule you want. Apply the drop-cap class to the paragraph that needs an initial." },
    ],
    whenToUse:
      "Set the surrounding text rhythm with the {{baseline-grid-calculator|Baseline Grid Calculator}}. If the opener appears in a magazine layout, use the {{text-column-layout-builder|Text Column Layout Builder}} to judge the available column width. Use the {{calligraphy-guideline-generator|Calligraphy Guideline Generator}} to set up a practice sheet when developing hand-lettered initials.",
    faqs: [
      {
        q: "Does Lines spanned set the height of the paragraph?",
        a: "It sets the target for the initial. The paragraph may wrap into more lines according to its content and width.",
      },
      {
        q: "Why does the tool show a float size when I choose the modern technique?",
        a: "The exported modern rule includes the float as its base for browsers that do not apply the feature query.",
      },
      {
        q: "Will the same margin look equal with every capital?",
        a: "Letter shapes have different side bearings and overhangs. Check the area between the initial and the words with the exact face you use.",
      },
      {
        q: "What if the opening contains punctuation?",
        a: "The browser's first-letter rules may include adjacent punctuation. Test the real opener in the layout.",
      },
      {
        q: "Do I need to wrap the first letter in extra markup?",
        a: "Apply the drop-cap class to the paragraph. The generated selector targets its first-letter pseudo-element.",
      },
    ],
  },

  "pull-quote-designer": {
    keywords: [
      "pull quote designer",
      "hanging quotation mark",
      "quote-to-body ratio",
      "attribution",
    ],
    intro:
      "The pull quote designer composes a quotation lifted out of the flow and states the relationship between its size and the body text it interrupts. You enter the quotation, the attribution and the source, choose the quote face and the two sizes, decide how the opening mark and the rule are handled, and the readouts report the quote-to-body ratio, whether that ratio reads as a distinct voice, and the computed attribution size.",
    content:
      "The pull quote designer starts with the text of the quotation and ends with a blockquote rule whose parts are all visible in the panel. The quotation, attribution and source are typed in; the face, the quote size and the body size are chosen from controls; the opening mark can hang outside the measure, sit inline or be omitted; the rule can be a left border, a top border or nothing; and an italic switch decides the style. The readouts report the quote-to-body ratio, a hierarchy verdict and the size the attribution will take.\n\n- Quotation mark treatments: hanging outside the measure, inline in the flow, or omitted when the attribution already implies a quotation.\n- Rule options: a 3px left rule with 1.25rem of padding, a 2px top rule with 1rem of padding, or spacing alone.\n- Quote size from 18px to 64px, defaulting to 28px, and body size from 12px to 24px, defaulting to 16px.\n- An italic toggle that uses the italic cut when the face has one.\n- Attribution and source fields rendered as a small-caps footer at 80% of the body size with 0.04em of letter-spacing.\n- Hierarchy readout: below 1.4x the quote reads too close to the body, above 3x it may dominate the page, and between the two it reads as a clearly larger voice.\n- A preview that prints a line of body copy after the quotation at the body size, so the size jump can be judged in context.\n\nThe hanging quotation mark is produced with a negative text-indent on the blockquote, which pulls the opening mark outside the measure while the box keeps its width: the ink moves, the layout does not. The attribution is a block-level footer inside the blockquote rather than a separate paragraph, which is what keeps it attached to the quotation on narrow screens. The rule and the mark are separate decisions on purpose, because a quotation that hangs its mark and carries no border reads differently from one that is boxed in by a left rule. The preview's trailing body line is the piece that makes the ratio meaningful, since a quote can only be judged against the text it interrupts.\n\n- The model is a single quotation: nested quotations inside the pulled text are not styled or numbered.\n- Italic depends on the face having a true italic cut; otherwise the browser synthesises a slant.\n- The rule is fixed at 3px on the left and 2px on the top, so heavier editorial rules need a stylesheet edit.\n- The quote is a standalone block, and there is no inline variant where body text wraps around it.\n- The ratio thresholds are guidance rather than a measurement of the design's hierarchy.\n\nUse it when a long article needs a pause and the quotation is worth pulling out of the flow: a feature opener, a case-study testimonial or an interview answer. Keep the ratio between 1.4x and 3x of the body size, hang the opening mark rather than indenting the quotation, and let the attribution stay small and quiet. The other opening treatments in a document belong to the drop cap generator and the initial cap styler, and the spacing around the quotation is reconciled with the surrounding baseline by the vertical rhythm builder.",
    howTo: [
      { step: "Paste the quotation and fill in the attribution and source fields." },
      { step: "Choose the quote face and set the quote and body sizes so the ratio reads as a distinct voice." },
      { step: "Pick the quotation mark treatment and the rule, then decide whether the quotation is italic." },
      { step: "Copy the blockquote rule and its footer styling into the stylesheet." },
    ],
    whenToUse:
      "Reach for it when a single sentence deserves to be lifted out of a long piece: a feature opener, a testimonial or the answer that carries an interview. The quote-to-body ratio is the decision that makes or breaks it, and the panel states the range that works. When the lifted type is an opening letter rather than a quotation, the {{drop-cap-generator|drop cap generator}} and the {{initial-cap-styler|initial cap styler}} cover those constructions. The spacing between the quotation and the surrounding text is what the {{vertical-rhythm-builder|vertical rhythm builder}} reconciles, and a quotation that body copy should wrap around is the case the {{text-box-shape-wrapper|text box shape wrapper}} handles.",
    faqs: [
      {
        q: "What quote-to-body ratio should I aim for?",
        a: "Between 1.4x and 3x the body size. Below 1.4x the quotation reads as another paragraph, and above 3x it competes with the page's headings rather than sitting between them.",
      },
      {
        q: "Why hang the opening quotation mark?",
        a: "A hanging mark aligns the first letter of the quotation with the text edge, so the quote begins flush with the column instead of one character in. The negative indent moves only the ink and leaves the box width alone.",
      },
      {
        q: "How is the attribution styled?",
        a: "It renders as a block-level footer in small caps at 80% of the body size, with slight letter-spacing and the muted colour. That contrast keeps it readable without giving it the weight of the quotation.",
      },
      {
        q: "Can I place the quote inline so text wraps around it?",
        a: "No. The designer builds a standalone block. A float-based layout where body copy wraps around an element is what the text box shape wrapper demonstrates.",
      },
      {
        q: "Does the italic switch always work?",
        a: "Only when the face has a true italic cut. Otherwise the browser slants the roman, which is acceptable for a short quotation but noticeable across several lines.",
      },
    ],
  },

  "initial-cap-styler": {
    keywords: [
      "initial cap styler",
      "raised cap",
      "small caps",
      "first word in caps",
    ],
    intro:
      "The initial cap styler compares the four openings a chapter can carry: no initial, a small cap, a raised cap and a first word in caps. You set the face, the body size, the line height, the initial scale and the cap tracking, and the panel reports the raised rise above the first baseline and whether the opening line needs an indent.",
    content:
      "The initial cap styler is a comparison surface. Each of its four styles renders the same opening paragraph, and the readouts name the applied style, the raised cap's rise above the first baseline and the first-line indent needed. The raised branch floats the initial at a line height below one with a right margin equal to the tracking value; the small-cap branch sets the letter at one em in font-variant small-caps; the first-word branch sets the opening word in synthesised small caps at 62% of the initial scale; the no-initial branch leaves the paragraph untouched.\n\n- Opening styles: raised cap, small cap, first word in caps and no initial.\n- Body size from 12px to 24px, defaulting to 16px, and line height from 1.2 to 2.2, defaulting to 1.6.\n- Initial scale from 1.2em to 4em, defaulting to 1.9em.\n- Cap tracking from 0 to 0.2em in five-thousandth steps, defaulting to 0.06em.\n- A face selector over the shared catalogue, defaulting to Source Serif 4.\n- Readouts: the applied style, the raised rise in pixels and the first-line indent.\n- The generated rule is a single opening block whose selectors change with the style.\n\nThe tracking slider moves in steps of 0.005em, so the default 0.06em sits close to a sixteenth of an em. The rise figure multiplies the initial scale, the body size and a 0.7 cap-height factor, the same modelling shortcut the drop cap construction uses; the value is an estimate for a typical serif face rather than a reading from the font's tables. The tracking control applies to every style that spaces capitals, which is why the small-cap and first-word branches both take a letter-spacing value. The first-word branch scales the opening word by 0.62 of the initial scale, which lifts it above the body text without making it compete with a full raised cap. The raised branch produces no text-indent because a float clears the opening line by construction.\n\n- The rise is modelled with a 0.7 cap-height assumption rather than measured per face or per letter.\n- Small caps are synthesised when the face has no drawn small-cap cut, so the letterforms are scaled capitals.\n- A raised cap only works when the first line holds enough words to clear the float; a short opening line lets the second line slide under the ascender.\n- The panel renders one style at a time, so variants are judged by switching back and forth.\n- No indent control is exposed, and no per-face fitting is attempted.\n\nUse it on a chapter or section opening that should announce a new part of a document without the drama of a drop cap. A raised cap is the safer web choice because it leaves the line count alone, and the rise readout is the number that says whether the float has room in the first line. When the letter should sink into the text block instead, the drop cap generator covers that construction; when the lifted text is a quotation rather than an opening letter, the pull quote designer is the right surface.",
    howTo: [
      { step: "Choose one of the four opening styles, starting with the raised cap or the small cap." },
      { step: "Pick the face and set the body size and line height the chapter uses." },
      { step: "Adjust the initial scale and the cap tracking, then read the rise and indent figures." },
      { step: "Paste the real opening copy and check that the first line clears the float before copying the rule." },
    ],
    whenToUse:
      "Use it when a section opening needs presence but not the displacement of a drop cap: a raised cap or a spaced small cap keeps the paragraph's line count intact. The rise figure is what decides whether the chosen scale fits the first line. When the letter should instead sink into the block, the {{drop-cap-generator|drop cap generator}} writes that construction, and a quotation lifted out of the flow belongs to the {{pull-quote-designer|pull quote designer}}. The wider hierarchy of headings and openers around it is what the {{type-hierarchy-planner|type hierarchy planner}} sets out.",
    faqs: [
      {
        q: "Raised cap or drop cap?",
        a: "A raised cap sits on the first baseline and rises above it, so the paragraph keeps its normal line count. A drop cap sinks into the block and displaces lines. Use raised when the opening should stay calm and dropped when it should dominate.",
      },
      {
        q: "Why does a raised cap need a long first line?",
        a: "The cap is floated, so the first line's words must be long enough to wrap past it. A short opening line lets the following line slide under the ascender, which is exactly the failure the preview is there to catch.",
      },
      {
        q: "Are the small caps real or synthesised?",
        a: "They are synthesised unless the face ships a dedicated small-cap cut, so the browser draws scaled capitals. That is acceptable for most interfaces but visible in a long run of text.",
      },
      {
        q: "What does the rise figure mean?",
        a: "It is the height of the raised cap above the first baseline, modelled from the scale, the body size and a 0.7 cap-height factor. Treat it as an estimate and confirm the result visually.",
      },
      {
        q: "Why is there no indent control?",
        a: "The raised initial is a float, so the first line clears it by construction and no text-indent is needed. Wrap-indent tuning belongs to the drop cap construction instead.",
      },
    ],
  },

  "text-box-shape-wrapper": {
    keywords: [
      "text box shape wrapper",
      "shape-outside",
      "shape-margin",
      "float",
    ],
    intro:
      "The text box shape wrapper builds the two declarations that wrap body copy around a shape: a float that reserves the block, and a shape-outside value that decides where the text may enter. You choose the face, one of four shapes, the float side, the size of the float box, the shape-margin and the text size, and the panel reports the resolved shape function, the clearance beyond the contour and the fallback behaviour.",
    content:
      "The text box shape wrapper turns a shape choice into a working wrap. The controls are the text face, the shape function, the float side, the size of the float box, the shape-margin and the text size, and the preview shows body copy flowing around a tinted box so the contour can be judged directly. The generated rule keeps the float and the shape in one block, and a second output documents what happens in an engine that does not support shape-outside.\n\n- Shapes: circle(50% at 50% 50%), ellipse(45% 55% at 50% 50%), inset(6% 8% 10% 4% round 12px) and a triangle polygon whose points are 0% 0%, 100% 0% and 50% 100%.\n- A no-shape option that leaves a rectangular float, which is the fallback every other choice degrades to.\n- Float side of left or right, with half a rem of margin on the opposite side.\n- Float box from 60px to 420px, square for every shape.\n- shape-margin from 0 to 4rem in five-hundredth steps, defaulting to 1.25rem.\n- Text size from 12px to 22px, with Inter as the default face.\n- Readouts: the resolved shape function, the clearance converted to pixels and the statement that an unsupported engine wraps text to the float's rectangle.\n\nshape-outside changes where inline content may flow; it does not change the element's background, border or box model, which is why a transparent float can still steer a paragraph. The generated block carries the float and the shape together, and the at-supports note records the fallback rather than pretending it away. The support test asks specifically for shape-outside: circle(50%), so an engine that cannot parse that function takes the fallback path. The clearance readout multiplies the shape-margin into pixels, because the value is authored in rem but the gap it creates is physical. The preview tints the float so the contour is visible, and that tint is a preview convenience: in production the same element is usually invisible and the wrapped copy is the only evidence of its outline.\n\n- The shape governs text flow only; the float's size, background and position are separate decisions.\n- The polygon preset is a single triangle rather than an editable point list.\n- The float box is square, so an ellipse is drawn inside a square and reaches the same height as a circle.\n- The element must be floated; a grid or flex-positioned box does not create the same wrap.\n- At very small text sizes the line height is short relative to the contour, and the wrap can look stepped rather than smooth.\n\nUse it when an article carries a portrait, a diagram or a decorative block and the copy should follow its outline instead of running past it. Keep the shape-margin generous, because a contour the text touches reads as an accident while a visible clearance reads as a decision. When the wrap belongs to an opening letter rather than an image, the drop cap generator covers that construction, and the optical margin alignment preview is where the text edge itself is checked for a small glyph-level hang.",
    howTo: [
      { step: "Pick the text face and choose the shape the copy should follow." },
      { step: "Set the float side and the size of the float box." },
      { step: "Adjust the shape-margin until the clearance reads comfortably, then set the text size." },
      { step: "Paste the copy and copy the generated rule, keeping the at-supports note as the fallback documentation." },
    ],
    whenToUse:
      "Use it when an image or a decorative block should have copy around its contour rather than beside it: a portrait in a profile, a diagram in a technical piece, a circular badge in a landing page. The shape-margin is the control that turns a tight wrap into a deliberate one. When the contour is an opening letter, the construction belongs to the {{drop-cap-generator|drop cap generator}}, and a lifted quotation is the {{pull-quote-designer|pull quote designer}}'s job. The text edge itself, including glyph-level hangs, is what the {{optical-margin-alignment-preview|optical margin alignment preview}} checks, and the broader measure around the shape is set by the {{text-column-layout-builder|text column layout builder}}.",
    faqs: [
      {
        q: "Does shape-outside change the element's size?",
        a: "No. It changes where inline content may flow around the element, while width, height, background and border are unaffected. That is why an invisible box can still steer the paragraph.",
      },
      {
        q: "What happens in a browser without shape-outside support?",
        a: "The text wraps to the float's rectangle, which is the layout the page had before shapes existed. The generated at-supports block records that fallback for the stylesheet.",
      },
      {
        q: "Why is the float box square even for the ellipse?",
        a: "The presets keep one size for the box so the control stays simple. The ellipse is drawn inside that square, so widening it is a stylesheet edit rather than a slider move.",
      },
      {
        q: "Can I use an image instead of a coloured box?",
        a: "Yes. The shape is independent of what the float contains, so the same declarations wrap copy around an image once the image replaces the tinted preview box.",
      },
      {
        q: "How much shape-margin is enough?",
        a: "Enough that no line visibly touches the contour. Around one rem is a common starting point, and the readout converts the value to pixels so the clearance is concrete.",
      },
    ],
  },
};
