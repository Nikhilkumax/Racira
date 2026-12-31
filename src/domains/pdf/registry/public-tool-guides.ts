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
