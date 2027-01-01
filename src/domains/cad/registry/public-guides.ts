import type { SeoSection, ToolSeo } from "./tool-seo";

export const publicCadDescriptions: Readonly<Record<string, string>> = {
  "2d-cad-sketch-tool": "Draw lines, rectangles, circles and polylines on a 10 mm snap grid. Edit your sketch and download millimetre DXF, SVG or PNG.",
  "scale-bar-tool": "Build a graphical ruler for a scaled drawing. Set automatic or custom tick intervals and export the scale bar as SVG, PNG, PDF or DXF.",
  "scale-paper-tool": "Compare two catalog or custom paper sizes by width, height, diagonal and area. View their proportions and export a comparison diagram.",
  "scale-factor-calculator": "Enter the drawn and actual lengths of the same feature to calculate a paper-to-real ratio, enlargement or reduction factor, and size percentage.",
  "cad-grid-planner": "Enter a drawing space and major spacing to find snap intervals, line counts and intersections. Preview major grid lines for smaller layouts.",
  "distance-calculator-2d": "Measure straight-line distance between two points from their X and Y coordinates, with signed axis differences and the direction from positive X.",
  "area-calculator-polygon": "Calculate the area, perimeter and winding of a simple polygon from ordered XY vertices. Use one unit and check that edges do not cross.",
  "arc-length-calculator": "Find circular arc length, chord, sagitta and sector area from a radius and sweep angle. Supports minor arcs, major arcs and a full circle.",
  "cad-unit-converter": "Convert lengths or signed offsets between micrometres, millimetres, centimetres, metres, inches and feet using exact unit definitions.",
  "coordinate-input-tool": "Convert XY coordinates to polar radius and angle or calculate XY from a polar point. Check quadrant, axes and angle conventions.",
  "tolerance-stack-up-analyzer": "Combine signed nominal dimensions and symmetric tolerances along one axis. Compare the worst-case and root-sum-square limits.",
  "true-position-calculator": "Calculate radial and diametral position deviation from measured XY offsets and compare it with an entered planar tolerance in millimetres.",
  "hole-and-slot-dimensioner": "Draft a through-hole, blind-hole or rounded-slot callout in millimetres. Check diameter, section area, slot radius and straight length.",
  "chip-load-calculator": "Calculate programmed feed per tooth and material removal rate. Compare the result with a chip-load range you supply for the cutter.",
  "parts-list-bom-builder": "Build a parts list with automatic item numbering, quantities grouped by unit, and a copyable CSV preview for spreadsheet import.",
  "drawing-title-block-generator": "Preview a drawing’s identification, scale, units and sheet information, then copy the generated plain-text title block for your template.",
};

function guide(sections: [string, ...string[]][]): ToolSeo {
  return { sections: sections.map(([heading, ...paragraphs]) => ({
    heading, content: paragraphs.map((text) => ({ type: "paragraph", text })),
  })) };
}

