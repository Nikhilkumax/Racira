import type { ToolSeo } from "@/components/shared/seo-types";

/**
 * Colors domain editorial SEO — batch 26.
 *
 * Leftovers that fall earlier in the alphabet than the batch 23-25 window but have no
 * authored sibling and no flagged problem of their own: palette-sorter, the seasonal
 * palette preset and the zodiac palette. After this batch no slug in the registry can
 * be documented honestly without either differentiating a duplicated component or
 * repairing a slug whose name promises something the component does not do.
 *
 * Deliberately left unauthored here (duplicate or promise mismatch): emotion-color-finder
 * (slug promises emotion-to-colour, the component hashes the name to arbitrary hues),
 * random-palette-generator (the same random swatch roll as the authored
 * random-color-generator), and the 80 slugs already recorded in the audit list.
 */
export const SEO_BATCH_26: Record<string, ToolSeo> = {
  "palette-sorter": {
    keywords: [
      "palette sorter",
      "sort colors by hue",
      "sort by oklch lightness",
      "sort by chroma",
    ],
    intro:
      "The palette sorter orders any list of colours by hue, by OKLCH lightness or by chroma — three sorts that each reveal a different structure in the same palette.",
    content:
      "Order is information. The same six colours in one sequence read as a ramp and in another as a set, so the palette sorter offers three ways to sort a list and lets the arrangement say what the palette is actually made of. Colours are entered or edited in a list on the left; three buttons on the right apply the sorts, and each one reorders the list in place.\n\n- Sort colors by hue: orders colours around the wheel, which turns a palette into a spectrum and exposes gaps where a hue family is missing.\n- Sort by oklch lightness: orders from dark to light, which reads like an elevation ladder and is the fastest way to see whether a set has usable surfaces.\n- Sort by chroma: orders from muted to saturated, which separates the quiet colours from the loud ones and usually identifies the accent by position.\n- Every sort runs on OKLCH coordinates, so the hue order follows perceptual spacing rather than the raw numbers of the input format.\n\nSorting by hue answers a question about coverage: a palette that looks varied at a glance often turns out to occupy one narrow arc of the wheel, and the sorted strip makes that obvious. Sorting by lightness answers a question about structure: if the first four values are all in the 0.5 to 0.7 band, the palette has no surfaces and no ink, whatever its colours are. Sorting by chroma answers a question about emphasis: the value at the loud end is going to be read as the accent whether you intended it or not. Each sort is reversible in the sense that the palette is rebuilt from the same values, so nothing is lost by trying all three.\n\n- Sorting never changes a colour, only its position, so a palette that was unbalanced before stays unbalanced.\n- No descending option on any sort: the direction is fixed as the tool defines it.\n- No export and no persistence. The order has to be copied out manually, and the page starts from its default set each visit.\n- Nothing measures contrast, so a palette that sorts neatly can still be unusable for text.\n\nIt also helps to know that the sorts compose rather than compete: hue order answers where the palette sits on the wheel, oklch lightness order answers how much tonal range it has, and chroma order answers which value will read as the accent whether or not you intended one. Applying all three in a row turns a palette review into three specific questions instead of one vague impression.\n\nThe useful habit is to sort before you finalise, not after. A set that survives all three arrangements — spread across hues, laddered by lightness, distinct in chroma — is almost always a stronger palette than one that only looks good in the order it was typed. When the arrangement is for a reader rather than for you, sort by hue for swatch sheets and by lightness for scales and legends, and keep the unsorted order for anything that has to match a source document exactly.",
    howTo: [
      { step: "Enter or edit the palette in the list, adding and removing rows as needed." },
      { step: "Press the hue sort to see how much of the wheel the palette covers." },
      { step: "Press the lightness sort to find out whether the set contains real surfaces and inks." },
      { step: "Press the chroma sort to identify the accent by position rather than by opinion." },
    ],
    whenToUse:
      "Use this when a palette's order matters — a swatch sheet, a legend, a scale, or a set that needs auditing for coverage. The {{palette-comparison|palette comparison}} tool measures two palettes against each other, the {{palette-importer|palette importer}} is where an existing list comes from, and the {{palette-balance-analyzer|palette balance analyzer}} reports the averages that a sort only hints at.",
    faqs: [
      {
        q: "What do the three sorts actually order by?",
        a: "Hue angle, OKLCH lightness and OKLCH chroma respectively. All three use the same perceptual colour space, so the orders are stable for a given set of values.",
      },
      {
        q: "Can I reverse a sort or choose the direction?",
        a: "Not on this page. Each sort has one fixed direction, and the list can be edited afterwards but not flipped with a control.",
      },
      {
        q: "Does sorting fix a bad palette?",
        a: "No. Ordering changes how the palette reads, not what it contains. A set with no dark values still has no dark values after sorting.",
      },
      {
        q: "Which sort should I use before shipping a palette?",
        a: "Lightness first — it exposes whether the set can cover surfaces, text and borders at all. Then chroma, which shows what will be read as the accent by accident.",
      },
      {
        q: "Is the sorted palette saved?",
        a: "No. Nothing persists, and the page returns to its default colours on the next visit, so copy the values out once the order is settled.",
      },
    ],
  },

  "seasonal-palette-generator": {
    privacy: "Season selection is held in this page’s state and its colors are calculated from embedded presets. The component does not save season history; Copy writes an individual HEX value to the clipboard.",
    keywords: [
      "seasonal palette generator",
    ],
    intro:
      "Seasonal Palette Generator maps four season choices to fixed five-color recipes. Select a season to replace the HEX swatches immediately.",
    content:
      "The seasonal palette generator offers four named choices through Season: spring, summer, autumn and winter. Each choice selects five predefined hue directions and combines them with a repeated OKLCH lightness pattern. The result is deterministic for a given selection. It does not inspect the date, locate your hemisphere, analyze clothing or predict a seasonal design trend. The season names are labels for numerical presets rather than personal color-analysis results.\n\nChoose a value in Season and read the resulting five swatches. Each includes its own Copy button. There is no Generate or Regenerate button on this page because changing the dropdown is the operation that changes the palette. Returning to a previously selected season recreates its same values, rather than drawing fresh colors. The shared color controls used on other palette pages are not present here: there is no HEX anchor, hue editor or palette-size setting.\n\nThe Spring hue sequence is 80, 110, 50, 160 and 200 degrees. Summer uses 200, 220, 180, 30 and 60; Autumn uses 25, 40, 15, 60 and 350; Winter uses 240, 260, 220, 280 and 200. For position i starting at zero, requested lightness is 0.55 plus 0.12 times the remainder of i divided by 3. The five lightness levels therefore repeat as 0.55, 0.67, 0.79, 0.55 and 0.67, with chroma fixed at 0.14.\n\nWorked example: select spring. Running the tool’s own palette expression gives #9B6500, #9B9C18, #FF9E64, #008954 and #00AEB7 in order. The first swatch requests OKLCH lightness 0.55, chroma 0.14 and hue 80 degrees; the third uses lightness 0.79 at hue 50. These checked HEX values are reproducible simply by choosing spring again. A light-looking third slot followed by a darker fourth is expected because the lightness pattern restarts after three positions.\n\nAll requests are converted to sRGB HEX before display. Some coordinates can lie outside that gamut and have RGB channels clipped, so their final measured lightness or chroma may differ from the requested values. The page does not show the intermediate OKLCH coordinates, a gamut warning or an alternate wide-gamut CSS string. Use the displayed HEX labels when transferring the palette, and do not assume the five colors make a smooth dark-to-light ramp.\n\nThe presets do not supply a CSS block, named theme roles or an image download. Copying a swatch copies one value rather than the whole group. The selection has no saved-history panel, and its current state is not a shareable palette identifier. A season’s fixed output is useful for returning to a known set, but there is no control for customizing just one member while keeping the others.\n\nSeasonal hue membership is not a contrast or readability guarantee. Check any two copied colors before using one for text on another, and add labels or shapes when colors distinguish data. The generator does not evaluate skin undertones, image content or color-vision differences. If you need a palette extracted from an actual seasonal photograph, this selector cannot incorporate that file; its four predefined hue lists remain the complete source of its colors.",
    howTo: [
      { step: "Open Season and choose spring, summer, autumn or winter." },
      { step: "Inspect the five updated HEX swatches in their preset order." },
      { step: "Use Copy on each value you want to keep; reselecting the same season recreates it." },
    ],
    whenToUse:
      "Use these four repeatable recipes for a seasonal starting point. {{color-palette-extractor|Color Palette Extractor}} instead uses an uploaded scene, and {{contrast-checker|Contrast Checker}} can evaluate a chosen pair.",
    faqs: [
      {
        q: "Does Season follow today’s date?",
        a: "The dropdown controls a fixed preset. The current date and hemisphere do not participate in the calculation.",
      },
      {
        q: "Why is the fourth seasonal swatch darker than the third?",
        a: "Requested lightness repeats every three positions, so the fourth returns to 0.55 after the third’s 0.79.",
      },
      {
        q: "Can I regenerate a different Spring set?",
        a: "Spring has one deterministic five-color output. There is no random-generation button or editable hue control on this page.",
      },
      {
        q: "Is Seasonal Palette Generator a personal skin-tone analysis?",
        a: "It has no image or skin input. The four names select numerical color presets only.",
      },
    ],
  },

  "zodiac-color-generator": {
    keywords: [
      "zodiac color generator",
      "zodiac sign colors",
      "horoscope color palette",
      "astrology color",
      "birthday sign palette",
    ],
    intro:
      "The zodiac color generator gives each of the twelve signs a five-color palette, derived deterministically from the letters of the sign's own name.",
    content:
      "A dropdown lists the twelve signs from Aries to Pisces, and a card beneath it renders a palette labelled with whichever sign is chosen. Each palette holds five swatches; change the sign and the five colours change with it, and return to a sign you have visited before and the identical values come back.\n\nThat repeatability is the whole mechanism, and it is worth stating plainly. The sign's name is fed through a small rolling hash — each character folded into a running total that is reduced to a number between zero and three hundred and fifty-nine — and that number becomes the base hue. The five swatches are then spaced forty-seven degrees apart around the wheel from that hue, so the palette is a slice of the colour circle at a fixed arc rather than a themed set of colours.\n\nLightness cycles through three values across the five swatches and chroma is fixed, so every zodiac palette carries the same structure and the same apparent weight; only the base hue moves. Two signs whose hashes land close together therefore produce visibly similar palettes, and nothing tries to keep them apart — there is no spacing between names, no re-roll and no seed to change.\n\nBecause the base hue comes out of a hash, the palettes vary in character without anyone choosing them. Some signs land on a red-orange base and produce a warm set, others land in the blues and come out cool, and a few land near the yellow-green boundary, where the forty-seven degree steps travel through unusual territory. Nothing corrects that and nothing should — the variety is what makes each sign's set recognisable on sight.\n\nIt is also not astrology. No ephemeris, ruling planets or traditional correspondences are consulted, and the hue for Aries follows from the letters of the word rather than from any reference. Read that way the tool is honest and useful: a stable way to attach a reproducible palette to a label, which is exactly what it claims to be.\n\nThat has real uses — themed content where every sign needs an identifiable colour, a quiz or horoscope page that should look the same on every visit, avatars or badges whose colours must not change. Because the derivation is a hash of the name, the same approach generalises to any label, which is what makes the output stable rather than lucky.\n\nThe palette is also stable across sessions and devices, which is more than the random generators in this domain can claim: a visitor returning to the same sign sees the same five colours, so a badge, an avatar or a chart series does not change between visits. That stability is the property that makes the approach worth using at all, and it comes from the hash rather than from any stored data.\n\n- Limits: twelve fixed names, five swatches each, no date-range input, no brightness or saturation control, no export and no astrology color data at all.\n- Used as a zodiac color generator it hands over a horoscope color palette that never changes between visits, and for zodiac sign colors as a birthday sign palette it is one selection and a stable set of five.",
    howTo: [
      { step: "Choose a sign from the dropdown, from Aries to Pisces." },
      { step: "Read the five swatches in the card labelled with that sign." },
      { step: "Switch signs to compare palettes, and switch back — the same sign always returns the same five colours." },
    ],
    whenToUse:
      "Use this when themed content needs a reproducible palette per sign — horoscope pages, quizzes, badges, seasonal features. Use the zodiac generators for travel or gemstones when the palette should follow a supplied dataset rather than a hash of the name. For the neighbouring steps, see the {{daily-color-generator|daily color generator}} and the {{color-of-the-year-browser|color of the year browser}}.",
    faqs: [
      {
        q: "Why does the same sign always give the same colours?",
        a: "The sign's name is run through a rolling hash that produces a base hue, and the five swatches are placed at fixed offsets from it. Nothing in the calculation is random.",
      },
      {
        q: "Are the colours based on astrology?",
        a: "No. No planets, elements or traditional correspondences are used — the palette follows the letters of the sign's name and nothing else.",
      },
      {
        q: "Can two signs give similar palettes?",
        a: "Yes. Nothing spaces the signs apart, so two names whose hashes land close on the wheel produce palettes that look alike.",
      },
      {
        q: "Can I change the brightness or saturation?",
        a: "No. Lightness cycles through three fixed values and chroma is constant, so only the base hue varies between signs.",
      },
      {
        q: "What does the zodiac color generator not do?",
        a: "Used as a zodiac color generator it hands over a horoscope color palette that never changes between visits, and for zodiac sign colors as a birthday sign palette it is one selection and a stable set of five.",
      },
    ],
  },
};
