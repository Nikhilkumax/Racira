import { PRIVACY_SECURITY_TEXT } from "../privacy";
import type { ToolSeoEntry } from "../tool-seo";

/** Racira Fonts SEO content — batch 2 (accessibility + glyph & character). */
export const typographySeoBatch2: Record<string, ToolSeoEntry> = {
  "readability-score-calculator": {
    metaDescription: "Measure English prose with Flesch, Flesch–Kincaid, Gunning Fog, SMOG, ARI and Coleman–Liau. See the counts behind the scores and estimated reading time.",
    privacy: "Your prose is tokenized and scored locally. The page does not send the draft to a server for analysis or save it as a past result.",
    keywords: [
      "readability",
      "syllables",
      "sentence",
    ],
    intro:
      "Readability Score Calculator estimates English reading difficulty from the text itself. It gives both approximate counts and several scores so you can see which features drive the result.",
    content:
      "Readability formulas summarize visible patterns in prose. One widely used family looks at average words per sentence and syllables per word. Another emphasizes the number of characters or letters in each word. The scores therefore emphasize different kinds of complexity. A short word can still describe a difficult idea, and a long word can be familiar to readers. Treat the values as editorial clues. Look at both the counts and the prose before changing language that would be clearer to keep intact.\n\nThe input updates the readout as you type or paste. You can inspect words, sentences, estimated syllables and the count of words with three or more syllables. The calculator also shows averages and a reading-time estimate using 200 words per minute, rounded up to a whole minute. The scores table shows Flesch Reading Ease, Flesch–Kincaid Grade, Gunning Fog, SMOG, the Automated Readability Index and Coleman–Liau. SMOG is withheld until there are at least 30 sentences. A short sample warning applies even when the other scores can be calculated.\n\nFor a reproducible comparison, enter “We can read. We can write.” without the quotes. It contains six words across two sentences, and the estimator counts six syllables. The average sentence length is 3 and the syllables per word value is 1. The Flesch Reading Ease calculation is 206.835 less 1.015 times 3 and 84.6 times 1, which gives 119.19 before rounding. The output shows 119.2. That result is possible outside the customary 0 to 100 scale, especially for a very short sample. The page also shows the short-sample warning and withholds SMOG.\n\nReview the passage in sections if one document includes several distinct audiences. An executive summary and a detailed methods section often have different sentence patterns and vocabulary. Run a comparable passage before and after the same type of edits so the score shift is meaningful. Do not include a table of contents or an unrelated bibliography if you are trying to judge a body section. Abbreviations, numbers, clipped headings and dialogue can all make word or sentence counts less representative.\n\nThe formulas and English syllable approximations have limits. The tool rejects prose containing alphabetic scripts outside the Latin alphabet, and Latin lettering alone does not make non-English prose suitable for English readability scoring. Acronyms, names and words borrowed from other languages can be miscounted. For an ongoing publication, combine these measurements with reading tests or feedback on whether a reader can identify the important action or argument. The tool evaluates text patterns and does not inspect your font, line length, contrast or page navigation.",
    howTo: [
      { step: "Paste a representative section of English prose, preferably at least 100 words across several sentences." },
      { step: "Check the underlying counts and note any short-sample warning. Use the scores to direct attention to long sentences or clusters of complex words." },
      { step: "Edit a comparable passage and enter it again to see how the counts change. Read the result in the context of the intended audience." },
    ],
    whenToUse:
      "Check visual readability separately with the {{contrast-text-checker|Contrast Text Checker}}. For long articles, the {{text-column-layout-builder|Text Column Layout Builder}} lets you compare the same words at different reading widths.",
    faqs: [
      {
        q: "Why does an easy passage sometimes score above 100?",
        a: "The Reading Ease formula is applied directly. A sample with very short words and sentences can go beyond the customary ends of its scale.",
      },
      {
        q: "How many sentences does the SMOG row need?",
        a: "The tool begins showing SMOG at 30 sentences.",
      },
      {
        q: "Can I use the score for a list of isolated words?",
        a: "Counts can be produced for short snippets, but sentence-based measures are unstable when there is little continuous prose.",
      },
      {
        q: "Why do the grade estimates disagree?",
        a: "Each equation emphasizes different features, and some count syllables while others use characters or letters.",
      },
      {
        q: "Does the reading-time figure reflect my specific readers?",
        a: "It uses a fixed rate of 200 words per minute and rounds up to the next whole minute.",
      },
    ],
  },

  "contrast-text-checker": {
    metaDescription: "Calculate WCAG contrast for opaque text and background colors. Compare normal and large text thresholds with a live sample and full-precision pass checks.",
    privacy: "Color normalization, luminance and verdicts are computed locally. The specimen and hexadecimal inputs are kept out of the address and requests for site assets.",
    keywords: [
      "contrast ratio",
      "luminance",
      "large text",
    ],
    intro:
      "Contrast Text Checker calculates the ratio between an opaque text color and an opaque background. It shows the applicable thresholds using the size and weight you supply and displays the pair in a specimen.",
    content:
      "The contrast ratio compares the relative luminance of two colors, weighting their red, green and blue components after conversion from sRGB to linear light. This produces ratios between 1:1 for equal luminance and 21:1 for black and white. The formula uses the lighter luminance in the numerator, so exchanging the foreground and background leaves the number unchanged. The preview looks quite different after the exchange, which is a good reminder that a ratio and the overall appearance of text answer different questions.\n\nEnter a background and text color as three- or six-digit hexadecimal values, or use the color pickers. An input such as #ABC is interpreted as #AABBCC. The picker represents an opaque color, and the calculation uses the named colors directly. Translucent layers, gradients, filtered elements and images can change the actual color behind the letters. For an overlay, identify the composite colors in the situation you want to assess before using a pair of hex values here. For a photo or other variable surface, evaluate the range of colors that can actually sit behind the text.\n\nTo reproduce the maximum, set the text to #000 and the background to #FFF. With Size at 16px and Weight at 400, the readout shows 21:1 and normal text passes AA and AAA. Change just the text to #777777. Against white the ratio is approximately 4.478:1, slightly below 4.5. It fails AA for normal text because the tool compares the unrounded number with the cutoff. If you keep the gray but set Size to 24px, the style is classified as large text. Its AA threshold becomes 3:1. AAA for large text still needs 4.5:1, so that check fails.\n\nThe controls classify regular text as large at 24px and bold text from 18.66px when Weight is 700 or higher. For AA, normal text uses 4.5:1 and large text uses 3:1. The enhanced AAA values are 7:1 and 4.5:1 respectively. The UI components row reports the numerical 3:1 check and is intended only where a non-text contrast requirement applies. It does not determine whether a border or icon is required to identify an interface component.\n\nCheck the appearance of representative text with its intended weight and size. A very thin drawing can be hard to read even where the assigned colors have a high numerical ratio. Focus styles, disabled states and text over images need their own review in context. The preview helps inspect an isolated pair. It provides no automated verdict for a whole page, and the separate secondary line is a visual illustration rather than an additional contrast classification.",
    howTo: [
      { step: "Enter or pick the text and background colors. Look for a field message if either hex value is incomplete." },
      { step: "Enter the size in CSS pixels and choose the weight used for the relevant text style. Read the applicable normal or large classification." },
      { step: "Compare the AA and AAA verdicts and then inspect your own sample in the preview, especially if the assigned colors are near a cutoff." },
    ],
    whenToUse:
      "The {{wcag-font-size-checker|WCAG Font Size Checker}} turns a known contrast ratio into size-specific checks and spacing guidance. The {{text-gradient-maker|Text Gradient Maker}} reports separate stop-based contrast for a gradient on white.",
    faqs: [
      {
        q: "Can I treat 4.48:1 as a passing 4.5:1?",
        a: "The test compares the unrounded value to the actual cutoff. A ratio below 4.5 fails normal-text AA.",
      },
      {
        q: "Does black on white have the same ratio as white on black?",
        a: "The calculation sorts the two luminance values before taking their ratio.",
      },
      {
        q: "Which weight counts as bold here?",
        a: "The tool applies the bold size threshold at numeric weight 700 and above.",
      },
      {
        q: "Can I enter CSS rgba colors?",
        a: "The fields take opaque hex triplets. Compute the final colors separately if transparency changes the pair.",
      },
      {
        q: "Why is there a separate line for interface components?",
        a: "Some non-text components have a 3:1 contrast requirement. Applicability depends on the component and its role.",
      },
    ],
  },

  "color-on-color-text-checker": {
    keywords: [
      "color on color text checker",
      "wcag contrast",
      "palette pairs",
      "contrast failure count",
    ],
    intro:
      "The color on color text checker measures a whole palette at once instead of one pair at a time, giving every foreground and background combination a ratio and a set of AA and AAA verdicts. Each pair is also rendered, so a failure can be seen as well as measured.",
    content:
      "The color on color text checker holds a working list of palette pairs, measures each one against the WCAG contrast thresholds and renders every pair as a sample line, so a pass or fail can be confirmed by eye as well as by number.\n\n- The palette pairs list starts with four labelled rows: body text on a surface, a muted caption, a link on a tinted background and a badge label on its fill.\n- Every row carries an editable label, a colour picker and a hex field for the foreground and the same pair again for the background.\n- Rows can be added or removed, so a palette can be trimmed to the combinations that will actually ship.\n- A single toggle switches the thresholds from normal text to large text, which is 24px or 18.66px at bold weight, and moves the bar from 4.5 to 1 down to 3 to 1.\n- Each measured pair shows its ratio to two decimals alongside AA and AAA verdict badges, and the sample is rendered at 16px regular or 26px bold depending on the toggle.\n\nThe measurements come from the same relative-luminance engine as the single-pair checker, so a ratio here and a ratio there always agree. What changes is the shape of the work: instead of one pair and a verdict, the panel keeps a contrast failure count that tallies every pair below the current threshold, which turns a palette review into a number that can be driven to zero. The rendered sample is deliberately blunt, carrying the text \"check it with your eyes too\", because a ratio meeting 4.5 to 1 does not guarantee that a muted grey caption reads comfortably, and a ratio just under the line is not automatically unusable for large display text.\n\n- The ratios describe flat colour pairs, so text over a gradient, a photograph, a translucent overlay or a hover tint needs its own row and its own measurement.\n- The large text toggle is global rather than per pair, so a palette mixing body copy and display text has to be measured in two passes.\n- The rendered sample uses two fixed sizes, 16px regular and 26px bold, rather than the real sizes from the design.\n- Removing a row is immediate, with no undo, so a palette being trimmed should be rebuilt from the original rather than edited destructively.\n- Nothing exports. The results are read from the screen and copied by hand into a review or a ticket.\n\nRun the palette through it whenever a colour palette or a theme is being proposed, and treat the seeded rows as the checklist of combinations that most often go unmeasured: muted captions, link colours on tinted surfaces, and label text on a filled badge. When a single pair needs a closer look, the contrast text checker measures one pair with its luminance breakdown, the contrast pairing checker applies the same measurement to a pairing decision, and the font accessibility evaluator scores the resulting type specification against the full set of text criteria.",
    howTo: [
      { step: "Edit the seeded rows so the labels describe your palette, replacing each foreground and background with the real values from the design." },
      { step: "Add a row for every combination you intend to ship, including muted captions, links on tinted surfaces and label text on filled elements." },
      { step: "Set the large text toggle to match what you are measuring, then read the contrast failure count and the verdict badges row by row." },
      { step: "Confirm the outcome in the rendered samples, since the eye catches a weak caption that a ratio on the line can hide." },
    ],
    whenToUse:
      "Use it when a palette is being signed off and the question is whether the whole set of combinations survives, rather than whether one pair is acceptable. It is also the fastest way to find the two or three combinations in a design system that were never measured, because the seeded rows are the ones that usually fail. For a single pair with its luminance arithmetic, the {{contrast-text-checker|contrast text checker}} is the more precise instrument, and for the type side of the same review the {{wcag-font-size-checker|WCAG font size checker}} and the {{font-accessibility-evaluator|font accessibility evaluator}} carry the thresholds that apply once the colours are settled.",
    faqs: [
      {
        q: "Why start with four seeded pairs?",
        a: "They are the combinations that most often ship unmeasured: body text on a surface, a muted caption, a link on a tint, and label text on a filled badge. They give the list a shape to edit rather than an empty screen, and each one is a real pattern from interface design rather than a placeholder.",
      },
      {
        q: "Does the large text toggle change the ratio?",
        a: "No. The ratio is a property of the two colours and nothing else. The toggle changes which threshold the ratio is compared against, dropping the requirement from 4.5 to 1 to 3 to 1, and it also changes how the rendered sample is drawn, from 16px regular to 26px bold.",
      },
      {
        q: "Why show a rendered sample when the ratio is already computed?",
        a: "Because a ratio sits on a line and a palette does not. A pair at 4.6 to 1 passes, but a muted caption at that ratio can still read as washed out against a busy layout, and a pair just below the threshold can be perfectly legible for large display text. The sample is there to be judged, not scored.",
      },
      {
        q: "How many pairs should a palette have?",
        a: "As many as will actually ship, and no more. Every foreground written over every background produces a list too long to read, so trim it to the combinations in the design: body, caption, link, badge label, button label and placeholder are the usual six, and each needs only the backgrounds it really appears on.",
      },
      {
        q: "Can I measure text over an image?",
        a: "Not directly. The checker measures two flat colours, so an image, a gradient or a translucent scrim cannot be entered as a background. The workable approach is to sample the lightest and darkest areas the text crosses, measure the pair against both, and treat the worse result as the real one.",
      },
    ],
  },

  "wcag-font-size-checker": {
    metaDescription: "Classify normal and large text from CSS size and weight, check AA and AAA from a known contrast ratio, and calculate values for a manual text-spacing test.",
    privacy: "The checker uses local measurements and arithmetic. It does not load the page whose typography you are evaluating, and it sends no entered measurements to an external evaluator.",
    keywords: [
      "large text",
      "contrast",
      "spacing",
    ],
    intro:
      "WCAG Font Size Checker looks at a text style's size and weight to classify it for contrast. It also calculates spacing overrides and identifies checks you must perform in the actual layout.",
    content:
      "Some accessibility criteria distinguish the contrast required for large text from the contrast required for normal text. In the checker, set the Font size in CSS pixels and choose the numeric weight in use. The large text cutoffs used here are 24px at regular weights or 18.66px from weight 700. The points readout uses the conversion between CSS pixels and typographic points. Enter a known contrast ratio to see how the classification affects the numerical AA and AAA checks. This tool expects the ratio itself, while a color contrast tool computes it from two colors.\n\nContrast ratios are accepted from 1 to 21. The tool checks the value you enter against the threshold before formatting it for display. For example, set Font size to 24px, Font weight to 400 and Contrast ratio to 3. The output classifies the style as large text and shows 18pt, AA requires 3:1 and AAA requires 4.5:1. The AA row passes and the AAA row fails. If you lower size to 23px without changing weight or contrast, the style becomes normal text. Its contrast cutoffs rise to 4.5:1 and 7:1, so both checks fail. Entering 18.66px and selecting 700 is another way to reach the large classification.\n\nThe spacing table provides example override values based on your entered size. At 16px, a line height of 1.5 times the size is 24px, and a paragraph interval of 2 times the size is 32px. Letter spacing of 0.12em gives 1.92px, and word spacing of 0.16em gives 2.56px. The values help construct a manual spacing test in the consuming page. The test checks whether people can apply spacing without losing information or the ability to use controls. A stylesheet can have different defaults and still support such adjustments.\n\nUse the zoom target to record a level you plan to review, alongside the 200% check described in the panel. The page cannot infer that a real site retains its labels, buttons or content at a given zoom simply from the base font size. When performing the manual test, inspect menus, fixed-height rows, placeholders, overlays and text that wraps when space changes. Include important controls close to the edges of the viewport and any text in components that only open on demand.\n\nA 16px starting point can be a convenient design convention. The contrast classification and text spacing criteria in this tool do not impose that size as a minimum. A dense status label and a long body paragraph have different design needs. Check the colors, the resizing behavior and the legibility of the actual face as separate decisions before drawing a conclusion about a page.",
    howTo: [
      { step: "Enter the style's CSS pixel size and weight. Enter the measured ratio using as much precision as you have." },
      { step: "Read the classification and the two contrast results. Check the boundary again if the size or ratio is rounded in a design document." },
      { step: "Use the spacing table to prepare overrides, and try the chosen zoom target and the 200% test in the destination." },
    ],
    whenToUse:
      "If you have colors but lack a ratio, start with the {{contrast-text-checker|Contrast Text Checker}}. Use the {{font-previewer|Font Previewer}} for a visual comparison of text sizes and leading before assessing the live layout.",
    faqs: [
      {
        q: "Why is a 23px regular label still normal text?",
        a: "The regular-weight cutoff used here is 24 CSS pixels.",
      },
      {
        q: "What value marks large bold text?",
        a: "At weight 700 or above, the classification changes at 18.66 CSS pixels.",
      },
      {
        q: "Does checking the zoom field change my browser zoom?",
        a: "It changes a displayed test target. Run the zoom test on the page whose accessibility you want to judge.",
      },
      {
        q: "What do the letter and word spacing numbers represent?",
        a: "They convert 0.12em and 0.16em into pixel values at the entered font size.",
      },
      {
        q: "Should I round my ratio before entering it?",
        a: "Use the full available value when possible. Near a cutoff, dropping precision may change the outcome.",
      },
    ],
  },

  "dyslexia-font-simulator": {
    keywords: [
      "dyslexia font simulator",
      "letter spacing",
      "reading measure",
      "accessible text settings",
    ],
    intro:
      "The dyslexia font simulator places two renderings of the same paragraph side by side, one at browser defaults and one at settings chosen for dyslexic readers, and writes out the CSS that produces the second. It is a comparison tool rather than a font installer: you drive six sliders and read the values that change.",
    content:
      "The dyslexia font simulator renders one text sample twice and exposes the difference as a set of numbers plus the declaration block that reproduces it, so a recommendation can be handed to a developer rather than described.\n\n- Font size from 14px to 26px, defaulting to 19px, comfortably above the 16px browser norm.\n- Line height from 1.2 to 2.4 in steps of 0.05, defaulting to 1.8.\n- Letter spacing from 0 to 0.3em in hundredths, defaulting to 0.12em.\n- Word spacing from 0 to 0.4em, defaulting to 0.16em.\n- Reading measure from 30ch to 90ch, defaulting to 60 characters per line.\n- Weight from 300 to 700 in steps of 50, defaulting to 450, so the text is slightly heavier than regular without reading as bold.\n\nThe settings follow the accepted style guidance for dyslexic readers rather than any single product: a larger sans face with generous tracking, wide leading, a short measure, ragged-right text and dark grey on off-white instead of maximum-contrast black on white. The generated rule names Atkinson Hyperlegible with Verdana and Tahoma behind it, sets text-align to left so the copy is never justified, and hard-codes the reading colours as #1c1c1c on #faf8f3. Next to the CSS the panel reports the characters-per-line target and converts the effective reading width to rem by multiplying the size by the measure and dividing by sixteen, which is the figure to quote in a layout review.\n\n- The right-hand pane is a comparison, not a claim that any font cures dyslexia. The spacing and size controls are the parts supported by readability guidance.\n- Only one stack is written. A different face has to be substituted by hand, and the tool cannot tell whether the named file is installed, so the fallbacks are what many readers will actually see.\n- Six values are adjustable and nothing else: case, hyphenation, column count and alignment are pinned to the recommended settings.\n- The toggle affects the preview pane only, so the CSS can be copied while the adjustment is switched off and the two will disagree.\n- This is a browser rendering, not an assistive-technology test. It says nothing about screen reader output or about how the settings interact with a user stylesheet.\n\nHand the exported rule over as a starting point, treating it as accessible text settings rather than a prescription, and keep the measure between 45 and 70 characters: beyond that the eye has to hunt for the start of the next line, which is exactly the effort these settings exist to remove. Letter spacing past roughly 0.15em starts to break up word shapes, so take as much as the reader needs and no more. Body size is the other half of the problem on small screens, which is what the mobile font size checker examines, and where the goal is comparing faces for low-vision readers rather than tuning one, the low vision font tester is the closer fit. The line height optimizer covers leading at a fixed measure, and the letter spacing calculator covers tracking when the adjustment has to be applied to an existing design system.",
    howTo: [
      { step: "Paste your own paragraph into the sample field so both panes render text you care about, then set the size, leading, tracking, word spacing, measure and weight with the sliders." },
      { step: "Compare the browser-default pane against the adjusted pane, watching the characters-per-line and reading-width readouts as the measure slider moves." },
      { step: "Toggle the adjustment off and on to see how much of the improvement comes from spacing alone rather than from the named face." },
      { step: "Copy the generated CSS block and the effective reading width, then hand both to whoever maintains the stylesheet." },
    ],
    whenToUse:
      "Use it when a reader has asked for more comfortable body text and you need to show what changes and by how much, or when a page of long-form copy is being tuned for a general audience and the default settings look tight. It is also a quick way to demonstrate to a stakeholder why justified text and a wide measure are a poor pairing for readers who lose their place. Where the underlying ability rather than the reading configuration is the question, the {{readability-score-calculator|readability score calculator}} measures the prose, and the {{font-accessibility-evaluator|font accessibility evaluator}} evaluates a whole type specification against the WCAG criteria.",
    faqs: [
      {
        q: "Will these settings help every dyslexic reader?",
        a: "No, and the tool does not claim they will. Larger text, wider spacing and a shorter measure are the adjustments with the broadest support, and they help many readers who lose their place in dense copy. The named face is a starting suggestion rather than a treatment, and individual readers differ enough that the sliders exist precisely so the values can be tuned rather than adopted wholesale.",
      },
      {
        q: "Why does the output name Atkinson Hyperlegible?",
        a: "It is written into the declaration as the first choice, with Verdana and Tahoma behind it, because a rule has to name something concrete. It is a suggestion rather than a requirement — replace the family name with whatever face the project already licenses, and keep the fallback chain so the settings survive when the first file is missing.",
      },
      {
        q: "Why is the text left-aligned instead of justified?",
        a: "Because justification evens the line endings by varying the spaces between words, and those uneven gaps are exactly what makes a line hard to scan for a reader who is already working to keep their place. Ragged right keeps word spacing constant, which costs a slightly rougher edge and buys a steadier rhythm.",
      },
      {
        q: "Why off-white rather than a pure white background?",
        a: "The generated rule uses #1c1c1c on #faf8f3 rather than black on white. Full contrast is not automatically easier to read: a bright white field increases glare and halation, and dark grey on a warm off-white holds a high ratio while reducing that glare. The pair still clears the contrast thresholds by a wide margin.",
      },
      {
        q: "Can I apply these values to an existing stylesheet?",
        a: "Yes, and that is the intended use. Every value is written in a portable unit — pixels for size, unitless line height, em for tracking, ch for the measure — so the declaration can be added to a class and applied to an article body without touching the rest of the design. The reading-width readout tells you what the resulting column will measure.",
      },
    ],
  },

  "mobile-font-size-checker": {
    keywords: [
      "mobile font size checker",
      "characters per line",
      "ios auto zoom",
      "viewport width",
    ],
    intro:
      "The mobile font size checker works out how many characters a line will carry inside a real phone viewport, then reports the size and measure checks that follow from it. It answers a question a desktop review cannot: whether the type that looked comfortable at 1440 pixels still works at 390.",
    content:
      "The mobile font size checker takes a viewport width, the page padding on each side, a font size and a family width factor, then computes the available text width, the characters per line and the size that would produce a 65 character measure.\n\n- Viewport width defaults to 390px and page padding to 16px a side, and the available text width is the viewport minus twice the padding.\n- Family width factors are 0.5em average for a humanist sans, 0.55em for a serif and 0.6em for a monospace face, so the same size produces different line lengths on each.\n- Characters per line is the available width divided by the size multiplied by that factor, which is the figure the measure check reads.\n- Four checks are scored: body text at 16px or more, an absolute floor of 12px, the iOS auto zoom condition for form inputs, and a measure between 45 and 75 characters.\n- The text role selector covers body text, caption, form input and heading, and the size that would give a 65 character measure is reported alongside the checks.\n\nThe iOS auto zoom check is the one that catches people out. Safari on iOS enlarges the whole page when a focused text input is smaller than 16px, so a 15px input can make a page appear to jump on first use, and the check exists to catch that case before it reaches a device. The reference table that follows gives the guidance band per element: 16px for body text and 16 to 18px comfortable, 12px minimum for secondary and caption text, 16px for form inputs with the same auto zoom reason, 14px for a button label, and 20px for a page heading. The note under the table says plainly that WCAG itself sets no absolute font-size minimum, which is why the 16px figure is presented as a widespread norm rather than as a requirement.\n\n- The character width factors are averages, so a condensed or wide face will drift from the estimate, and the panel tells you to re-measure with the real typeface when the design is tight.\n- The measure check assumes a single column: a layout with a sidebar or a card grid has less usable width than the calculation assumes.\n- No leading is modelled, and the 45 to 75 character band says nothing about line height.\n- Device coverage is limited to whatever viewport and padding you enter, so a design has to be checked once per breakpoint rather than once for phones in general.\n- The auto zoom check is stated for iOS Safari and does not describe every mobile browser's behaviour.\n\nRun it per breakpoint whenever a fluid size or a clamp is being introduced, since a size that reads well at 390 can fall under the measure band at 320 and over it on a large phone. When the characters per line figure keeps missing, the paragraph width optimizer works through the same problem with more variables, the WCAG font size checker supplies the spacing minimums that apply at the chosen size, and a fluid type scale is the structural answer rather than a per-breakpoint size fix, which is the CSS fluid typography builder's job.",
    howTo: [
      { step: "Enter the viewport width and the page padding so the available text width matches the real layout at that breakpoint." },
      { step: "Set the font size, choose the family width factor that matches the face, and pick the text role being checked." },
      { step: "Read the characters per line figure and the suggested size for a 65 character measure, then compare against the four checks." },
      { step: "Repeat for each breakpoint you ship, and raise any form input below 16px before it triggers the iOS auto zoom behaviour on a device." },
    ],
    whenToUse:
      "Use it when a type scale is being adapted for mobile, when a clamp or fluid size is tuned, or when a body size chosen on a desktop layout needs to be justified at 390 pixels. It is also the quickest way to catch a form input that will zoom the whole page on an iPhone, which is a defect rather than a preference. When the measure itself is the problem, the {{paragraph-width-optimizer|paragraph width optimizer}} works it through properly, the {{wcag-font-size-checker|WCAG font size checker}} states the spacing minimums at the chosen size, and where several breakpoints need one continuous scale, the {{css-fluid-typography-builder|CSS fluid typography builder}} is the structural fix.",
    faqs: [
      {
        q: "Why does a 15px input zoom the whole page on iOS?",
        a: "Because Safari on iOS enlarges the viewport when a focused text field computes to less than 16px, so the reader's first tap appears to break the layout. The check flags any input below 16px for that reason. Raising the input to 16px keeps the design intact and removes the zoom, and it is a change that rarely costs a layout anything.",
      },
      {
        q: "Why are the character width factors different per family?",
        a: "Because a line of text is measured in glyph widths, and those differ by face. A humanist sans averages about 0.5em per character, a serif about 0.55em and a monospace face about 0.6em, so the same 16px setting carries noticeably fewer characters in monospace. The factors are averages across a family, which is why the panel warns that a condensed or wide face will drift.",
      },
      {
        q: "What viewport should I check?",
        a: "The narrowest one you support, and every breakpoint where the size changes. 320px is the usual narrow floor, 390px represents a modern phone, and a large phone or small tablet in the 430 to 480 range is worth a pass if the layout changes there. Each check takes seconds, so run all of them.",
      },
      {
        q: "Is 16px a minimum I have to meet?",
        a: "Not in WCAG, and the tool says so in the reference note. It is a widespread norm for mobile body text and it is also the iOS auto zoom threshold for inputs, which gives it practical force even though no criterion states an absolute minimum size. The 12px figure used here is a legibility floor rather than a standard.",
      },
      {
        q: "Does the measure check account for a sidebar or a grid?",
        a: "No. It assumes the text spans the available width between the page paddings, so a card, a sidebar or a two-column layout on a phone has less usable width than the calculation. Enter the real text width as the viewport in those cases, or subtract the extra padding by raising the padding value.",
      },
    ],
  },

  "character-code-converter": {
    metaDescription: "Inspect Unicode code points, UTF-8 bytes, UTF-16 units, HTML references, CSS escapes, JavaScript escapes and URI encoding from a literal text sample.",
    privacy: "Conversion takes place in this tab with local text encoders. Your input is not placed in the address bar or included in network requests.",
    keywords: [
      "Unicode",
      "UTF-8",
      "UTF-16",
    ],
    intro:
      "Character Code Converter shows the representations of a string one code point at a time. It provides an encoding table and copyable CSS escapes for the first few values.",
    content:
      "The same visible character can be represented as a Unicode identifier, a sequence of bytes, or source code that recreates it. This page puts those representations side by side to help debug a markup or encoding mismatch. The Code point column uses the familiar U+ hexadecimal notation. The Decimal column expresses the same number in base ten, and Binary expresses it in base two. The HTML column shows a hexadecimal numeric character reference. CSS escape values use six hexadecimal digits, so the escape ends even when the next character is itself a hexadecimal digit.\n\nUTF-8 encodes Unicode values into byte sequences of different lengths. UTF-16 uses either one 16-bit unit or a pair of units for a supplementary code point. JavaScript string indexing works with those 16-bit units, which is one reason simple character counting from a string can produce a surprising result. The page groups the pair in a single row for a supplementary character and shows the two units separately within that row. The percent column applies the JavaScript URI component encoding, so it keeps characters that are permitted in that component and escapes bytes where necessary.\n\nFor example, replace the sample with the grinning face emoji 😀. The first row identifies U+1F600, decimal 128512. The bytes are F0 9F 98 80 in UTF-8, and the two UTF-16 units are D83D DE00. The percent form is %F0%9F%98%80. The counters show one code point, four UTF-8 bytes and two UTF-16 units. Copy the CSS escape from the copy-ready section if it needs to sit in a CSS string. The code point identifier and the string escape are different forms intended for different destinations.\n\nThe table displays at most the first 200 code points and offers direct CSS copy for the first six. Totals count the whole accepted text, which can be useful when a small visible excerpt is enough to diagnose an issue. The input rejects an unpaired UTF-16 surrogate and reports the damaged value without trying to convert it. Unpaired surrogates can appear when a string was cut between the units of a supplementary character. Replace the damaged fragment with valid source text if the error appears.\n\nA visual character can contain multiple code points. A letter and a combining accent may look like a single letter, and emoji sequences can join several symbols through control characters. The table keeps the sequence in the order you entered it and does not normalize the sample. This preserves the distinction between a composed letter and a visually equivalent letter-plus-mark. For debugging, that distinction can explain why equality checks disagree even when adjacent screenshots appear identical.",
    howTo: [
      { step: "Paste the literal symbol or test string into Text or single character. The input accepts actual characters, so enter 😀 itself to inspect that emoji." },
      { step: "Read the summary first, then match each row to the encoding or escape form your target language expects." },
      { step: "Copy the CSS escape from one of the first six entries or select a visible value from the table for other representations." },
    ],
    whenToUse:
      "To see where a particular code point falls among common ranges, use the {{unicode-character-explorer|Unicode Character Explorer}}. The {{special-character-picker|Special Character Picker}} is convenient when you need the literal character and already know the name.",
    faqs: [
      {
        q: "Why do code points and UTF-16 units disagree for an emoji?",
        a: "A supplementary scalar takes two UTF-16 units but represents a single code point.",
      },
      {
        q: "Can I enter the string U+1F600 to get the emoji?",
        a: "The tool describes literal text. U+1F600 entered as text produces a row for each letter, sign and digit.",
      },
      {
        q: "Why can two accented letters produce different rows?",
        a: "One may have a precomposed value while the other uses a base letter and a separate combining mark.",
      },
      {
        q: "Do percentages always appear in the percent column?",
        a: "URI component encoding leaves eligible characters such as plain Latin letters unescaped.",
      },
      {
        q: "Does a zero-width formatting mark count?",
        a: "The table follows the Unicode sequence even when a particular value has no visible glyph.",
      },
    ],
  },

  "unicode-character-explorer": {
    metaDescription: "Browse selected Unicode blocks, filter by name or hexadecimal code point, and inspect a character's block, decimal value, UTF-8 bytes and HTML reference.",
    privacy: "The Unicode table and conversion run on the device. The search term and character field do not trigger a network lookup or change the page address.",
    keywords: [
      "Unicode block",
      "code point",
      "UTF-8",
    ],
    intro:
      "Unicode Character Explorer pairs a curated block table with a quick inspection field. Use it to locate a range, identify the first code point in a specimen and copy the character itself.",
    content:
      "A Unicode block is an interval of code points organized by the Unicode Standard. Blocks make it easier to discuss related allocations, such as General Punctuation or Cyrillic, but the fact that a code point falls in a block does not confirm what a particular font can draw. Blocks have allocated ranges even when some positions are unassigned, reserved or used for controls. The tool displays the range, its size in code points and a sample of marks. The samples provide a visual entry point while keeping the table short enough to scan.\n\nFilter blocks accepts a piece of a block name. Enter Latin to see multiple related ranges, or use a hexadecimal code point to find the included block that contains it. The filter accepts numbers such as 2026 and forms with U+ or 0x prefixes. The separate Inspect a character field takes actual text. It uses the first code point, which may include two UTF-16 units for a supplementary character. Pasting the literal characters U+2026 into the inspector will therefore describe U. To look up the ellipsis itself, paste … into that field or use U+2026 in the filter.\n\nFor a checked example, enter U+2026 in Filter blocks. The General Punctuation row shows U+2000 through U+206F and lists 112 code points, the inclusive size of that interval. Enter the ellipsis symbol … in Inspect a character. The readout gives U+2026 in hex, 8230 in decimal, UTF-8 bytes E2 80 A6, and the HTML reference &#x2026;. Copy character places the ellipsis itself on the clipboard. It does not copy the letters and punctuation that make up the reference, so use the visible reference separately if a source format calls for it.\n\nUnicode identity and visual appearance are separate considerations. Two distinct characters can look alike in the same font, and a character from a script can adopt a different appearance in another font or context. If your sample uses a mark combined with a base letter, the inspector only shows one code point at a time. An accented form supplied as one code point may look identical to a base and a following mark supplied separately. These forms can behave differently in raw string comparisons.\n\nThe curated list includes examples of Latin, script ranges, arrows, symbols and emoji. An outside-catalog result does not imply an invalid Unicode value. It means the tool can identify and convert the character without associating it with one of the listed blocks. Rendering relies on the system's available fonts, so a blank space or missing glyph box can still have a valid code point and an encoding.",
    howTo: [
      { step: "Enter part of a block name or a hexadecimal code point in Filter blocks. Use the table to check the range and the printable examples." },
      { step: "Paste the actual mark into Inspect a character to see its hexadecimal and decimal values, block, UTF-8 bytes and HTML reference." },
      { step: "Select Copy character to take the literal mark. For a longer text sequence, inspect its individual code points with the converter." },
    ],
    whenToUse:
      "The {{character-code-converter|Character Code Converter}} shows UTF-16 and escapes across an entire string. The {{special-character-picker|Special Character Picker}} offers a smaller table of common signs with names and direct copy buttons.",
    faqs: [
      {
        q: "How do I filter for an interior code point?",
        a: "Enter its hexadecimal value with or without a U+ prefix. The range check includes the endpoints and the values between them.",
      },
      {
        q: "Does the table count only assigned characters?",
        a: "The count includes every position in the range, including positions with no printable character.",
      },
      {
        q: "Why can a pasted emoji show a different first value?",
        a: "Some emoji use several code points for their final appearance. The first code point can be just part of that sequence.",
      },
      {
        q: "What does Outside this catalog mean?",
        a: "The value is valid for inspection but falls outside the curated ranges in the table.",
      },
      {
        q: "Can I use the HTML reference in plain text?",
        a: "In HTML source the parser interprets the reference. In plain text you generally want the literal character.",
      },
    ],
  },
};
