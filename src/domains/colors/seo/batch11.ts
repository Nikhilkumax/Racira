import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 11 (alphabetical slugs 90-98).
 *
 * Skipped from this window:
 *  - color-trend-analyzer — still flagged: renders the ColorOfTheYear grid rather
 *    than any analysis of how a colour's popularity has moved over time.
 *  - color-wheel-theory-guide — renders the twelve-hue ColorWheel picker with no
 *    theory content, so the slug's promise does not match the tool.
 *  - complementary-palette-generator — same Comp harmony component as the
 *    already-authored color-complement-finder, so it would duplicate that page.
 */
export const SEO_BATCH_11: Record<string, ToolSeo> = {
  "color-token-generator": {
    keywords: [
      "color token generator",
      "palette to color tokens",
      "color tokens with rgb and hsl",
      "design token json",
    ],
    intro:
      "The color token generator turns an editable palette into an array of named token objects, each carrying a dotted name with its hex, rgb triple and hsl value.",
    content:
      "The color token generator sits between a bare list of hex codes and a full design system. You keep a palette in the editor on the left, and the panel on the right produces a JSON array in which every colour has become a token: an object with a dotted name, an uppercase hex value, a comma-separated rgb triple and an hsl string. A copy button lifts the whole array onto the clipboard, so the result can be pasted into a configuration file, a theme module or a script without editing.\n\nThe shape of each entry is worth reading once, because it determines where the output can be used:\n\n- A dotted name such as color.brand.1, which is the convention most token tooling expects.\n- An uppercase six-digit hex string.\n- An rgb value as three bare numbers separated by commas rather than a quoted CSS function, which is what colour libraries and canvas code usually want.\n- A complete hsl function string, ready to drop into a stylesheet.\n\nThat last point is the practical argument for generating color tokens rather than writing them. A palette that exists as hex in one file and as rgb in another has two sources of truth, and they diverge the first time someone edits only one of them. Producing all three notations from a single value means every consumer reads the same colour, whether it is a stylesheet asking for hex, a charting library asking for channels, or a hue-based tool asking for hsl. Multiplied across a palette, that removes a whole category of slow, hard-to-see bugs.\n\nThe names are the one thing the tool cannot decide for you. It emits dotted, positional paths because it has no idea what each colour is for, and positional names age badly: a token called color dot brand dot three tells a future reader nothing about whether it is a surface or a state. Treat the generated array as scaffolding and rename the entries to the roles they serve, which is what makes a palette survive a rebrand. The JSON structure, on the other hand, rarely needs editing.\n\nIn practice the output lands in three places. A plain data file imported by application code, which is the simplest case and needs no key renaming at all if you use positional lookups. A design token json file consumed by a build step, where the dotted names matter and the extra notations save conversion. And documentation, where an array of objects is easy to render as a table because every token has the same four fields in the same order.\n\nA few things are deliberately out of scope:\n\n- There are no types, descriptions or reference graphs, which is what separates this from a full W3C-style design token generator.\n- There is no alpha channel, so translucent values have to be handled downstream.\n- Names are positional — color.brand.1 through color.brand.n — because the tool cannot know what each colour is for, so the role naming is left to you.\n\nRead it as a color token generator in the literal sense: take a palette, get back an array of self-describing colour objects with their notations already aligned. When the goal is to move a palette to color tokens with rgb and hsl side by side, or to produce a design token json file that a build can consume without a conversion step in between, this is the shortest route from the colours on screen to the file that code reads.",
    howTo: [
      { step: "Build the palette in the editor on the left." },
      { step: "Read the JSON array on the right: each colour becomes one object with name, hex, rgb and hsl." },
      { step: "Copy the array and rename the positional entries to the roles they serve before committing it." },
    ],
    whenToUse:
      "Use this generator when a palette needs to become named, machine-readable tokens carrying more than one notation. Use the W3C-style token generator when types and descriptions are required, and the JSON exporter when a plain list of values is enough. The {{design-token-generator|W3C-style token generator}} adds types and descriptions, and when a plain list of values is enough the {{color-palette-json-exporter|JSON exporter}} is the lighter target.",
    faqs: [
      {
        q: "What does each token object contain?",
        a: "Four fields: a dotted name, an uppercase six-digit hex value, an rgb triple as bare comma-separated numbers, and an hsl value as a ready-to-paste function string.",
      },
      {
        q: "Why produce rgb and hsl as well as hex?",
        a: "Different consumers want different notations — stylesheets take hex, colour libraries and canvas take channels, hue-based tooling takes hsl. Deriving all three from one source keeps them from drifting apart.",
      },
      {
        q: "Can I rename the tokens?",
        a: "The tool emits positional dotted names because it does not know each colour's role. Take the array as scaffolding and rename the entries to roles, which is what keeps them meaningful after a rebrand.",
      },
      {
        q: "How is this different from the design token generator?",
        a: "That one produces the typed shape with a value and a type field. This one stops at names and notations, which is lighter and usually enough for application code.",
      },
      {
        q: "Can I use the rgb value directly in CSS?",
        a: "Not directly — the rgb field is three bare numbers for libraries and canvas code, while the hsl field is a complete function string. For CSS, use the hex value or the hsl string.",
      },
    ],
  },

  "color-variations-generator": {
    keywords: [
      "color variations generator",
      "tints shades and tones",
      "color variations chart",
      "light and dark variations of a color",
    ],
    intro:
      "The color variations generator lays out one base color as three labelled rows — tints, shades and tones — five swatches each, so all the classic variations are visible at once.",
    content:
      "The color variations generator takes a single base colour and shows it three ways at once. Under the colour picker sit three labelled rows of five swatches: a Tints row running from a pale wash to something nearly white, a Shades row running from a mid-dark to something close to black, and a Tones row running from a barely-tinted grey to a moderately muted version of the hue. Every swatch carries its hex value and a copy button. The point of the layout is comparison: three answers to three different questions, visible together rather than one at a time.\n\n- Each row is constructed differently, and the differences are what make the chart useful.\n- The tints keep the base's hue but drop chroma to a small fraction of it while raising lightness through a fixed sequence of light values, which is why a tint reads as a softened version of the colour rather than simply a lighter one.\n- The shades hold chroma at full strength and step lightness downward through a fixed dark sequence, preserving the colour's character as it deepens.\n- The tones are the odd one out in a useful way: lightness is pinned to whatever the base already has, and only chroma moves, so every entry in that row has the same brightness as your starting colour.\n\nThere is a structural detail worth understanding before you lean on the chart.\n\n- The tint and shade rows use fixed target lightness values rather than steps relative to your base, so the result is a standard set rather than a scaled version of the colour you chose.\n- Start from a very light base and the shade row is a large jump downward; start from a very dark base and the tint row is a large jump upward.\n- Only the tone row is derived from the base itself, because it keeps the base's lightness by definition.\n- Knowing that turns a possible surprise into an expectation.\n\nReading the chart is mostly about which direction preserves the colour's identity. Tints and shades usually keep a hue recognisable because saturation is present in at least one of them, while tones converge on neutral as chroma falls, so a heavily toned swatch can look like a different colour entirely. If a design needs variations that still feel like the original, the tint and shade rows are the safer source; if it needs something quieter that still sits in the same area, the tone row is the right one.\n\nThe everyday use is building a small system from one brand colour: a light surface, a base, a pressed state, a border and a muted text tone can all be read off a single chart in a few seconds. It is also useful as a reference while reviewing, because seeing all three families side by side makes it obvious when a palette has drifted into using tints as if they were shades. And because each swatch carries its value, taking five of them into a stylesheet is a matter of copying in sequence.\n\nWhere it differs from the dedicated tools is breadth against depth. The separate shade, tint and tone generators each produce ten steps of one kind, in a continuous sequence you can read as a ramp. This one gives you five of each kind and lets you compare across kinds, which is the better fit for choosing a direction rather than building a full ramp. Because the palette editor is live, changing the base re-renders all fifteen swatches together, so the whole chart can be explored quickly.\n\nUsed as a color variations generator it does one job cleanly: given a colour, show its light and dark variations of a color alongside its muted ones, in one glance. When you want a color variations chart to reason about directions rather than to pick precise steps, that is exactly the right amount of information, and the tints shades and tones rows together cover the classic vocabulary of colour variation without a second tool.",
    howTo: [
      { step: "Set the base colour with the picker." },
      { step: "Read the three rows: tints towards white at reduced chroma, shades towards black, and tones that drain chroma at the base's lightness." },
      { step: "Notice that only the tone row keeps the lightness the eyes read as the colour's weight." },
      { step: "Move to the dedicated shade, tint or tone generator when one direction needs a deeper ladder." },
    ],
    whenToUse:
      "Use this chart to compare variation directions for one colour before committing to a ramp. Use the dedicated shade, tint and tone generators when you need ten continuous steps of a single kind. The dedicated {{color-shades-generator|shade}}, {{color-tints-generator|tint}} and {{color-tones-generator|tone}} generators give one row at a time with ten steps each, where this chart trades depth for breadth.",
    faqs: [
      {
        q: "What are the three rows?",
        a: "Tints, shades and tones, five swatches each. Tints lighten with reduced chroma, shades darken while holding chroma, and tones keep the base's lightness while reducing chroma.",
      },
      {
        q: "Why does the shade row sometimes look like a big jump?",
        a: "The tint and shade rows use fixed lightness sequences rather than steps relative to your base. A very light base makes the shade row a large jump, and a very dark base makes the tint row a large one.",
      },
      {
        q: "Which row keeps the colour most recognisable?",
        a: "Tints and shades, because each holds saturation in the other axis. Tones converge on neutral as chroma falls, so heavy tones can read as a different colour.",
      },
      {
        q: "How many steps of each kind do I get?",
        a: "Five of each. If you need a longer continuous ramp in one direction, the dedicated tint, shade or tone generator produces ten.",
      },
      {
        q: "Why are only five steps shown per row?",
        a: "Breadth against depth: three five-step rows show the directions a colour can move in one view — tints at reduced chroma, shades at full chroma and tones at the base's lightness — while the dedicated generators lay out ten steps along one axis.",
      },
    ],
  },

  "color-wheel-interactive": {
    keywords: [
      "interactive color wheel",
      "color wheel picker",
      "pick a hue from a color wheel",
      "color wheel by lightness",
    ],
    intro:
      "The interactive color wheel arranges twenty-four hues in a ring around a lightness slider, so you can set the brightness once and then choose a hue from the wheel.",
    content:
      "- The interactive color wheel arranges twenty-four hue swatches in a ring and gives you one slider to control something else entirely.\n- The slider sets lightness, from twenty percent to ninety, and it applies to the whole ring at once: move it and every swatch is regenerated at the new brightness.\n- Clicking any swatch loads it into the Selected panel, which shows the value as a large colour block with its hex and a copy button.\n- It is a colour picker with a particular opinion, and the opinion is that brightness is a setting rather than a search.\n- As a color wheel picker it therefore asks for that decision up front, which is the one thing that sets it apart from a ring of swatches with no controls attached.\n\nThe reasoning behind that layout is worth stating. Colour choice splits into two quite different decisions: how light or dark the colour should be, and where on the spectrum it sits. A conventional picker field folds both into one two-dimensional control, so moving to a different hue tends to shift the brightness as a side effect. Here they are separated. You settle the lightness band your design lives in first, and then the ring is a clean choice between equally bright hues, which is exactly what color wheel by lightness means in practice.\n\n- Chroma is held constant across the whole ring, which is what makes the comparison fair: at a fixed saturation no hue can look artificially louder than its neighbours, so a preference between them is a preference about hue.\n- The trade-off appears at the extremes.\n- At very high or very low lightness, a fixed chroma is not achievable for every hue, so some swatches come back slightly flatter once the value is written as a hex code.\n- That is a limit of what a screen can display rather than an error in the ring, and it is most visible at the top and bottom ends of the slider.\n\nOne behaviour is worth knowing before you rely on it. The selection is captured at the moment you click, so moving the lightness slider afterwards redraws the entire ring without changing your chosen value — the selection stays as it was rather than following the brightness. Clicking again takes whatever the swatch has become at the new lightness. Read as a two-step gesture that is quite natural: choose a brightness, choose a hue, adjust, and re-choose.\n\nWith twenty-four positions the ring resolves hue in fifteen-degree steps, which is fine for browsing but not fine enough for exact work. If you need a specific relationship — a true complement, a triad, a tetradic set — the harmony tools compute those angles precisely, and if you already know the value you want, typing it into a plain colour field is faster than hunting around a wheel. The wheel earns its place when you do not yet know, and want to look at a spread of equally bright options before deciding. The twelve-step variant of the same idea is available separately for a coarser sweep.\n\nIf the habit you are trying to break is to pick a hue from a color wheel first and then correct the brightness afterwards, reversing that order is the fix, and the slider is what makes the reversal possible. In day to day use it is a browsing tool: set the lightness to roughly the band a page actually uses, glance around the ring, and click the couple of hues worth trying. Because the ring re-renders instantly, testing three brightness levels takes a few seconds, which is much faster than reasoning about them. As an interactive color wheel that is the whole offer: one lightness setting, twenty-four hues, and a selected value you can lift straight out with its hex attached.",
    howTo: [
      { step: "Drag the lightness slider to set where on the ring you are working — twenty to ninety percent." },
      { step: "Click a hue to select it; the ring resolves hue in fifteen-degree steps." },
      { step: "Read the selected value in the Swatch card and copy the hex." },
      { step: "Move the slider and click again for a lighter or deeper version of the same hue." },
    ],
    whenToUse:
      "Use the wheel when you want to browse hues at a chosen brightness rather than find a known value. Use a plain colour field for an exact hex, and the harmony tools when you need a specific angular relationship. The {{hue-circle-interactive|hue circle}} and the harmony generator explore the same ring from a different angle, and the {{color-theory-reference-tool|color theory reference}} is the harmony cheat sheet for checking a relationship.",
    faqs: [
      {
        q: "What does the lightness slider do?",
        a: "It sets the brightness of the whole ring at once, from twenty to ninety percent. Moving it regenerates every swatch, so you can compare hues at a different depth.",
      },
      {
        q: "Why does my selection not change when I move the slider?",
        a: "The value is captured when you click a swatch. Moving the slider afterwards redraws the ring and leaves your selection as it was; click again to take the value at the new lightness.",
      },
      {
        q: "How many hues are on the ring?",
        a: "Twenty-four, which is a fifteen degree step. Good for browsing, but use the harmony tools when you need an exact angular relationship.",
      },
      {
        q: "Why do some swatches look less vivid at the extremes?",
        a: "Saturation is fixed across the ring, and not every hue can reach that saturation at very high or very low lightness, so the value rounds slightly flatter on screen.",
      },
      {
        q: "Why are some swatches slightly flatter at the ends of the slider?",
        a: "Chroma is held constant around the ring so no hue looks artificially louder than its neighbours, but at very high or very low lightness a fixed chroma is not achievable for every hue, so a few swatches come back slightly flatter once written as a hex code. That is a limit of what a screen can display rather than an error in the ring.",
      },
    ],
  },

  "conic-gradient-generator": {
    privacy: "Conic stop values and the starting angle are held as working state in the page. Copy transfers the CSS declaration; no generated-sweep history is saved by this component.",
    keywords: [
      "conic gradient generator",
    ],
    intro:
      "Conic Gradient Generator arranges ordered color stops around a center. Angle supplies the starting rotation, while Position controls each stop’s progress through the sweep.",
    content:
      "The conic gradient generator emits CSS conic-gradient code using the shared stop editor. Its preview is a color sweep around the element’s center rather than a horizontal blend or a circular transition outward from a center. The controls include numbered Stop fields, Position percentage sliders, Add stop and Angle. The CSS section supplies Copy for a background declaration representing those current settings.\n\nSet Stop 1 and Stop 2 with opaque three- or six-digit HEX values or their native chooser squares. Position ranges from 0 to 100 percent, and Angle spans 0 to 360 degrees. Accepted edits update the preview and code automatically. Add stop appends a random color at 50 percent. When more than two rows exist, Remove can delete an individual row. There is no separate Generate button or drag handle for rearranging stops.\n\nThe formatter joins the current rows as color-and-percentage pairs and wraps them in conic-gradient(from angledeg, stops). Its Copy value adds background: before the function and a semicolon afterward. Percentages represent progression around the conic sweep, with a full turn corresponding to 100 percent. The function has no explicit at-center coordinate in its output, so this route does not let you move the center with a control.\n\nWorked example: choose Stop 1 #FF0000 at 0%, Stop 2 #0000FF at 100%, and Angle 90 degrees. Running gradientCSS in conic mode gives conic-gradient(from 90deg, #FF0000 0%, #0000FF 100%). Copy returns background: conic-gradient(from 90deg, #FF0000 0%, #0000FF 100%);. This checked serialization includes the starting rotation and the exact ordered stop list; it does not output a radial-gradient or encode a wedge chart’s data values.\n\nWhen the beginning and ending colors differ, a visible seam can occur where the sweep completes its turn. If you want matching colors at both ends, set those endpoints deliberately; the tool does not add a seam-hiding stop. Likewise, equal stop positions can form abrupt boundaries rather than soft transitions. No repeating-conic-gradient option, wedge-count control, center selector or interpolation-space dropdown appears in this implementation.\n\nThe editor preserves row order instead of sorting by percentage. A newly appended 50-percent row can follow an existing 100-percent row, so inspect positions after adding a stop. Out-of-order values remain in the CSS and are interpreted through the browser’s stop-fixup behavior. Three- and six-digit HEX are the supported input forms; alpha HEX, color names and functional CSS color expressions do not commit through the stop fields. Draft errors retain the preceding accepted stop color.\n\nPaste the copied declaration inside a selector for the element you want to style. This route has no image download, SVG exporter or automatic chart labels. It also does not test the contrast of text crossing different angular regions, nor whether colors are distinguishable as data categories. The preview’s size is not an export resolution. Current settings are not stored as a design history or shareable URL, so save the CSS before changing the list if you need to reproduce a particular sweep later.",
    howTo: [
      { step: "Set the numbered Stop HEX colors and Position percentages." },
      { step: "Adjust Angle and add or remove stops while checking their row order." },
      { step: "Copy the CSS declaration and place it in your chosen element’s rule." },
    ],
    whenToUse:
      "Choose a conic sweep for colors around a center. {{radial-gradient-generator|Radial Gradient Generator}} changes color outward, while {{linear-gradient-generator|Linear Gradient Generator}} exposes a directional blend.",
    faqs: [
      {
        q: "What does Position 100% mean for a conic stop?",
        a: "It marks the end of one complete progression around the sweep, rather than an x coordinate across the preview.",
      },
      {
        q: "Can I move the conic center from this page?",
        a: "The emitted function has no editable center coordinate. The route exposes stop positions and starting Angle only.",
      },
      {
        q: "Why can the conic preview have a seam?",
        a: "If the first and last colors differ, the completed turn joins different endpoints. The generator does not insert a matching endpoint automatically.",
      },
      {
        q: "Does the conic editor create chart labels or data wedges?",
        a: "It serializes color stops into CSS. It has no data-series input, value-to-angle calculation or chart-label generator.",
      },
    ],
  },
};
