import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 20.
 *
 * Skipped from this window:
 *  - nearest-named-color-finder — renders the identical ColorNameLookup as the
 *    already-authored color-name-lookup. The pantone and RAL reference slugs that
 *    share the same component are flagged, so this cluster has one honest page and
 *    six aspirational ones.
 *  - material-ui-color-exporter / chakra-ui-color-exporter — flagged; both render the
 *    Tailwind class generator.
 */
export const SEO_BATCH_20: Record<string, ToolSeo> = {
  "monochromatic-palette-generator": {
    privacy: "The monochromatic strip is calculated from the Color field in page state. This component has no palette-storage or upload operation; its Copy buttons write individual result strings to the clipboard.",
    keywords: [
      "monochromatic palette generator",
    ],
    intro:
      "Build five OKLCH lightness variations from one HEX base. The middle swatch is the base, with two darker and two lighter calculations around it.",
    content:
      "The monochromatic palette generator makes a fixed five-color strip from the Color input. Its rule changes OKLCH lightness while carrying the base’s chroma and hue into each calculation. This is a lightness exploration rather than a search for five independently chosen colors. The original input sits in the third position, making it possible to compare the calculated steps with the value you supplied.\n\nType a complete three- or six-digit HEX code in Color, or use the colored square to choose a base visually. A complete value updates the strip immediately. There is no Generate button, harmony selector or count slider on this dedicated page. Each swatch shows a HEX label and a Copy button. The layout can wrap the five swatches into rows, but their source order remains the same: lower-lightness calculations first, the base in the center, then higher-lightness calculations.\n\nThe method first converts the base to OKLCH coordinates L, C and h. In the shared helper those coordinates are rounded to four decimal places for lightness and chroma, and one decimal place for hue. The five requested lightness values are L minus 0.30, L minus 0.15, L itself, L plus 0.15 and L plus 0.30. Calculated values are clamped between 0 and 1 before conversion to sRGB HEX. The center keeps the original base string rather than recalculating it.\n\nWorked example: entering #FF0000 returns #8E0000, #C60000, #FF0000, #FF5B48 and #FF937B in that order. These values were checked by running harmonyColors with the mono rule. The red base converts to approximately OKLCH(0.6280, 0.2577, 29.2), so the requested lightness coordinates are 0.3280, 0.4780, 0.6280, 0.7780 and 0.9280. Copying the fourth swatch therefore gives #FF5B48 as the displayed six-digit color, rather than a white-mixing percentage or an HSL instruction.\n\nHolding the requested hue and chroma does not guarantee that the final HEX colors retain exactly those coordinates. Some OKLCH coordinates lie outside sRGB; conversion to HEX clips RGB channels to their valid range. That can shift apparent hue and reduce or alter the resulting chroma. In particular, a bright saturated base can produce lighter outputs that look less saturated or more orange. The page exposes the final swatches, not a gamut warning or the intermediate OKLCH values.\n\nLightness clamping also matters near the endpoints. A very pale base has little room for two higher steps, while a very dark base has little room below it. Requested coordinates can coincide after clamping, so five positions do not promise five distinct HEX values. Neutral inputs have little chroma to carry across the steps. There is no control to widen or narrow the 0.15 spacing, replace a single swatch, or reorder the output.\n\nUse the strip to compare candidate depths for one color family, then test the exact foreground and background you plan to use. Equal differences in OKLCH lightness are not a contrast-ratio guarantee, and adjacent swatches can be unsuitable for text on each other. This page neither assigns semantic roles nor checks readability. Incomplete HEX input remains a draft with an error while the previous strip stays active; CSS color names, alpha HEX and functional color strings are not accepted by this Color field.",
    howTo: [
      { step: "Set Color to the HEX base whose lightness range you want to explore." },
      { step: "Compare the five swatches, using the third position to locate the unchanged base." },
      { step: "Press Copy on an individual step and check its intended text/background pairing separately." },
    ],
    whenToUse:
      "Choose the five-step strip for a compact comparison around a base. {{color-shades-generator|Color Shades Generator}} explores the darker direction in more steps, while {{color-tints-generator|Color Tints Generator}} explores the lighter direction.",
    faqs: [
      {
        q: "Which monochromatic swatch preserves my original HEX?",
        a: "The third of five positions is the base string. The other four are calculated from its rounded OKLCH coordinates with fixed lightness offsets.",
      },
      {
        q: "Why can a monochromatic result shift hue after HEX conversion?",
        a: "Hue is held in the requested OKLCH coordinates, but a requested color outside sRGB is clipped when converted to HEX. Its final measured hue can therefore differ.",
      },
      {
        q: "What happens to monochromatic steps above lightness 1?",
        a: "Calculated lightness is clamped to 1, just as values below 0 are clamped to 0. This can collapse multiple positions to the same requested endpoint.",
      },
      {
        q: "Are the monochromatic offsets percentages of the original lightness?",
        a: "They are absolute OKLCH increments of 0.15 and 0.30, added to or subtracted from L. They are not 15% and 30% multipliers of the base.",
      },
    ],
  },

  "multi-color-picker": {
    keywords: [
      "multi color picker",
      "pick multiple colors",
      "build a color palette manually",
      "color palette builder",
      "add colors to a palette list",
    ],
    intro:
      "The multi color picker collects colors one at a time into a palette list, with a count, a remove button on each swatch and a single copy for the whole set.",
    content:
      "The multi color picker has two halves. On one side is a colour field and a button labelled Add to palette. On the other is a panel headed with the number of colours collected so far, containing a small swatch for each with a remove cross in its corner, and a Copy all button once there is at least one entry. The empty state says so plainly rather than showing an empty grid.\n\nThe workflow is a loop that suits the way palettes are actually assembled:\n\n- Pick a colour, press Add to palette, pick another, add it — there is no step limit and no slots to fill, so the tool never prescribes how many colours a palette should hold.\n- Each swatch is drawn small enough that a longer list still reads at a glance, and removal is per entry rather than a single undo.\n- One Copy all button puts every value on the clipboard as an uppercase comma-separated sequence, in the order added, while individual swatches carry their own copy buttons.\n\nWhat makes this different from the generators elsewhere in the domain is that nothing is suggested. Every other palette tool produces colours from a rule — a harmony, a theme, an image, a base colour — and the result is coherent by construction. This one takes whatever you give it, which means it can express a palette that comes from somewhere else entirely: a brand guide, a photograph you already matched by eye, a competitor's site, a physical sample. It is a container, and the ordering and editing are the whole feature.\n\nThe copy behaviour is worth noticing because it is the reason the tool is faster than a notes app. Copy all puts every value in the list on the clipboard as an uppercase comma-separated sequence, in the order added, so the palette can be pasted into a design review, a message or a code comment as one string. Individual swatches also carry their own copy buttons for when only one value is needed.\n\nThe honest limits all follow from the tool being manual:\n\n- Duplicates are allowed — adding the same colour twice produces two entries and nothing warns you.\n- There is no reordering, so the order in the list is the order you add, and correcting it means removing and re-adding.\n- Nothing is saved: reloading the page clears the palette, and there is no contrast checking, no naming and no way to swap a colour in place once it is in the list.\n\nUsed as a multi color picker, it covers a task the generators cannot: assembling a palette from colours that already exist, with the ability to prune as you go. If you want to pick multiple colors deliberately, or to build a color palette manually rather than having one proposed, this is the direct route — a color palette builder with no opinions, where the only thing you supply is the judgement and the only thing it supplies is a tidy list and a way to add colors to a palette list in one string.",
    howTo: [
      { step: "Pick a colour with the field." },
      { step: "Press Add to palette — the swatch appears in the list and the count updates." },
      { step: "Repeat for each colour, using the remove cross on any swatch you want to drop." },
      { step: "Press Copy all to take the whole list as a comma-separated string." },
    ],
    whenToUse:
      "Use this when a palette already exists in your head, on a brand sheet or in a photograph, and it needs to be collected in one place. Use a generator when you want the colours proposed rather than transcribed. When the colours should be proposed rather than transcribed, the {{palette-locker|palette locker}} and the {{random-palette-generator|random palette generator}} build a set from a rule, and the {{palette-comparison|palette comparison}} reads a finished list.",
    faqs: [
      {
        q: "Is there a limit on how many colours I can add?",
        a: "No. The list grows as long as you keep adding, and the panel shows the running count rather than a fixed set of slots.",
      },
      {
        q: "What does Copy all produce?",
        a: "Every value in the list in the order you added them, upper-cased, separated by commas, so the whole palette can be pasted as a single string.",
      },
      {
        q: "Can I add the same colour twice?",
        a: "Yes, and nothing warns you. Duplicates are easy to introduce in a long list, so skim it before copying.",
      },
      {
        q: "Is the palette saved between visits?",
        a: "No. The list lives in the page only and is cleared on reload, so copy anything you want to keep before navigating away.",
      },
      {
        q: "Can I reorder entries once they are in the list?",
        a: "No. The list keeps the order you added colours in, so moving an entry means removing it and adding it again at the end.",
      },
    ],
  },

  "multi-stop-gradient-builder": {
    keywords: [
      "multi stop gradient builder",
      "three color gradient",
      "gradient with multiple stops",
      "multi color gradient css",
      "gradient stops builder",
    ],
    intro:
      "The multi stop gradient builder opens with a three-color ramp and lets you add, position and remove stops while the CSS declaration updates live.",
    content:
      "The multi stop gradient builder is the general-purpose ramp builder. It starts further along than the other gradient tools in this domain: instead of the usual pair of colours it opens with three — a blue at the start, a purple at the midpoint and a red at the end — so the moment the page loads there is already a multi-stop gradient on screen to work from.\n\n- Every stop gets its own row — a colour field and a position slider together — with a Remove button that appears once more than two remain.\n- The guard matters: a gradient with fewer than two colours has nothing to interpolate between, so the builder refuses to let you get there.\n- Add stop appends an entry at the midpoint of the ramp rather than at the end, so a new colour is immediately visible and can be dragged either way.\n\nThe distinction between this and a two-stop gradient is not just the number of colours. With two stops, every value on the ramp is a straight interpolation between the endpoints, and the only design decision is which two colours. With three or more, the positions matter as much as the colours: stops spread evenly give a smooth progression through the middle colour, while stops pushed towards one end compress the transition and leave flat colour on the other side. Pulling two stops onto the same position produces a hard edge instead of a blend. That is the vocabulary this tool exists to let you use, and it is why the position sliders are as important as the colour fields once you go past two colours.\n\n- Stop positions do not have to be in order: the browser sorts them before painting, so dragging the middle stop past the first only reorders the ramp.\n- Two stops at identical positions produce an abrupt transition rather than an error, which is the standard way CSS builds a hard stop.\n\nThe angle slider covers the full circle from zero to three hundred and sixty degrees, and the declaration is always written in degrees rather than as a direction keyword. Copy takes the whole thing as a background declaration. There is no radial or conic option here — this page builds linear ramps — and no interpolation-space control, so the browser's default interpolation applies.\n\nWhere a multi-stop gradient is worth the extra complexity is any surface that has to carry a story: a sky going from deep blue through orange to pale yellow, a chart background that signals a threshold, a hero that needs two hues plus a light passage between them. Two colours give a direction; three give a sequence. As a multi stop gradient builder it makes that structure editable rather than hand-written: a gradient with multiple stops can be reshaped by dragging rather than by editing numbers in a text editor. For a three color gradient or any other multi color gradient css, this gradient stops builder keeps the declaration in step with what you see, which is the difference between guessing at a ramp and watching it change.",
    howTo: [
      { step: "Start from the three default stops, or recolour them with the colour fields." },
      { step: "Drag the position sliders to control where each colour sits along the ramp." },
      { step: "Use Add stop for more colours — new stops arrive at the midpoint — and Remove to simplify." },
      { step: "Set the angle, then copy the background declaration." },
    ],
    whenToUse:
      "Use this when a ramp needs three or more colours, or when stop positions have to be placed precisely. Use the two-stop angle adjuster for simple direction changes, or the stop editor when the axis should stay fixed horizontally. For a two-colour sweep with no interior positions to place, the {{linear-gradient-generator|linear gradient generator}} is the same builder with fewer controls, and a ramp whose axis should stay put while the stops are placed is the {{gradient-color-stop-editor|gradient color stop editor}}.",
    faqs: [
      {
        q: "How many stops can I use?",
        a: "As many as you need. Add stop appends another entry at the midpoint, and Remove appears on each row once more than two remain.",
      },
      {
        q: "What happens if I move a stop past another one?",
        a: "Nothing breaks. The browser sorts stops by position before painting, so dragging the middle stop to the left of the first simply reorders the ramp.",
      },
      {
        q: "How do I make a hard edge?",
        a: "Place two stops at the same position. The transition between them collapses to a line, which is the standard way CSS expresses a hard stop.",
      },
      {
        q: "Can I build a radial or conic gradient here?",
        a: "No. This page produces linear ramps only, with the direction given in degrees. Radial and conic generators are separate tools.",
      },
      {
        q: "What colour does a new stop arrive with?",
        a: "A random one, chosen the moment Add stop is pressed. It lands at the midpoint of the ramp, so the position is sensible from the start and recolouring it is the only step left.",
      },
    ],
  },

  "muted-color-generator": {
    privacy: "Muted requests are generated locally from random numbers and held in the current component state. Copy exports one HEX; this route does not save a palette history or read previously selected colors.",
    keywords: [
      "muted color generator",
    ],
    intro:
      "Muted Color Generator draws five independent OKLCH requests within a low-chroma range. Generate muted palette replaces all five candidates at once.",
    content:
      "The muted color generator uses a low-chroma OKLCH recipe to make five solid color candidates. Its requested hue spans the full circle, lightness ranges from 0.40 to 0.70, and chroma ranges from 0.03 to 0.07. Muted refers to that relatively small chroma interval. It is not a filter that desaturates an uploaded image or a command that mutes an existing brand palette you supply.\n\nAfter initialization, five swatches appear with individual Copy buttons. Generate muted palette requests another full set. There is no base Color field, saturation slider, hue selector, palette-size setting or combined CSS panel. The button does not retain a favored slot while replacing the others. Copy any candidate you want before generating again because the component provides no saved-roll list or undo control.\n\nFor each position, the source draws hue h from 0 through 360, lightness L from 0.40 through 0.70 and chroma C from 0.03 through 0.07 using separate Math.random calls. It wraps hue into the circular range and converts the OKLCH request to sRGB HEX. All three coordinates can change between generations; this differs from themed preset generators that hold hue and lightness positions fixed while drawing only chroma.\n\nWorked example: controlling every random draw to 0.5 gives requested hue 180 degrees, L 0.55 and C 0.05. Executing the component’s actual effect produces five copies of #507B73. The identical output follows from giving every slot the same controlled coordinates; the implementation does not reject duplicates. A normal press does not expose those coordinates or provide a seed field for recreating this check.\n\nThe requested hue is a continuous draw rather than an integer-degree bucket. Output remains byte-rounded HEX, so different floating-point requests can converge to the same or similar final colors. Low chroma also makes neighboring hue changes subtle. A five-slot muted set is therefore not a promise of five categories that are easy to distinguish in a small chart, nor does it ensure a balance of warm and cool hues.\n\nThese coordinates are OKLCH lightness and chroma, not HSL percentages. A muted value can still be too light or too close to a surface for readable text, and a smaller chroma does not automatically improve a specific contrast ratio. HEX conversion can clip a request outside sRGB, changing the measured coordinates. There is no gamut indicator, color-distance display, contrast badge or color-vision simulation on this page.\n\nThe component supplies opaque HEX values only, without alpha, role names or a dark/light theme pairing. Its Copy action transfers one swatch rather than the entire palette. Use the actual final value against the intended background when deciding how to adopt it, and retain other distinctions when color carries meaning. The current roll is independent of the date and any Color Picker history. If you need to reduce chroma from a particular known HEX rather than explore unrelated random inputs, a base-driven tone generator is the appropriate separate workflow.",
    howTo: [
      { step: "Let the five muted candidates populate." },
      { step: "Press Generate muted palette for another set of independent hue, lightness and chroma draws." },
      { step: "Copy the desired HEX and test it in its intended context before replacing the roll." },
    ],
    whenToUse:
      "Use this low-chroma random recipe for candidate colors. {{color-tones-generator|Color Tones Generator}} instead reduces chroma from a supplied base, while {{warm-color-generator|Warm Color Generator}} restricts hue to a warmer interval.",
    faqs: [
      {
        q: "What makes this muted recipe different from a tone ramp?",
        a: "It draws five unrelated OKLCH colors within ranges. A tone ramp starts from a supplied base and reduces its chroma in ordered steps.",
      },
      {
        q: "Does Generate muted palette change only hue?",
        a: "The effect independently redraws hue, lightness and chroma for each position. None of those coordinates is fixed to its previous value.",
      },
      {
        q: "Why can muted swatches be hard to tell apart?",
        a: "Low chroma and unconstrained independent draws can yield similar final HEX colors. No minimum separation is enforced.",
      },
      {
        q: "Can I lower the chroma range further with a control?",
        a: "The 0.03–0.07 interval is fixed in the recipe. The page has no coordinate-range editor.",
      },
    ],
  },

  "neon-color-generator": {
    keywords: [
      "neon color generator",
      "neon color palette",
      "bright neon colors",
      "neon hex codes",
      "fluorescent colors generator",
    ],
    intro:
      "The neon color generator produces five colors at a fixed high brightness and maximum saturation in random hues, giving the fluorescent look of neon signage.",
    content:
      "The neon color generator returns five swatches at a time, each with its hex value and a copy button, plus a button that generates a fresh set. The defaults are vivid the moment the page loads: every swatch sits at a high lightness and at the highest saturation the colour space will allow, which together produce the glowing, poster-like quality the name promises.\n\n- Both of those parameters are fixed.\n- Lightness is pinned around seventy-five percent, which is bright without washing out to white and is the level at which a colour reads as emissive rather than merely saturated.\n- Saturation is pushed to roughly 0.3, which is well beyond what most palettes use.\n- The hue, by contrast, is entirely free: each of the five swatches is drawn independently from the full wheel, so a set can contain anything from a hot pink to a lime to a cyan.\n\nThat independence is worth understanding before using the palette. There is no coordination between the five colours and no attempt to build a harmony — the generator's subject is intensity, not relationships. The practical consequence is that the set reliably looks like an eighties arcade cabinet or a nightclub sign and unreliably looks like a considered scheme. The way to use it is to generate until a set happens to work, or to take one colour and build the rest around it deliberately.\n\nA technical detail affects how many of the results are usable, and it is a real limitation rather than a footnote. Very high saturation pushes some hues outside the range a standard display can render — yellows and greens most of all, since the sRGB gamut is narrowest in that region. When the requested colour falls outside, the conversion returns the closest displayable value, so a swatch that should have been a blazing yellow-green comes back slightly duller than the others. In practice this means a neon palette generated here is not uniformly neon: the pinks, cyans and magentas tend to be the most vivid because they sit comfortably inside the gamut, and the pure greens and yellows are reined in.\n\nWhere these colours belong is on dark backgrounds, and that is not a stylistic preference so much as a functional one. A colour at this brightness against white is not legible as text and looks washed out as a fill; against a near-black surface it behaves the way neon actually does, appearing to emit light. Games, music and nightlife branding, event posters, cyberpunk and retro futures all use that effect deliberately, and it is also a reliable way to make a small accent — a badge, a status dot, a single line on a chart — impossible to miss.\n\n- Limits worth keeping in mind: no contrast checking, so any text on or over these colours needs testing; no constraint on the hue range, so a set that should stay within one part of the wheel cannot be steered; no history, so generating again discards what you had; and no export beyond copying individual neon hex codes.\n- As a bright neon colors source or a fluorescent colors generator, it does the one thing asked of it — five neon color palette swatches in one click — and the honest advice is the same as with any unconstrained set: harvest the ones that work rather than shipping all five.",
    howTo: [
      { step: "Press the generate button to produce five neon swatches." },
      { step: "Keep the ones that suit the piece and generate again for the rest." },
      { step: "Place them against a dark background so the brightness reads as glow rather than glare." },
      { step: "Copy individual hex values from the swatches." },
    ],
    whenToUse:
      "Use this when a design wants the fluorescent, high-energy look — games, music, events, retro-future branding. Use a pastel, muted or themed generator when the palette should be restrained or coordinated instead. For the neighbouring steps, see the {{daily-color-generator|daily color generator}} and the {{color-of-the-year-browser|color of the year browser}}.",
    faqs: [
      {
        q: "Why do some swatches look duller than others?",
        a: "The saturation requested is higher than a standard display can render for some hues, yellows and greens especially. Those colours are returned as the closest displayable value, so they come back slightly reined in.",
      },
      {
        q: "Are the five colours coordinated?",
        a: "No. Each is drawn independently from the full hue wheel, so the set shares intensity, not harmony. Generate until a set works, or build the others around one colour.",
      },
      {
        q: "What background suits these colours?",
        a: "A dark one. At this brightness they read as emissive against near-black, and appear washed out or illegible against white.",
      },
      {
        q: "Is the palette contrast-checked?",
        a: "No. High-brightness colours still fail contrast against light surfaces, so test any text or UI pairing before using it.",
      },
      {
        q: "What does the neon color generator not do?",
        a: "As a bright neon colors source or a fluorescent colors generator, it does the one thing asked of it — five neon color palette swatches in one click — and the honest advice is the same as with any unconstrained set: harvest the ones that work rather than shipping all five.",
      },
    ],
  },

  "neumorphism-generator": {
    privacy: "The two shadow colors and declarations are derived from the current settings in the page. Copy transfers that CSS block; no raised-surface design history is saved.",
    keywords: [
      "neumorphism generator",
    ],
    intro:
      "Neumorphism Generator previews two opposing shadows around a surface matching Background. Its CSS uses lightness offsets from that color and a fixed 20px radius.",
    content:
      "The neumorphism generator builds a raised-looking solid surface using two box shadows. Background controls both the outer preview surface and the central shape. Distance sets equal horizontal and vertical offsets, and Blur controls their shared blur radius. The light and dark shadow colors are calculated from the background in OKLCH rather than supplied through editable shadow-color fields or chosen by a contrast optimization search.\n\nUse a complete three- or six-digit HEX in Background or select it with the native color square. Distance ranges from 2 to 40 pixels and Blur from 2 to 80 pixels. The preview and CSS block update after accepted changes without another generation action. Copy transfers the declarations. There are no inset/pressed switches, shape selectors, separate X/Y controls, spread slider or text input for the preview shape’s contents.\n\nThe method converts Background to rounded OKLCH coordinates. Its light shadow requests L plus 0.08, and its dark shadow requests L minus 0.08, with L clamped to zero through one. Requested chroma and hue remain those of the background. The values are converted to sRGB HEX, then inserted into two shadows: positive Distance on both axes for dark, and negative Distance on both axes for light. Both use the selected Blur and omit a spread term.\n\nWorked example: set Background #808080, Distance 12 pixels and Blur 24 pixels. Running the actual lighten, darken and CSS expressions gives light #989898 and dark #696969. The block is background: #808080; box-shadow: 12px 12px 24px #696969, -12px -12px 24px #989898; border-radius: 20px;. These checked coordinates and declarations match the fixed two-shadow construction, rather than a single black shadow with adjustable transparency.\n\nOn very light or dark inputs, lightness clamping can compress one side of the calculated separation. Saturated requests can also exceed sRGB and have channels clipped during HEX conversion. The final measured shadow colors may not retain the exact requested coordinates. The generator supplies no gamut indicator, automatic shadow-strength target or guarantee that both shadows remain perceptually balanced across all backgrounds.\n\nThe copied block is only the central element’s styling. It does not include its dimensions, placement or the surrounding surface’s background rule. To reproduce the same-color effect, keep the surrounding context aligned with your chosen Background as needed. The preview uses its own fixed geometry, while the CSS exports a fixed 20-pixel corner radius. It does not supply a complete button component, interaction states or focus treatment, even though a raised shape can look like a control.\n\nA subtle edge treatment is not a verified accessible boundary. The component performs no contrast check for the shape, its shadows or any text you later place on it. Assess focus, hover and pressed states separately if it is used interactively. Invalid Background drafts leave the last accepted result active. There is no stored design history, undo or image-download function; save the CSS before replacing settings. The two shadow colors are internal derivations rather than separately copyable swatches, so the copied declaration block is the available export.",
    howTo: [
      { step: "Set Background to the surface HEX." },
      { step: "Adjust Distance and Blur for the two opposing shadows." },
      { step: "Copy CSS and provide the surrounding layout and background needed by your design." },
    ],
    whenToUse:
      "Use paired shadows for this same-color surface effect. {{box-shadow-color-tool|Box Shadow Color Tool}} provides separate X/Y, blur and spread controls; {{contrast-checker|Contrast Checker}} evaluates solid-color text pairs independently.",
    faqs: [
      {
        q: "Can I switch the neumorphic shape to an inset style?",
        a: "This component emits two outer shadows and has no inset or pressed-state switch.",
      },
      {
        q: "How are the light and dark neumorphic colors derived?",
        a: "The helpers request background OKLCH lightness plus and minus 0.08, retaining requested chroma and hue before HEX conversion.",
      },
      {
        q: "Why does the copied block not style the outer preview surface?",
        a: "It contains declarations for the central element only. Dimensions, placement and the surrounding surface belong to your own layout.",
      },
      {
        q: "Can I change the neumorphic corner radius here?",
        a: "The exported radius is fixed at 20px. Background, Distance and Blur are the controls exposed on this route.",
      },
    ],
  },

  "noise-grain-texture-generator": {
    keywords: [
      "noise grain texture generator",
      "add grain to gradient",
      "grainy gradient",
      "svg noise texture",
      "noise overlay css",
    ],
    intro:
      "The noise grain texture generator layers an SVG turbulence filter over a two-color gradient to show how grain removes banding and adds a printed texture.",
    content:
      "- The noise grain texture generator takes two colours and one action: choose a From and a To, and a fine grain appears over the gradient between them.\n- There are no sliders for the grain, no opacity control and no code output — the page demonstrates the combination and leaves the implementation to you.\n\nThe technique it shows is worth understanding, because it is the standard answer to a common problem. A gradient painted across a large area in eight bits per channel rarely renders smoothly: the browser has to fit a continuous ramp into a limited number of steps, and where adjacent steps are far enough apart to be visible the result is banding — soft, contour-like lines running across the surface. Adding noise breaks the contours up. The eye stops resolving the steps because the noise dominates the local contrast, and the gradient reads as continuous even though the underlying values have not changed.\n\nThe grain in the preview is an SVG filter, not an image. A turbulence element with a high base frequency and two octaves generates fractal noise procedurally, and it is drawn in a rectangle filling the panel, layered over the gradient at reduced opacity with an overlay blend mode. Being generated rather than loaded has two consequences: it costs no network request, and it stays crisp at any size because it is computed rather than stretched. The high frequency is what makes it read as grain rather than as clouds — a lower frequency would produce blotches instead.\n\nReproducing the effect in your own work is a matter of keeping the gradient and adding the overlay. The base is an ordinary linear gradient, and the grain is that same SVG rect placed over it with absolute positioning, partial opacity and a blend mode. If the grain itself needs to be a CSS background, the equivalent approach is a small tiling SVG or a base64-encoded noise image repeated as a background layer — the same idea with a different plumbing.\n\nWhere grain is worth the extra layer is anywhere a gradient covers a large area: hero backgrounds, full-width banners, presentation slides and email headers. It is also a way to give flat colour a printed or photographic feel without changing the colour, which is why it turns up in editorial and brand work. And it helps with another artefact of the same family — a gradient that passes through a very similar pair of colours can show visible steps even though the total range is small, and noise fixes that case too.\n\n- There is no code output on this page, so the recipe has to be transcribed rather than copied.\n- The grain amount, scale and opacity are fixed, so it cannot be tuned to a surface or to a print size.\n- The texture cannot be exported on its own.\n- Because the SVG filter is rendered live by the browser, the exact appearance of the noise varies a little between engines.\n\nUsed as a way to see what grain does to a pair of colours, the tool does its job in one step. As a reference for the technique — how to add grain to gradient artwork with an svg noise texture and a noise overlay css blend — it shows the correct construction, and the resulting grainy gradient is the right answer whenever banding is showing on a large smooth surface.",
    howTo: [
      { step: "Set the From and To colours to the gradient you are working with." },
      { step: "Look at the preview to see how grain changes the way the ramp reads." },
      { step: "Reproduce it in your own work by keeping the gradient and adding the noise layer over it." },
    ],
    whenToUse:
      "Use this when a gradient will be large enough for banding to show, or when flat colour needs a printed texture. Use a plain gradient builder when the surface is small enough that grain is unnecessary. Where the same pair should be shown without any texture, the {{linear-gradient-generator|linear gradient generator}} is the plain version; where the noise is one of several treatments on the same element, the {{css-filter-generator|CSS filter generator}} covers the other filter-based ones — blur, brightness, contrast, saturation and hue-rotate — that stack with a noise layer.",
    faqs: [
      {
        q: "What does the grain actually do?",
        a: "It breaks up the visible steps a gradient shows when a smooth ramp is fitted into eight bits per channel. The noise dominates the local contrast, so the eye reads the surface as continuous.",
      },
      {
        q: "Is the noise an image file?",
        a: "No. It is an SVG turbulence filter generated by the browser, so there is no download cost and the grain stays consistent at any size.",
      },
      {
        q: "Can I change how strong the grain is?",
        a: "Not on this page — the amount, frequency and opacity are fixed, and there is no code output to copy. The construction shown is what you would reproduce with your own values.",
      },
      {
        q: "Will the grain look identical everywhere?",
        a: "Not exactly. The filter is rendered by each browser engine, so the fine detail varies slightly between them.",
      },
      {
        q: "Can the grain sit over a flat colour instead of a gradient?",
        a: "Yes — the turbulence layer is independent of what it sits on, so the same recipe over a solid fill gives the same speckle. The blend does react to the colour underneath, so the grain takes on that colour rather than the gradient's.",
      },
    ],
  },
};
