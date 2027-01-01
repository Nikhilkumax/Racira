import { PRIVACY_SECURITY_TEXT } from "../privacy";
import type { ToolSeoEntry } from "../tool-seo";

/**
 * Racira Fonts SEO content — batch 1 (preview + type scale & spacing).
 *
 * Written against the real components: defaults, control names and outputs in
 * this copy match what the tool actually renders. Keep it that way — the audit
 * re-checks that a live tool has an entry here.
 */
export const typographySeoBatch1: Record<string, ToolSeoEntry> = {
  "font-previewer": {
    metaDescription: "Preview sample text in 13 typefaces and adjust size, weight, line height, letter spacing and italics. Copy the CSS and compare a fixed waterfall of sizes.",
    privacy: "The preview requests a fixed catalog from Google Fonts. Typing a specimen changes the display in your browser, and the font request carries no specimen text. The site Privacy Policy describes separate consent and advertising requests.",
    keywords: [
      "font family",
      "line height",
      "letter spacing",
    ],
    intro:
      "The Font Previewer lets you set a specimen and inspect the same text at display and reading sizes. Use it to make a type choice with the words that will actually appear in your design.",
    content:
      "A font family name tells you surprisingly little about how a paragraph will feel. Two faces at 32px can have different lowercase heights, finishes on their strokes, or widths for the same letters. In a headline, a wide capital M may be the letter that forces an extra line. In a recipe, invoice or map label, the width and legibility of numbers can matter more than the look of the alphabet. Choose a sample that includes the features you need to see, such as accented letters, small numerals, repeated lowercase forms and the punctuation in your real copy.\n\nThe main specimen uses the selected size in CSS pixels. Weight uses the scale from 300 through 700, with 400 useful for an everyday reading weight and 700 an obvious comparison for headings. A unitless line height multiplies your font size, so a value of 1.5 means that each line box is one and a half times the size in pixels. Letter spacing adds a fixed pixel amount between letters. Negative values pull letters closer together and make clashes easier to spot. Italic asks the browser for italic styling, which it can synthesize when a corresponding face is unavailable.\n\nFor a worked example, choose Inter, set Size to 32px and select weight 400. Set Line height to 1.5, Letter spacing to 0.5px, and enable Italic. The CSS block will show a 32px font size, 400 weight, unitless 1.5 leading, 0.5px spacing and italic style. In the main preview a line box is 48 CSS pixels high. The 14px waterfall row still uses 1.5 as the multiplier, so its line box is 21 CSS pixels high and its tracking is still 0.5px. This is one way to see why a fixed spacing adjustment can be conspicuous at smaller sizes.\n\nThe waterfall rows keep each specimen on one line to make the scale easy to scan. A clipped row is a sign to look at the wrapping main preview or at the width available in your project. Turning every sample into a short word can hide these issues. Try at least one realistic phrase before judging the fit.\n\nKeep the font source alongside the copied CSS when transferring the settings. The output selects the family and applies the styling, while the destination page is responsible for loading a webfont or falling back to its own installed faces. The look of the boldest or slanted sample also depends on which faces the destination provides. If your document includes scripts outside the font's coverage, the browser may render those characters using other fonts.",
    howTo: [
      { step: "Paste a specimen into Sample text. Include a mix of capitals, lowercase and any digits or accented forms that matter to the design." },
      { step: "Select a family and weight, then tune Size, Line height and Letter spacing in the main preview." },
      { step: "Compare the fixed waterfall rows, toggle Italic if your design uses it, and copy the CSS when you have a useful setting." },
    ],
    whenToUse:
      "Use the {{waterfall-font-preview|Waterfall Font Preview}} when you already have a list of sizes to compare. The {{font-pairing-suggester|Font Pairing Suggester}} is useful when the heading and body need distinct faces.",
    faqs: [
      {
        q: "Does changing the main size move the waterfall steps?",
        a: "The waterfall stays at 14, 18, 24, 32, 48, 72 and 96px. It shares the face, tracking, weight, line height and italic state.",
      },
      {
        q: "Can I represent a data-heavy dashboard?",
        a: "Try a line with decimals, dates and repeated numerals. This tool previews regular font settings, with no control for OpenType tabular digits.",
      },
      {
        q: "Why is the 700 specimen especially close to 600?",
        a: "The currently available face and the operating system's rendering can reduce the visual difference between nearby weights.",
      },
      {
        q: "What does 0px letter spacing mean here?",
        a: "The browser applies no extra tracking through this setting. The font's native spacing and kerning continue to shape the text.",
      },
      {
        q: "Will my copied CSS install the family?",
        a: "The CSS names the family and a generic fallback. The consuming page must supply the webfont or an installed face.",
      },
    ],
  },

  "modular-scale-calculator": {
    keywords: [
      "modular scale calculator",
      "geometric scale",
      "scale table",
      "effective ratio",
    ],
    intro:
      "The modular scale calculator works the arithmetic of a geometric type scale: each size is the base multiplied by the ratio raised to the step. Steps run in both directions from the base, so the table shows the sizes above and below it in one view.",
    content:
      "The modular scale calculator takes a base size, a unit, a ratio and a step count, then prints a scale table covering every step from the top of the scale down to the bottom.\n\n- The base unit can be pixels, rems or points, and the table converts each row into the other unit using a root size you supply.\n- Ten named ratios are offered, from the minor second at 1.067 through the major third at 1.25 to the octave at 2, and a custom ratio can be typed for anything else.\n- Steps up and down can be set from one to ten, so the table always runs symmetrically around the base rather than only upward.\n- Each row reports its step label, the multiplier applied to the base, the resulting size and its conversion into the other unit.\n- The readouts report the effective ratio, the full range of the scale, and the size increase produced by five steps.\n\nThe two directions are what make the table useful. Steps above the base give the heading sizes, and steps below give captions and footnote sizes, so a scale that runs from minus three to plus five can be read as a single ladder. Each row's multiplier is shown as well as the result, which is what makes the compounding visible: at a major third, one step up is 1.25 times the base, two steps is 1.5625 and five steps is 3.05, so the sizes do not increase by a constant amount but by a constant proportion. That is the property that distinguishes a geometric scale from a hand-built list of sizes, and it is also why small ratios are needed when a page carries many levels: at a ratio of 1.5, five steps above the base already place a heading at seven and a half times the body size. The custom ratio exists for the case where a project's own scale does not come from the named set.\n\n- The table is arithmetic only: it says nothing about whether the sizes suit a layout or whether the resulting line lengths work.\n- The conversion between units uses a single root size, so a document that changes its root at a breakpoint is not represented.\n- Named ratios are offered as a convenience rather than as recommendations, and the custom option accepts any value above one.\n- Steps are capped at ten in each direction, which keeps the table readable and bounds the largest size it can show.\n- Nothing models leading, so the vertical consequence of each size has to be worked out elsewhere.\n\nUse it when a scale has to be checked rather than chosen, when a set of sizes needs its ratios explained, or when a client asks why the heading is exactly that size. The multiplier column answers that question arithmetically. Where the steps have to be assigned to roles, the type scale generator does that mapping, and where the scale has to be fluid, the fluid type scale builder derives the clamp values. The type scale generator maps the steps to roles, the font size preview converts the sizes a second way against the browser's root, and the fluid type scale builder makes the same scale responsive between two viewports.",
    howTo: [
      { step: "Enter the base size and choose the unit the design works in, then read the base row to confirm the value landed as expected." },
      { step: "Pick a ratio from the named set or type a custom value, and watch the range readout change with it." },
      { step: "Set the number of steps up and down so the table covers every size the page needs, and check that adjacent steps are distinguishable." },
      { step: "Read the multiplier column to see the compounding, then copy the sizes into the scale or into a design token file." },
    ],
    whenToUse:
      "Reach for it when a scale needs verifying rather than choosing, when the ratios behind an existing set of sizes have to be explained, or when a project's sizes have to be reconciled onto one ratio. The multiplier column makes the compounding visible, which is what makes the arithmetic arguable. For assigning steps to roles, the {{type-scale-generator|type scale generator}} does the mapping, the {{font-size-preview|font size preview}} converts the sizes into the units a stylesheet and a printer need, and the {{fluid-type-scale-builder|fluid type scale builder}} turns the scale into a responsive one.",
    faqs: [
      {
        q: "What does geometric mean here?",
        a: "That each step multiplies the previous one by the same ratio, so sizes grow by a constant proportion rather than a constant amount. At a major third, one step is 1.25 times the base and five steps is 3.05 times it. That is what keeps the relationships between the sizes consistent however far up the scale a role sits.",
      },
      {
        q: "Why run steps below the base as well as above it?",
        a: "Because captions, footnotes and legal text sit below the body size, and they belong on the same scale rather than being chosen separately. A scale running from minus three to plus five covers a caption through to a display heading in one ladder. The symmetry is only of convenience: the step count is what you set.",
      },
      {
        q: "Which ratio should a page use?",
        a: "It depends how many levels there are. A page with six or seven distinct sizes needs a gentle ratio such as 1.125 or 1.2, because a larger one pushes the upper steps to unusable sizes. A display-led page with three or four levels can afford 1.333 or 1.5. The range readout shows the consequence of the choice immediately.",
      },
      {
        q: "How accurate is the unit conversion?",
        a: "Exact for the arithmetic, and dependent on the root size you supply for rems. A rem is one root em, so the conversion assumes a single root value for the whole document. A project that changes its root font size at a breakpoint has two valid conversions, and the table can only show one of them.",
      },
      {
        q: "Can a scale mix two ratios?",
        a: "Not in this tool, which works on one ratio at a time. Mixed scales are real, usually built by taking alternate steps from two interleaved ratios to produce more usable sizes in the middle of the range. They have to be assembled by hand from two tables, and the type scale generator's per-role steps are where the combined result is expressed.",
      },
    ],
  },

  "type-scale-generator": {
    metaDescription: "Build a modular type scale for body, small text and six heading roles. Choose a base and ratio, assign steps, preview the sizes and copy CSS variables.",
    privacy: "The scale and its preview are calculated in this tab. Changes to size, ratio or role steps do not create an external request with your settings.",
    keywords: [
      "type scale",
      "ratio",
      "CSS variables",
    ],
    intro:
      "The Type Scale Generator maps repeated size changes onto heading, body and small-text roles. It previews the resulting sizes together and provides CSS variables for a stylesheet.",
    content:
      "A modular type scale begins with a base size and a multiplier. A step of zero uses the base size directly. One step up multiplies the base by the selected ratio. Taking a second step multiplies the result again, so the increase in pixels grows as you climb the scale. A negative step divides by the ratio. This makes it possible to compare hierarchy choices with one coherent set of numbers while assigning specific roles where the reading experience calls for them.\n\nThe Base font size control takes values from 10 to 24px. Ratio offers six choices, including the compact 1.2 and larger choices such as 1.5 and 1.618. Each heading role has a step field, as do body and small. You can place more than one role on the same step. The default mapping gives h6 and body the same size, so you can rely on visual cues such as weight and space when you want those roles to stay close. For a clearer distinction between headings without enlarging the entire scale, adjust only the roles that need more separation.\n\nSet the base to 16px and Ratio to 1.25. Leave body at step zero, then assign h5 to step one, h4 to step two and h3 to step three. Those four roles produce sizes of 16px, 20px, 25px and 31.25px. The CSS variables carry the resulting numbers, so the h3 line uses 31.25px. If h1 stays at step five, it reaches approximately 48.828px, and the ratio between h1 and body is about 3.052. Change the base and every role updates using its current step.\n\nThe role previews use a fixed specimen and adapt their demonstration line height. The export describes font sizes. Your project's font face, leading, layout and text content determine whether the same size will fit. When a larger specimen clips, look at the numeric readout first and then try the setting with the longest real heading. A scale that feels balanced with three words may need a smaller upper role when the headline contains a long product name.\n\nThink of the base as step zero in the calculation. Moving the Body step does not redefine that base. It changes the body variable and changes the H1 to body span reported by the tool. That distinction matters if several projects share a ratio but have different reading-size needs. A positive step can also become very large if you combine a high ratio with a high role setting. Review those sizes in their actual context before treating a full set of generated tokens as production choices.",
    howTo: [
      { step: "Select a base pixel size and a ratio near the hierarchy you want. A smaller ratio creates closer neighboring sizes." },
      { step: "Assign whole-number steps from −6 to 10 to the roles. Align related roles by giving them the same step if that supports your layout." },
      { step: "Check the preview and the H1 to body span, then copy the CSS variables and use them as font sizes in your own rules." },
    ],
    whenToUse:
      "A {{fluid-type-scale-builder|Fluid Type Scale Builder}} is better when each role needs distinct sizes at two viewport widths. After setting sizes, check {{baseline-grid-calculator|the Baseline Grid Calculator}} for the interval between line boxes.",
    faqs: [
      {
        q: "Which role sets step zero?",
        a: "The base size is step zero. Any number of roles may use that step.",
      },
      {
        q: "Does entering a negative number shrink the font?",
        a: "Each negative step applies another division by the chosen ratio.",
      },
      {
        q: "Can two heading levels share a size?",
        a: "Give both the same step and handle the rest of their hierarchy in your design.",
      },
      {
        q: "What does H1 to body span mean?",
        a: "It divides the current h1 size by the current body size. Changing either role's step changes the span.",
      },
      {
        q: "Does the export assign CSS to heading elements?",
        a: "It defines variables on the root. Apply those variables to the selectors you use in your project.",
      },
    ],
  },

  "fluid-type-scale-builder": {
    metaDescription: "Create responsive CSS clamp variables for h1, h2, h3, body and small text from two design widths, body sizes, a root size and a modular ratio.",
    privacy: "The equations and CSS are generated on the device using the numbers in the form. The tool creates no share link or external request with your design values.",
    keywords: [
      "viewport",
      "clamp()",
      "ratio",
    ],
    intro:
      "The Fluid Type Scale Builder turns two viewport and body-size pairs into five CSS variables. The roles grow across a shared width interval, each between its own lower and upper size.",
    content:
      "Design documents often specify a body size at a compact width and another at a large width. This builder uses those two points to calculate a continuous rule for the widths between them. Below the smaller viewport endpoint, the clamp keeps a lower bound. Above the larger endpoint, it sets an upper bound. The preferred part is a combination of a constant in rem and a viewport term. This means the result can grow as the viewport grows while preserving a component that responds to the site's root font size.\n\nThe ratio applies separately to both ends of the body-size range. The tool assigns h3 one step above body, h2 two steps, h1 three steps, and small one step below. Each step multiplies or divides both body sizes, so the headings with greater changes in pixels also have steeper slopes. The role table shows a pixel size range, the signed step, and the clamp() rule for that role. These rules are provided as named root variables. The tool leaves decisions about which components use those variables to you.\n\nFor a worked example, use 320px and 1280px for the min and max viewport widths. Set Min body size to 16px, Max body size to 24px, Root size to 16px and Scale ratio to 1.25. The body range displays 16 to 24px. The body variable uses clamp(1rem, 0.8333rem + 0.8333vw, 1.5rem). The h3 row applies one multiplication, so its range is 20 to 30px. The small row divides both body sizes by 1.25, giving 12.8 to 19.2px. At 800px, halfway between the design widths, the unrounded body equation gives 20px at the specified root.\n\nA viewport width is the width of the window used by vw. The CSS continues growing if the window widens even when your article column has reached its own maximum width. Compare the sizes with the width of the element you apply them to, particularly for nested sidebars or for titles next to a navigation panel. A single shared ratio can also create a display-size range too broad for a compact header. You can assign a different variable or calculate a separate rule for that feature.\n\nPut the smaller width and size in the Min fields. Viewport endpoints must be at least one pixel apart, and the ratio takes values from 1 to 2. A ratio of 1 is useful for confirming the endpoint math because every role then shares the body rule. CSS coefficients are rounded for portability and readability. And if a user's root size differs from the one used in the calculation, both rem bounds and the slope's effective crossing points in pixels can shift.",
    howTo: [
      { step: "Enter the two viewport widths at which you have size decisions for body text." },
      { step: "Set the body sizes, the project's reference root size and the scale ratio. Read the five size ranges to catch unintended differences." },
      { step: "Copy the CSS variables and apply them to text roles in your stylesheet. Compare the result with your reference viewport widths and a changed browser text preference." },
    ],
    whenToUse:
      "Use the {{css-clamp-calculator|CSS Clamp Calculator}} for a single dimension with a sample table across the viewport range. The {{type-scale-generator|Type Scale Generator}} provides individually assigned steps when the whole system uses fixed sizes.",
    faqs: [
      {
        q: "What happens if both body sizes are equal?",
        a: "The preferred term has a zero viewport coefficient, so each role is flat across the interval while still receiving its own scale factor.",
      },
      {
        q: "Does Root size change my website root?",
        a: "The value converts pixels to rem in the export. It leaves the consuming page's root style and user preferences in effect.",
      },
      {
        q: "Why does Small show a fraction of a pixel?",
        a: "One negative step divides by the ratio and can produce a fractional CSS size.",
      },
      {
        q: "Is the same slope used for h1 and body?",
        a: "Each role has a slope based on its own pixel growth spread over the same viewport interval.",
      },
      {
        q: "Will these variables change the line spacing?",
        a: "Apply them to font-size. Set leading and margins where the variables are used.",
      },
    ],
  },

  "baseline-grid-calculator": {
    metaDescription: "Calculate a baseline spacing unit from body size and leading, fit a heading to whole rows, and export line-height and spacing tokens in CSS.",
    privacy: "The calculator processes size and spacing values in the browser. It exports CSS text and has no project upload or cloud save.",
    keywords: [
      "baseline unit",
      "line box",
      "spacing",
    ],
    intro:
      "The Baseline Grid Calculator plans vertical spacing by turning the body line box into a repeatable unit. It shows how many units a heading needs before giving you CSS and eight spacing increments.",
    content:
      "A baseline grid is a way to keep successive regions of a composition in a consistent vertical rhythm. Start with a body font size and a unitless line-height. Multiplying them gives the height of one body line box, which is the baseline unit used here. It can also be used as the increment for padding or margins. Think of the unit as the vertical distance between repeated body lines. Exactly where the glyph baseline lands within the box still depends on the font and the surrounding layout.\n\nThe heading inputs describe the size and line height you would use if there were no grid. The calculator first finds the natural heading line box. If that box is not a whole multiple of the body unit, it rounds upward to the next row. The snapped unitless line-height divides the resulting box by the heading font size. In effect you reserve space for the natural line box within an integer number of grid rows. The approach can increase the line height, especially when a natural value is just past a multiple.\n\nFor example, use the defaults of 16px body size and 1.5 body line-height. The baseline unit is 24px or 1.5rem at the 16px root size. A 40px heading with line-height 1.2 has a natural box of 48px, so the tool uses exactly two rows and returns 1.2. Change Heading line-height to 1.3, leaving the heading size fixed. The heading now requires 52px before snapping, which goes up to 72px across three rows. The new heading line-height is 1.8. The first four spacing values are 24, 48, 72 and 96px in either case.\n\nThe exported CSS sets the body and h1 font sizes and line heights and includes eight spacing custom properties. It applies a two-unit starting margin and a one-unit ending margin to the heading as an example. In a real page, check how the heading margins interact with margins on neighboring blocks. Margins can collapse in ordinary flow, and borders, images or form controls also contribute to where the next line begins. Matching every value to the same token can still be helpful even where an element doesn't contain any text.\n\nA baseline grid does more for consistent spacing when readers can comfortably read the content at the chosen leading. A tight grid should leave room for accents and descenders and for wrapped headings. The math cannot inspect font metrics, prove that the glyph baselines line up, or predict the height of an arbitrary page component. Compare the suggested leading in the actual layout and account for font substitution and changes in wrapping when using it on screen.",
    howTo: [
      { step: "Enter the body size and a unitless body line-height that feels appropriate for your paragraphs." },
      { step: "Enter the heading size and desired heading leading, then check its natural and snapped line boxes side by side." },
      { step: "Set your root size for the rem readouts. Copy Grid CSS and adapt the spacing variables to the blocks of your document." },
    ],
    whenToUse:
      "Use the {{type-scale-generator|Type Scale Generator}} to select sizes for several roles. The {{text-column-layout-builder|Text Column Layout Builder}} helps assess how the same leading works in constrained reading columns. Use the {{table-of-contents-typesetter|Table of Contents Typesetter}} to lay out the chapter labels and page numbers alongside the same spacing rhythm.",
    faqs: [
      {
        q: "Will changing the root size change the heading rows?",
        a: "The grid is calculated in pixels first. Root size changes the rem equivalents displayed by the tool.",
      },
      {
        q: "Why do some headings need an extra row for a small change?",
        a: "The calculator rounds the desired line box upward to keep at least the requested clearance.",
      },
      {
        q: "Does the tool know my font's baseline offset?",
        a: "It uses font size and line height. Those two inputs alone cannot identify the baseline offset inside the box.",
      },
      {
        q: "How should I interpret an exact multiple?",
        a: "A 48px heading box on a 24px grid occupies two rows without needing an increase.",
      },
      {
        q: "Where can I use the exported spacing steps?",
        a: "The variables can set margins, padding or gaps whenever a whole multiple of the body unit makes sense.",
      },
    ],
  },

  "line-height-optimizer": {
    keywords: [
      "line height optimizer",
      "leading",
      "measure",
      "clamped",
    ],
    intro:
      "The line height optimizer returns a leading value derived from four inputs — size, measure, family and weight — using a formula it prints in full. The point is not the number but that the number is inspectable and can be argued with.",
    content:
      "The line height optimizer takes the four properties that actually move leading and returns a single value with the arithmetic shown. The formula is 1.2 plus 4.8 divided by the font size, plus the measure in characters minus 65 divided by 100, plus 0.03 for a serif and minus 0.03 for a weight of 600 or heavier, all clamped between 1.05 and 2.0.\n\nThree readings of that formula show how it behaves.\n\n- At 16px on a 65-character measure the size term gives 1.5, which is the familiar default for body text.\n- At 12px the same term rises to 1.6, because small text needs proportionally more air between lines to keep the eye from skipping.\n- At 32px it falls to 1.35, which is why display sizes tighten as they grow rather than holding the body value.\n\nThe measure term does the rest. A long line needs more leading because the return sweep is longer and a misread line is easier to lose; a short line needs less. The family and weight adjustments are small nudges: serifs sit fractionally airier because their stroke contrast breaks up at small sizes, and heavy weights can close up because their counters are already large in the reader's eye. Every value is clamped at both ends, so an extreme input returns the nearest sensible value rather than an unusable number.\n\nThe panel also states the band the measure should be in. Below 45 characters the line rhythm breaks and the reader stumbles at every wrap; from 45 to 75 is the comfortable reading band; past 75 the return sweep becomes a search and the text needs either more leading or a shorter column. Its own preview uses the recommended value at a maximum width derived from the character count, so the number can be judged in running text rather than as a figure.\n\nThree starting points are offered beside the recommendation: a compact setting one tenth below the result for dense interfaces and large headings, the recommended value itself, and an airy editorial setting up to 0.15 above, capped at the top of the clamp. The exported CSS carries the size and the leading with the pixel value in a comment, and a note that large text — above 24px, or above 18.66px at a bold weight — may drop to between 1.1 and 1.3, since those thresholds are where the accessibility guidance relaxes.\n\nWhat the model does not do is measure the face, which is the honest limit of any leading formula.\n\n- Line-height recommendations depend on x-height and vertical metrics as well as on size, so two faces set at 16px on the same measure can want different leading while the formula returns one value for both.\n- The measure is entered in characters rather than measured from the face, so a condensed font's real line length is not what the arithmetic is working with.\n- The clamps at 1.05 and 2.0 mean an extreme input returns the nearest usable value rather than a warning.\n- The preview is a single paragraph at a single width, so a value that reads well there still has to be checked against a narrow column and a wide one.\n\nIt is a starting point with a printed derivation, which is more useful than a table of defaults and less authoritative than the type designer's own specification.",
    howTo: [
      { step: "Enter the font size and the measure in characters, since those two terms carry most of the result." },
      { step: "Choose the family and the weight so the two small adjustments are applied, and read the measure verdict at the same time." },
      { step: "Compare the recommendation with the compact and airy starting points, and pick the one the layout needs rather than the middle by default." },
      { step: "Copy the CSS and keep the pixel value in the comment, because a unitless line-height in a different font size will change behind your back." },
    ],
    whenToUse:
      "Reach for it when body text feels crowded or floaty and the leading has been inherited rather than chosen, when a long measure has to be justified before the column width is changed, or when a design system needs a first value for every size in its scale. The formula is the deliverable. For the ladder those sizes come from, the {{type-scale-generator|type scale generator}} builds the steps, the {{paragraph-width-optimizer|paragraph width optimizer}} settles the measure in characters, and the {{baseline-grid-calculator|baseline grid calculator}} snaps the result to a vertical grid.",
    faqs: [
      {
        q: "Why does leading fall as the font size rises?",
        a: "Because the x-height grows with the size while the line box grows faster, so a display setting already has generous vertical space relative to its letters. The formula reflects that: the size term contributes 1.6 at 12px and 1.35 at 32px, which is the same optical correction a designer makes by hand at each end.",
      },
      {
        q: "How does the measure change the recommendation?",
        a: "Longer lines need more leading. The term adds one hundredth of a line-height for every character over 65 and subtracts the same for every character under it, so a 90-character measure gains a quarter of a line-height over the default while a 40-character measure tightens.",
      },
      {
        q: "What counts as large text for the relaxed guidance?",
        a: "Above 24 pixels, or above 18.66 pixels at a bold weight, where the accessibility guidance allows a lower contrast ratio and a tighter leading. That is the case where 1.1 to 1.3 becomes acceptable, and the exported CSS notes it beside the value so the tighter setting is a decision rather than an accident.",
      },
      {
        q: "Why is the result a unitless line-height?",
        a: "So it keeps its proportion when the font size changes. A pixel value is useful as a comment for checking the box height, but shipping it as the declaration means the leading breaks the moment the size is overridden by a responsive rule. The unitless form is inherited and recomputed against the current size.",
      },
      {
        q: "Can I trust the number without looking at the page?",
        a: "No, and the panel says so. The formula cannot see x-height, vertical metrics, or the width of the actual face, so two families at the same size and measure can want different leading. It is a start value with a stated derivation — the preview is there so the final judgement is made on running text.",
      },
    ],
  },

  "letter-spacing-calculator": {
    keywords: [
      "letter spacing calculator",
      "tracking",
      "em",
      "uppercase",
    ],
    intro:
      "The letter spacing calculator converts a tracking value between em, pixels and the thousandths-of-an-em number design tools use, and names the value that suits the size and the role. The conversion is the boring half; the size table is the useful half.",
    content:
      "The letter spacing calculator turns one tracking value into every form it is written in. Enter a number in em or in pixels along with the font size, and it returns the em value, the pixel value at that size, and the design-tool tracking number — thousandths of an em, so a value of 0.02em reads as tracking 20. That one convention is the reason tracking looks like a different quantity in a design file and in a stylesheet.\n\nThe size and role selection then names a recommended value, taken from a table of optical bands.\n\n- 10 to 12px body text wants about 0.02em positive tracking, because tiny letters crowd as they rasterise.\n- 13 to 16px body text sits at zero: the spacing the designer drew is the spacing intended.\n- 17 to 24px tightens slightly to minus 0.01em, and the bands above it continue in the same direction to minus 0.02em at 41px and up.\n- Uppercase always wants positive tracking, from 0.08em at the smallest sizes down to zero at the largest, because capitals are drawn to be spaced and their sidebearings assume surrounding lowercase.\n- Display headings want negative tracking at every size in the table, from minus 0.01em to minus 0.03em, since large letters show their sidebearings as gaps.\n\nThe role selector is separate from the size on purpose. A 14px uppercase label and a 14px paragraph sit in the same band and want opposite values: positive tracking for the capitals, zero for the sentence case. That is why the table has three columns rather than one recommendation per size, and why the readout gives the recommended value in both em and pixels for the size entered.\n\nThe exported CSS writes the font size and the letter-spacing together, with the pixel equivalent in a comment, and the em form is the declaration because it survives every breakpoint. A pixel value would have to be rewritten at each size in a responsive scale, which is exactly what the tracking number exists to avoid.\n\nFour things the tool does not claim, and each one matters when a value is applied to real text.\n\n- The bands are optical rules of thumb rather than measurements of a specific face, and faces differ: a geometric sans with already-wide sidebearings needs less positive tracking than a condensed grotesque.\n- Letter-spacing is not kerning, and no value here fixes a bad pair inside a word.\n- Positive tracking adds space after the final letter as well as between letters, so a centred line of tracked capitals drifts left of true centre by half that space; a negative trailing margin of the same size cancels the phantom space and restores the centre.\n- Nothing checks the result against the actual typeface, since the tool works in numbers rather than in a rendering, so the final judgement is still made by eye on real text at the size it ships.\n\nTreat it as a conversion table and a starting band, then confirm the value on the face and the size the project actually uses.",
    howTo: [
      { step: "Enter the font size, then type the tracking value in whichever unit you have it — em, pixels or a design-tool number — and read the conversion." },
      { step: "Choose the text role, since uppercase and sentence case want different values at the same size." },
      { step: "Compare the entered value with the recommended one for that size and role, and use the table to see how it changes up and down the scale." },
      { step: "Copy the CSS in em, keeping the pixel readout as a comment for the size you are working at." },
    ],
    whenToUse:
      "Reach for it when a tracking value has to be translated between a design file and a stylesheet, when a size ladder needs a tracking value per step rather than one global setting, or when a line of uppercase looks cramped and the reason is that capitals are drawn to be spaced. The unit conventions are the part worth learning. For the full role table in CSS custom properties, the {{css-letter-spacing-tool|CSS letter spacing tool}} writes it out; the {{font-letter-spacing-tester|font letter spacing tester}} shows the values on real text, and the {{type-scale-generator|type scale generator}} supplies the sizes the bands refer to.",
    faqs: [
      {
        q: "What is design-tool tracking in CSS terms?",
        a: "It is thousandths of an em, so a tracking of 20 is 0.02em and a tracking of minus 15 is minus 0.015em. Design tools show it as a whole number because the em is implied by the text size, which is also why the same number produces a different pixel gap at every size.",
      },
      {
        q: "Why does uppercase need positive tracking?",
        a: "Because capitals are designed to sit before and after lowercase letters, so their sidebearings assume a wider neighbour. Set next to each other they look crowded even when the spacing is technically correct. A little positive tracking restores the rhythm, which is why the uppercase column runs from 0.08em at the smallest sizes down to zero at the largest.",
      },
      {
        q: "Should body text ever be tracked?",
        a: "Not at normal reading sizes. The spacing in a text face is the designer's optical decision, and second-guessing it with a global value usually makes the paragraph worse rather than better. The exceptions are very small text, which needs a touch of positive tracking to survive rasterisation, and dense tabular figures.",
      },
      {
        q: "Why is letter-spacing written in em rather than pixels?",
        a: "Because em values scale with the font size. A declaration in pixels applies the same absolute gap at every size, so a value tuned on a heading becomes a visible gap on a caption. The em form is also what allows one declaration to hold across a responsive scale where the size keeps changing.",
      },
      {
        q: "Does tracking fix a badly spaced pair?",
        a: "No. Tracking acts on every gap in the run, while a bad pair is one relationship between two specific letters, which only kerning or a different face can fix. Positive tracking can make a tight pair less noticeable, but it also opens every other gap by the same amount.",
      },
    ],
  },

  "css-typography-token-generator": {
    keywords: [
      "css typography token generator",
      "design tokens",
      "custom properties",
      "modular scale",
    ],
    intro:
      "The CSS typography token generator exports one modular scale twice: as a block of CSS custom properties and as a JSON token object. Sizes and leading ship together, so a token carries the pairing rather than leaving it to whoever consumes it.",
    content:
      "The CSS typography token generator turns a base size, a ratio and three font stacks into a token set that can be dropped into a design system. It emits the same values twice — as CSS custom properties for a stylesheet and as a JSON object for whatever build step consumes tokens — which is the practical way to keep one source of numbers in a project that has both.\n\nThe token set has a fixed shape, described by the panel before anything is generated.\n\n- Nine size steps named from 2xs to 4xl, running from two steps below the body to six above it, so the scale covers small print and display sizes in one ladder.\n- A paired line height for each step, loosening to 1.6 at the small end, holding at 1.5 for body, and tightening to 1.4, 1.25 and then 1.15 as the steps grow.\n- Three family tokens — body, heading and monospace — carried as complete stacks rather than as single family names, so a token can be applied without a second fallback decision.\n\nThe emitted set is twenty-one declarations: nine sizes, nine leadings and three families. Two readouts describe the scale's span rather than its contents: the size range, from the smallest step to the largest in pixels, and the full scale factor, which is the largest size divided by the smallest and therefore the number that says how dramatic the ladder is. A prefix control renames the token namespace, so the set can land as a project's own tokens rather than as a generic one, and the JSON mirrors the same three groups with sizes and leadings as keyed objects.\n\nThe interesting decision the tool makes for you is the leading pairing. A modular scale produces sizes, not line heights, and design tokens that ship sizes alone leave every consumer to guess the leading. Pairing them by rule — looser at the small end, tighter at the top — matches what a designer would do by hand and keeps the relationship stable when the base size changes.\n\nWhat the tool does not do is scale fluidly, and a few other decisions are left outside it.\n\n- Every pixel value is fixed, so a responsive project still needs clamp declarations on top, and the heading scale visualizer is the tool for that layer.\n- The leading values are paired by rule rather than measured, so a face with unusual vertical metrics may need one or two of them adjusted after a look at real paragraphs.\n- The JSON and the CSS are generated side by side but nothing keeps them in step afterwards, so editing one output by hand starts a divergence that is invisible until a release.\n- The token names are fixed to the nine-step ladder, so a project whose scale has a different number of steps renames or extends the set by hand.\n- No spacing tokens are emitted, so the margins between type blocks stay outside the system even though the sizes and leadings are inside it.\n\nUsed as the single source for type values, the block turns a scale into something a build step and a stylesheet can share; the discipline is copying it rather than editing it.",
    howTo: [
      { step: "Set the base size and the ratio, then read the size range and full scale factor to check the ladder is as dramatic as the design needs." },
      { step: "Set the prefix so the tokens land in the project's own namespace, and confirm in the CSS output that no name collides." },
      { step: "Replace the three family stacks with the project's real stacks, since they ship as complete fallback chains." },
      { step: "Copy both outputs — the custom properties into the stylesheet and the JSON into the token pipeline — and treat the generated block as the source rather than editing either by hand." },
    ],
    whenToUse:
      "Reach for it when a type scale has to be handed to a build step as well as to a stylesheet, when a project has sizes but no agreed leading per size, or when a design system needs a scale named consistently from small print to display. The paired leading is the part that saves the most argument. For the steps themselves the {{modular-scale-calculator|modular scale calculator}} and the {{type-scale-generator|type scale generator}} derive the ladder, the {{heading-scale-visualizer|heading scale visualizer}} adds the fluid clamp layer on top, and the {{letter-spacing-calculator|letter spacing calculator}} supplies the tracking values that belong to each step.",
    faqs: [
      {
        q: "Why does each size token carry a line height?",
        a: "Because a scale defines sizes, not leading, and shipping sizes alone leaves every consumer to invent a leading per size. Pairing them by rule — looser for small text, tighter as the size grows — keeps the relationship between size and leading stable even when the base size changes and every token moves.",
      },
      {
        q: "What do the size range and scale factor readouts mean?",
        a: "The range is the smallest and largest size in the set, in pixels, which tells you whether the ladder covers what the project needs. The scale factor is the largest size divided by the smallest, so it expresses how dramatic the ratio is in a single number that can be compared between candidate ratios.",
      },
      {
        q: "Are the tokens fluid or fixed?",
        a: "Fixed. Every size is a pixel value, so a heading that has to grow with the viewport still needs a clamp declaration around the token. That is deliberate: tokens are the stable values, and the fluid behaviour is layered on top where it can be tuned per breakpoint.",
      },
      {
        q: "Can I add a step to the scale?",
        a: "Not through the tool. The nine names from 2xs to 4xl are fixed and map to the nine steps, so a scale with more levels has to be renamed or extended by hand after export. Keeping the names fixed is what allows the JSON and the CSS to describe the same set without a mapping table.",
      },
      {
        q: "Why ship the same values as JSON as well as CSS?",
        a: "Because design systems usually have two consumers: the stylesheet, which wants custom properties, and a build step or documentation site, which wants structured data. Emitting both from one configuration is what keeps them consistent; editing one output afterwards is exactly how they drift apart.",
      },
    ],
  },
};
