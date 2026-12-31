import type { ToolSeo } from "./tool-seo";

export interface PublicPdfGuide {
  name: string;
  purpose: string;
  steps: string[];
  example: string;
  limits: string;
  privacy: string;
  faq: Array<[string, string]>;
}

export const PUBLIC_PDF_GUIDES: Record<string, PublicPdfGuide> = {
  "extract-pages": {
    name: "Extract Pages",
    purpose: "Copy chosen pages into a separate PDF when you need a chapter, selected invoices or a short attachment. The source file is not overwritten, and the retained pages keep their original dimensions and rotation.",
    steps: ["Select the PDF containing the pages you want to keep.", "Set Page range using one-based numbers, commas and inclusive ranges, such as 2, 4-5.", "Run Extract Pages, then open the downloaded document to confirm the selection."],
    example: "Input: a five-page PDF labelled P1 through P5. Options: Page range = 2, 4-5. Output: a three-page PDF containing P2, P4 and P5 in that order.",
    limits: "Selection is not reordering: entering 5, 2-3 still produces pages 2, 3, 5, and duplicate numbers are included once. A number outside the document is rejected. This page-copy operation does not retain interactive form fields; flatten a copy first if filled-in values must remain visible. Annotations and document-level bookmarks need review. Large source files still have to be read into device memory even when you keep only one page.",
    privacy: "The extraction engine reads your selected PDF locally and builds the shorter document in browser memory. Racira page assets, a shared icon CDN and any enabled consent or advertising integration can make ordinary page requests; the selected page range and document bytes are not sent for conversion.",
    faq: [["Does an entry such as 3-5 include both ends?", "Yes: it keeps pages 3, 4 and 5, using the page positions in the file rather than printed page labels."], ["Can extraction turn a scanned page into selectable text?", "No text recognition is performed; a retained scan remains an image of that page."]],
  },
  "split-every-n": {
    name: "Split Every N Pages",
    purpose: "Break a PDF into consecutive chunks of a chosen page count. The result is a ZIP containing separate PDFs, which is useful when a submission system accepts short documents instead of one long file.",
    steps: ["Load the document to divide into consecutive parts.", "Enter a positive whole number in Pages per chunk.", "Choose Split into Chunks and unpack the ZIP before opening the individual PDFs."],
    example: "Input: five pages P1 to P5. Options: Pages per chunk = 2. Output: three PDF members with pages P1-P2, P3-P4 and P5, so their page counts are 2, 2 and 1.",
    limits: "A partial final chunk is expected, not a missing-page error. A chunk size larger than the document creates one member, while 1 makes a PDF for every page. Zero, fractions and negative values are invalid. Copied chunks lose interactive fields and can lose annotations or document navigation; flatten forms beforehand when their visible values matter. Thousands of small members can use substantial memory during ZIP creation.",
    privacy: "Chunk PDFs and their ZIP are assembled on the device that opens this page. Downloading the interface and optional ad/consent scripts, including the site's external icon stylesheet, is separate from processing; the original PDF is not uploaded to a splitting server.",
    faq: [["Must the page count divide evenly by the chunk size?", "No: the last part contains whichever pages remain, with no padding inserted."], ["Will this split a large scanned page into smaller images?", "It splits the page sequence only; it neither tiles a page nor runs OCR on its contents."]],
  },
  "split-odd-even": {
    name: "Split Odd and Even Pages",
    purpose: "Separate the odd and even positions of a PDF into two documents. Each group preserves its source order, making the tool useful for inspecting alternating sheets or preparing a manual duplex workflow.",
    steps: ["Add the PDF whose alternating page positions you need to separate.", "There is no odd/even selector: processing creates both groups automatically.", "Download the ZIP and inspect odd.pdf and even.pdf separately."],
    example: "Input: P1, P2, P3, P4, P5. Options: none. Output: odd.pdf contains P1, P3, P5; even.pdf contains P2, P4.",
    limits: "Odd means the first, third and fifth positions in the file, not the number printed on a page. A single-page input has no even member. This does not reverse the even group or decide how your printer reloads sheets. Interactive form fields are not carried into the copied PDFs, and annotations may be lost. A large input and two generated documents can coexist in browser memory.",
    privacy: "Odd/even grouping happens against the locally selected page sequence, without a document upload. The surrounding Racira page may fetch interface files, CDN icons and consent-controlled advertisements; those network requests are not transmission of the PDF for this operation.",
    faq: [["Why is a cover with no printed number counted as odd?", "The cover is still the first PDF page, so it belongs in the odd-position document."], ["Can I combine the two outputs back into their original order here?", "This tool only separates them; it does not interleave the downloads or interpret duplex printer settings."]],
  },
  "insert-pdf-at": {
    name: "Insert PDF At",
    purpose: "Insert all pages of a second PDF at a chosen position in the main document. The inserted material stays together, and existing pages before and after the insertion keep their relative order.",
    steps: ["Upload the main PDF, then select the secondary file with PDF to insert.", "Set Insert at page to the position the inserted document should start at; 1 puts it before the first page.", "Process the combined sequence and check the boundary on both sides of the inserted pages."],
    example: "Input: main pages P1-P5 and a one-page PDF labelled S1. Options: PDF to insert = S1 document; Insert at page = 3. Output: P1, P2, S1, P3, P4, P5, with six pages total.",
    limits: "To append to a five-page main file, enter 6 rather than 5; entering 5 inserts before its last page. The insertion must be a valid main-document boundary, and both PDFs must be readable and unencrypted. Rebuilding the sequence does not retain interactive form fields and can discard annotations or bookmarks. Both inputs and the combined output need local memory, which can limit very large insertions.",
    privacy: "Both chosen documents are read inside the browser for the insertion, rather than submitted to a merge endpoint. Page loading can still contact Racira, its icon asset CDN and configured advertising/consent services; the secondary file selection is not placed in a URL.",
    faq: [["Can I insert just one page from a multi-page secondary PDF?", "This operation inserts the entire secondary document; extract the needed page into a separate file first."], ["Is inserting before page 3 the same as inserting after page 3?", "No: the original third page shifts after the inserted section, so the preceding boundary is after page 2."]],
  },
  "replace-page": {
    name: "Replace Page",
    purpose: "Substitute one page of a PDF with one page chosen from another PDF. This keeps the main document's page count unchanged while letting you replace a correction sheet or updated exhibit.",
    steps: ["Choose the main PDF and select the replacement document under Source PDF.", "Use Page to replace for the main file and Page from source PDF for the replacement file, counting from 1 in each.", "Run the replacement and inspect the substituted page's size, orientation and neighbouring pages."],
    example: "Input: main P1-P5 and a source PDF containing S1. Options: Page to replace = 2; Page from source PDF = 1. Output: P1, S1, P3, P4, P5, still five pages.",
    limits: "The selected source page brings its own page dimensions; it is not resized to match the removed page. Zero and out-of-range page numbers are rejected instead of selecting the first page. Interactive fields are lost in this page-copy workflow, with possible annotation and bookmark loss too. Flatten filled forms before replacement if you need their appearances. Selecting a single replacement page does not remove the memory cost of reading both full inputs.",
    privacy: "The replacement is constructed from two local file reads and saved as a new download. The tool's shell still loads normal website resources, including shared CDN icons and any enabled consent/ad services, but neither source PDF is sent away to perform the substitution.",
    faq: [["Does the original source document lose the page I choose?", "No: the page is copied, and neither selected file is overwritten."], ["Why did the replacement page become landscape?", "Its source geometry is retained; changing the page's size or rotation is a separate operation."]],
  },
  "insert-blank-pages": {
    name: "Insert Blank Pages",
    purpose: "Add empty sheets to a PDF without duplicating existing content. This can create separators or leave a deliberate writing space between sections, while preserving the sequence of the original pages.",
    steps: ["Load the PDF that needs additional blank sheets.", "Set Insert after page (0 = beginning), then enter Number of blank pages.", "Process the file and count the added pages before using it in a print or submission workflow."],
    example: "Input: pages P1-P5. Options: Insert after page (0 = beginning) = 2; Number of blank pages = 2. Output: P1, P2, blank, blank, P3, P4, P5: seven pages altogether.",
    limits: "Position 0 means before the document, not its first page. Blank sheets use dimensions and rotation from the page immediately before the insertion, or from the first page when inserting at the beginning. Counts must be whole numbers from 1 to 1000. Original interactive form fields do not survive the copied page sequence; annotations require review as well. Excessive padding adds output pages and can strain a memory-limited device.",
    privacy: "Blank sheets are generated locally and combined with copies of your selected pages. Downloading site code, icon fonts from a CDN and optional advertising or consent resources still involves network activity; that activity is distinct from the browser-only PDF insertion.",
    faq: [["Can a blank sheet match a rotated landscape section?", "The inserted page inherits its reference page's rotation as well as its dimensions."], ["Is an inserted page an editable form for handwritten notes?", "It is an empty PDF page; the tool does not add form fields, ruled lines or recognised text."]],
  },
  "crop-pages": {
    name: "Crop PDF Pages",
    purpose: "Trim the visible rectangle of every page by setting PDF crop boxes. Cropping hides margins from normal display; it does not securely delete content outside the new box or change the underlying media dimensions.",
    steps: ["Open the PDF in the crop tool and review the page count.", "Enter Top (pt), Right (pt), Bottom (pt) and Left (pt) as nonnegative distances from the current crop edges.", "Choose Crop PDF and inspect the tightest or smallest page in the result."],
    example: "Input: five 400 × 600 point pages with full-page crop boxes. Options: all four margins = 10 pt. Output: each visible crop box starts at (10, 10) and measures 380 × 580 points; the media size stays 400 × 600.",
    limits: "The same margins apply to all pages, including mixed-size files. A setting that consumes the width or height of any page is rejected instead of generating a one-point sliver. Distances are PDF points, not screen pixels: 72 points equal one inch. The operation retains existing page objects and fields, but can hide widgets or text near the edges. Cropping a scan does not make its lettering searchable. Large previews and PDFs can need considerable browser memory.",
    privacy: "Crop calculations and the saved PDF remain on your device; previews use Racira-hosted PDF.js worker, standard-font and cMap assets. Other page resources can include the shared icon CDN and enabled ad/consent providers, so local file processing is not a promise of an offline page.",
    faq: [["Does cropping remove confidential text for good?", "No: crop boxes control visibility, and hidden content can remain inside the PDF."], ["What happens if the input already has a cropped rectangle?", "The entered distances trim that current rectangle rather than restarting at the media-box origin."]],
  },
  "rotate-custom": {
    name: "Custom PDF Rotation",
    purpose: "Apply a clockwise angle to all pages or a chosen range, including angles that are not quarter turns. Quarter turns change the page rotation setting; other angles draw the page artwork onto a newly sized page.",
    steps: ["Select the PDF containing sideways or tilted pages.", "Enter Rotation angle (degrees), then optionally fill Page range (optional); an empty range selects the whole document.", "Process and check the displayed orientation rather than judging the raw media dimensions alone."],
    example: "Input: five upright 400 × 600 point pages. Options: Rotation angle (degrees) = 90; Page range (optional) = 2, 4. Output: only pages 2 and 4 have a 90-degree rotation, displaying as 600 × 400; the other three remain upright.",
    limits: "The angle must lie between -360 and 360 degrees, with negative values turning anticlockwise. Rotation is added to an existing page rotation, so 90 on an already sideways page is another turn. Arbitrary-angle pages get bounds large enough for the rotated crop. Interactive form fields are not retained in the rebuilt PDF, and annotations may disappear. Image-heavy artwork can be costly to copy on devices with little available memory.",
    privacy: "Angles and selected page ranges are applied within the local PDF engine, with no remote rotation request. Normal Racira assets, the interface's icon CDN and conditionally enabled consent/ads can still be fetched while the page is open; the document itself is not one of those asset requests.",
    faq: [["Can page 2 turn by 90 degrees while page 4 turns by 45?", "One run applies one entered angle to its selected range; use separate runs for different angles."], ["Will rotating a photographed receipt read its text?", "The picture is rotated as artwork, without OCR or correction of text recognition."]],
  },
  "image-to-pdf": {
    name: "Image to PDF",
    purpose: "Place JPG and PNG images into one PDF, with one image per page. It is an image packaging tool rather than an OCR service or a page-size template, so the source pixels determine each page's dimensions.",
    steps: ["Select the JPG/PNG images together or use Add more files to extend the selection.", "Arrange the file rows into the intended reading order before choosing Convert to PDF.", "Open the download and inspect page order and dimensions, especially when portrait and landscape images are mixed."],
    example: "Input: a red PNG measuring 20 × 30 pixels followed by a blue JPG measuring 40 × 10 pixels. Options: that file order. Output: two PDF pages measuring 20 × 30 and 40 × 10 points, with the red image first.",
    limits: "An image pixel maps to a PDF point in this converter; the tool does not automatically create A4 or Letter sheets or use the image's print-resolution tag. PDF text is not recognised from photographed lettering. Supported inputs are JPG and PNG, not an arbitrary file renamed to .png. Large camera images can produce large pages and downloads; multiple images also share the same browser memory budget.",
    privacy: "Image bytes are embedded into a PDF on the machine holding the selected files. Loading Racira's interface, its external icon stylesheet and any active consent or advertising scripts can create separate network requests, but the images are not uploaded for conversion.",
    faq: [["Can I produce a searchable PDF from screenshots here?", "The PDF contains image artwork, so screenshot text does not become selectable through this tool."], ["Will portrait and landscape inputs be forced into matching sheets?", "No: each page follows its own image dimensions, preserving the mixed shapes."]],
  },
  "svg-to-pdf": {
    name: "SVG to PDF",
    purpose: "Rasterise a self-contained SVG and place the rendered image on one PDF page. Paths and SVG text become pixels in this output; it is not an editable-vector or selectable-text export.",
    steps: ["Choose an SVG with positive width and height or a viewBox that defines its proportions.", "Keep any pictures embedded as PNG/JPEG data URLs and use internal fragment references for reusable shapes.", "Convert to PDF, then check dimensions, symbols and text against the original artwork."],
    example: "Input: a red rectangle SVG with viewBox = 0 0 100 50 and no width or height attributes. Options: none. Output: one 100 × 50 point PDF page filled with the rasterised red rectangle.",
    limits: "A viewBox supplies missing dimensions and aspect ratio; a file without enough size information is rejected. Rendering is bounded to 5 MiB of SVG markup, 8192 pixels per side and 16 megapixels overall. External images, CSS imports, downloaded fonts, scripts and animation are rejected rather than fetched. Unicode text is permitted, but installed browser fonts determine its appearance and missing glyphs need review. Detailed filters can still be expensive within the size cap.",
    privacy: "SVG markup is checked before the browser image loader sees it, preventing supported conversion from following external artwork references. The page itself still loads Racira files, shared CDN icons and any enabled consent/ad resources; those website requests do not receive the SVG as a conversion upload.",
    faq: [["Will an SVG with only a viewBox get the browser's default 300 × 150 page?", "No: this converter resolves the viewBox size explicitly before allocating its canvas."], ["Why can a Unicode caption look different in the PDF?", "The rasterisation step relies on available fonts; a character is allowed in the markup without guaranteeing that a suitable local glyph exists."]],
  },
  "pdf-to-png": {
  "name": "PDF to PNG",
  "purpose": "Render each PDF page into a PNG image and collect the images in a ZIP. PNG is useful when a page must be inserted into a slide, reviewed as a picture or opened in an image editor; it does not retain interactive PDF features.",
  "steps": [
    "Select the PDF whose pages you want as images.",
    "Choose Convert to PNG; this panel has no resolution or page-range control.",
    "Unpack the ZIP and open the numbered page images before sharing them."
  ],
  "example": "Input: five upright PDF pages, each 400 × 600 points. Options: none; the renderer uses its fixed 2× scale. Output: five PNG members, each 800 × 1200 pixels, named page-1.png through page-5.png.",
  "limits": "Page rotation affects the image dimensions, so a sideways 400 × 600 page renders as 1200 × 800 pixels at this scale. Raster output loses selectable text, clickable annotations and editable form controls. The converter renders existing text and artwork rather than recognising lettering in a scan. Large page dimensions and many pages can require much more memory than the original compressed PDF; split the document first if the browser cannot finish. Check fine text and fonts in the images, not just the ZIP's existence.",
  "privacy": "PDF.js paints the selected pages on local canvases, loading its worker, standard fonts and cMaps from Racira. The website's external icon assets and any enabled advertising/consent requests remain separate from that rendering; the PDF is not posted to an image-conversion service.",
  "faq": [
    [
      "Can I choose a different PNG resolution here?",
      "The current public panel uses a fixed scale of two image pixels per PDF point; it does not offer a DPI slider."
    ],
    [
      "Will one PDF page become one ZIP member?",
      "Yes: the page sequence maps to numbered PNG files, including pages that are visually blank."
    ]
  ]
},
  "pdf-to-text": {
  "name": "PDF to Text",
  "purpose": "Extract an existing PDF text layer into a plain .txt download. The output contains page separators and extracted text, making it suitable for copying into a text editor or checking whether a document has readable encoded text.",
  "steps": [
    "Choose a PDF with selectable text, rather than expecting a photograph to be recognised.",
    "Run PDF to Text; there are no language, OCR or layout-reconstruction settings.",
    "Open the text download and compare reading order, spacing and symbols with the document."
  ],
  "example": "Input: five pages with the selectable labels P1, P2, P3, P4 and P5. Options: no extraction settings. Output: a .txt file containing those labels in page order, separated by markers such as --- Page 1 ---.",
  "limits": "A scanned page without a text layer supplies no recognised words. Columns, tables, ligatures and missing font mappings can make extracted order or characters differ from visual reading. Form-field values are not a substitute for page text and can be absent from extraction. This engine does not correct spelling or infer headings. Very large PDFs and their extracted strings still consume local memory; review a smaller section if the full file is difficult to process.",
  "privacy": "Text strings are read by PDF.js in the browser using Racira-hosted parsing assets, then encoded for a local text download. Shared CDN icons and configured consent/ad services may load with the page, but the extracted paragraphs and input filename are not added to conversion URLs or submitted as analytics by this tool.",
  "faq": [
    [
      "How is this different from PDF to Markdown?",
      "For the same PDF, the current engines extract the same text and page markers; this tool uses a .txt extension and plain-text MIME type instead of .md and text/markdown."
    ],
    [
      "Why does a clear-looking scan produce no words?",
      "Visible pixels do not provide the PDF text layer that this extractor reads; OCR is not part of the operation."
    ]
  ]
},
  "pdf-to-markdown": {
  "name": "PDF to Markdown",
  "purpose": "Export the PDF's extractable text into a .md file for a Markdown-based notes or documentation workflow. This is currently a plain-text export with page separators, not an engine that recreates heading levels, emphasis, lists or tables from visual PDF styling.",
  "steps": [
    "Load the PDF you want to bring into a Markdown editor.",
    "Choose Convert to Markdown without looking for formatting or heading-detection controls; none are exposed.",
    "Review the downloaded .md text and add the Markdown structure your destination actually needs."
  ],
  "example": "Input: selectable page labels P1 through P5 on five pages. Options: no formatting inference. Output: a .md file with P1 through P5 and --- Page 1 --- style separators; these text bytes match the PDF to Text export for the same fixture.",
  "limits": "Changing the filename extension does not create semantic Markdown. Existing asterisks, hashes or angle brackets in extracted text can be interpreted by a Markdown renderer, so preview and edit before publication. Scanned images are not OCR input here, and interactive form values may not be extracted. Reading order follows the PDF's text information, which can be awkward for multi-column pages. Large extracted documents can also be expensive for the editor that opens the result.",
  "privacy": "The Markdown download is built from text parsed on your device, with PDF.js support files served by Racira. Loading site icons from the shared CDN or enabled consent/advertising services does not mean that the extracted notes are sent to those services by this converter.",
  "faq": [
    [
      "Does this identify a large bold title as a Markdown heading?",
      "No: a visually prominent title does not automatically acquire a heading marker such as ##."
    ],
    [
      "Why keep both text and Markdown export pages?",
      "They serve different file-extension and editor workflows, while honestly sharing the current text-extraction behavior; choose .txt when you do not want Markdown interpretation."
    ]
  ]
},
  "pdf-to-html": {
  "name": "PDF to HTML",
  "purpose": "Put extracted PDF text into an HTML document with line breaks. This offers a simple browser-readable text wrapper, not a faithful recreation of the original page layout, CSS design or interactive PDF controls.",
  "steps": [
    "Select a text-based PDF for the HTML export.",
    "Run Convert to HTML; the tool does not offer a web-layout or stylesheet editor.",
    "Open the downloaded HTML locally and inspect its text before inserting it into another site."
  ],
  "example": "Input: five PDF pages bearing selectable labels P1 to P5. Options: no layout settings. Output: an HTML document whose body includes all five labels and page markers, with line breaks between extracted lines.",
  "limits": "PDF text is escaped before it enters the HTML body, so literal angle brackets are text rather than executable tags. The file includes a simple document wrapper and legacy Word-compatible namespaces; it does not reconstruct tables, images or heading semantics. A scan without encoded text is not recognised, and unusual font mappings or columns can affect extraction. Large exports may be unwieldy to edit even though the processing is local.",
  "privacy": "The HTML body is assembled locally from the chosen document's text, and PDF.js requests its worker and font/cMap support from Racira. Ordinary icon-CDN, consent and advertising traffic may still accompany a page visit; the exported HTML is not uploaded to build a hosted webpage.",
  "faq": [
    [
      "Can PDF to HTML publish the result as a website?",
      "It only creates a download; hosting, links and styling must be handled separately."
    ],
    [
      "What happens to text that looks like an HTML tag?",
      "Characters such as < and & are escaped in the document, preserving the text rather than treating it as markup."
    ]
  ]
},
  "add-page-numbers": {
  "name": "Add Page Numbers",
  "purpose": "Draw a sequential number on every PDF page without changing its page count. Numbers are ordinary page text, so this is a visual numbering pass rather than an edit to PDF page labels, bookmarks or a table of contents.",
  "steps": [
    "Choose the document that needs visible numbering.",
    "Pick Position from the offered locations and set Start number to a positive whole number.",
    "Apply Add Page Numbers and inspect the first number, the final number and any cropped or rotated pages."
  ],
  "example": "Input: five pages P1-P5. Options: Position = Bottom right; Start number = 7. Output: the pages show 7, 8, 9, 10 and 11 near their bottom-right crop edges.",
  "limits": "Numbering covers every page, including a cover; there is no skip-cover or page-range control in this panel. Start number cannot be zero and is bounded to 1,000,000. The engine uses an 11-point standard font with an edge inset, so very small crops or existing footer text need inspection. Coordinates follow the PDF crop/page frame; a pre-rotated sheet can display that frame differently. The original document stays intact on disk, but processing large files still needs available device memory.",
  "privacy": "The new number strings are drawn into a locally loaded PDF and saved as another file. Racira's normal assets, the shared icon CDN and any configured ad/consent services can communicate while the page is open; they are not a numbering upload endpoint and do not receive the chosen Start number from this tool.",
  "faq": [
    [
      "Will this change the page number shown in a PDF reader's navigation box?",
      "It adds visible artwork; it does not rewrite the reader's separate page-label structure."
    ],
    [
      "Can I put a number on just the last three pages?",
      "The public numbering panel targets the entire document, so a selective numbering workflow needs a separate preparation step."
    ]
  ]
},
  "add-watermark": {
  "name": "Add Watermark",
  "purpose": "Place a translucent text watermark across the pages of a PDF. The public panel applies one watermark string and opacity to the document, useful for marking a review copy without replacing its underlying page content.",
  "steps": [
    "Load the PDF to mark and enter the phrase in Watermark Text.",
    "Adjust Opacity, checking the displayed percentage rather than assuming the mark is opaque.",
    "Choose Add Watermark and examine both light and dark page areas in the download."
  ],
  "example": "Input: a five-page review copy with 400 × 600 point sheets. Options: Watermark Text = DRAFT; Opacity = 25%. Output: all five pages contain the diagonal DRAFT mark with a PDF opacity value of 0.25.",
  "limits": "The panel uses the engine's default diagonal angle; it does not expose a custom angle, image-watermark upload or per-page text selector. Added lettering supports Latin letters, numbers and common Western European symbols, with a clear error for unsupported scripts such as Cyrillic. The watermark is removable page artwork, not an access restriction or proof of ownership. Existing opaque artwork and mixed page sizes can change visibility, and browser memory limits still apply to large PDFs.",
  "privacy": "Watermark text is drawn into browser memory rather than sent to a stamping server. Page previews obtain PDF.js support from Racira itself; shared CDN icons and enabled consent or advertising integrations can still request their own assets without receiving the watermark phrase as a tool input.",
  "faq": [
    [
      "Does 25% opacity mean a solid mark over a quarter of the page?",
      "It controls transparency across the text; it does not select a quarter-page area."
    ],
    [
      "Can I make a watermark that cannot be removed?",
      "This operation adds normal PDF artwork and does not promise tamper resistance or editing protection."
    ]
  ]
},
  "add-text": {
  "name": "Add Text",
  "purpose": "Draw new text on the first page of a PDF at a chosen position. It is suited to a short note or reference code, not replacing an existing paragraph or editing the document's original text objects.",
  "steps": [
    "Select the PDF and enter Text Content.",
    "Set Font Size, From the left (pt) and From the bottom (pt); a blank bottom field uses the engine's near-top default.",
    "Choose Add Text, then check placement on the downloaded first page."
  ],
  "example": "Input: a five-page notes document whose pages measure 400 × 600 points. Options: Text Content = NOTE; Font Size = 14; From the left (pt) = 40; From the bottom (pt) = 300. Output: NOTE appears only on page 1 at crop-relative (40, 300), in 14-point type.",
  "limits": "Point distances refer to the crop frame, with 72 points per inch; they are not mouse coordinates from a scaled preview. The anchor must lie inside the first page, but a long line can still extend beyond an edge. The visible font-size control runs from 8 to 72. Only the standard Western European character set is supported for added text, so Cyrillic, CJK and emoji produce an explanatory limit message. This does not perform OCR or make other scanned words editable; large input PDFs are still loaded locally.",
  "privacy": "The note and position values are applied in the local PDF engine, with previews using Racira-hosted worker/font assets. The website may also load its icon CDN and consent-enabled ad resources, but the typed annotation is not sent through a conversion API or appended to the page URL.",
  "faq": [
    [
      "Can this replace a typo already on the page?",
      "It draws additional text over the document; it does not select, erase or rewrite the original word."
    ],
    [
      "Why is the text absent from page 2?",
      "The current public tool adds text to the first page only, regardless of the preview page count."
    ]
  ]
},
  "add-stamps": {
  "name": "Add Stamps",
  "purpose": "Add a prominent diagonal text stamp to the first PDF page. The tool converts the supplied phrase to uppercase and sizes it against the crop area, which is useful for labels such as a reviewed or rejected status.",
  "steps": [
    "Choose the PDF whose front page should carry the stamp.",
    "Replace the default in Stamp text with the intended status.",
    "Process the stamp and inspect the first page; this panel has no page, colour or angle selector."
  ],
  "example": "Input: five review pages labelled P1-P5. Options: Stamp text = reviewed. Output: REVIEWED is stamped on page 1, while pages 2-5 have no added stamp.",
  "limits": "Whitespace-only stamp text is rejected. The added phrase uses a standard Latin/Western European font, so unsupported characters are reported before a successful download. The engine chooses a diagonal placement, translucent paint and fitted type size; REJECTED uses red while other phrases use blue. A status stamp does not certify approval, sign a document cryptographically or restrict editing. Long source documents can still cost memory even though only their first page is marked.",
  "privacy": "The status phrase is uppercased and painted on your device, without uploading the PDF to a reviewer or stamp service. Website asset traffic can include Racira downloads, shared icon fonts and any enabled ad/consent provider; those requests are separate from the locally entered stamp text.",
  "faq": [
    [
      "Why did my lowercase stamp turn into capitals?",
      "Uppercasing is part of the stamp design rather than an option that preserves letter case."
    ],
    [
      "Is the stamp applied to every page?",
      "This public stamp tool marks the first page, so use a different workflow for repeating a status throughout a document."
    ]
  ]
},
  "headers-footers": {
  "name": "Headers and Footers",
  "purpose": "Add centred header and footer strings to every page of a PDF. It can label a working copy with an organisation or circulation note, while leaving the existing page artwork in place.",
  "steps": [
    "Load the document and fill Header Text, Footer Text or both.",
    "Keep the strings short enough for the narrowest page; there is no width or font selector in this panel.",
    "Apply the headers and footers, then check page edges for overlap with existing content."
  ],
  "example": "Input: five 400 × 600 point report pages labelled P1 through P5. Options: Header Text = ACME; Footer Text = Internal. Output: every page contains ACME with a centred baseline 28 points below its crop top and Internal with a baseline 18 points above its crop bottom.",
  "limits": "The strings are literal: entering a page-number placeholder does not create automatic numbering. They use a fixed 10-point standard font and do not wrap to fit a narrow page. Unsupported scripts such as Cyrillic or emoji yield a plain character-limit message. Positioning follows the crop/page frame, so pre-rotated pages require checking. The tool does not create extra page margin, recognise text from scans or guarantee that an existing footer is blank; large PDFs can use substantial working memory.",
  "privacy": "Header and footer strings are merged into the selected PDF inside the browser, using Racira's PDF.js assets for its preview. The surrounding site can still fetch CDN icons and enabled consent/advertising resources; it does not submit these two text fields to a header-generation server.",
  "faq": [
    [
      "Can I leave one of the two fields empty?",
      "Yes: an empty header or footer adds no text in that location while the other field is applied."
    ],
    [
      "Will the tool remove an old header before adding mine?",
      "Existing page content remains, so a new header can overlap an old one rather than replacing it."
    ]
  ]
},
  "add-margin": {
  "name": "Add Margin",
  "purpose": "Enlarge each PDF page and move its page content inward by an equal distance on all sides. This creates space around existing artwork without reducing that artwork's text or image scale.",
  "steps": [
    "Select the PDF that needs additional surrounding space.",
    "Set Margin (pt) to a finite nonnegative value; use 0 for no added margin.",
    "Choose Add Margins and compare the new page dimensions with the source before printing."
  ],
  "example": "Input: five 400 × 600 point pages, with label P1 starting at (40, 80). Options: Margin (pt) = 15. Output: pages measure 430 × 630 points, and P1 starts at (55, 95), preserving the original text scale.",
  "limits": "The chosen value is added to both sides of each dimension, so a 15-point margin increases width by 30, not 15. Negative values are not a cropping shortcut and are rejected. The operation translates page content rather than rebuilding form or annotation geometry; review widgets, links and already-cropped documents carefully. More margin is not the same as shrinking to a printer's paper size. Large page dimensions or files can increase preview and memory costs even when the page count stays unchanged.",
  "privacy": "Page resizing and the content translation run against locally read PDF bytes. Visits can still request Racira interface assets, the site's icon CDN and conditionally enabled advertising/consent resources; the margin setting does not trigger a file-upload service.",
  "faq": [
    [
      "Does entering 0 secretly apply the default 20 points?",
      "No: zero is preserved as zero, and the default is used only when no margin value was supplied."
    ],
    [
      "Will this automatically fit an enlarged page onto A4 paper?",
      "No automatic print fitting is performed; check the resulting PDF dimensions and your printer's scaling settings."
    ]
  ]
},
  "background-color": {
  "name": "Background Color",
  "purpose": "Paint a colour underneath each PDF page's existing artwork. The operation works on the original page objects, keeping their rotation, crop boxes, form fields and annotations instead of rebuilding the document as page images.",
  "steps": [
    "Select the PDF that needs a coloured page background.",
    "Enter Background color (hex) as a six-digit value such as #FFF0CC.",
    "Process the file and inspect pages with transparent artwork as well as pages containing white images or fills."
  ],
  "example": "Input: five 400 × 600 point pages with a filled name field containing Alex. Options: Background color (hex) = #FFF0CC. Output: all five pages have a pale cream underlay, and the name field still contains Alex as an interactive field.",
  "limits": "An opaque white scan or rectangle can cover the new background completely; this tool does not recolour the pixels of that artwork. Invalid hex values are rejected. Existing content is isolated above the new paint stream, so a coloured underlay does not replace text or flatten widgets. It also performs no OCR. Complex PDFs can still need substantial memory to load and save, even when the visible change is only a colour.",
  "privacy": "The underlay is added to locally loaded page streams and saved on the same device. Interface requests may reach Racira, the shared icon-font CDN and enabled advertising or consent providers, but the PDF and its chosen background colour are not submitted to a recolouring service.",
  "faq": [
    [
      "Why is the result still white behind a scanned page?",
      "The scan can contain opaque white pixels that sit above the new background, leaving the underlay invisible."
    ],
    [
      "Does the background operation lock my existing form fields?",
      "No: fields and annotations remain attached to their pages rather than being flattened as part of the colour change."
    ]
  ]
},
  "add-initials": {
  "name": "Add Initials",
  "purpose": "Place a short initials string on one selected PDF page. It creates visible page text at the chosen location, suitable for marking a review copy but not for producing a certificate-based digital signature.",
  "steps": [
    "Choose the PDF, enter Initials and select Page number using its one-based position.",
    "Set From the left (pt) and From the bottom (pt) relative to that page's crop box.",
    "Process the initials and verify the selected page rather than assuming every page is marked."
  ],
  "example": "Input: pages P1-P5, each 400 × 600 points. Options: Initials = AB; Page number = 2; From the left (pt) = 50; From the bottom (pt) = 50. Output: AB appears only on page 2, anchored at (50, 50) in its crop frame.",
  "limits": "The anchor must be inside the chosen page, and long initials can still run beyond its edge. The engine uses fixed 24-point text and supports Latin letters, numbers and common Western European symbols rather than Cyrillic, CJK or emoji. Page 0, a missing page and an empty initials string are errors. It neither verifies the identity of the person typing nor adds a cryptographic signature. A large contract must still fit in local working memory for the save operation.",
  "privacy": "The initials and coordinate choices stay in the browser's PDF workflow rather than being sent for signing. Opening the tool can load normal site assets, CDN icons and configured consent/ad scripts; those requests are not an identity check or an upload of the contract.",
  "faq": [
    [
      "Can I initial page 2 and page 5 in one run?",
      "The current panel accepts one Page number; use another run for a different selected page."
    ],
    [
      "Are initials treated like a secure digital signature?",
      "They are ordinary text artwork and provide no certificate validation, signer authentication or tamper evidence."
    ]
  ]
},
  "n-up-layout": {
  "name": "N-Up Layout",
  "purpose": "Fit several source pages onto each A4 output page, reading across the top row before moving down. This reduces the number of output pages for handouts while keeping each source page's visible proportions and orientation within its cell.",
  "steps": [
    "Load the PDF whose pages should become a handout grid.",
    "Choose Pages per sheet from 2, 4, 6, 9 or 16.",
    "Process the layout and zoom into a small cell to check whether its text remains usable at print size."
  ],
  "example": "Input: five pages labelled P1 through P5. Options: Pages per sheet = 4. Output: two A4 PDF pages measuring 595.28 × 841.89 points; the first has P1-P4 in its four cells and the second has only P5 in the first cell.",
  "limits": "The output sheet size is fixed A4, and the panel does not expose gutters, custom paper size or reverse-order controls. A partly filled final sheet is normal. Fitting shrinks page artwork, not the number of characters, so a dense document can become hard to read at 9-up or 16-up. Interactive form fields are not preserved in the embedded page artwork, and annotations may be omitted. Images and many source pages can raise memory requirements even though the final page count is smaller.",
  "privacy": "Grid placement and page fitting are calculated from the PDF on your device. The browser may separately request Racira's UI files, the common icon CDN and any enabled consent or advertising resources, without uploading the handout source or the Pages per sheet choice for processing.",
  "faq": [
    [
      "Does 4-up put four copies of the same page on a sheet?",
      "It uses four consecutive source pages; it does not duplicate one source page into every cell."
    ],
    [
      "What happens to a landscape source page?",
      "Its existing rotation is incorporated into the fitted artwork so that its visible orientation is maintained inside the grid."
    ]
  ]
},
  "create-booklet": {
  "name": "Create Booklet",
  "purpose": "Impose consecutive PDF pages into two-up spreads for a saddle-stitch-style booklet. This changes reading order on the output pages so that folding and duplex printing can bring the source sequence together.",
  "steps": [
    "Choose the normally ordered PDF you want to impose as a booklet.",
    "Run Create Booklet; the panel has no printer, binding or duplex selector.",
    "Inspect the imposed spreads and test-print a small copy before committing a larger print run."
  ],
  "example": "Input: P1-P5 on 400 × 600 point pages. Options: automatic booklet ordering. Output: four 800 × 600 point PDF pages with left/right pairs (blank, P1), (P2, blank), (blank, P3), (P4, P5), padding the five-page sequence to eight slots.",
  "limits": "Output PDF pages are spreads, not a count of physical duplex sheets. The first page's visible size determines the two-up sheet dimensions; differently sized source pages are fitted into that footprint without stretching. Blank slots are inserted to reach a multiple of four. Interactive form fields are lost when artwork is embedded, and annotations need separate review. Browser memory and printer-specific sheet handling are separate limits; this tool cannot confirm a printer's duplex orientation.",
  "privacy": "Booklet ordering, padding and fitting happen in the local PDF engine without sending the manuscript to a print server. Site delivery can still contact Racira, its icon CDN and enabled ad/consent services; that traffic does not include a print job generated by this tool.",
  "faq": [
    [
      "Why are there blank slots in a five-page booklet?",
      "Eight positions are needed for this imposed sequence, so the unused positions stay blank rather than repeating a source page."
    ],
    [
      "Which duplex edge should I choose in my printer driver?",
      "The converter does not configure a driver or test your paper path; inspect and test-print the spreads with your own printer settings."
    ]
  ]
},
  "uniform-page-size": {
  "name": "Uniform Page Size",
  "purpose": "Set PDF page dimensions to a chosen standard and centre the existing page content without changing its scale. This normalises page boxes, which is different from fitting the full artwork onto a smaller sheet.",
  "steps": [
    "Load a PDF with page dimensions you want to standardise.",
    "Choose Target Size from A4, US Letter, US Legal, A3 or A5 in the active size panel.",
    "Process the resize and inspect the margins or clipping on every originally different-sized page."
  ],
  "example": "Input: five upright 400 × 600 point pages with P1 at (40, 80). Options: Target Size = US Letter. Output: 612 × 792 point pages; P1 moves to (146, 176), while its original 12-point text remains 12-point.",
  "limits": "A target smaller than the original artwork can clip content because no fit-to-page scaling occurs. Existing page rotation is retained, with dimensions adjusted for quarter turns. Page text is translated, but interactive annotations and fields should be checked because their geometry is not recentered along with the content. The operation cannot recover missing scan detail or run OCR. Rewriting a very large document still requires enough local memory even if the new page boxes are small.",
  "privacy": "The selected standard changes page boxes and content coordinates inside your browser. Racira assets, the external icon-font source and enabled consent or advertising services may still load as part of the website; the document is not sent to a resizing endpoint.",
  "faq": [
    [
      "Does choosing A5 shrink a full A4 page to fit?",
      "It changes the page dimensions and centres the unscaled artwork, so larger content can lie outside the smaller page."
    ],
    [
      "Can I choose a custom width and height here?",
      "This panel offers the listed standard sizes rather than arbitrary custom dimensions."
    ]
  ]
},
  "scale-content": {
  "name": "Scale Content",
  "purpose": "Shrink or enlarge the page artwork around the centre of each crop box while leaving PDF page dimensions unchanged. It is useful for adjusting visual space inside an existing page rather than selecting a new paper size.",
  "steps": [
    "Open the PDF whose content scale needs adjustment.",
    "Set Scale % between 10 and 200; 100 keeps the existing scale.",
    "Process the file and check the edges, especially when using more than 100%."
  ],
  "example": "Input: five 400 × 600 point pages with 12-point label P1 at (40, 80). Options: Scale % = 50. Output: pages stay 400 × 600 points, P1 moves to (120, 190), and its drawn text scale becomes 6 points around the same page centre.",
  "limits": "A percentage is not a target page width: 50 scales both content axes to one half, rather than changing the page to a 50-point sheet. Enlargement can push artwork outside the visible crop. Form widgets and annotations retain their own geometry and are not scaled with page content, so inspect their alignment. The operation does not reflow paragraphs, improve image resolution or recognise scanned text. Complex page streams can increase processing time and memory requirements.",
  "privacy": "Content transforms are applied locally to the selected page streams and saved to a new PDF download. The page can still obtain UI assets from Racira, icons from the shared CDN and enabled advertising/consent resources; no content-scaling request carries your PDF to another server.",
  "faq": [
    [
      "Does a scale of 100 remove or add margins?",
      "It leaves the content transform at its original scale and keeps the page dimensions, rather than generating a new margin."
    ],
    [
      "Will text rewrap into shorter lines when I shrink it?",
      "The engine scales existing artwork as drawn; it does not edit the paragraph layout or line breaks."
    ]
  ]
},
  "view-metadata": {
  "name": "View Metadata",
  "purpose": "Read document-information properties and basic page geometry from a PDF, then download the results as JSON. It helps inspect a file's title, author, creation information and dimensions without intentionally changing the selected PDF.",
  "steps": [
    "Choose the PDF whose properties you want to inspect.",
    "Run View Metadata; this read-only panel has no field-editing inputs.",
    "Open the JSON download and compare populated properties, dates and page sizes with what you expected."
  ],
  "example": "Input: a five-page PDF with document Title = Draft and Author = Alex. Options: read-only inspection. Output: JSON includes title: Draft, author: Alex and pageCount: 5, plus the dimensions for the five pages.",
  "limits": "Missing document-info fields can be omitted rather than displayed as empty strings. Date values use the stored PDF date notation, not an inferred local-time description. This is not a complete inventory of XMP, attachments, annotations or content embedded inside every PDF object, and author text is not proof of who created a document. A damaged or encrypted input is rejected. Large documents still need a local read even though the output is a short report.",
  "privacy": "Metadata values are read and JSON-encoded on your device, with no server-side property-inspection call. The website's regular resource traffic may include Racira files, CDN icons and configured consent/ad services; it is not transmission of the JSON report by this tool.",
  "faq": [
    [
      "Why is there no author entry in the JSON?",
      "The document-information dictionary can lack an Author value; the tool does not guess one from visible page text."
    ],
    [
      "Does viewing the title rename the PDF on my disk?",
      "Inspection produces a separate JSON download and does not rename or overwrite the input file."
    ]
  ]
},
  "metadata-editor": {
  "name": "Metadata Editor",
  "purpose": "Update selected document-information properties of a PDF, including Title, Author, Subject, Keywords, Creator and Producer. It edits these stored properties rather than changing visible headings or the contents of the pages.",
  "steps": [
    "Select the PDF and enter replacements only in the property fields you want to update.",
    "Use Title, Author, Subject, Keywords, Creator and Producer as needed; a blank field keeps the existing value.",
    "Run Metadata Editor and inspect the saved PDF's properties in a reader or View Metadata."
  ],
  "example": "Input: a PDF with Title = Draft and Author = Alex. Options: Title = Release, with Author and the other fields left blank. Output: the document title becomes Release and the author stays Alex.",
  "limits": "Blank input is not a request to delete a property. The editor does not update arbitrary XMP fields or guarantee that a PDF reader will display every property. Creator and Producer are descriptive strings, not verified provenance, and changing them does not change how the file was originally created. Existing form values and page content are retained in the tested workflow, but save a separate copy and inspect complex files. Large inputs have the same local-memory limits as other PDF rewrites.",
  "privacy": "Property replacements are written into a locally loaded PDF rather than sent to a metadata database. Normal page delivery may request Racira code, external icon assets and enabled consent or advertising scripts; the six editing fields are not submitted to those services as conversion inputs.",
  "faq": [
    [
      "Will changing Title alter a heading printed on page 1?",
      "The document-information Title field is separate from visible page text, which this editor leaves alone."
    ],
    [
      "How do I clear all document properties instead of keeping blank fields?",
      "Use the separate Remove Metadata operation when you want its broader metadata-stripping behavior rather than selective replacement."
    ]
  ]
},
  "remove-metadata": {
  "name": "Remove Metadata",
  "purpose": "Strip the PDF document-information dictionary and XMP metadata streams, including metadata attached to PDF objects. The operation saves page content and retained document features without their document-level title, author and related information fields.",
  "steps": [
    "Choose a readable, unencrypted PDF and keep a source copy if its descriptive properties matter.",
    "Run Remove Metadata; there are no per-field selectors because stripping acts on the metadata group.",
    "Inspect the resulting properties and review page text, annotations and attachments separately before sharing."
  ],
  "example": "Input: five PDF pages with Title = Draft, Author = Alex and a filled name field. Options: full metadata removal. Output: Title and Author are absent from the document information, while five pages and the filled form value remain.",
  "limits": "This is not anonymisation or redaction: a visible name, annotation content or an attached file can still disclose personal information. It does not promise to remove all identifiers hidden in page artwork or attachment contents. Rebuilding the reachable object graph also removes unused objects, so corrupt input is rejected rather than presented as a successful repair. Large PDFs may need substantial memory during traversal and saving; confirm the saved result opens normally before distributing it.",
  "privacy": "Metadata traversal and removal occur in the browser without uploading the source or the stripped result. Loading the surrounding site still involves its own Racira resources, the shared icon CDN and any enabled ad/consent services; removing PDF properties does not erase ordinary website request information.",
  "faq": [
    [
      "Does this also remove a person's name printed in a contract?",
      "Visible page content remains, so metadata stripping is not a way to erase that printed name."
    ],
    [
      "Can I remove only Author while keeping Title in this panel?",
      "There is no selective field switch here; the operation removes its supported metadata together."
    ]
  ]
},
  "flatten-forms": {
  "name": "Flatten Forms",
  "purpose": "Turn existing PDF form appearances into page artwork so that the fields are no longer interactive. This can preserve the visible values of a completed form for a reader that does not support filling fields.",
  "steps": [
    "Fill and save the original form before selecting it in this tool.",
    "Process Flatten Forms; it uses the current form values rather than showing a new data-entry panel.",
    "Open the output and check both the visible entries and the absence of editable form controls."
  ],
  "example": "Input: a five-page PDF with one text field named name and its value set to Alex. Options: flatten the existing form. Output: five pages with Alex visible as page content, and zero interactive form fields.",
  "limits": "Flattening is not reversible field editing: keep the original if you will need to change values later. Text, checkbox, dropdown and radio fixtures are tested, but unusual form implementations and custom appearances still need inspection. The tool does not create OCR text from a scanned form or convert every annotation type into artwork. Non-form annotations can remain. Complex forms, font appearances and large documents can consume local memory or expose unsupported PDF behavior.",
  "privacy": "The form's existing values are incorporated into page content on your device, without sending the answers to a form service. Racira page assets, its external icon provider and configured consent/advertising resources can still be requested independently of the PDF processing.",
  "faq": [
    [
      "Can I edit the same form fields after downloading the result?",
      "The resulting fields have been flattened away, so make any future field edits in the retained original instead."
    ],
    [
      "Does flattening guarantee that every unusual form will look identical?",
      "The tested standard field types retain their visible values, but nonstandard forms and appearances require a visual check of the saved file."
    ]
  ]
},
  "pdf-statistics": {
  "name": "PDF Statistics",
  "purpose": "Create a JSON report of page count, file size, document metadata and selected content counters. It is a structural inspection aid rather than a complete accessibility report, compression diagnosis or font-licensing inventory.",
  "steps": [
    "Select the PDF you want to measure.",
    "Run PDF Statistics; the panel does not offer counter filters or an optimisation step.",
    "Read the JSON report and interpret image, font, annotation and field counts according to what each measures."
  ],
  "example": "Input: five pages containing only the two-character labels P1-P5 and one filled text field. Options: standard statistics report. Output: pageCount = 5, textCharacterCount = 10, imageCount = 0, formFieldCount = 1 and annotationCount = 1.",
  "limits": "Text characters are counted from extracted page text, not recognised from scans or taken from form answers. Font count reflects text font identifiers encountered during extraction. Image count measures image paint operations, so drawing one image twice counts twice; it is not a unique embedded-file count. Field widgets contribute to annotation count. File size is the selected input's byte size, while reported pageSize describes the first page. Parsing large or complex PDFs can take time and local memory without modifying the source.",
  "privacy": "The report is assembled locally after PDF.js reads page content with Racira-hosted worker/font/cMap support. Requests for shared CDN icons and any enabled ad or consent integration are website traffic, not an upload of your document or its statistics to an analysis endpoint.",
  "faq": [
    [
      "Why can a scanned document report zero text characters?",
      "It may contain only image pixels, which this inspection does not recognise using OCR."
    ],
    [
      "Does a high image count mean the file contains that many different pictures?",
      "Repeated drawing of one image can raise the count because paint operations, rather than distinct picture identities, are measured."
    ]
  ]
},
};

export function publicGuideSeo(slug: string): ToolSeo | undefined {
  const g = PUBLIC_PDF_GUIDES[slug];
  if (!g) return undefined;
  return { sections: [
    { heading: `What ${g.name} does`, paragraphs: [g.purpose] },
    { heading: `How to use ${g.name}`, content: [{ type: "list", items: g.steps }] },
    { heading: "Worked example", paragraphs: [g.example] },
    { heading: "Limits and common mistakes", paragraphs: [g.limits] },
    { heading: `Privacy when using ${g.name}`, paragraphs: [g.privacy] },
    ...g.faq.map(([question, answer], i) => ({ heading: i === 0 ? "Frequently Asked Questions" : "", subHeading: question, paragraphs: [answer] })),
  ] };
}
