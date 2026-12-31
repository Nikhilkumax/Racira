import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 31 (pickers + palettes).
 *
 * Only tools whose logic is correct (audit verdict "Y") are authored here.
 * Tools flagged "P"/"N" in the functional audit are deliberately excluded.
 */
export const SEO_BATCH_31: Record<string, ToolSeo> = {
  "screen-color-picker": {
    keywords: [
      "screen color picker",
      "pick color from screen",
      "browser eyedropper",
      "capture on screen color",
    ],
    intro:
      "The screen color picker uses the browser's built-in EyeDropper interface so you can pick a color from your screen and copy the hex value straight away.",
    content:
      "The screen color picker hands the job of sampling to the browser itself. Press the open button and the cursor becomes a magnified loupe that travels over everything currently on screen — this page, other tabs, other applications, the desktop underneath. Click, and the color under the loupe arrives back in the page as a standard sRGB hex value, ready to copy. Nothing is uploaded, nothing is processed remotely: the sampling happens in the browser's own interface layer, and only the final value crosses back into the document.\n\nThis is the honest way to pick a color from screen content. Screenshot-and-inspect workflows lose a step to compression and scaling, and they pull you out of the page you were working in. Here the loop is press, point, click, copy. The hex that comes back is the color as the browser composites it — after your operating system's color profile and the page's own rendering have had their say — which is exactly the color your eye was looking at when you decided you wanted it.\n\nAs a browser eyedropper it is deliberately thin:\n\n- One native sampling call, returning an sRGB hex value that drops straight into CSS, a design file or a ticket.\n- No palette management, no history and no format switching — a single colour shown back at full size so you can confirm the sample landed where you meant it to.\n- The capability check runs on load, so a browser without the EyeDropper interface gets a plain statement rather than a button that does nothing.\n\nA few constraints are worth knowing before you reach for it:\n\n- The EyeDropper interface is a Chromium-family feature — Chrome, Edge, Opera — and does not exist in Firefox or Safari.\n- The picker only sees what the screen shows, so a colour behind another window has to be brought forward first.\n- Whatever sits under the loupe at the moment of clicking is what you get: animating backgrounds, video playback and hover transitions change value from frame to frame, and a pinch taken mid-transition records a colour nobody intended to ship.\n\nA screen picker is only as good as the frame it samples, so the workflow matters as much as the arithmetic. Bring the source window forward, hold still, and let the loupe settle before clicking: animating backgrounds, video playback and hover transitions all change value from frame to frame, and a pinch taken mid-transition records a colour nobody intended to ship. Where the target is small, a magnified preview beats a hopeful click, and where it is text on a coloured panel, sampling the glyph edge rather than its centre is the difference between the palette colour and an anti-aliased blend of it.\n\nNone of that is the tool's job, but all of it is why this beats a screenshot. The pick color from screen step is a single gesture, the capture on screen color result that comes back is the real value rather than something reconstructed by eye afterwards, and the sample can be repeated as often as the layout changes without another round trip through the image editor. Work that needs a dozen picks in one sitting — auditing a theme, matching a competitor's accent palette, rebuilding a reference layout — therefore turns into a few minutes of clicking rather than an afternoon of annotated screenshots.\n\nBecause the value returns as sRGB hex, it drops straight into CSS, design files and ticket descriptions without a conversion step. That is the whole point of a screen color picker: remove every step between I want that color and that color is in my stylesheet, and do it with the capture precision of the platform rather than the guesswork of a screenshot.",
    howTo: [
      { step: "Press the open eyedropper button — the cursor becomes a magnified loupe." },
      { step: "Move the loupe over any pixel on screen, in any window, and click to capture it." },
      { step: "Confirm the swatch, then copy the hex value into your CSS or design tool." },
    ],
    whenToUse:
      "Use this when the color you want is somewhere on screen — another app, a photo viewer, a brand site in the next tab. Use the image color picker when the source is a file, and the pixel color picker when you need to sample inside an uploaded image rather than the live screen. Where the source is a file, the {{image-color-picker|image color picker}} samples inside an uploaded image, and the {{pixel-color-picker|pixel color picker}} reads exact pixel values when bit-level accuracy matters rather than the live screen.",
    faqs: [
      {
        q: "Which browsers support screen picking?",
        a: "The browser EyeDropper interface is available in Chromium-based browsers such as Chrome, Edge and Opera. Firefox and Safari do not expose it yet, and the tool will tell you if it is unsupported.",
      },
      {
        q: "Can it sample colors outside the browser?",
        a: "Yes. The loupe operates at the screen level, so any visible pixel — another application, a desktop wallpaper, a second monitor — can be sampled and returned as hex.",
      },
      {
        q: "What format does it return?",
        a: "A six-digit sRGB hex value, the same notation CSS uses, which every design tool also accepts directly.",
      },
      {
        q: "Does the picked color account for my display profile?",
        a: "You get the color as the browser composites and displays it on your system, which matches what your eye sees on that screen. A different display with a different profile may show the same hex slightly differently.",
      },
      {
        q: "Why does the sampled value sometimes differ from the colour in the original asset?",
        a: "The sample is the colour as the browser composites and displays it, after your display profile and the page's rendering. That is usually what you want when matching something on screen; the same hex can look slightly different on another display.",
      },
    ],
  },

  "pixel-color-picker": {
    privacy: "Pixel sampling decodes the selected file through a browser object URL and reads its local canvas. This picker has no image-upload API call or stored sample history; Copy places the current RGB HEX on the clipboard, independently of Color Picker’s Recent list.",
    keywords: [
      "pixel color picker",
    ],
    intro:
      "Pixel Color Picker samples one coordinate on a decoded image canvas. It returns the sampled RGB as HEX, with large source images resized before that pixel read.",
    content:
      "The pixel color picker reads the RGB bytes at one clicked position in its displayed canvas. The result appears in Picked color, with a HEX label and Copy button. This coordinate-based operation is different from clustering the image into a palette or averaging a region. It does not promise an untouched byte from the original file: decoding, canvas drawing and any resizing happen before the pixel is sampled.\n\nChoose a source through Drop an image here, or click to upload. The dropzone advertises PNG, JPG, WebP and GIF, checks image type and attempts to decode the first selected file. Once the image is visible, click inside its canvas to update Picked color. Replace image returns to the upload state. There is no zoom slider, magnifier, coordinate text input, sample-history panel or region-selection control in this component.\n\nThe drawing effect limits the longest canvas dimension to 800 pixels. Its scale is the smaller of one and 800 divided by the longest decoded source dimension. A 1600 by 1000 image therefore draws into an 800 by 500 canvas; a smaller source is not enlarged by that rule. Browser resizing can blend neighboring source detail. The sampled pixel is exact for the resulting canvas location, but that is not necessarily the original full-resolution image pixel.\n\nFor a click, the handler subtracts the displayed canvas’s left and top offsets from the pointer location. It divides by the displayed width and height, multiplies by the internal canvas dimensions, and floors those coordinates. It then calls getImageData for one pixel and passes red, green and blue to rgbToHex. The returned alpha is not encoded into the output. CSS layout resizing is therefore accounted for separately from the earlier image downsampling.\n\nWorked example: load a 100 by 100 opaque image filled with RGB(255, 0, 0) and click its center. The image is below the resize limit, and the actual sampling handler reads those channels at the mapped coordinate. Running its RGB-to-HEX helper returns #ff0000, displayed as #FF0000 in Picked color. The Copy button writes that HEX string. The check uses a known flat region rather than assuming a compressed photo’s edge has a particular byte value.\n\nPicked color initially holds #3B82F6 before a sample is taken. Loading or replacing a file does not itself calculate a representative color, and replacing the image does not explicitly clear that picked value. Click after the new canvas draws before treating the displayed HEX as a measurement of the new source. Each subsequent click replaces the one current result; Copy does not add it to a collection of earlier positions.\n\nTransparency is a further limit: six-digit RGB does not describe how a partially transparent pixel will appear over a particular background. Antialiased borders and JPEG artifacts can also produce intermediate values, and downscaling may erase tiny features. Prepare a crop externally when you need to inspect a small region more closely; the interface cannot restore details lost in its resized sample. This tool supplies no image download, palette export, color-name lookup, print profile or contrast result. Keep the source and coordinate context with any copied value when exact interpretation matters.",
    howTo: [
      { step: "Choose the source image through the upload area and wait for its canvas." },
      { step: "Click the desired location in the displayed image, checking that Picked color updates after the click." },
      { step: "Use Copy on the result or Replace image for another source." },
    ],
    whenToUse:
      "Use this picker for a deliberate coordinate in a file. {{color-palette-extractor|Color Palette Extractor}} finds representative groups across an image; {{eyedropper-tool|Eyedropper Tool}} delegates screen sampling to the browser’s native interface.",
    faqs: [
      {
        q: "Does Pixel Color Picker preserve original-resolution bytes on large PNGs?",
        a: "It reads the drawn canvas, whose longest dimension is capped at 800 pixels. Downsampling can blend source pixels even when the original file is lossless.",
      },
      {
        q: "Why can the pixel result still show the previous image’s color after replacement?",
        a: "Replacing the file does not explicitly reset the picked state. Click the newly drawn canvas to take a measurement from that source.",
      },
      {
        q: "Can the pixel HEX describe a transparent pixel’s full appearance?",
        a: "The handler ignores the alpha channel when formatting HEX. Background composition is not represented by that six-digit result alone.",
      },
      {
        q: "Does each pixel click add a swatch to Color Picker’s Recent history?",
        a: "This component only replaces its picked state. It does not write racira-recent or retain a list of sampled positions.",
      },
    ],
  },

  "color-picker-with-history": {
    keywords: [
      "color picker with history",
      "color picker recent colors",
      "keep picked color history",
      "picker that remembers colors",
    ],
    intro:
      "The color picker with history is a standard picker that keeps a recent colors strip, so every shade you touch is one click from coming back.",
    content:
      "A plain picker forgets everything the moment you move on, and half of color work is going back — the second button needs the same fill as the first, the hover state is the base darkened, the client asks for yesterday's accent. The color picker with history writes each value you choose into a recent strip beside the picker, and keeps that strip across visits in your browser's local storage, so the session's decisions survive a refresh and come back with you tomorrow.\n\nThe mechanics are deliberately boring, which is why they work:\n\n- Every colour you select becomes the current value immediately, with the large preview updating as you drag.\n- The same value is pushed onto the front of the history, and duplicates collapse so a colour appears once no matter how often you revisit it.\n- The strip holds the last twelve picks, and clicking any swatch makes it current again, which turns the history into a small working palette without asking you to name or save anything.\n\nAs a picker that remembers colors, it earns its keep in the unglamorous middle of a project: comparing two candidates by bouncing between them, reusing one grey across five screenshots, keeping a client's requested hex visible while you explore around it. When a decision hardens, promote the value properly — the favorites picker keeps an explicit set you curate, and the exporters turn a settled choice into CSS custom properties or design tokens.\n\nWhat makes a history worth keeping is that it answers questions nobody thought to ask at pick time. A colour saved an hour ago in a different tab is still available when a second screen needs the same accent, and a shade sampled from a reference site survives the reference site being redesigned. The list also documents drift: when three near-identical greys sit side by side in the color picker recent colors strip, it is telling you the palette was assembled by eye across several sessions rather than chosen once, which is the moment to consolidate, measure the candidates in the comparison tool and keep one.\n\nBecause entries move to the front as they are reused, the strip tunes itself to the current job, and because any entry can be re-picked with a click, keep picked color history turns into a two-second copy instead of a re-sample. That turns the tool into a small audit trail as well: the order in which values were chosen is often the order in which the design was decided.\n\nThe history is per-browser and per-machine, because it lives in local storage rather than an account:\n\n- Clearing site data clears it, and no one else sees it, which is the right default for client work.\n- There are no labels, no projects and no notes — the strip answers the honest question of what did I use recently.\n- Nothing can be pinned: entries age out in the order they were reused, so anything worth keeping belongs in the favorites picker.",
    howTo: [
      { step: "Pick a color with the field or the native picker — it becomes current and joins the recent strip." },
      { step: "Keep picking; the strip keeps the last twelve unique values, newest first." },
      { step: "Click any swatch in the strip to make that color current again." },
    ],
    whenToUse:
      "Use this when you keep needing yesterday's or five-minutes-ago's color and re-picking it is friction. Use the favorites picker when a set of colors is deliberate rather than recent, and the multi-color picker when you are assembling a palette instead of revisiting one. The {{color-picker-with-favorites|favorites picker}} keeps an explicit set you curate, and the {{multi-color-picker|multi-color picker}} is for assembling a palette rather than revisiting one value.",
    faqs: [
      {
        q: "Does the history survive closing the browser?",
        a: "Yes. Recent colors are stored in your browser's local storage for this site, so the strip is still there after a restart — and disappears if you clear site data.",
      },
      {
        q: "How many colors does it remember?",
        a: "The twelve most recent unique values. Picking an older color again moves it back to the front rather than duplicating it.",
      },
      {
        q: "Is the history shared with other devices?",
        a: "No. It is local to this browser on this machine — nothing is uploaded, so client colors stay on your machine.",
      },
      {
        q: "Can I remove a single color from the strip?",
        a: "The strip is a rolling recent list rather than a curated set; it ages out naturally as you pick. For a hand-picked permanent set, use the favorites picker.",
      },
      {
        q: "How many colours does the history hold, and what happens when it is full?",
        a: "Twelve. Each new pick goes to the front, a repeat moves its existing entry forward rather than duplicating it, and the oldest entry falls off the end.",
      },
    ],
  },

  "color-picker-with-favorites": {
    keywords: [
      "color picker with favorites",
      "save favorite colors",
      "bookmark color palette",
      "keep favorite swatches",
    ],
    intro:
      "The color picker with favorites is a standard picker plus a bookmark strip: save the colors you decide to keep and they stay one click away.",
    content:
      "A history answers what did I use lately; favorites answer what have I decided on. The color picker with favorites is the same comfortable picker with a persistent strip attached — when a value matters, you save it, and it sits beside the picker from then on, in this browser, across sessions, immune to the churn of exploration. Click a saved swatch to make it current; the large preview confirms you grabbed the right one before you copy it anywhere.\n\nThe distinction from history is deliberate and worth stating:\n\n- Recent colors age out and reshuffle no matter how important they were.\n- Favorites are a curated set that changes only when you change it, which makes this the right home for the short list that actually drives a project — the brand fill, the two neutrals every card sits on, the success and error accents.\n- The strip persists in local storage, so the set is still there next week and after a restart, yet it stays private to your machine, which is what client work wants from a bookmark color palette.\n\nIn day-to-day use the tool collapses a common loop: rather than keeping a sticky note of approved hexes and pasting them into a picker one at a time, the approved set is the picker. Exploration happens as usual in the field, and the moment a candidate is chosen, saving it promotes it from candidate to citizen. When a decision needs to leave your machine — into a stylesheet, a token file, a ticket — the exporters hand off cleanly, turning saved values into CSS custom properties or design tokens with the names they deserve.\n\nFavourites are the bridge between hunting and shipping. A colour found in a moodboard screenshot is a curiosity; the same colour saved with one tap is a candidate, and the gap between a candidate and a decision is usually just a short list in front of you. Keeping that list inside the picker removes the detour through a notes app or a scratch file, and it means save favorite colors happens at the moment of judgement, while the swatch is under the cursor and the comparison is still fresh, rather than an hour later from memory.\n\nThe strip also outlives the tab, so keep favorite swatches is durable rather than cosmetic: the set curated yesterday is the palette you start from today, one click each to re-select, compare or hand to the exporters when the moment to formalise arrives. It is worth clearing occasionally, because a bookmark strip that only grows stops being a short list and starts being a filing problem.\n\nWhat it does not try to be is a palette manager:\n\n- There are no projects, no tags and no sharing links — one flat set of favorite swatches for one person's browser.\n- The strip stays a single row, so it suits a short working set rather than a filing system that only grows.\n- Structure around many palettes belongs to the palette locker and the token exporters, which are the next rung up.\n\nFor keeping favorite swatches within reach while you work, a picker with a bookmark strip is exactly the right size.",
    howTo: [
      { step: "Pick a color as usual with the field or native picker." },
      { step: "Save it to the favorites strip when it is a keeper." },
      { step: "Click any saved swatch later to make it the current color again." },
    ],
    whenToUse:
      "Use this when a small set of approved colors should stay within reach across sessions. Use the history picker when you want automatic recall of recent picks instead of a curated set, and the palette locker when the unit of work is a whole palette rather than individual colors. Use the {{color-picker-with-history|history picker}} when automatic recall of recent picks is enough, the {{palette-locker|palette locker}} when the unit of work is a whole palette, and the {{css-custom-properties-exporter|CSS custom properties exporter}} when a saved set has to reach code.",
    faqs: [
      {
        q: "Where are favorites stored?",
        a: "In your browser's local storage for this site. They persist across visits and restarts, stay private to this machine, and vanish if you clear site data.",
      },
      {
        q: "How is this different from the history picker?",
        a: "History is automatic and rolling — the last dozen picks. Favorites are explicit and permanent until you remove them, which suits decided colors rather than recent ones.",
      },
      {
        q: "Can I export my favorites?",
        a: "Copy any swatch's hex straight from the strip; for a whole set heading into code, the CSS custom properties exporter or the token exporters format it properly.",
      },
      {
        q: "Is there a limit on how many I can save?",
        a: "The strip is meant for a short working set and stays one row; the storage limit of local storage is far beyond anything a favorites strip would hold.",
      },
      {
        q: "Why keep favorites instead of relying on the recent list?",
        a: "Recent colors age out and reshuffle no matter how important they are, while favorites change only when you change them. A saved set stays put until it is removed, which is what a brand fill or a project neutral needs.",
      },
    ],
  },

  "color-comparison-tool": {
    keywords: [
      "color comparison tool",
      "compare two colors side by side",
      "color difference checker",
      "hex comparison tool",
    ],
    intro:
      "The color comparison tool puts two colors side-by-side and measures how far apart they are, in plain RGB distance and in perceptual OKLCH terms.",
    content:
      "Two colors that look identical in one context can look obviously different in another, and eyeballing rarely settles the argument. The color comparison tool takes two values and answers the question three ways at once: the swatches sit literally side-by-side so your eye does the first pass, then the numbers quantify what the eye suspects. RGB Euclidean distance gives the straight arithmetic separation of the two values, and an OKLCH-based ΔE gives the perceptual reading — how different they look to a human, which is the number that actually matters when the question is will anyone notice.\n\nThe two numbers disagree, and that disagreement is the interesting part:\n\n- RGB Euclidean distance treats every channel equally, so a shift in blue can score the same as a shift in green while looking far smaller.\n- The OKLCH-based ΔE weights the channels the way vision does and folds lightness, chroma and hue into one figure, which is the number to cite when someone asks how different these two blues really are.\n- The swatches share an edge with no neutral between them, the one arrangement where the eye cannot smooth over a small gap.\n\nAs a hex comparison tool it earns its place in the dull but frequent disputes: did the export change the color, is this the same grey as last quarter's, are these two background tokens accidentally the same. Set both fields, read both numbers, and the discussion moves from opinion to measurement. When the verdict is too different, the mixers and shifters produce a value between the two; when the verdict is effectively the same, keeping the canonical one is a one-line cleanup.\n\nTwo colours are rarely compared for their own sake; they are compared because something depends on the answer. An accent against a surface, a hover state against a resting state, one brand asset against another: what matters is the size of the gap and its direction, and both are hard to judge by eye because the visual system adapts within seconds. Placing the swatches adjacent, sharing an edge with no neutral between them, exploits that adaptation deliberately — a direct join is the one place the eye cannot smooth over the difference, so a genuinely small gap becomes visible and a large one becomes obvious.\n\nReading the delta alongside the pair makes this a color difference checker rather than a swatch book: the fields give a number to attach to a review comment, and the side-by-side view gives the reviewer the same evidence the comment is built on, which is what makes the compare two colors side by side verdict stick. Numbers also survive hand-off, so a note that says the second grey is nearly indistinguishable from the first is checkable by whoever picks up the work.\n\nWhat the tool deliberately does not do is guess intent:\n\n- It will not tell you whether a difference is acceptable — a 2:1 contrast change is nothing in a decorative border and a failure on body text.\n- No accessibility verdict: the contrast checkers apply WCAG thresholds when a pass or fail is needed.\n- No harmony judgement either — the harmony finders read relationships, and the mixers are what produce a value between the two colours.",
    howTo: [
      { step: "Set color A and color B with the two fields." },
      { step: "Compare visually with the side-by-side swatches, then read the two distance figures." },
      { step: "Use the RGB distance for raw separation and the OKLCH ΔE for how different it will look." },
    ],
    whenToUse:
      "Use this when two specific values need a verdict — export checks, near-duplicate tokens, revision disputes. Use the contrast checkers when the question is accessibility rather than similarity, and the delta-E style readings here are also the basis of the just noticeable difference calculator for perception questions. The perceptual figure here is the same idea behind the {{just-noticeable-difference-calculator|just noticeable difference calculator}}, and for a pass or fail verdict the {{contrast-checker|contrast checker}} applies WCAG thresholds.",
    faqs: [
      {
        q: "Why do the two distance numbers disagree?",
        a: "RGB distance is raw channel arithmetic with no reference to human vision, while the OKLCH reading weights channels the way eyes do and folds lightness, chroma and hue together. The perceptual number is usually the meaningful one.",
      },
      {
        q: "What ΔE counts as noticeable?",
        a: "It depends on context and adjacency, but values under a few hundredths are generally indistinguishable, while anything approaching 0.1 in OKLCH terms is usually visible. The just noticeable difference calculator explores the boundary directly.",
      },
      {
        q: "Can I compare a color against itself after export?",
        a: "That is the classic use: set the original and the exported value, and the two numbers tell you whether the pipeline changed anything and whether it matters.",
      },
      {
        q: "Does it tell me if the difference passes accessibility?",
        a: "No — similarity and accessibility are different questions. The contrast checkers apply WCAG thresholds when you need a pass or fail verdict.",
      },
      {
        q: "Which of the two numbers should I quote in a review?",
        a: "The OKLCH-based ΔE, because it folds lightness, chroma and hue into one figure the way vision weights them. The RGB distance is useful as raw arithmetic separation, but a blue shift can score large while looking small.",
      },
    ],
  },

  "color-stack-viewer": {
    keywords: [
      "color stack viewer",
      "stack colors to inspect",
      "collect colors in one place",
      "build color list while browsing",
    ],
    intro:
      "The color stack viewer accumulates colors into a single strip as you add them, so you can stack colors and inspect the collection side-by-side before committing it anywhere.",
    content:
      "Colors rarely arrive one at a time. They trickle in — one from a logo, one from a screenshot, one from a stakeholder's message — and the working question is always what do these look like together. The color stack viewer is built around exactly that: a field to add colors one by one, and a live strip where the whole collection sits side-by-side, so the set grows in front of you and the relationships are visible from the second color onward.\n\nEach entry in the stack shows its swatch and its hex, and the strip itself is the inspection surface:\n\n- Every entry can be removed with one click when it turns out not to belong.\n- Contrast between neighbours, accidental near-duplicates and whether the collection leans warm or cool all become obvious once the colors share a row.\n- The copy-all button serialises the whole stack into one comma-separated list, ready to paste into a stylesheet comment, a ticket or another tool.\n\nAs a place to stack colors and inspect them, it sits deliberately between a single picker and a full palette tool. There is no shuffling, no harmony maths, no export formats; it is the collection tray that the fancier tools assume you already have. That makes it the honest first stop for the assemble phase of any palette work — get the candidates together, look at them side-by-side, delete the one that ruins the set — and the exporters or the palette sorters take over when the set is settled enough to deserve structure.\n\nThe tray's real value shows up mid-task. Scraping a palette out of a photograph means holding seven or eight candidates long enough to judge them together, and stacking them as they are sampled makes that judgement possible while the tab holding the source is still open, rather than at the end when the source is gone and the memory of the image has faded. Adding is one click or one keypress, removing the muddy ones is the same, and the order can be reshuffled to test which arrangement tells the story best.\n\nThat is the workflow the tool is built for: stack colors to inspect candidates in the order they were found, collect colors in one place so no promising sample is lost to a stray refresh, and build color list while browsing instead of reconstructing the set from a finished design days later. Duplicates become obvious once they are adjacent, and suspiciously close values become worth a second look before any of them is promoted into the deliverables.\n\nThe stack lives for the session, which matches the job:\n\n- Reloading the page clears the list, so anything worth keeping has to be copied out first.\n- There is no shuffling, no harmony maths and no export format here — structure arrives from the sorters and the exporters once the set is settled.\n- Duplicates are shown rather than blocked, which is right for a collection tray but means the list can quietly gather near-identical values that deserve a second look.",
    howTo: [
      { step: "Set a color in the field and press add — it joins the stack." },
      { step: "Keep adding; inspect the strip for relationships, duplicates and clashes." },
      { step: "Remove entries that do not belong, then copy all as a single list." },
    ],
    whenToUse:
      "Use this while a set of colors is still being gathered and the question is how they sit together. Use the palette sorters once the set needs order, the exporters when it moves into code, and the multi-color picker when you are sampling from one image rather than collecting from anywhere. Once a set needs order the {{palette-sorter|palette sorters}} arrange it, the {{color-palette-css-exporter|CSS exporter}} and {{color-palette-json-exporter|JSON exporter}} format it for code, and the {{palette-importer|palette importer}} is the way back in.",
    faqs: [
      {
        q: "Does the stack survive a page refresh?",
        a: "The stack is a working collection for the session and clears on reload. Anything worth keeping should be copied out or saved to favorites before you leave.",
      },
      {
        q: "Can I reorder the colors?",
        a: "You can remove and re-add to reshape the set; ordering is the job of the palette sorters once the collection is final.",
      },
      {
        q: "How many colors can it hold?",
        a: "There is no hard cap — the strip wraps, which is usually the signal that the collection has outgrown the tray and deserves a real palette tool.",
      },
      {
        q: "Can I copy the whole stack at once?",
        a: "Yes. The copy-all button serialises every color in the stack into one comma-separated list of hex values.",
      },
      {
        q: "Is there a limit on how many colors the stack holds?",
        a: "No cap is applied; the strip simply grows with each add. It is a working tray rather than an archive, and it clears when the page is reloaded.",
      },
    ],
  },

  "webcam-color-picker": {
    privacy: "This camera tool requests video without audio and samples frames through a canvas in the page. Its capture code has no feed-upload request. Stop Camera stops the active tracks; a frozen snapshot stays in page memory, and Copy places the selected HEX value on your clipboard.",
    keywords: [
      "webcam color picker",
    ],
    intro:
      "Start a camera, click its live feed, or capture a still frame and sample that instead. Picked Color shows the clicked pixel as a copyable HEX value.",
    content:
      "The webcam color picker samples a camera image rather than measuring a material’s intrinsic color. Its Camera Feed section provides Start Camera and, once running, Capture Snapshot and Stop Camera. A live frame can be clicked directly; freezing is optional. Picked Color displays the current HEX result beside a Copy control. The initial #3B82F6 swatch is a starting value, not evidence that the camera has already measured something.\n\nStart Camera requests video using the browser’s getUserMedia interface with an environment-facing preference and audio disabled. The browser chooses an available camera and may ask for permission. There is no camera-device dropdown in this page. While the request is pending the button reads Starting Camera, and Capture Snapshot stays disabled until the video reports that playback is ready. A denied request, missing device or unsupported browser context produces a message in the Camera Feed section.\n\nClicking the moving video copies the current frame into an internal canvas at the video’s reported width and height, then reads the pixel under the pointer. Capture Snapshot instead draws the frame and switches the visible sampling surface to that canvas. You must still click a position in the snapshot to update Picked Color. Resume Live reveals the moving video again. This separates choosing a stable frame from choosing the coordinate you want to inspect.\n\nWorked example: suppose a captured frame contains an opaque patch whose sampled pixel channels are RGB(18, 171, 52). Clicking within that patch sends those three values to the same rgbToHex helper used by this tool. The checked result is #12ab34, displayed as #12AB34 in Picked Color. This is a numeric sampling example, not a promise that pointing a camera at a physical green object will yield that HEX value. Illumination and camera processing determine the frame’s actual pixels.\n\nThe sampling method maps pointer offsets within the displayed video or canvas onto its internal pixel dimensions, rounds down and clamps each coordinate to the available bounds. It reads one pixel, not a neighborhood average. HEX encoding rounds and bounds each RGB channel to the range 0 through 255, converts it to a two-digit hexadecimal number, and joins the three components. There is no spectral measurement, reference-card correction or nearest-color-name calculation in this flow.\n\nCamera exposure, white balance, reflections and sensor noise can move a sample even when an object does not change. A shadow or highlight is a different image color from the surrounding surface. For a useful comparison, hold the scene steady, capture a frame and sample away from glare or boundaries. If repeated live clicks differ slightly, that can reflect successive frames. A snapshot gives a repeatable frame to click, but does not calibrate its colors or undo the camera’s processing.\n\nStop Camera stops every track in the active stream and clears the video source. If you already captured a snapshot, it remains visible and can still be sampled after stopping. Merely capturing a snapshot leaves the stream running, so use Stop Camera when finished with capture. Leaving the component also stops its tracks. The tool provides no saved photo gallery, snapshot download or multi-sample palette; each click replaces the previous picked value. Record important values with Copy before resuming or taking a different sample.",
    howTo: [
      { step: "Click Start Camera, allow the browser’s video request, and wait for playback." },
      { step: "Click the live feed to sample immediately, or press Capture Snapshot and then click a point in the still frame." },
      { step: "Copy the HEX value in Picked Color; use Resume Live for another frame or Stop Camera to end the active stream." },
    ],
    whenToUse:
      "Use camera sampling when your source is in front of a lens and an approximate image color is sufficient. If you already have a photo file, {{image-color-picker|Image Color Picker}} avoids camera permissions and changing live frames.",
    faqs: [
      {
        q: "Does Capture Snapshot turn off my camera?",
        a: "Capturing freezes the visible frame but leaves the media stream running. Press Stop Camera to stop its tracks; a captured snapshot remains available for sampling.",
      },
      {
        q: "Can I sample Webcam Color Picker without capturing a still?",
        a: "Clicking the live video draws its current frame into a canvas and samples the clicked coordinate directly. Capture Snapshot is useful when you want a stable frame.",
      },
      {
        q: "Why is Capture Snapshot disabled after I press Start Camera?",
        a: "It is enabled only after the video reports that it is playing. If access fails, read the Camera Feed error and resolve the permission, device or browser-context issue.",
      },
      {
        q: "Does this webcam result identify the true paint or fabric color?",
        a: "It identifies a pixel in the camera image. The tool does not calibrate illumination or camera response, so the HEX value is not a physical material measurement.",
      },
    ],
  },

  "complementary-palette-generator": {
    privacy: "The complement is calculated in the page without a color-submission request. This component retains only its current input in page state and offers clipboard copying for each swatch.",
    keywords: [
      "complementary palette generator",
    ],
    intro:
      "Find the opposite requested OKLCH hue for one HEX color. The output contains the unchanged base and a calculated complement converted to sRGB HEX.",
    content:
      "The complementary palette generator produces a pair rather than a complete interface palette. The first swatch is your base, and the second comes from rotating its OKLCH hue by 180 degrees while requesting the same lightness and chroma. The pair can help explore a contrasting color direction, but the word complementary here specifies the calculation’s color space. It does not mean channel inversion, paint mixing or guaranteed text readability.\n\nEnter the starting code in Color or open the small native color chooser next to it. The text field accepts complete three- and six-digit HEX, with or without a hash. Results react to valid changes without a Generate button. Each swatch has a label and Copy button; there is no combined-palette export, editable angle or secondary input that lets you choose a different partner. The first value is preserved so you can compare the generated color with its source.\n\nThe method converts the input to OKLCH and obtains rounded coordinates: four decimal places for lightness L and chroma C, and one for hue h. It calculates the partner at (h plus 180) modulo 360 degrees. L and C are retained in that requested coordinate. The calculated partner is formatted as a six-digit sRGB HEX color, which limits the result to the RGB gamut represented by that format. No intermediate coordinate table is displayed in the tool itself.\n\nWorked example: set Color to #FF0000. The actual harmonyColors call with the complementary rule returns #FF0000 followed by #00A9DB. Red’s rounded OKLCH coordinates are approximately L 0.6280, C 0.2577 and h 29.2 degrees, making the partner’s requested hue 209.2 degrees. This is why the checked output is a blue-cyan HEX color rather than #00FFFF. Subtracting red’s RGB channels from 255 would give cyan, but that is an inversion calculation and is not the method used here.\n\nAt high chroma, the opposite OKLCH coordinate may not fit into sRGB. Conversion clips RGB channels to the allowed range instead of preserving every requested coordinate exactly. The resulting HEX color can therefore have different measured chroma, lightness or hue from the request. The tool does not display an out-of-gamut warning or offer a gamut-mapping selector. Keep the copied HEX as the actual result when comparing this tool with another calculator, and check that both calculators use the same method before treating a mismatch as an error.\n\nNeutral inputs offer little hue information to rotate. Two gray-looking outputs are possible when the base has no appreciable chroma; choosing a complement does not automatically create saturation. A base near black or white also leaves limited room for a vivid opposite at the requested lightness. The result count stays at two even if the colors look alike. There is no automatic neutral background, dark text color or semantic role assignment.\n\nComplementary hue spacing alone says nothing about the contrast ratio between the two final colors. They can be poor foreground and background partners despite their different hues. Test any text combination using the exact HEX results and intended font size in a contrast tool. If the Color field contains an unfinished draft, the previous pair remains visible beside the input error. Finish the HEX entry before copying the new pair, and save any useful result before replacing the base because this page has no history or undo control.",
    howTo: [
      { step: "Supply a complete HEX value in Color or choose it through the adjacent color square." },
      { step: "Read the base first and its calculated OKLCH complement second." },
      { step: "Copy the second swatch for an opposite-hue candidate, then verify any foreground/background pairing." },
    ],
    whenToUse:
      "Use this pair to explore a single opposite hue. For RGB channel inversion, choose {{color-inverter|Color Inverter}}; to explore two neighbors around the opposite direction, use {{split-complementary-palette-generator|Split-Complementary Palette Generator}}.",
    faqs: [
      {
        q: "Why does red produce #00A9DB as its complement?",
        a: "The tool rotates red’s OKLCH hue from about 29.2 to 209.2 degrees, then converts the requested color to sRGB HEX. It does not invert RGB channels or rotate HSL hue.",
      },
      {
        q: "Is a complementary pair automatically readable as text and background?",
        a: "Opposite hue positions are not a contrast-ratio test, and the final colors can have insufficient luminance separation.",
      },
      {
        q: "Can I type a second color to compare with my base here?",
        a: "There is one Color input. The second swatch is calculated from it rather than entered independently.",
      },
      {
        q: "Does the complement preserve OKLCH chroma exactly in HEX?",
        a: "The request uses the same chroma, but conversion can clip channels for an out-of-sRGB result. The final HEX color may not retain that requested chroma.",
      },
    ],
  },

  "triadic-palette-generator": {
    privacy: "The triadic component derives both partners in page state and has no saved-palette operation. Its individual Copy actions place the selected HEX result on your clipboard.",
    keywords: [
      "triadic palette generator",
    ],
    intro:
      "Create three requested OKLCH hue positions separated by 120 degrees. The base stays first, followed by two calculated partners rendered as HEX swatches.",
    content:
      "The triadic palette generator turns one Color input into a three-position hue comparison. Its rule requests the base hue, that hue plus 120 degrees, and that hue plus 240 degrees in OKLCH. These positions divide the requested hue circle into three equal arcs. The result is a set of candidates for comparison rather than a finished theme with automatically chosen text, surface and border colors.\n\nStart with a complete HEX color in the Color field, or use its adjacent colored square to choose visually. The field accepts three or six hexadecimal digits with an optional hash. This dedicated triadic page fixes the rule and updates immediately; there is no Generate button, adjustable angle or palette-size control. Each swatch provides its own Copy button and HEX label. The base remains first even if another swatch is darker or looks more visually dominant.\n\nThe shared helper obtains OKLCH coordinates from the input, rounding lightness L and chroma C to four decimal places and hue h to one. It retains the original base string, then builds two requested colors using the same L and C at (h plus 120) modulo 360 and (h plus 240) modulo 360. Those partners are converted to sRGB HEX. The tool’s interface shows the resulting colors, not their requested coordinates or a plotted triangle.\n\nWorked example: setting Color to #FF0000 produces #FF0000, #00AE00 and #4E70FF. Running harmonyColors with the triadic rule confirms this order. Red’s rounded OKLCH hue is 29.2 degrees; the two partner requests therefore use 149.2 and 269.2 degrees at approximately L 0.6280 and C 0.2577. The green and blue HEX outputs are the conversion results for this implementation, so substituting pure #00FF00 and #0000FF would misstate what the tool actually returns.\n\nEqual requested angular gaps should not be confused with equal measured gaps in the final sRGB colors. A requested partner can exceed the gamut available to HEX, and channel clipping during conversion can alter its hue, chroma and lightness. The final swatches can therefore depart from an ideal OKLCH triangle. There is no gamut-warning marker, option to reduce chroma uniformly, or export of unmodified wide-gamut OKLCH strings on this page.\n\nThe three colors also do not come with a guarantee of equal prominence. Hue relationships do not account for the area occupied by each color, surrounding colors or the luminance differences relevant to reading text. A vivid trio can be hard to balance if all three are used at equal size. Try the copied values in their intended roles and test foreground/background pairs rather than assuming a triad supplies a safe text color. Low-chroma bases can yield three very similar-looking candidates despite the angular separation.\n\nThere are no locks, shuffle controls or saved triads. If you change Color, both partners are recalculated together. An incomplete code remains in the field as a draft while the old accepted trio remains visible, so check for an input warning before recording an output. Names such as red, functional CSS strings and eight-digit transparency codes are outside this field’s accepted forms. For a wider working palette, retain a chosen triadic candidate and develop separate lightness variations deliberately instead of expecting this three-color output to include all needed neutrals.",
    howTo: [
      { step: "Enter your HEX anchor in Color and locate it in the first swatch." },
      { step: "Inspect the partners requested at plus 120 and plus 240 degrees in OKLCH hue." },
      { step: "Copy a triadic candidate and evaluate it alongside the actual background or neighboring colors you intend to use." },
    ],
    whenToUse:
      "Choose the triad to explore three equally spaced requested hue directions. {{tetradic-palette-generator|Tetradic Palette Generator}} adds a fourth direction with 90-degree steps; {{analogous-palette-generator|Analogous Palette Generator}} stays closer to the anchor.",
    faqs: [
      {
        q: "Does this triadic generator always output pure RGB primaries?",
        a: "For #FF0000 it returns #FF0000, #00AE00 and #4E70FF because its rotations are in OKLCH rather than a recipe for pure RGB primaries.",
      },
      {
        q: "Are triadic swatches sorted by brightness?",
        a: "They remain in rule order: base, plus 120 degrees and plus 240 degrees. There is no brightness sorting step.",
      },
      {
        q: "Can I keep one triadic partner fixed while changing the base?",
        a: "The page recalculates both generated partners from Color and has no locking control. Copy a partner elsewhere before changing the anchor.",
      },
      {
        q: "Do the final HEX triad hues stay exactly 120 degrees apart?",
        a: "The requested OKLCH positions do. Conversion to sRGB can clip channels and alter the final measured hue angles, especially for saturated bases.",
      },
    ],
  },

  "tetradic-palette-generator": {
    privacy: "The square tetrad is computed from the current Color input in the page. Its component does not write palette history or submit the input to an endpoint; Copy writes a single swatch to the clipboard.",
    keywords: [
      "tetradic palette generator",
    ],
    intro:
      "Explore four OKLCH hue positions at 90-degree intervals from a HEX base. This implementation uses a square tetrad with the base followed by three calculated partners.",
    content:
      "The tetradic palette generator returns four swatches from one base Color. Its implementation is a square tetrad: the requested hue offsets are 0, 90, 180 and 270 degrees. Tetradic schemes can also describe other four-hue rectangles, but this page has no rectangle-angle control and does not choose an arbitrary spacing. Understanding that fixed square rule makes the output reproducible and explains which four directions you are comparing.\n\nSet Color with three or six HEX digits, optionally starting with a hash, or choose it through the small native color control. Four labeled swatches appear and update on every accepted change. There is no Generate button, size setting or editable secondary anchor. Copy on each swatch transfers that one value. The first position is always the original base, followed by the plus-90-degree, plus-180-degree and plus-270-degree calculations in that order.\n\nTo compute the partners, the shared color helper converts the base to OKLCH and rounds L and C to four decimal places and h to one. It retains requested lightness and chroma while wrapping h plus each offset around 360 degrees. These three requested coordinates are converted back to sRGB HEX; the base itself is not regenerated from the rounded coordinates. The four positions therefore describe a square in the requested hue space, not necessarily a perfect square when the final HEX colors are measured again.\n\nWorked example: entering #FF0000 gives #FF0000, #7B9900, #00A9DB and #A34FFF. These values were checked by running harmonyColors with the tetradic rule. The approximate base hue of 29.2 degrees produces requested partner hues of 119.2, 209.2 and 299.2 degrees. The third output is the same opposite-hue request used by the complementary rule for red. The second and fourth supply another requested opposite pair across the square.\n\nThe four results do not guarantee matched perceived saturation or brightness. High-chroma requests can fall beyond sRGB and have channels clipped when formatted as HEX. This conversion can shift the measured coordinates differently for each hue, even though all generated requests began with the same L and C. No gamut chart or warning accompanies the strip, and the tool does not lower every color’s chroma together to preserve the square inside a smaller gamut.\n\nA four-hue group can suggest multiple accents, but it does not provide neutral text or background roles automatically. Using all four colors at the same visual weight is a design decision, not a consequence of the algorithm. Try selecting a main direction and reserving others for smaller distinctions. Check any labels and backgrounds using their actual HEX values: two requested opposite pairs still say nothing about whether a text contrast threshold is met. Nearly neutral inputs can also produce four weakly differentiated or coincident-looking swatches.\n\nChanging the base replaces the three partners together; there is no per-swatch lock, reshuffle, saved set or combined export. Record the values you want before experimenting further. A partial or invalid HEX entry keeps the last valid set visible while the field shows an error. CSS names, rgb() expressions and alpha-bearing HEX are not accepted forms in this input. If another palette calculator returns a different four-color rectangle, compare its angle rule and color space before expecting identical results from this square OKLCH construction.",
    howTo: [
      { step: "Type a complete HEX anchor in Color or select it with the adjacent chooser." },
      { step: "Read the four positions as base, plus 90, plus 180 and plus 270 degrees of requested OKLCH hue." },
      { step: "Copy the swatches you want to retain before changing the anchor or testing a different harmony." },
    ],
    whenToUse:
      "Use the square tetrad when four requested hue directions are useful to compare. {{triadic-palette-generator|Triadic Palette Generator}} reduces the set to three directions, and {{contrast-checker|Contrast Checker}} evaluates the readability of a selected pair.",
    faqs: [
      {
        q: "Is this tetradic rule a square or an adjustable rectangle?",
        a: "It is a fixed square with offsets of 0, 90, 180 and 270 degrees in requested OKLCH hue. There is no rectangle-spacing control.",
      },
      {
        q: "Which tetradic positions form the two opposite pairs?",
        a: "Positions one and three request opposite hues, as do positions two and four. Final HEX coordinates can shift during conversion.",
      },
      {
        q: "Why is the red tetrad’s third color the complementary tool’s output?",
        a: "Both rules request the same plus-180-degree OKLCH partner from red. With #FF0000 as the base, that partner converts to #00A9DB.",
      },
      {
        q: "Can Tetradic Palette Generator export a complete four-color theme?",
        a: "It exposes individual HEX swatches with Copy buttons. It does not assign theme roles or supply a combined theme export.",
      },
    ],
  },

  "square-harmony-palette": {
    keywords: [
      "square harmony palette",
      "90 degree color harmony",
      "four evenly spaced hues",
      "square color scheme",
    ],
    intro:
      "The square harmony palette takes one base colour and returns four hues spaced ninety degrees apart — a square inscribed on the colour wheel, anchored wherever your base sits.",
    content:
      "Four hues at even spacing is the most symmetric thing a colour wheel can do, and the square harmony palette produces exactly that from one input. Set a base colour and four swatches appear: the base itself, then the hues ninety, one hundred and eighty and two hundred and seventy degrees around the wheel. Because the spacing is equal, the resulting square color scheme has no dominant member by construction — every hue has the same number of neighbours at the same distance, which is why four-way charts and four-category dashboards reach for it.\n\n- The four slots are the base, +90°, +180° and +270°, in that order.\n- Rotation happens in OKLCH and only hue moves: lightness and chroma are carried over from your base, so the four swatches share one weight.\n- Hue wraps through the full circle, so a base near 300 degrees produces derived hues that continue past 360 rather than clipping.\n- The derivation is deterministic: the same base always returns the same four values, on any machine and in any session.\n\nThe engine behind it is the shared harmony routine this domain uses everywhere: the base is converted to OKLCH once, each derived hue is written back as an oklch string and converted to hex for the strip, and every value is clamped to the valid range. The page presents the tetradic derivation, which is the 90 degree color harmony by another name — the same four evenly spaced hues the tetradic page produces, since all four-square work in this domain runs through one function.\n\nThe set is also easy to reason about when something looks wrong later. Because the angles are equal, a complaint that two colours sit too close is always a complaint about the base's lightness and chroma rather than about the geometry, and the remedy is a tonal step rather than a different rule. Recording the base beside the four values keeps that diagnosis possible months afterwards, when nobody remembers which hue the square started from.\n\n- There is no control beyond the base colour: no spacing, no rotation offset, no count.\n- The order is fixed at base, +90, +180, +270. Nothing sorts or reorders the strip.\n- Equal lightness across four hues does not mean equal legibility. Two of the four can look far closer than the angles suggest, and none of them is checked for text use.\n- No alpha, no neutrals and no lightness ladder: this is a hue set, not a full design system.\n\nUse it when a layout genuinely has four channels that deserve equal weight: a four-series chart, a quad of feature cards, a board with four columns. Where one of the four needs to dominate, the square is the wrong geometry — the triadic set leaves room for an accent and the complementary pair is louder still. Before any of the four carries text, put the pairing through the contrast checker, since even spacing says nothing about readability, and use the palette sorter if the strip has to be ordered by hue or lightness for a legend.",
    howTo: [
      { step: "Set the base colour with the picker field, or type a hex value and let the field normalise it." },
      { step: "Read the four swatches: the base, then the hues at +90, +180 and +270 degrees." },
      { step: "Copy the hex value from any swatch you want to keep." },
      { step: "Check any text pairing from the set with the contrast checker before it ships." },
    ],
    whenToUse:
      "Use this when four categories deserve equal visual weight. The {{rectangle-harmony-palette|rectangle harmony palette}} describes the other four-hue geometry, the {{triadic-palette-generator|triadic generator}} spreads three hues for the same purpose with room left for an accent, and the {{palette-sorter|palette sorter}} orders the result for a legend or a swatch sheet.",
    faqs: [
      {
        q: "Which four hues does it return?",
        a: "The base colour and the hues ninety, one hundred and eighty and two hundred and seventy degrees around the wheel, in that order. All four share the base's lightness and chroma.",
      },
      {
        q: "Is this the same set as the tetradic generator?",
        a: "Yes. Both pages run the same 90-degree derivation from one shared routine, so the same base gives the same four values on either page. The names differ; the engine does not.",
      },
      {
        q: "Does it change lightness or saturation?",
        a: "No. Hue is the only coordinate that moves, so all four swatches sit at the base's weight. If you need depth rather than hue variety, the shade and tint tools are the right next step.",
      },
      {
        q: "Why can two of the four colours look almost identical?",
        a: "Because equal hue spacing says nothing about perceived difference: two yellows ninety degrees apart can read as one colour to most viewers. Assign them to large separate areas or pick a different geometry.",
      },
      {
        q: "Can I rotate the square without changing the base?",
        a: "Not directly — the base anchors the square. To place the square elsewhere, set a different base colour and keep your original as the accent.",
      },
    ],
  },

  "rectangle-harmony-palette": {
    keywords: [
      "rectangle harmony palette",
      "rectangular color scheme",
      "two complementary pairs",
      "four hue rectangle",
    ],
    intro:
      "The rectangle harmony palette is named for the four-hue geometry of two complementary pairs, and it renders the domain's square derivation of ninety-degree spacing — which is worth knowing before you rely on it.",
    content:
      "Colour theory knows two four-hue shapes. The square puts four hues at ninety degrees, all equally spaced. The rectangle uses two complementary pairs placed at unequal angles — one pair at, say, thirty degrees and two hundred and ten, the other at one hundred and twenty and three hundred. This page is named for the rectangle, and it renders the square: set a base colour and you get the base plus the hues at ninety, one hundred and eighty and two hundred and seventy degrees, generated by the same shared routine as the square and tetradic pages.\n\nA four hue rectangle is often the better shape for a product with two complementary jobs — an identity colour and a warning colour, say — because each pair can be separated from the other while the square holds everything equidistant. That is the design argument for the geometry, and it is also why the naming matters here: anyone arriving for the rectangle harmony palette meets the square derivation instead, and the difference only becomes visible once the palette is in use.\n\n- Output: four swatches, evenly spaced at 90-degree intervals, with the base first.\n- The rectangular color scheme as usually defined — two complementary pairs at unequal spacing — is not one of the routines this domain implements.\n- Hue is the only coordinate that changes; lightness and chroma follow the base, so the four share a weight.\n- Hue wraps around the circle rather than clipping, and the derivation is reproducible for a given base.\n\nThe practical consequence is a two-step workflow rather than a one-step one. Use this page to get the first pair and its opposites — the anchors of the two-hue rectangle — and then build the second pair deliberately with the hue tools, choosing the spacing that suits the layout instead of accepting a default. Where the second pair comes from, the hue rotator shifts a colour by a fixed number of degrees and the channel adjusters edit hue directly, so the rectangle can be placed by hand rather than inherited.\n\n- No rectangle mode, no spacing control and no per-pair offset: the geometry is fixed at ninety degrees.\n- No ordering, no count control and no lightness work — every swatch inherits the base's weight.\n- Nothing is checked for readability, and no neutrals are offered to separate hues that sit close together.\n- The page does not warn you that it produced a square; the name is the only place the expectation is set.\n\nReach for it as a starting point rather than as a finished rectangle: the four evenly spaced hues make a usable base, and the two extra angles that turn a square into a rectangle are a small manual step afterwards. Where the four-way split has to be exact, keep the values and adjust them in a hue tool; where the layout is a chart or a colour-coded board, the square derivation is often the better answer anyway. Either way the ordering is your job — the sorter orders by hue, lightness or chroma once the set is final.",
    howTo: [
      { step: "Set the base colour that anchors the first pair." },
      { step: "Read the four evenly spaced swatches the page returns." },
      { step: "Build the second pair deliberately with a hue tool if the layout needs the true rectangle." },
      { step: "Order the finished set with the palette sorter before it goes into a legend or a sheet." },
    ],
    whenToUse:
      "Use this when four hues are needed and the exact geometry is negotiable. The {{square-harmony-palette|square harmony palette}} is the same derivation under its accurate name, the {{hue-rotator|hue rotator}} is how the second pair of a true rectangle gets placed, and the {{palette-sorter|palette sorter}} gives the finished set an order.",
    faqs: [
      {
        q: "Does this page produce a rectangular color scheme?",
        a: "Not strictly. It renders the domain's square derivation — four hues at ninety degrees. A true rectangle uses two complementary pairs at unequal spacing, which has to be built by hand from these anchors.",
      },
      {
        q: "Then why is it called the rectangle harmony palette?",
        a: "The page slug names the geometry it advertises. The component behind it is the shared four-hue routine, so the output is the square; treat the title as a description of intent rather than of behaviour.",
      },
      {
        q: "How do I build the second pair of a rectangle?",
        a: "Take two of the returned hues and rotate them by hand — the hue rotator shifts a colour by a chosen number of degrees, and the channel adjusters edit hue directly. Keep the spacing uneven and the rectangle reads as intended.",
      },
      {
        q: "Is the square set a bad palette?",
        a: "No. It is the most balanced four-hue arrangement available and suits charts and equal-weight categories. It simply is not a rectangle, and the two are used for different moods.",
      },
      {
        q: "Does the page check that the four colours can be told apart?",
        a: "No. Equal angles do not guarantee perceptual separation, and nothing here measures it. Put the pairs through a contrast check before they carry text.",
      },
    ],
  },

  "random-palette-generator": {
    privacy: "Random draws and the current five-color list are created in the page. This generator has no palette-history storage or submission call; Copy writes only the selected result to the clipboard.",
    keywords: [
      "random palette generator",
    ],
    intro:
      "Generate five independent random RGB colors and copy their HEX values. Each press replaces all five swatches without applying a harmony rule.",
    content:
      "The random palette generator supplies five unrelated color draws as a starting point for exploration. Once the page initializes, it generates a first set automatically. Generate random palette replaces the entire set with five new draws. There is no input value to configure, so the result depends on random channel draws rather than a base hue, image, keyword or daily seed.\n\nEach swatch has a HEX label and Copy button. You can copy a promising color before generating again, but the component offers no lock switch, individual reroll, undo control or saved palette list. The count stays at five. The responsive grid may display the set across several rows, which changes its visual arrangement without introducing an ordering rule. These are the colors from that draw, not a ranking of their usefulness or frequency.\n\nThe actual method calls randomHex five times. That helper uses Culori’s random function without a mode argument, whose default in the installed implementation is RGB. Red, green and blue are drawn independently within their normalized channel ranges, and the result is formatted as six-digit HEX. It does not draw an HSL hue with fixed saturation and lightness. Nor does it apply OKLCH harmony rotations, perceptual spacing, a pastel register or a contrast filter after generating the colors.\n\nWorked example: a controlled check of the same functions supplies RGB channel draws that round to black, white, red, green and blue in succession. Calling randomHex five times with those controlled draws returns #000000, #FFFFFF, #FF0000, #00FF00 and #0000FF in that order. This is a reproducible check of the generator’s RGB-to-HEX path, not a palette you can request through the interface. Ordinary presses use fresh Math.random values, so they should not be expected to recreate that sample or any earlier set.\n\nFor each channel, HEX formatting represents the rounded 8-bit value using two hexadecimal digits, joining red, green and blue as #RRGGBB. Different random floating-point draws can round to the same channel bytes. Duplicate colors are therefore possible both within one set and across visits. No deduplication or minimum color-distance requirement is applied, and there is no promise that every click produces a numerically unique set. Randomness here provides variety rather than a guarantee of visual difference.\n\nThe five independent draws may cluster in similar colors, include no usable neutral, or offer inadequate contrast for a foreground/background pair. They are not automatically coordinated just because they appear together. Compare individual candidates against your actual layout before adopting a whole set. If you need a specific relationship to one anchor, a harmony generator answers that requirement more directly than repeatedly generating unconstrained colors. If you need a known contrast ratio, measure it using the copied HEX pair.\n\nBecause there is no seed field or stored history, preserve a set outside the tool before pressing Generate random palette again. Copy each of its five values if the combination matters; copying one swatch does not copy the others. The page does not generate a shareable palette identifier, export a theme file or select a daily palette. Its first swatches appear when generation initializes; if that group has no useful candidate, Generate random palette replaces it without requiring another page visit or changing an input. A reroll can happen to resemble an earlier set, so judging variation by eye alone is not a reliable test of the random method.",
    howTo: [
      { step: "Wait for the initial five swatches to populate after the page initializes." },
      { step: "Press Generate random palette whenever you want to replace all five RGB draws." },
      { step: "Use Copy on each color worth retaining before the next press; there is no previous-set recall." },
    ],
    whenToUse:
      "Use independent draws when you want unstructured starting colors. {{analogous-palette-generator|Analogous Palette Generator}} instead follows a fixed relationship to one anchor; {{contrast-checker|Contrast Checker}} checks whether a selected random pair can serve as text and background.",
    faqs: [
      {
        q: "Does Random Palette Generator use HSL or RGB sampling?",
        a: "The current randomHex helper calls Culori random() with its default RGB mode. Its three RGB channel draws are then formatted as HEX.",
      },
      {
        q: "Can a random palette contain the same HEX twice?",
        a: "The implementation allows duplicates, and different floating-point draws can round to identical RGB bytes.",
      },
      {
        q: "How can I reproduce the black-white-red-green-blue example?",
        a: "That example uses controlled channel draws when checking the actual functions. The interface has no seed or channel-input controls, so an ordinary press cannot request it.",
      },
      {
        q: "Does copying one random swatch preserve the entire set?",
        a: "Copy transfers that swatch’s HEX only. Save all five separately if you want the complete set before pressing Generate random palette again.",
      },
    ],
  },

  "palette-locker": {
    keywords: [
      "palette locker",
      "shuffle a palette",
      "lock colors and shuffle",
      "palette order",
    ],
    intro:
      "The palette locker is an editable five-colour list with one action: shuffle. It reorders the palette so a familiar set is seen in a new sequence — the name promises more than the page does.",
    content:
      "The palette locker is a small workbench with an honest limitation worth stating first: despite a name that suggests you can lock colors and shuffle the rest, the page does not hold anything. What it provides is an editable palette — five rows, each with a colour field and a remove button, plus an add button that appends a fresh random colour — and a single shuffle action that reorders the rows.\n\nThat is still useful, because order is a design decision that is easy to stop noticing. A palette sorted by hue reads as a ramp; the same five values in a shuffled order can suggest a different hierarchy, and seeing the set out of sequence is often what surfaces the two colours that were doing the same job.\n\nOrder also changes what a palette communicates. Sorted by hue, five colours read as a spectrum and invite comparison between neighbours; shuffled, the same values read as a set and the eye picks out the outlier. Shuffle a palette a few times and whichever colour keeps drawing attention is usually the one that should become the accent, which is a cheap way to let the palette make the decision. Where the arrangement has to be defended rather than noticed, sort for palette order instead of shuffling: a rule a reader can follow is worth more than a fresh sequence in a template or a style guide.\n\n- Each row is independently editable: change a value with the colour field or remove the row entirely.\n- Add color appends a new slot seeded with a random colour, so a palette can grow past five.\n- Shuffle reorders the existing values; it never changes or invents a colour.\n- Nothing persists between visits: the page returns to its default set on reload.\n\nThe shuffle is worth understanding precisely, because the implementation is a comparator sort rather than a card shuffle. Each comparison returns a random sign, which randomises the sequence but not uniformly: the outcome is biased towards its starting order, so some colours can remain near where they began. Nothing breaks — the palette is still reordered — but if the goal is a clean random permutation, a Fisher–Yates shuffle is the stronger tool, and this one is best used for a fresh look rather than for statistical exercise.\n\n- No lock or freeze control exists, so a colour cannot be pinned while the others move.\n- No undo: removing a row or editing a value is immediate and unrecoverable in the page.\n- No ordering by any property — the sorter is where hue, lightness and chroma ordering live.\n- No export: the confirmed palette has to be copied out value by value.\n\nUse it as a working palette on screen while you decide what the set actually is. Where a real lock-and-reroll loop is needed, hold the keepers elsewhere — a second tab of this page, or an imported palette of values you have already approved — and roll the rest against that fixed list. Where the goal is a defensible order rather than a new one, sort by hue or lightness instead of shuffling; a legend and a swatch sheet both want a rule, not a roll.",
    howTo: [
      { step: "Edit the rows to the palette you are working on, or press Add color to extend the list." },
      { step: "Press shuffle to see the same values in a new order and notice what the original order was hiding." },
      { step: "Copy out the values you want to keep; nothing is saved between visits." },
      { step: "Sort rather than shuffle once the palette needs an order that a reader can follow." },
    ],
    whenToUse:
      "Use this when a palette feels settled but its order may not be. The {{palette-sorter|palette sorter}} gives the set a defensible order by hue, lightness or chroma, the {{random-palette-generator|random palette generator}} is where the raw colours come from, and the {{palette-comparison|palette comparison}} tool is the better way to judge two arrangements side by side.",
    faqs: [
      {
        q: "Can I lock a colour and shuffle the others?",
        a: "No. The page has no lock control, so a colour cannot be pinned while the rest move. Keep a fixed list elsewhere and roll a second working copy against it.",
      },
      {
        q: "Does shuffle change the colours?",
        a: "Never. It only reorders the rows, so the palette contains exactly the values you put in, in a different sequence.",
      },
      {
        q: "Is the shuffle order truly random?",
        a: "It is randomised by a comparator sort rather than a uniform shuffle, so the result leans towards the starting order. Treat it as a fresh look rather than as a random permutation.",
      },
      {
        q: "Is my palette saved when I leave the page?",
        a: "No. Nothing persists, and the page returns to its default five colours on the next visit. Copy the values out before navigating away.",
      },
      {
        q: "What is the difference between shuffling and sorting a palette?",
        a: "Shuffling gives a new sequence with no rule behind it; sorting applies one — by hue, lightness or chroma. A reader can follow a sort; a shuffle is a fresh perspective for you.",
      },
    ],
  },

  "single-color-to-full-palette": {
    keywords: [
      "single color to full palette",
      "palette from one color",
      "hue band",
      "five swatch family",
    ],
    intro:
      "The single color to full palette tool spreads one colour across a sixty-degree hue band, returning five swatches at fifteen-degree steps with your base in the middle.",
    content:
      "One colour in, five colours out, and the shape of the spread is the whole story. The single color to full palette tool derives its set by rotating hue only: the strip runs from thirty degrees below your base to thirty above, in steps of fifteen, with the base itself occupying the middle slot. Nothing else about the colour changes — the derived swatches keep the base's lightness and chroma, so the five read as one family at one weight rather than as a ramp.\n\n- The five slots are the hues at -30°, -15°, the base, +15° and +30°, in that order.\n- Rotation happens in OKLCH, so the fifteen-degree steps are perceptually even rather than even only on paper.\n- Hue wraps through the full circle, which keeps bases near the ends of the wheel from clipping.\n- Lightness and chroma are inherited, and the derivation is deterministic for a given base.\n\nIt is a hue band rather than a tonal ladder, so this five swatch family shares a single weight — that is both its appeal and its main constraint. The name promises a full palette; what it delivers is a family, and knowing which of the two you need is the difference between a finished strip and one that still has work to do.\n\nA sixty-degree span is the classic analogous zone, and that is what this page is: a palette from one color that stays inside a single neighbourhood of the wheel. It is not a lightness ladder. That distinction matters, because the two produce very different palettes from the same base — a lightness ladder varies how light or dark a single hue is, while this tool varies the hue while holding the tonal weight constant. If your goal for the palette was depth (light surfaces, dark text, states in between), a shade or tint tool built on the same base is the one that will deliver it.\n\nThe results are best judged at the size they will be used. Fifteen degrees apart at one lightness is a subtle difference by design, and on small chips some of the five can be indistinguishable; on large surfaces the same five separate clearly. That is not a bug in the maths, it is the nature of a narrow band, and it is why the strip works well for atmospheric surfaces and poorly for tiny colour-coded dots.\n\n- Only five slots, all fixed: there is no count control and no way to widen the band.\n- No tonal variation: every swatch sits at the base's lightness and chroma, so there is nothing here for a surface, a border or a text colour.\n- No ordering or sorting, and no contrast reading of any kind.\n- No alpha handling, so translucent and solid steps are not part of the output.\n\nUse it when the base colour is already right and the palette simply needs company: a hero surface with two neighbours, a card background and its hover, a chart that steps gently through one family. Pair it with a tonal tool for anything that has to hold text, and use the analogous generator when you want the same idea structured as a rule rather than as a band you configure yourself.",
    howTo: [
      { step: "Set the base colour with the picker field." },
      { step: "Read the five swatches: two hues below the base, the base in the middle, two above." },
      { step: "Copy the hex values you want, remembering that all five share one tonal weight." },
      { step: "Add depth from a shade or tint tool if the palette has to carry surfaces or text." },
    ],
    whenToUse:
      "Use this when one anchor colour needs a small, subtle family around it. The {{analogous-palette-generator|analogous generator}} builds the same neighbourhood as a fixed three-hue rule, the {{color-tints-generator|tints generator}} and its shade counterparts supply the tonal depth this band deliberately lacks, and the {{palette-sorter|palette sorter}} orders the family once it is chosen.",
    faqs: [
      {
        q: "Is this a lightness ladder?",
        a: "No. Lightness and chroma stay with the base; only hue moves, at fifteen-degree steps across a sixty-degree band. Depth has to come from a shade or tint tool.",
      },
      {
        q: "Why do some of the five look identical?",
        a: "Because a narrow hue band at one lightness produces subtle differences. They separate on large surfaces and disappear on small ones, which is a property of the band rather than of the tool.",
      },
      {
        q: "Can I choose how wide the band is?",
        a: "Not on this page — the span is fixed at plus and minus thirty degrees. Wider hue variety comes from the harmony generators, which move in much larger steps.",
      },
      {
        q: "Does the base stay in the palette?",
        a: "Yes, in the middle slot. That makes the tool useful for extending a brand colour without changing it, because the anchor is always present in the strip.",
      },
      {
        q: "Will these five work as text and background pairs?",
        a: "Not on their own. Every swatch shares one tonal weight, so pairs of them have little contrast. Bring in a tonal step before using any of them for text.",
      },
    ],
  },

  "5-color-palette-generator": {
    keywords: [
      "5 color palette generator",
      "five color palette",
      "harmony rule count",
      "monochromatic five",
    ],
    intro:
      "The 5 color palette generator opens the base-plus-harmony workbench at a five-slot brief, and the honest detail is that only one of its six rules actually returns five colours.",
    content:
      "Most real palettes are small — four to six slots covering a surface, a couple of accents and a text colour — so a five-slot brief is common. This page answers it with the domain's standard workbench: one base colour, one harmony rule, and a strip of swatches whose length the rule decides. The rules available are the six this family always offers, and their counts are fixed, which is the fact worth knowing before starting: only the monochromatic rule delivers a five color palette, because it is the only one that varies lightness instead of hue.\n\nStarting from the count rather than from the rule is how this page earns its keep. Ask which of the six covers the brief, then check its harmony rule count before touching the base: the 5 color palette generator reaches five slots only through the monochromatic five, whose lightness steps of 0.15 and 0.30 sit either side of the base. A brief that asks for a vibrant five usually means five hues, which none of these rules produces, and knowing that in advance turns a mismatch into a decision instead of a surprise.\n\n- Complementary — the base and its opposite, two swatches.\n- Analogous — the neighbours thirty degrees either side, three swatches.\n- Triadic — a hundred and twenty degrees apart, three swatches.\n- Split-complementary — a hundred and fifty and two hundred and ten degrees, three swatches.\n- Tetradic — ninety degrees apart, four swatches.\n- Monochromatic — the base's own hue at lightness steps of -0.30, -0.15, 0, +0.15 and +0.30, clamped at the ends: five swatches.\n\nAll of the hue rules work in OKLCH and move hue alone, so their swatches keep the base's lightness and chroma; the monochromatic rule is the one that keeps hue and moves lightness. That difference is why \"five colours\" and \"a harmonious five\" are not the same request: the hue rules give you a family of related hues at one weight, while monochromatic gives you a single hue across five weights that can carry surfaces and states.\n\n- No slot count control. The harmony rule is the specification, and five is the ceiling rather than a setting.\n- The four hue rules return fewer than five, so the page cannot fill the brief by itself for those rules.\n- No neutrals and no text colour: nothing in the output is chosen for readability.\n- No ordering, no export and no alpha handling.\n\nReach for monochromatic when the brief is genuinely five slots and the palette should carry surfaces as well as accents — its five lightness steps map onto backgrounds, borders and text in a way a hue family cannot. Reach for a hue rule when the five colours are five things rather than five levels, and plan to complete the set with a neutral and a text colour from the tonal tools. Either way, record which rule produced the strip: two rules can land close together, and the rule is the part that makes the palette reproducible after the fact, when two sets sit side by side in a review and only one of them matches the brief.",
    howTo: [
      { step: "Set the base colour with the picker field." },
      { step: "Choose a harmony rule from the dropdown; the strip changes length to match the rule." },
      { step: "Pick monochromatic if the brief needs five swatches rather than a hue family." },
      { step: "Complete the palette with a neutral and a text colour from the tonal tools before shipping it." },
    ],
    whenToUse:
      "Use this when a brief specifies five slots and the harmony is still open. The {{8-color-palette-generator|8 color palette generator}} and the {{10-color-palette-generator|10 color palette generator}} are the same workbench for larger briefs, the {{color-shades-generator|shades generator}} extends any of these sets into a tonal ladder, and the {{contrast-checker|contrast checker}} is the check before the palette carries text.",
    faqs: [
      {
        q: "Does every rule return five colours?",
        a: "No. Complementary returns two; analogous, triadic and split-complementary return three; tetradic returns four; and only monochromatic returns five, by varying lightness instead of hue.",
      },
      {
        q: "So how do I get exactly five colours for my brief?",
        a: "Pick monochromatic, or choose a hue rule for the hue structure and add a neutral plus a text colour from the tonal tools. The page will not pad a set to a requested count.",
      },
      {
        q: "Which rule is best for a UI palette?",
        a: "Monochromatic, usually. Five lightness steps of one hue map onto surfaces, borders and text; a hue family does not, because every member sits at the same weight.",
      },
      {
        q: "Can I request a different number of slots?",
        a: "No. The rule fixes the count, and five is the maximum this workbench produces. Larger briefs go to the eight and ten colour pages, which run the same engine.",
      },
      {
        q: "Does the page check contrast for the set?",
        a: "It does not. Nothing in the output is measured for readability, so send any pair that carries text through the contrast checker before it ships.",
      },
    ],
  },

  "8-color-palette-generator": {
    keywords: [
      "8 color palette generator",
      "eight color palette",
      "layer a palette",
      "neutrals and accents",
    ],
    intro:
      "The 8 color palette generator takes a base colour and a harmony rule from the shared workbench, which means it hands you hue anchors for an eight-slot brief rather than eight swatches.",
    content:
      "Eight slots is where a palette stops being a set of colours and starts being a system: a couple of hue families, several neutrals, and states layered on top. The 8 color palette generator approaches that from the only direction this family knows — one base colour plus one harmony rule — and its ceiling is five swatches, because that is what the rules produce. Understanding the gap is the useful part of the page: the harmony strip supplies the hue anchors, and the remaining slots are a layering job rather than a generation one.\n\nThe six rules and their counts are fixed. Complementary returns two swatches, analogous three, triadic three, split-complementary three, tetradic four, and monochromatic five lightness steps of the base hue. The four hue rules hold lightness and chroma steady while moving hue, so they describe families; the monochromatic rule holds hue and moves lightness, so it describes levels.\n\nThinking in layers rather than in colours is what makes an eight color palette generator unnecessary as a generator and useful as an anchor source: layer a palette by deciding first how many neutrals and accents it needs, then filling the hue slots from the swatches this page returns. Two hue families, three or four neutrals and one accent is a shape that holds together at eight slots far more often than eight hues ever will.\n\n- Hue anchors: use a hue rule and treat its swatches as the family heads of the eight-slot system.\n- Tonal layers: extend each anchor with the shade and tint tools to get surfaces, borders and hover states at the same hue.\n- Neutrals: pull a low-chroma version of the base hue rather than a pure grey, so the eight slots feel related even where they are quiet.\n- States: derive hover and active variants from one of the tonal steps instead of inventing a new colour.\n\nThe reason an eight-slot palette usually fails is not a shortage of colours but a shortage of hierarchy. Eight equally saturated hues read as noise; eight slots that include two hue families, three or four neutrals and one accent read as a design. That is why this page is more useful as an anchor generator than as a finished palette: it gives you the two or three colours that carry identity, and the layering work supplies the rest.\n\n- It cannot return eight colours. Five is the maximum, and only monochromatic reaches it.\n- No neutrals, no text colour and no state variants are generated anywhere on the page.\n- No ordering, no export, no contrast readings.\n- No persistence: the strip is rebuilt from the current base and rule on each visit.\n\nUse it when the brief names eight slots and you need the hue decisions made quickly: pick the family heads here, then build the ladder from them with the tonal tools, and place the neutral where the layout needs a surface rather than where the wheel suggests one. Check the pairs that carry text as you go, because a system's readability is decided by its quietest slots rather than its loudest.",
    howTo: [
      { step: "Set the base colour and choose the harmony rule whose hue family suits the product." },
      { step: "Treat the returned swatches as the anchors of the eight-slot system rather than as the whole palette." },
      { step: "Extend each anchor into light and dark steps with the shade and tint tools." },
      { step: "Add a low-chroma neutral derived from the base hue, then check every text pair before shipping." },
    ],
    whenToUse:
      "Use this when a brief names eight slots and the hue decisions have to be made first. The {{5-color-palette-generator|5 color palette generator}} and the {{10-color-palette-generator|10 color palette generator}} are the same workbench at other briefs, the {{color-shades-generator|shades generator}} and the {{color-tints-generator|tints generator}} supply the layers an eight-slot system needs, and the {{palette-balance-analyzer|palette balance analyzer}} checks whether the finished set is weighted sensibly.",
    faqs: [
      {
        q: "Does this page return eight colours?",
        a: "No. The harmony rules produce between two and five swatches, so eight is a brief the page cannot fill on its own. It supplies hue anchors for a larger system.",
      },
      {
        q: "What belongs in the remaining slots of an eight-colour palette?",
        a: "Usually three or four neutrals, one or two tonal steps per hue anchor and a state variant. Those come from the shade, tint and tone tools rather than from a harmony rule.",
      },
      {
        q: "Should the neutrals be pure grey?",
        a: "A low-chroma version of a hue already in the palette usually looks more coherent than pure grey, because it carries a trace of the family into the quiet parts of the interface.",
      },
      {
        q: "Why do eight-hue palettes so often look chaotic?",
        a: "Because hierarchy collapses when every slot competes. Systems keep identity colours to two or three and let neutrals and tonal steps occupy the rest.",
      },
      {
        q: "Can I save the set from this page?",
        a: "No. Nothing persists, and the strip is rebuilt from the base and rule each visit. Copy the anchors before moving to the tonal tools.",
      },
    ],
  },

  "10-color-palette-generator": {
    keywords: [
      "10-color palette generator",
      "harmony palette generator",
      "palette from a base color",
      "analogous and triadic palettes",
    ],
    intro:
      "The 10-color palette generator turns one base color and one harmony rule into a small related set of swatches. It returns between two and five colors — the rule fixes the count rather than a setting — each shown with its hex value.",
    content:
      "The 10-color palette generator is a harmony palette generator: you set one base color, choose one harmony rule, and the whole set derives from that single pair of inputs. Nothing in the result is random, so the same two inputs always return the same swatches, and your base color is always one of them. The rule alone decides how many colors come back, and every rule reads from that same base, so the set stays recognisably one family.\n\n- Complementary — one hue 180° from the base (2 colors).\n- Analogous — the base plus ±30° either side (3 colors).\n- Triadic — 120° and 240° from the base (3 colors).\n- Split-complementary — 150° and 210° from the base (3 colors).\n- Tetradic — 90°, 180° and 270° from the base (4 colors).\n- Monochromatic — no hue rotation; lightness steps of ±0.15 and ±0.30 from the base, clamped at the ends (5 colors).\n\nThe rotation happens in OKLCH, and hue is the only coordinate that moves: lightness and chroma are read from the base, so every derived swatch is as light and as saturated as the color you set, and the strip holds together because the values differ by hue rather than by weight — that is what makes a palette from a base color coherent. Because OKLCH is perceptually even, the rotated hues land where the eye expects them rather than where a naive RGB turn would drop them. Because the maths is fixed, the same base and rule reproduce the same set on any device. Your base is always present in the strip: first for complementary, triadic, tetradic and split-complementary, and in the middle for analogous and monochromatic.\n\n- There is no count control. The harmony rule is the only thing that sets how many colors appear, and five is the maximum, so the tool cannot return eight or ten however its name reads.\n- No contrast check. It gives no text-safety reading, so any derived pair that carries text has to be verified elsewhere before it ships.\n- No ordering. The swatches arrive in derivation order and are never sorted, so a set can easily hold two colors too close to tell apart.\n\nPick the rule by how many colors the job needs rather than by taste. Two suit an accent and its companion; three suit a small chart series or badge set, and both triadic and split-complementary deliver three evenly separated hues. Four or five come from tetradic and monochromatic, the two rules built for that many values. Where the relationship is already decided, a single-rule finder gets to the answer in one step; this page is for choosing between the rules.\n\nBecause the 10-color palette generator draws everything from one base and one rule, changing either input regenerates the whole set — useful while a brand color is fixed and the palette around it is still open: hold the base, try analogous and triadic palettes until the strip behaves the way the layout needs, then copy the hex values worth keeping. Where a lighter variant of one hue is wanted instead of a second hue, a lightness ladder is the better derivation. Note which rule produced a set, since two rules can land close together and the record is what makes the derivation reproducible later.",
    howTo: [
      { step: "Set the base color with the picker or by typing a hex value into the field." },
      { step: "Choose a harmony rule from the dropdown — complementary, analogous, triadic, tetradic, split-complementary or monochromatic." },
      { step: "Read the swatch strip: the rule decides how many colors appear and which hues they are." },
      { step: "Copy the hex value from any swatch you want to keep." },
    ],
    whenToUse:
      "Use this when one fixed base color has to produce a small related set and you want to compare rules side by side: an accent pair, a three-color chart series, a badge set. The single-rule finders — {{complementary-palette-generator|complementary}}, {{analogous-palette-generator|analogous}}, {{triadic-palette-generator|triadic}}, {{tetradic-palette-generator|tetradic}}, {{split-complementary-palette-generator|split-complementary}} and {{monochromatic-palette-generator|monochromatic}} — run the same derivations one rule at a time, which is easier once the relationship is already decided. The {{5-color-palette-generator|5-color}} and {{8-color-palette-generator|8-color}} palette generators open the identical base-plus-harmony workbench at a fixed count, which suits a brief that starts from a target size rather than from a harmony.\n\nUse the {{contrast-checker|contrast checker}} before shipping any derived pair that carries text, and the {{palette-sorter|palette sorters}} when the strip needs an order. For a subtler set that stays inside one neighbourhood of the wheel, the {{single-color-to-full-palette|single-color-to-full-palette tool}} spreads the same base across a sixty-degree band at fixed lightness.",
    faqs: [
      {
        q: "How many colors does it return, and what decides the count?",
        a: "Two to five. The harmony rule sets it: two for complementary, three for analogous, triadic and split-complementary, four for tetradic, five for monochromatic. A specific count cannot be requested.",
      },
      {
        q: "Why is it called the 10-color palette generator if it returns at most five?",
        a: "The name comes from the page slug rather than from the output. The tool cannot return eight or ten colors, so treat the title as a page name and the harmony rule as the specification.",
      },
      {
        q: "Does it change lightness or saturation, or only hue?",
        a: "For every rule except monochromatic it changes only hue: rotations run in OKLCH with the base's lightness and chroma preserved, so the derived swatches match the base's weight. Monochromatic varies lightness instead, in steps of 0.15.",
      },
      {
        q: "Does the tool check contrast or order the swatches?",
        a: "No. It performs no contrast check, no text-safety reading and no sorting, so a derived set can hold two colors too close to distinguish. Run the pair through the contrast checker, and use the palette sorters when the strip needs an order.",
      },
      {
        q: "Can I copy the palette into CSS all at once?",
        a: "Not in this view — each swatch copies its own hex value. When a whole set has to reach code, the palette exporters in this category produce a ready-to-paste block for CSS, Tailwind or design tokens.",
      },
    ],
  },

  "pastel-palette-generator": {
    privacy: "Pastel draws and the current swatch list stay in this component’s page state. There is no saved-palette operation; Copy places one HEX result on the clipboard.",
    keywords: [
      "pastel palette generator",
    ],
    intro:
      "The pastel palette generator draws five random hue angles at fixed OKLCH lightness and chroma. Generate pastel palette replaces the set, with a Copy button on each HEX swatch.",
    content:
      "The pastel palette generator makes five independent hue choices while requesting lightness 0.88 and chroma 0.08 for every color. Those settings favor pale, relatively low-chroma results. The word pastel describes this numerical recipe rather than a collection sampled from an illustration, an image or a named brand. The generator has no base-color input, so a particular brand HEX cannot be used to constrain its hues.\n\nWait for the first five swatches to populate after the page initializes. Press Generate pastel palette to replace them all. Each swatch shows a HEX label and Copy control. There is no combined CSS block, palette-size setting or per-swatch lock. If one color is useful, copy it before generating again: the next press replaces every slot, and the component has no previous-palette recall.\n\nThe actual random variable is an integer hue h calculated as floor(Math.random() times 360). Each draw can select an angle from 0 through 359 degrees. The tool then formats OKLCH(0.88, 0.08, h) as sRGB HEX. It does not choose HSL saturation or lightness, and it does not use a harmony rule to space the five hues. Two draws may choose the same integer angle, so repeated swatches are possible even within a single palette.\n\nWorked example: a controlled run of the tool’s own generator with hue draws 0, 90, 180, 270 and 359 degrees returns #FFC2D5, #ECD69B, #9CE9D9, #C3D6FF and #FFC2D6. These values were checked by executing the generator with controlled random inputs. They illustrate the conversion path; the interface has no seed or angle entry that requests this exact set. A normal press chooses its own five random angles.\n\nNotice that the 0-degree and 359-degree example colors are very close. Hue wraps at 360 degrees, so those requests sit only one degree apart around the circle. Independent randomness supplies no minimum separation. Even different requested angles can produce visually similar pale colors, and conversion rounds channels to eight-bit RGB bytes. A five-position result should not be read as a promise of five strongly distinguishable chart categories.\n\nHEX output also limits the colors to sRGB. A requested OKLCH color that falls outside that gamut has channels clipped during formatting; fixed requested lightness and chroma therefore need not remain identical when measured from the final HEX strings. This page has no clipping indicator, gamut selector or wide-gamut CSS output. Judge and record the HEX swatches actually shown rather than assuming the intermediate coordinates are preserved perfectly.\n\nThe pale recipe does not include an intentional dark text companion. It also does not test contrast against white, black or another generated swatch. Before assigning a color to a button, label or background, measure the intended foreground/background pair using the copied values. There is no alpha control, image recoloring or automatic theme-role assignment. If you need a softer version of a specific existing color, start from that color in a lightness tool instead of repeatedly rolling unrelated hues here.",
    howTo: [
      { step: "Let the initial five pastel swatches appear." },
      { step: "Select Generate pastel palette to draw a new set of integer hue angles." },
      { step: "Use a swatch’s Copy button before another generation replaces the colors." },
    ],
    whenToUse:
      "For random pale candidates, use this fixed recipe. {{color-tints-generator|Color Tints Generator}} works from a supplied base, while {{contrast-checker|Contrast Checker}} measures a selected pastel against its intended text color.",
    faqs: [
      {
        q: "What hue range does the pastel button draw from?",
        a: "It draws integer OKLCH hue angles from 0 through 359 degrees, independently for each of the five swatches.",
      },
      {
        q: "Can a pastel roll repeat a hue within the same set?",
        a: "The generator does not reject duplicates or nearby angles. Five independent draws can repeat an angle or produce colors that look almost identical.",
      },
      {
        q: "Can I enter a brand HEX into this pastel generator?",
        a: "This page has no color input. Its lightness and chroma are fixed, and the five hue angles come from random draws.",
      },
      {
        q: "Why is the pastel example not reproducible with a seed control?",
        a: "The worked example controls random inputs while running the source function. The page itself exposes only Generate pastel palette and individual Copy buttons.",
      },
    ],
  },

  "neon-palette-generator": {
    privacy: "Neon Palette Generator keeps its current random colors in memory and does not save a roll history. A swatch’s Copy control writes its HEX value to the clipboard.",
    keywords: [
      "neon palette generator",
    ],
    intro:
      "Generate neon palette requests five high-chroma OKLCH colors with random integer hues. The swatches show their sRGB HEX conversions, which can differ in intensity after clipping.",
    content:
      "The neon palette generator explores a high-chroma color recipe rather than simulating a physical light source. It requests OKLCH lightness 0.75 and chroma 0.30 at five independently chosen hue angles. The displayed colors are ordinary six-digit HEX values. They do not include a glow effect, animation, blur, fluorescent-ink specification or extra brightness beyond what the resulting screen colors provide.\n\nGenerate neon palette is the main control. An initial set appears after client initialization, and every press replaces the entire five-swatch group. Copy on a swatch transfers that color’s HEX string. There is no background control in this generator, no individual reroll, and no field for entering an anchor color. Previewing an accent against your chosen background requires taking the copied value into that separate context.\n\nFor each slot, the code multiplies Math.random() by 360 and floors it to an integer angle between 0 and 359. It converts OKLCH(0.75, 0.30, h) to sRGB HEX. All five share those requested lightness and chroma settings, but the hue choices have no complementary, analogous or other spacing constraint. Repeated or adjacent hues are allowed. This is an OKLCH construction, not an HSL saturation preset.\n\nWorked example: executing the actual generator with controlled hue selections of 0, 90, 180, 270 and 359 degrees produces #FF12A6, #F69900, #00E3B5, #6B90FF and #FF14AA. The normal interface cannot request those angles or replay this example from a seed; it is a checked illustration of the function’s inputs and outputs. The nearly matching first and last values also show how angles near the wraparound can yield very similar swatches.\n\nChroma 0.30 is outside the available sRGB range for many lightness/hue combinations. The conversion clips RGB channels into the valid interval before formatting HEX. Some example colors therefore have a channel at 00 or FF, and their final measured lightness, chroma and hue need not equal the requested OKLCH coordinates. The page provides no out-of-gamut flag, option to lower chroma uniformly or alternative OKLCH CSS string. Use the final HEX when reproducing a color elsewhere.\n\nThe set is not guaranteed to work as five text colors. High chroma does not determine contrast against a specific surface, and a vivid-looking accent can still fail a readability check. Test the exact foreground/background pair you intend to use, including any opacity or blending applied later. The generator does not choose a dark background for you or restrict the output to colors that pass against black. It also does not simulate color-vision differences.\n\nIf you need only one accent, copy the useful swatch and disregard the rest; the tool does not require using the group together. Save any combination you want before the next press because no undo or stored history exists here. The count remains five, with no token names or combined export block. For a pale direction instead of this saturated request, choose a different recipe rather than expecting repeated neon rolls to lower their chroma or lightness settings.",
    howTo: [
      { step: "Wait for the first neon HEX swatches to load." },
      { step: "Press Generate neon palette to replace all five hue selections." },
      { step: "Copy a candidate and test it against the background on which you will use it." },
    ],
    whenToUse:
      "Use this generator to explore saturated candidates. {{pastel-palette-generator|Pastel Palette Generator}} requests a paler recipe; {{dark-mode-palette-generator|Dark Mode Palette Generator}} offers separate dark surface candidates rather than modifying these neon swatches.",
    faqs: [
      {
        q: "Does the neon generator add a glow around the colors?",
        a: "Its output is a set of solid HEX swatches. Glow, blur and lighting effects are not generated.",
      },
      {
        q: "Why can neon swatches have different measured chroma?",
        a: "The requests all use OKLCH chroma 0.30, but many exceed sRGB. RGB channel clipping can change the final measured chroma differently for each hue.",
      },
      {
        q: "Does Generate neon palette guarantee contrast against black?",
        a: "The code applies no contrast filter against black or any other background. Check the copied color in its intended pairing.",
      },
      {
        q: "Can I reroll just the weakest neon swatch?",
        a: "The button replaces all five slots together. There is no lock or per-color generation control.",
      },
    ],
  },

  "earth-tone-palette-generator": {
    privacy: "Earth’s working palette is generated in this page and is not saved by the component. Copying the CSS block or a swatch puts that selected text on your clipboard.",
    keywords: [
      "earth tone palette generator",
    ],
    intro:
      "Earth Tone Palette Generator uses five preset OKLCH hue directions and varies their chroma. Regenerate updates the swatches and the matching CSS custom properties.",
    content:
      "The earth tone palette generator builds a five-color set from a preset rather than extracting colors from soil, stone or a photograph. The selected route uses the Earth preset’s hues 30, 50, 80, 20 and 10 degrees in that order. Requested lightness rises from 0.35 at the first position to 0.65 at the fifth. Each position gets an independently drawn chroma between 0.06 and 0.14.\n\nThe page exposes Regenerate, five swatches with individual Copy buttons, and a CSS block with another Copy action. This route contains only one preset, so the shared component does not show a Preset dropdown here. There is no base-color field or image upload. Regenerate changes the random chroma draws; it does not reorder the hues or change the lightness endpoints. The first palette appears after the component initializes.\n\nThe method calculates position i’s lightness as 0.35 plus 0.30 times i divided by 4, for i from 0 through 4. The resulting requested levels are 0.35, 0.425, 0.50, 0.575 and 0.65. Its chroma calculation is 0.06 plus 0.08 times a random draw. Combining that value with the position’s fixed hue yields an OKLCH color, which is converted to sRGB HEX. Neither HSL lightness nor RGB channel interpolation defines this ramp.\n\nWorked example: with each random chroma draw controlled to 0.5, the actual buildPalette function requests chroma 0.10 and returns #652118, #783B12, #815C0A, #AC5F60 and #C47581. The CSS block starts with --color-1: #652118; and ends with --color-5: #C47581;. These values were checked using the Earth preset supplied by the registry’s imported presets module. A normal Regenerate press need not recreate this controlled example.\n\nThe CSS output contains five custom-property declarations, one per line, without a surrounding :root selector. Paste them inside the selector where you want the variables defined; declarations alone are not a complete stylesheet rule. The output does not assign names such as background, warning or text. The positional names remain --color-1 through --color-5 even when you regenerate, so replacing the block changes the colors used by any elements referencing those names.\n\nConversion to HEX can clip an out-of-sRGB OKLCH request. Final measured coordinates can differ from the requested ramp, and perceived warmth is not a numeric hue-name guarantee. In particular, the lighter slots can appear pinkish rather than like a literal brown material. There is no color-name classifier, print profile or promise that the set matches natural objects. Treat the Earth label as the recipe’s theme and inspect the actual swatches.\n\nThe component does not check contrast, supply text-role recommendations or ensure five distinct colors. Use the exact HEX pair when testing a label on a generated surface. There is no seed field, stored palette, lock toggle or undo after Regenerate. Preserve a useful roll by copying its CSS block or selected swatches before trying again. If you need a family derived from a particular existing brown, use a base-color tool instead; this preset cannot be anchored to a supplied HEX.",
    howTo: [
      { step: "Open the Earth route and inspect the five generated swatches." },
      { step: "Use Regenerate to redraw chroma while keeping the hue sequence and lightness ladder." },
      { step: "Copy one HEX swatch or the CSS declarations, placing those declarations inside your own selector." },
    ],
    whenToUse:
      "Choose Earth for this fixed warm hue recipe. {{forest-nature-palette-generator|Forest & Nature Palette Generator}} uses another preset; {{monochromatic-palette-generator|Monochromatic Palette Generator}} derives lightness variations from a specific base instead.",
    faqs: [
      {
        q: "What does Regenerate change in the Earth preset?",
        a: "It draws a new chroma for each slot within 0.06 to 0.14. The hue order and requested lightness levels remain fixed.",
      },
      {
        q: "Why can the light Earth swatches look pink?",
        a: "The final slots use hues 20 and 10 at higher requested lightness. The Earth name does not constrain the results to named browns.",
      },
      {
        q: "Is the Earth CSS block ready as a standalone stylesheet?",
        a: "It contains declarations --color-1 through --color-5 without a selector. Place the block inside :root or another appropriate CSS rule.",
      },
      {
        q: "Can Earth Tone Palette Generator derive a set from my brown HEX?",
        a: "This page exposes a fixed preset and Regenerate. It has no input for a chosen base color.",
      },
    ],
  },

  "daily-color-palette-generator": {
    keywords: [
      "daily color palette generator",
      "palette of the day",
      "random palette roll",
      "fresh palette",
    ],
    intro:
      "The daily color palette generator frames a fresh five-colour roll as a palette of the day, though the implementation is the same unseeded random roll used by the random palette page.",
    content:
      "A palette of the day is a pleasant ritual: open the page, meet five colours you did not choose, and see whether anything in them is useful. The daily color palette generator provides the ritual and not much more. Behind the page-length framing there is a single unseeded random roll — five independent hex values, generated when the page loads and re-rolled by one button — so nothing about the output is tied to the calendar. Reload twice in a minute and you will meet two different palettes.\n\n- Five swatches per roll, each drawn independently with no harmony rule.\n- One roll on load, and a complete re-roll on each press of the button.\n- No date, no seed and no history: the page has no memory of yesterday's set and cannot return to it.\n- The output is plain hex values, ready to copy into anything else.\n\nTelling the truth about that matters because the day-based framing quietly promises reproducibility — the idea that a palette belongs to a date and can be looked up again. It cannot. A genuinely daily palette needs a stored value: choose the roll you liked, copy the values into an imported palette or a note, and the day's palette becomes something you own rather than something the page remembers. The same trick turns a set of rolls into a proper series, which is what most people actually want from a daily habit.\n\n- The name suggests a schedule the page does not keep; there is no difference between this page and the random palette page in what it produces.\n- Nothing is reproducible: no seed, no history, no way to re-open the same set.\n- No register control, so rolls land wherever uniform randomness lands — often in muted mid-tones.\n- No contrast or readability check, and no neutral is guaranteed in a roll.\n\nIf the ritual is what you are after, the frictionless version is to keep the list rather than expecting the page to remember. Take one random palette roll, copy the values that interest you, and let a collection grow; a fresh palette every day then belongs to you, and the page stays what it is — a source of unexpected colours with no memory at all. The same advice covers the reverse case too: when a brief needs a palette that can be regenerated from a decision, choose a tool that derives from an input rather than one that rolls dice.\n\nTreat it as a low-friction way to collect colours you would not have picked. Keep a file of the rolls worth keeping, curate later rather than at the moment of rolling, and use the tonal tools to turn one interesting swatch into something buildable. Where the brief already has a register — soft, electric, earthy — the themed generators are the better source, and where the palette needs to be reproducible from a single input, the base-plus-harmony workbench is the tool that guarantees it every time. Where the brief names a season, a register or a mood instead, let the themed generators carry that decision and keep this page for the days when no decision has been made yet.",
    howTo: [
      { step: "Open the page for the day's roll — the palette is generated on load." },
      { step: "Press the button for a fresh set if the first roll says nothing to you." },
      { step: "Copy the swatches worth keeping into a note or an imported palette, since the roll is not recoverable." },
      { step: "Curate the collection later and develop one keeper with the tonal tools." },
    ],
    whenToUse:
      "Use this as a lightweight habit for collecting colours you would not otherwise try. The {{random-palette-generator|random palette generator}} is the identical roll without the daily framing, the palette importer is where the keepers belong if the series should survive, and the {{seasonal-palette-generator|seasonal palette generator}} is the themed option when the palette should follow the calendar rather than the dice.",
    faqs: [
      {
        q: "Is the palette tied to today's date?",
        a: "No. The roll is unseeded and happens on page load, so the set is not derived from the calendar and two reloads in the same minute will differ.",
      },
      {
        q: "Can I look up yesterday's palette again?",
        a: "No. Nothing is stored and there is no seed, so a set cannot be recovered. Recording the values you like is the only way to keep them.",
      },
      {
        q: "How is this different from the random palette generator?",
        a: "In output, not at all — both roll five independent colours from the same routine. The difference is the daily framing, which suits a habit rather than a task.",
      },
      {
        q: "Is the palette suitable for a whole interface?",
        a: "Rarely as it stands. A roll can be all mid-tones with no surface or neutral, so expect to add a dark and a neutral from the tonal tools before it can carry a layout.",
      },
      {
        q: "What is a better source for a palette that must be reproducible?",
        a: "The base-plus-harmony workbench: one base colour and one rule reproduce the same set on any machine, which is what a design system needs and a random roll cannot provide.",
      },
    ],
  },
};