const rewritten: Record<string, ToolSeo> = {
  "chip-load-calculator": guide([
    ["Read programmed feed per tooth",
      "The Chip Load Calculator divides the feed programmed for a milling move by the number of cutting edges that pass a point on the work per minute. The answer is programmed feed per tooth. It lets you compare two CAM settings on the same basis, even if they use different spindle speeds or cutters. The calculator separately estimates how quickly the programmed cut removes material from its width, depth and feed.",
      "Use a steady segment of the toolpath for this calculation. A tool entering a corner, decelerating on a tight arc or ramping into stock may run at a different instantaneous feed and engagement. Take the programmed values from one operation so that the numerator and denominator describe the same move."],
    ["Enter the milling operation",
      "Read feed in millimetres per minute from CAM or the operation sheet. If the program displays inches per minute, multiply by 25.4 first. Enter spindle speed in revolutions per minute and count the effective teeth in one revolution. Diameter, radial engagement and axial depth are in millimetres. Radial engagement is the width of material cut sideways, while axial depth is the length of cutting edge engaged along the tool axis.",
      "Use the optional comparison fields when your cutter manufacturer specifies a range for this tool, stock material and operation. Enter both ends of that range in millimetres per tooth. Leave both fields blank to use the arithmetic alone. A comparison result describes where the calculated feed per tooth falls relative to the supplied interval."],
    ["Work through the default example",
      "Use 600 mm/min feed, 8,000 rpm and two teeth. The tool sees 16,000 tooth passes per minute. Dividing 600 by that number produces 0.0375 mm/tooth. With a 6 mm cutter, 3 mm radial engagement and 6 mm axial depth, the rectangular section removes 3 × 6 = 18 square millimetres. Multiply by 600 mm/min and the panel reports 10,800 mm³/min. Enter illustrative comparison limits of 0.03 and 0.05 to see Within entered range.",
      "The formulas are fz = feed ÷ (RPM × teeth) and removal rate = width × depth × feed. <a href=\"https://www.sandvik.coromant.com/en-gb/knowledge/machining-formulas-definitions/milling-formulas-definitions\">Sandvik Coromant’s milling reference</a> uses these same relationships. Some handbooks express removal rate in cubic centimetres per minute. Divide the calculator’s cubic-millimetre result by 1,000 when comparing those values."],
    ["Check assumptions before using numbers from CAM",
      "For a constant programmed feed, adding teeth or increasing RPM lowers the feed assigned to each cutting edge. If the toolpath includes multiple feeds, run the calculation again for the segment you are reviewing. A fractional flute count is an input error. A radial width exceeding cutter diameter cannot describe the simple cut used for the removal estimate. Zero axial depth or radial width gives zero removal while the programmed feed per tooth can still be calculated. Verify all machining results with a qualified professional before using them at the machine."],
    ["Is the result maximum chip thickness?",
      "Feed per tooth is based on programmed travel. At light radial engagement or with certain insert lead angles, the maximum undeformed chip thickness can be smaller than that programmed value. Refer to the cutter manufacturer for chip thinning, engagement limits, and any related adjustment."],
    ["Does removal rate measure spindle power?",
      "The estimate reports volume per minute. Power and torque depend on cutting forces, the tool geometry, material and machine. Two operations with the same computed removal rate can therefore demand different spindle loads."],
  ]),
  "scale-bar-tool": guide([
    ["Set the relationship between paper and the object",
      "A graphical scale bar assigns real distances to marked positions on a drawing. In Ratio mode, 1:200 means a millimetre on the sheet represents 200 mm in the model. Flip the ratio for an enlargement. In inches-to-foot mode enter the paper length in inches and the real length in feet and extra inches. For ¼ inch on paper per foot in the object, divide 12 by 0.25 to obtain 48. <a href=\"https://www.nist.gov/pml/owm/si-units-length\">NIST’s length guidance</a> gives the inch as exactly 25.4 mm and the international foot as 12 inches.",
      "The factor field on this tool uses real length divided by paper length. Multiply paper millimetres by that factor to find real millimetres, then convert to the chosen tick unit. Enter the reciprocal if your source describes a drawn-to-real enlargement factor. For drawing conventions, ISO 5455 uses paper-to-real ratio notation."],
    ["Set the divisions and test the default scale",
      "For Automatic divisions, choose a width in millimetres and a reference segment in the real-world unit. The reference segment guides division count. Proportional spacing divides the full width evenly into the selected count. Exponential spacing starts with two equal smaller steps and doubles the widths of subsequent steps. Check the actual tick labels before placing a bar into a drawing.",
      "With the default 1:200 ratio, 100 mm width and 1 m reference segment, the full bar represents 20 m. The reference segment is 5 mm on paper. Exponential mode rounds log₂(20) + 1 to five divisions and draws widths of 6.25, 6.25, 12.5, 25 and 50 mm. The last tick reads 20. Compare that end-to-end distance before checking the smaller marks."],
    ["Place custom ticks and choose the export",
      "Manual mode seeds the editor from the Automatic ticks. Each positive number is a cumulative distance from zero. The largest boundary defines the width. Use the label checkbox to keep a short tick without its number, sort to review the entry order, or use the number-series button to populate evenly spaced candidates. A warning marks boundaries that need more than 400 mm of paper at the chosen scale. Exports preserve those dimensions.",
      "Choose a row style for alternating filled blocks or a line for tick marks. Set height and stroke in PostScript points, with 72 points per inch. SVG declares physical millimetres and preserves the shapes. DXF uses millimetre coordinates and keeps filled segments as SOLID entities. PDF fits the page to the artwork at its physical size. PNG includes a physical resolution tag, with raster rounding and size limits. Reset reopens the default example."],
    ["Can I resize the bar after placing it?",
      "In a vector or CAD editor, keep the bar and drawing view in the same scale transformation. If a printer reduces the entire sheet uniformly, the relationship between the marks and the drawing is preserved. A bar moved into a differently scaled viewport needs to be recalculated. For a survey, building plan or engineering drawing, have a qualified professional verify the relationship between the exported ruler and the plotted geometry."],
    ["How do I check an exported scale bar?",
      "Open the measured document without a fit-to-page setting and measure the bar from the origin to the final tick. At the default settings this should be 100 mm. Verify the printed result with a ruler because some viewers and printer drivers apply scaling even when the file specifies its physical dimensions."],
  ]),
  "scale-paper-tool": guide([
    ["Compare the physical dimensions of two sheets",
      "Scale Paper Tool compares two rectangles from the selected paper sizes. The baseline represents your starting sheet and the comparison represents the destination or alternative. The screen overlay draws both at the same magnification, starting at the same corner. The numerical rows report the relative change in width, height, diagonal and area, which lets you see where similarly named formats differ.",
      "The ISO 216 A and B families and Japanese JIS P 0138 B family use different reference sizes. For example, ISO B4 measures 250 × 353 mm and JIS B4 measures 257 × 364 mm. Commercial and historical names can vary by supplier. For a print run, confirm the two edge lengths with the supplier and enter Custom if the supplied dimensions differ from the catalog."],
    ["Use the selectors and interpret each ratio",
      "Search each paper selector by name, family or dimension. For a sheet absent from the catalog, choose Custom and enter its two positive sides in the selected display unit. Portrait places the shorter edge horizontally, and Landscape swaps the axes for both rectangles. Changing display units converts custom lengths so they represent the same physical sizes. Reset restores portrait A3 and A4 in millimetres.",
      "Each multiplier divides the comparison measurement by the baseline measurement. A multiplier below one represents a reduction. Percentage change is the multiplier minus one, multiplied by 100. Diagonal means the hypotenuse of the two sides. Area is width times height. For sheets with different proportions, the largest uniform scale that fits the entire baseline outline is the smaller of the width and height multipliers. A diagonal match can still crop the long axis."],
    ["Compare A3 with A4 before printing",
      "Select A3 as the baseline and A4 as the comparison in Portrait. ISO 216 specifies A3 as 297 × 420 mm and A4 as 210 × 297 mm. Both sizes are listed in <a href=\"https://support.hp.com/gb-en/document/bpq04022\">HP’s paper size reference</a>. The width ratio is 210 ÷ 297, and the height ratio is 297 ÷ 420. Both display as a 29.3% reduction, with a 0.707× multiplier. Area starts at 124,740 mm² and ends at 62,370 mm², producing a 50% reduction and a 0.5× multiplier. For a copier, 0.707× corresponds to about 70.7% of the original linear size.",
      "If you start with a page border that reaches the sheet edge, first account for the destination printer’s nonprintable margins. Measure the printable width and height and use those in Custom for a fit check. A drawing issued at a particular scale may need a reissued scale note if its print size changes. Measure a reference edge on a proof before running multiple copies. If a printed line is shorter than the value calculated here, inspect the driver for a second fit or shrink setting applied after you set the copier percentage. Have a qualified professional check scaled sheets used for engineering work."],
    ["Can I print the comparison SVG at actual sheet size?",
      "The SVG and PNG are comparison illustrations. They preserve the relative proportions within a 320 × 220 diagram, while the PNG provides three raster pixels per diagram unit. Use the numeric dimensions to set up a true-size document in your layout program."],
    ["Why can two percentage lines look identical?",
      "Widths and heights from successive ISO A sizes are close in proportion. Published sizes are rounded to whole millimetres, so their exact ratios can differ even when both changes display as 29.3%. For a borderline fit, calculate with the literal edge lengths and leave a margin."],
  ]),
};

const extra: Record<string, [string, string]> = {
  "2d-cad-sketch-tool": ["Check the file against a known edge", "The PNG renders the committed geometry without the draft, pointer or selection marks. It includes a physical resolution tag. DXF uses the screen origin with the vertical coordinate reversed, so geometry below that origin has negative Y. This origin stays fixed when the viewport resizes. When sending drawing geometry for fabrication, have a qualified professional check the exported units and measured dimensions."],
  "scale-factor-calculator": ["Compare both directions of a printed drawing", "Measure two known features, ideally one horizontal and one vertical, when checking a scan or plotted sheet. The tool derives one uniform ratio at a time. If the two results disagree, inspect the reproduction before using either ratio to measure other geometry. ISO 5455 describes paper-to-real ratio notation. A qualified professional must check scale before dimensions are taken from a drawing for engineering use."],
  "cad-grid-planner": ["Allow for the partial edge cell", "The first line is at zero. An edge marked 297 mm therefore stops 7 mm beyond the last major line at 290 mm when spacing is 10 mm. The space left over is a partial cell. At 200 major lines or fewer per axis the preview shows the major grid and the first group of minor lines. A denser grid can still be counted within the supported integer range. Have a qualified professional confirm grid origins and any offsets used to set out engineering work."],
  "distance-calculator-2d": ["When coordinates coincide", "Two identical points produce zero distance and zero change in both axes. Their direction is undefined because the segment has no travel. To compare elevations as well as plan locations, use a three-dimensional distance calculation. A qualified professional must check coordinate-based results before using them for field layout or engineering acceptance."],
  "area-calculator-polygon": ["Prepare one boundary at a time", "Use straight edges in perimeter order, up to 200 vertices. The final point closes automatically to the first. A crossing, repeated point, overlapping edge or zero-area outline must be corrected before measuring. For a courtyard within a footprint, calculate the outer and inner boundaries separately and subtract. A qualified professional must verify engineering quantities before they are used for design or procurement."],
  "arc-length-calculator": ["Choose the intended side of the chord", "A sweep above 180° describes the major arc. It has the same end-to-end chord as the complementary minor sweep, while the distance along the edge and the bow height differ. At 360° the ends coincide and the tool gives zero chord, a diameter for the limiting sagitta, and the full circular area. A qualified professional must verify any result used to specify manufactured or structural geometry."],
  "cad-unit-converter": ["Keep the unit definition with your measurement", "NIST’s length guidance defines one inch as exactly 25.4 mm and the international foot as 0.3048 m. The micro prefix represents one millionth of a metre. Signed offsets retain their sign, and zero stays zero. Converting a length twice does not create additional measurement precision, so carry the source precision through any later check. Ask a qualified professional to verify conversions that will define an engineering acceptance limit."],
  "coordinate-input-tool": ["Check axes and the origin explicitly", "An axis point is labelled X axis or Y axis. At the origin the radius is zero and the angle has no direction, so the output says Undefined. Cardinal angles in polar mode put one component exactly on the axis. A qualified professional must check any coordinates intended for engineering layout in the actual drawing reference frame."],
  "tolerance-stack-up-analyzer": ["Use the two results for different questions", "The worst-case bounds answer what happens if each dimension reaches its limit in the direction that makes the sum largest or smallest. The RSS interval aggregates independent, centered terms expressed on a comparable statistical basis. Real processes can drift or share tooling and temperature effects. A qualified professional must check the chain and assumptions before release."],
  "true-position-calculator": ["Understand the boundary of the circular zone", "With a diametral tolerance of 0.5 mm, either axis deviation above 0.25 mm fails the planar check regardless of the other axis. At exactly 0.25 mm on one axis, the other must be zero. The PASS or FAIL display compares the unrounded values. A qualified professional must check the datum setup, applicable drawing rules and the complete inspection result."],
  "hole-and-slot-dimensioner": ["Specify how the feature will be inspected", "The output supplies nominal geometry and a callout draft in millimetres. Shape controls and the location of a feature still belong on the drawing. For blind holes, clarify whether a depth applies to the cylindrical wall or the drill point. When this information is used for an engineering drawing, a qualified professional must verify the final callout."],
  "parts-list-bom-builder": ["Review units before copying", "Quantity totals are grouped by unit: 18 pcs and 3 m are shown separately. Spelling variations form separate groups. Correct any blank or negative quantity on a named row before copying. Formula-like free-text cells receive a leading apostrophe to keep spreadsheet import from interpreting them as formulas. For a released engineering BOM, a qualified professional must verify identifiers and quantities."],
  "drawing-title-block-generator": ["Review release data against the drawing register", "With the defaults, the preview identifies Base Plate as DWG-001, sheet 1 of 1, scale 1:1, in mm. Enter Sheet 2 and Sheets 5 to get Sheet: 2 of 5 in the text preview. The drawing number and title are required. Enter a calendar date in YYYY-MM-DD format or leave it blank. ISO 7200 describes document identification fields. The sample layout is a starting point for entering metadata, and a qualified professional must review a block used in an engineering release."],
};

const replacements: Record<string, [RegExp, string][]> = {
  "2d-cad-sketch-tool": [
    [/^Common mistakes to avoid include.*$/, "Finish a polyline before exporting it. Keep Snap on for exact grid intersections, and turn it off when you need an offset between them. Use SVG or DXF when a recipient needs editable geometry."],
    [/Download DXF, Download SVG or Download PNG/g, "Export DXF, Export SVG or Export PNG"],
    [/Delete Selected/g, "Delete"],
  ],
  "scale-factor-calculator": [
    [/1:X shows the architect scale rounded to three places/g, "Drawing scale simplifies the paper-to-real ratio in the appropriate direction"],
    [/with the 1:X result shown as a ratio below one \(for example 1:0.5 for a 2:1 detail\)/g, "with the Drawing scale result shown in enlargement form (for example, 2:1)"],
  ],
  "distance-calculator-2d": [[/Read the Result panel\./g, "Check the direction and displacement together."]],
  "arc-length-calculator": [[/Read the Result panel\./g, "Compare the straight chord with the distance along the curve."]],
  "cad-unit-converter": [[/Read the Result panel\./g, "Check the converted length and the unit factor side by side."], [/^The converted value is displayed.*$/, "The usual readout shows up to four decimal places for the converted value and six for the factor. Small and large magnitudes can use scientific notation. Use NIST’s exact unit relationships when deriving a factor for repeated calculations." ]],
  "true-position-calculator": [[/^The tool also makes the geometry.*$/, "The two coordinate deviations contribute together to the radial offset. An inspection point at 0.2 mm along both axes has a radius above 0.25 mm. It therefore fails the 0.5 mm diametral check even though each axis considered alone is below half the diameter."], [/Within tolerance\?/g, "Within entered XY tolerance?"], [/Read the Result panel\./g, "Review the deviation against the circular tolerance zone."]],
  "hole-and-slot-dimensioner": [[/1× 10\.0 × 30\.0 SLOT/g, "1× 10 × 30 SLOT"], [/R5\.0/g, "R5"], [/20\.0 mm \(30 − 10\)/g, "20 mm (30 − 10)"]],
  "parts-list-bom-builder": [[/the total quantity across all rows/g, "quantity totals grouped by unit"], [/machine shop kites/g, "machine shop kits"], [/^Yes\. The export is plain comma-separated.*$/, "Use the spreadsheet’s CSV import function and select the comma separator. The tool encloses cells that contain commas, quotes or line breaks in double quotes and doubles any quote already in a cell. Choose text for identifiers that contain leading zeroes or resemble dates."]],
  "drawing-title-block-generator": [[/the standard series 1:1 through 1:100/g, "the supplied ratios, including 2:1, 5:1 and 10:1"], [/^The ISO 7200-style split.*$/, "Drawing identity and drawing content serve different purposes. The company, title and number help a recipient classify the document. Units, sheet numbering and scale help them read its contents. Check that the title matches the register and that scale describes the principal view."], [/^It follows the ISO 7200 idea.*$/, "The preview presents identification fields familiar from technical drawings. ISO 7200 defines data fields for title blocks and document headers. Use your organization’s template for its physical layout, ownership, approval, revision, and workflow requirements."], [/vary only the sheet fields/g, "edit the sheet fields and check for any sheet-specific metadata"]],
};

export function publicCadGuide(slug: string, base: ToolSeo): ToolSeo {
  if (rewritten[slug]) return rewritten[slug];
  const correct = (text: string) => (replacements[slug] ?? [])
    .reduce((current, [from, to]) => current.replace(from, to), text)
    .replace(/^Yes\. /, "");
  const sections: SeoSection[] = base.sections.filter(({ heading }) => heading !== "Privacy & Security")
    .map((section) => ({
      ...section,
      content: section.content.map((block) => block.type === "list"
        ? { ...block, items: block.items?.map((item) => correct(item.replace(/^Step \d+: /, ""))) }
        : { ...block, text: correct(block.text ?? "") }),
    }));
  const note = extra[slug];
  if (note) sections.splice(sections.findIndex(({ heading }) => heading === "Frequently Asked Questions"), 0, guide([note]).sections[0]);
  return { sections };
}
