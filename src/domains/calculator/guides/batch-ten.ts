import type { CalculatorGuide } from "./types";

export const batchTenGuides: Record<string, CalculatorGuide> = {
  "number-sequence-calculator": {
    description: "Generate arithmetic, geometric and Fibonacci sequences and calculate the last term and sum of a specified count.",
    sections: [
      { heading: "Choose a rule for generating terms", paragraphs: [
        "A sequence orders values by position. The rule determines what each position contains, and the requested count tells this tool how many values to include in its sum. Choose arithmetic for a constant signed difference, geometric for a constant multiplier, or Fibonacci for the sum of the preceding two terms using the fixed starting values zero and one. This calculator generates a sequence from the rule you select. It does not infer a unique rule from a few observations.",
        "For an arithmetic or geometric sequence, enter the first term and the difference or ratio in the corresponding field. A negative difference makes successive terms smaller. A negative ratio can alternate signs, and a ratio of zero gives zero after the first term. In the Fibonacci mode you supply only the count. Position one in the display is the starting zero, corresponding to index zero in conventional Fibonacci notation."
      ] },
      { heading: "Find the last term separately from the sum", paragraphs: [
        "In arithmetic mode, term n equals the starting value plus the common difference multiplied by n minus one. A first term of 2, difference 3 and count 5 gives 2, 5, 8, 11 and 14. The last term is 14 and the sum is 40. You can verify the total by multiplying the count by the average of the first and last term. Counting the starting value matters because the difference is applied only four times for five terms.",
        "A geometric sequence starts at the first term and repeatedly multiplies by the ratio. With a start of 2, a ratio of 3 and four terms, the values are 2, 6, 18 and 54, summing to 80. The displayed Fibonacci sequence uses successive exact additions: its first six values are 0, 1, 1, 2, 3 and 5. The last value is 5, while the sum is 12. Identical early values can occur under different rules."
      ] },
      { heading: "Check indexing and the amount of precision you need", paragraphs: [
        "Some textbooks write the first Fibonacci term as F0 and others present their first listed term as one, skipping the zero. Use the displayed starting convention when comparing positions. When you ask for many terms, the interface shows a preview plus the last term and total across the requested count. That output supports pattern checks without requiring hundreds of intermediate values on the page.",
        "Geometric growth can exceed the precision or size allowed by ordinary numerical representation. The calculator rejects a sequence whose intermediate term or sum exceeds its finite numeric range instead of displaying infinity. Some fractional arithmetic or geometric totals have small numerical rounding effects. Fibonacci uses exact integer addition. For a formal proof, write out the general recurrence or closed-form expression rather than relying on a finite list from the calculator."
      ] },
    ],
    questions: [
      { question: "Can I use a difference or ratio of one?", answer: "In an arithmetic sequence, a difference of one increases the term by one each step. In geometric mode it repeats the first term, so the sum is count times the first term." },
      { question: "Why does my table start at a different Fibonacci number?", answer: "Check whether it displays F0 as zero or starts at F1. This tool includes F0 as its first listed value." },
      { question: "Does the sum include the last term?", answer: "The sequence sum covers the first through the requested last term, even when only a preview of the list is displayed." },
    ],
  },
  "root-calculator": {
    description: "Evaluate real roots, reciprocal roots and the principal complex root of a negative radicand with even degree.",
    sections: [
      { heading: "Specify how the radicand and degree are related", paragraphs: [
        "A root finds a number associated with a power equation. Enter the radicand, which is the value being rooted, and a signed whole-number degree. A positive degree asks for the conventional root. A negative degree asks for its reciprocal. The calculator uses the real root for positive radicands and for negative radicands with odd degree. With a negative radicand and even degree, it displays the principal value using complex numbers.",
        "Choose a degree other than zero. A zero degree cannot be inverted by taking a reciprocal exponent. Also check whether the radicand is zero. Zero has a real root of zero for positive degrees but has no reciprocal root because there is no finite reciprocal of zero. For a nonzero degree of one, a positive or negative radicand simply returns itself."
      ] },
      { heading: "Use a reciprocal exponent or the principal complex angle", paragraphs: [
        "For a positive radicand raise it to the power one divided by the degree. For a negative radicand and odd degree, use the root of the magnitude and keep the negative sign. In the negative-even case, write the negative input as a positive magnitude at an angle pi radians. Divide this point's angle by the degree and take the corresponding root of the magnitude. Multiplying the result by cosine and sine of the new angle gives its real and imaginary coordinates.",
        "The positive square root of 81 is 9. For degree −2 the result is one ninth, about 0.111111. The cube root of −125 is −5 because multiplying that value three times gives −125. For a fourth root of −16, the magnitude is 2 and the principal angle is pi divided by four. The tool gives approximately 1.414214 plus 1.414214 times the imaginary unit. Taking that complex number to the fourth power returns −16."
      ] },
      { heading: "Separate a principal value from all solutions", paragraphs: [
        "Even a positive real input can have several complex roots. A polynomial equation such as x to the fourth power equals 16 can have positive, negative and imaginary solutions. This calculator reports the stated root convention for one value. If you need every complex root, distribute the possible root angles evenly around the circle starting from the principal angle for the corresponding positive degree.",
        "Precision can also change how an answer appears. Many roots cannot be written as a finite decimal, so using a rounded displayed value to reverse the operation can return a number close to the radicand rather than equal to it. Keep an exact radical or rational exponent in hand calculations when you can. Check the difference between a negative degree and a negative radicand before comparing results, since the first changes reciprocity while the second changes the sign or angle."
      ] },
    ],
    questions: [
      { question: "What does the letter i represent?", answer: "It denotes the imaginary unit, whose square is negative one. The imaginary component combines with the real component to describe the chosen complex root. The tool displays the two components separately when both are present." },
      { question: "Why is the odd root of a negative number shown as real?", answer: "An odd power of a negative real number is negative. The calculator uses that real solution for negative radicands and odd degrees." },
      { question: "Is a negative degree the same as multiplying the root by minus one?", answer: "A negative root degree takes the reciprocal of the root at the corresponding positive degree. The real root at degree two for 16 is 4, while degree negative two gives one quarter." },
    ],
  },
  "acceleration-calculator": {
    description: "Find signed average acceleration in metres per second squared from initial velocity, final velocity and elapsed time.",
    disclaimer: "For engineering or safety-critical applications, use the relevant measurement procedure and a model appropriate to the complete motion.",
    sections: [
      { heading: "Set the direction for both velocity readings", paragraphs: [
        "Average acceleration measures the change in velocity across an elapsed time. Velocity includes direction. This tool models motion along one axis and uses a sign to indicate which direction the velocity points. Select a positive direction before entering the readings, and use that choice for both. An object moving along the opposite direction has a negative velocity even though the ordinary speed read from a dashboard is a positive number.",
        "Enter the initial and final velocities in metres per second and the total time between those observations in seconds. Use two observations that belong to the interval you want to study. You can convert a speed in kilometres per hour by dividing it by 3.6 before entering it. Record significant digits that match the measurement. A timer reading with coarse resolution may limit the reliability of the computed acceleration over a short interval."
      ] },
      { heading: "Divide signed velocity change by positive elapsed time", paragraphs: [
        "Subtract initial velocity from final velocity and divide by the elapsed seconds. The unit is metres per second squared because the quantity measures a change of metres per second for every second in the interval. If a vehicle starts at zero and reaches 30 metres per second in 6 seconds, it changes velocity by 30 metres per second and the average acceleration is 5 metres per second squared.",
        "A second example starts at positive 12 metres per second and ends at positive 4 metres per second after 2 seconds. The velocity change is negative 8 metres per second and the average acceleration is negative 4 metres per second squared. With the same axis choice, a change from negative 12 to negative 4 in 2 seconds has positive acceleration of 4, even though this object also slows down. The sign of the acceleration describes direction of velocity change."
      ] },
      { heading: "Use endpoints to describe an interval, not the full motion", paragraphs: [
        "Equal observed velocities yield zero average acceleration. The object could still speed up, slow down or reverse between observations. If it returned to the same signed velocity at the end, those changes cancel in the endpoint calculation. To learn how acceleration changes, take more closely spaced measurements or use a sensor with the appropriate sampling rate. A calculation from two observations cannot reveal the peak acceleration.",
        "In curved motion, an object can accelerate when its speed stays constant because direction changes. This one-axis calculation handles the signed change in one component. Analyze other components separately or use a vector-based method when direction changes in more dimensions. To estimate distance traveled or verify a stopping model, you would also need information about the path or assumptions about acceleration between endpoints. Rejecting zero elapsed time prevents a division whose result has no defined value."
      ] },
    ],
    questions: [
      { question: "Does negative acceleration always mean braking?", answer: "It means acceleration points in the negative direction of the chosen axis. An object already moving in that direction can increase its speed." },
      { question: "Can I enter negative elapsed time?", answer: "Use the positive difference between the later and earlier observation times. Swapping the velocity readings reverses the sign of the modeled change. Verify the observation order before drawing conclusions about the direction of acceleration." },
      { question: "What should I do with readings in miles per hour?", answer: "Convert both signed velocities using the same factor. One mile per hour is 0.44704 metres per second." },
    ],
  },
  "avogadros-number-calculator": {
    description: "Convert moles to entities, mass to amount of substance, or moles to ideal gas volume at entered conditions.",
    sections: [
      { heading: "Choose the conversion supported by your measurements", paragraphs: [
        "The Avogadro constant connects the amount of substance in moles to a count of elementary entities. Depending on the substance these entities can be atoms, molecules, ions or formula units. Choose moles to entities if the amount is already in moles. If you know the mass, choose mass to moles and provide the matching molar mass. For a separate ideal-gas calculation, enter the amount, temperature and absolute pressure.",
        "Be explicit about which entity you are counting. A mole of water molecules is different from a mole of hydrogen atoms, even though both cases use the same conversion factor for the selected entity. If you have a molecular formula and want atoms of one kind, apply the relevant stoichiometric count after converting molecules. In mass mode use grams and grams per mole so the gram units cancel correctly."
      ] },
      { heading: "Apply the SI count or the ideal gas equation", paragraphs: [
        "The SI definition fixes the Avogadro constant at 6.02214076 × 10²³ per mole. Multiply by moles to obtain the modeled count of entities. With 2 mol, the result is 1.204428152 × 10²⁴ entities. For mass mode, dividing 18.015 grams by a supplied molar mass of 18.015 grams per mole yields 1 mol, which corresponds to 6.02214076 × 10²³ entities.",
        "Gas mode uses pressure times volume equals amount times the molar gas constant times absolute temperature. Convert the Celsius entry by adding 273.15 to get kelvin. The form accepts absolute pressure in atmospheres and reports litres. With 1 mol at 0°C and one standard atmosphere, the ideal gas volume is approximately 22.414 litres. Changing pressure changes volume at a fixed amount and temperature rather than changing the number of particles."
      ] },
      { heading: "Make sure the inputs describe the same substance and conditions", paragraphs: [
        "A molar mass can depend on isotopic composition, the formula unit or the mixture being approximated. Use the original problem's value for a classroom exercise and the corresponding temperature, pressure and substance data for a technical report. The Avogadro number is exact by definition, but a measured mass and supplied molar mass may have limited precision. Read the numeric result at the precision of the measured inputs rather than treating all displayed digits as measured.",
        "An ideal-gas volume is an approximation for real gases. It can be less accurate at elevated pressures or near a phase change. Use absolute pressure; a gauge reading measures pressure relative to a reference and usually needs a conversion first. An atmosphere also differs from a bar, so two stated standard conditions can give different volumes. Verify the conventions before comparing molar volumes from different sources."
      ] },
    ],
    questions: [
      { question: "What changes if the amount is zero?", answer: "The modeled entity count, moles from a zero mass and ideal gas volume are zero for otherwise valid inputs." },
      { question: "Are there exactly this many entities in a measured sample?", answer: "The conversion factor is defined exactly. The accuracy of a sample count still depends on the measurements and the assumptions about what entities the sample contains." },
      { question: "Can I enter pressure in bar directly?", answer: "The field expects atmospheres. Convert bar into atmospheres by dividing by 1.01325 before entering it." },
      { question: "Does the ideal gas calculation require the chemical identity?", answer: "For this idealized calculation, equal amounts of any ideal gas give equal volumes at the same temperature and pressure. The chemical identity matters for converting from mass, and real substances can deviate from the ideal-gas model." },
    ],
    sources: [{ name: "NIST CODATA fundamental physical constants", url: "https://physics.nist.gov/cuu/pdf/RevModPhys.97.025002.pdf" }],
  },
  "mean-time-between-failures-mtbf-calculator": {
    description: "Estimate MTBF from observed operating hours and failures, and model restoration downtime and constant-rate mission reliability.",
    disclaimer: "Reliability estimates depend on the test population, failure definition and modeling assumptions. Use the required engineering methods for safety-critical decisions.",
    sections: [
      { heading: "Record operating exposure and observed failures", paragraphs: [
        "Mean time between failures is an estimate associated with repairable equipment operated over a measured interval. Enter the total hours the monitored equipment was actually operating and the number of failures observed during those hours. If the study covers several units, sum compatible operating exposure and failure counts. Use the same failure definition and observation criteria. Do not include downtime in the exposure used for the failure-rate calculation.",
        "Enter an average restoration time per failure if you want the simplified uptime fraction. Also enter a mission duration to estimate the probability of no failures under a constant-rate model. Mission time describes a future interval of operation, while exposure describes past observed operation. Enter operating hours per scheduled day as a separate field if you need an equivalent count of working days."
      ] },
      { heading: "Keep the rate model and restoration estimate separate", paragraphs: [
        "Divide operating hours by the number of failures to estimate MTBF. Failures divided by operating hours is the estimated failure rate. If a constant failure-rate model fits the data, its no-failure probability over mission time is the exponential of negative rate times mission duration. Multiply the failure count by mean restoration time for a modeled downtime total. An operating fraction divides observed operating hours by the sum of those hours and modeled downtime.",
        "With 1,000 operating hours and five failures, the estimate is 200 hours between failures and 0.005 failures per operating hour. If each repair took an average of 10 hours, modeled downtime is 50 hours. The uptime fraction is 1,000 divided by 1,050 or about 95.24%. For a 100-hour mission the constant-rate no-failure result is exponential of negative 0.5, about 60.65307%. The two percentages describe different things."
      ] },
      { heading: "Interpret sparse data and changing equipment conditions", paragraphs: [
        "Zero observed failures does not establish an infinite lifetime or prove that the failure probability is zero. The tool withholds a finite MTBF estimate in that case and reports that the result is unavailable. A test program can report an appropriate statistical confidence bound using its specified test plan. Keep the observed exposure and count available, since different amounts of failure-free testing support different levels of confidence.",
        "The constant-rate model does not capture equipment wear, startup issues, different duty cycles or a change in repair procedures. Combining incompatible machines or test conditions can obscure trends and make the rate misleading. Repair time can also exclude procurement or waiting for service, depending on how records are kept. Review the downtime figure against actual records when availability matters, and document what was counted as operating time and restoration."
      ] },
    ],
    questions: [
      { question: "Does an MTBF of 200 hours mean a unit fails at hour 200?", answer: "An MTBF of 200 hours describes an estimated average under the specified observations and model. An individual failure can occur earlier or later." },
      { question: "Is ten hours with no failures equivalent to a thousand hours with no failures?", answer: "The observed counts are equal but exposure differs. Neither gives a finite point estimate from dividing exposure by zero. Report both quantities when comparing tests." },
      { question: "Is downtime the same as time in repair?", answer: "Only when the measured downtime consists of the stated restoration time. Waiting, logistics and other intervals may need separate treatment. Record which events the maintenance log captures. Counting only time with an active technician can understate the disruption to a user who is waiting for service to resume." },
    ],
    sources: [{ name: "NIST constant repair rate and exponential model", url: "https://www.itl.nist.gov/div898/handbook/apr/section4/apr451.htm" }],
  },
  "youtube-revenue-calculator": {
    description: "Estimate YouTube creator revenue from daily views and a matching revenue-per-thousand-views figure you supply.",
    disclaimer: "This is a revenue scenario, not a YouTube payout statement. Use account analytics for actual earnings and check the metric, date range and currency.",
    sections: [
      { heading: "Pair a view count with the revenue metric that uses it", paragraphs: [
        "The calculator estimates revenue by applying a creator revenue-per-thousand-views figure to a matching view count. Start with a daily average from the group of videos you plan to model. Look up the revenue-per-thousand figure in the corresponding analytics report. It should describe the same channel, content format, currency and definition of views as your count. Use an explicit scenario assumption if you do not have an account history yet.",
        "A creator's RPM and an advertiser's CPM answer different questions. RPM relates creator revenue to a denominator defined in the creator analytics report. CPM can describe advertiser spending per thousand ad impressions, which is a different amount with a different denominator. Choose an RPM that matches the scope of your forecast. If the metric includes revenue streams beyond advertising, the scenario also includes those streams in the same proportion."
      ] },
      { heading: "Scale the entered views into consistent time periods", paragraphs: [
        "Divide average daily views by 1,000 and multiply by the entered RPM. Then multiply the daily estimate by 30 for a planning month or by 365 for a planning year. The result assumes a constant daily average and rate across each period. For 10,000 views a day and $4.50 of matching creator revenue per 1,000 views, the daily result is $45. A 30-day month projects $1,350 and a 365-day year projects $16,425.",
        "An alternative scenario with the same traffic and an RPM of $2 would estimate $20 a day. That comparison isolates the effect of the revenue assumption. Changing the number of uploads or a thumbnail click-through percentage affects future traffic only if you have a defensible model relating it to actual views. Those metrics do not enter the simple revenue-per-view calculation directly. Use the forecast view count that you expect after accounting for those choices separately."
      ] },
      { heading: "Pool reports on the same basis or model them separately", paragraphs: [
        "A long-form channel report and a Shorts report may use different view definitions and revenue patterns. When denominators differ, run separate estimates and add the currency amounts. If two reports use the same denominator, weight an average RPM by each group's views rather than averaging rates without weights. A small set of high-RPM videos should not dominate the blended assumption if it accounts for a small share of projected views.",
        "Traffic, viewer mix and advertiser demand can move over a year. One month can be an imperfect guide to the next month, especially after a viral spike or a change in the content schedule. For a budget, compare scenarios based on several periods and identify which programs or bonus payments are included. Account statements can also show adjustments after the period closes. This calculator assumes the numbers provided describe a consistent stream across the selected planning period."
      ] },
    ],
    questions: [
      { question: "Should I enter monetized playbacks or video views?", answer: "Match the denominator of the reported RPM you are entering. Using a more restricted count with a rate based on all eligible views understates the modeled amount." },
      { question: "Does a zero RPM give a valid result?", answer: "Entering zero creator RPM gives a zero earnings estimate for any traffic volume." },
      { question: "Do 30-day figures match every calendar month?", answer: "They are uniform planning estimates. Multiply the daily result by the actual number of days or use daily traffic data when reconciling a particular calendar month." },
    ],
    sources: [{ name: "YouTube Help on revenue insights and RPM", url: "https://support.google.com/youtube/answer/9314357" }],
  },
  "adsense-revenue-calculator": {
    description: "Estimate publisher earnings using page RPM or an explicit ad-impression, click-rate and earnings-per-click model.",
    disclaimer: "These are estimates using publisher assumptions. Reconcile actual traffic, metrics and finalized earnings in your reporting account.",
    sections: [
      { heading: "Choose the earnings basis that matches your report", paragraphs: [
        "Page RPM measures estimated earnings for every thousand page views. Choose this mode if you already have a relevant page RPM or want to model one directly. Enter average page views per day and the corresponding publisher earnings per thousand page views. Distinguish page views from visitors or sessions. A visitor can open several pages, and a page can contain several recorded ad impressions.",
        "Choose the click-based option when you want to model only the earnings attributable to a per-click assumption. Enter the average number of recorded ad impressions per page view, the ad-impression click-through rate as a percentage, and the average amount the publisher receives per click. Use the number of impressions actually recorded rather than the number of ad slots configured. Consent choices, fill and delivery conditions can affect how many impressions appear."
      ] },
      { heading: "Compute the same time-period estimate from either basis", paragraphs: [
        "In RPM mode multiply daily page views by page RPM and divide by 1,000. In click mode multiply daily page views by recorded ad impressions per page view. Multiply impressions by the click-through percentage as a fraction, then multiply by earnings per click. Multiply estimated daily earnings by 30 or 365 to model those periods. The result assumes traffic and the entered rate are stable across that interval.",
        "Suppose a site averages 5,000 page views a day at a $5 page RPM. It estimates $25 daily and $750 in 30 days. In a separate click-only scenario, two impressions per page would give 10,000 daily impressions. A 1% impression click rate leads to an estimated 100 clicks. At $0.25 received per click, the daily estimate is again $25. Those inputs are illustrative and do not represent an expected payout level."
      ] },
      { heading: "Compare scenarios using a consistent denominator", paragraphs: [
        "The click-only model omits income earned from impression pricing or other charges that do not follow the selected click-rate assumption. A historical page RPM may include revenue streams beyond clicks, depending on the report. Applying a page click-through rate directly to impressions would mix denominators. Compare reports for the same geography, device mix and time frame when testing traffic changes, and make sure all reported earnings use the same currency.",
        "A projection from one week may reflect unusual demand or traffic. Use several comparable reporting periods before adopting a scenario in a budget. An average rate should be weighted by its underlying page views if you are aggregating sites, and click averages should be weighted by the matching click count. Final earnings may differ from the values first shown in a report because of adjustments or billing valid traffic."
      ] },
    ],
    questions: [
      { question: "Should I multiply page RPM by impressions per page?", answer: "Page RPM already uses page views as its denominator, so multiplying by impressions per page would count the page traffic on the wrong basis. Use the separate click model if you want to reconsider the number of recorded ad impressions." },
      { question: "What if some pages have zero recorded impressions?", answer: "Include those page views in the denominator if the report does. The reported average impressions per page will reflect them." },
      { question: "Is the revenue estimate the amount a platform guarantees?", answer: "The revenue estimate follows from your traffic and earnings assumptions. It represents a scenario without a guaranteed payout. Check the relevant account report for actual earnings. When making a cash plan, consider payment timing separately from the estimate of revenue earned each day." },
    ],
    sources: [{ name: "Google AdSense Help definition of page RPM", url: "https://support.google.com/adsense/answer/112030" }],
  },
  "margin-calculator": {
    description: "Calculate margin and markup or solve for revenue or cost using a target percentage.",
    disclaimer: "Use a consistent cost and sales basis for the calculation. Confirm what expenses and discounts the price needs to cover.",
    sections: [
      { heading: "Select the known values before setting a price", paragraphs: [
        "Margin and markup describe the same gross profit using different comparison bases. Choose the mode for the numbers you already know: cost and revenue, cost and target margin, revenue and target margin, or cost and markup. Use consistent dollar figures. If you are pricing one unit, use the cost and selling price per unit. If you are reviewing a group of sales, use the total net revenue and the corresponding costs for the same period.",
        "Gross profit is the difference between revenue and cost. Margin divides that figure by revenue, showing how much of the selling price remains after the entered cost. Markup divides it by cost, showing the amount added relative to the cost base. A price set using markup can therefore achieve a lower margin percentage than the same number typed into a target margin field."
      ] },
      { heading: "Use the inverse formula for the requested unknown", paragraphs: [
        "With known cost and target margin, divide cost by one minus the margin as a fraction to solve for revenue. With known revenue and target margin, multiply revenue by that same factor to solve for allowable cost. With known cost and target markup, multiply cost by one plus the markup fraction to find revenue. The results then recompute gross profit and both percentages from the final figures.",
        "For a cost of $60, a target margin of 40% implies a selling price of $100 because $60 divided by 0.60 is $100. Enter the $100 revenue and 40% margin in reverse to recover $60 of cost. If instead you apply a 40% markup to $60, the price is $84 and the dollar profit is $24. The margin is then $24 divided by $84, approximately 28.5714%, rather than 40%."
      ] },
      { heading: "Check the target against your cost treatment and price increments", paragraphs: [
        "A margin of exactly 100% with a positive cost cannot be obtained by choosing any finite positive selling price in this formula. When cost is zero, markup is undefined because there is no positive cost denominator. Similarly, a gross margin percentage is unavailable when revenue is zero. If a proposed sale is below cost, the tool can show negative percentages, since those inputs represent a real gross loss.",
        "A price might be rounded to a practical tick such as the nearest cent or whole dollar. Re-enter the final price after rounding to confirm the achievable margin. If you offer a discount or need to include a cost contribution that the first estimate left out, update the inputs before making a quoted commitment. Gross profit here measures only the chosen revenue and cost base. Payment processing fees, refunds and company overhead can matter to the broader decision."
      ] },
    ],
    questions: [
      { question: "Does markup on a zero cost produce a price?", answer: "This model requires positive cost when applying a markup target. A zero cost cannot provide a meaningful denominator for the markup percentage." },
      { question: "Is margin added on top of cost?", answer: "The target margin is a proportion of final revenue. Use the cost-and-margin mode to solve for a price with that proportion." },
      { question: "Can I compare a discount scenario?", answer: "To see how a discount changes gross margin, enter the reduced sales amount and the corresponding cost. Confirm whether the reduced revenue figure already includes the discount. If a discount attracts more units, account for the resulting volume separately before comparing the total profit." },
    ],
  },
  "inflation-adjusted-return-calculator": {
    description: "Find real return and future purchasing power from nominal return, inflation, starting value and elapsed years.",
    disclaimer: "This financial scenario assumes constant rates and no intermediate flows. Your realized investment performance and spending costs may differ.",
    sections: [
      { heading: "Use nominal return and inflation over the same interval", paragraphs: [
        "A nominal return describes growth in dollars. A real return describes growth in the purchasing power of those dollars relative to a price change. Enter the investment's starting value, assumed annual nominal return and annual inflation rate. Choose the years over which to compare them. The tool assumes both percentages apply evenly through the interval and that no extra money is contributed or withdrawn.",
        "Choose an inflation figure suited to your purpose. A broad consumer price measure describes a basket that can differ from the goods and services you intend to purchase. You can enter a hypothetical rate for planning without implying that it is a published forecast. If you compare historical performance, use the same dates and annualization convention for both inflation and return. Two percentages for different periods do not yield a reliable real return."
      ] },
      { heading: "Compare growth factors rather than subtracting percentages", paragraphs: [
        "Add one to the nominal return as a decimal to get the nominal growth factor. Add one to inflation as a decimal to get the price growth factor. Divide the nominal factor by the price factor and subtract one to get the real annual rate. To compute purchasing power at the end of several years, raise that real growth factor to the number of years and multiply by starting value.",
        "For example, $10,000 earning 8% for one year grows to $10,800 in nominal dollars. With 3% inflation, divide $10,800 by 1.03 to obtain $10,485.44 in starting-year purchasing power. That is approximately 4.854369% real return. Subtracting 3% from 8% gives 5%, which is an approximation and overstates the example's exact result. Over several years the difference can compound along with the rates."
      ] },
      { heading: "Review negative rates, changing inflation and the intended costs", paragraphs: [
        "Real return can be negative even when the ending nominal balance is larger. It occurs in this model when prices rise faster than the investment. Deflation can increase real purchasing power relative to the nominal figure. Inflation cannot be negative 100% in the calculation because that would imply a zero price level, making the ratio undefined. A complete nominal loss instead gives no remaining purchasing power after a positive investment interval.",
        "Investment fees, taxes, deposits and withdrawals can affect the purchasing power that an investor actually keeps. Model them in the nominal cash flows or in an appropriate net rate before drawing conclusions. If inflation or investment returns vary materially by year, multiply the separate year-by-year growth factors to obtain cumulative results. When comparing multiple planning cases, keep the starting value and elapsed time consistent so that differences reflect the rates you intended to compare."
      ] },
    ],
    questions: [
      { question: "What if the annual return and inflation are identical?", answer: "Their growth factors cancel and the annual real return is zero. The ending nominal amount may still differ from today's amount. Its modeled purchasing power stays at the initial level." },
      { question: "What does a term of zero years show?", answer: "The tool still displays the implied annual rate from the two inputs. Both ending amounts match the starting amount because no time elapses." },
      { question: "Should I use an annual rate or total-period inflation?", answer: "Enter an annual rate for both figures. If comparing using a cumulative change over several years, convert it to an effective annual rate on the same interval. Keep the years consistent with the period used in that conversion." },
    ],
  },
  "hourly-wage-calculator": {
    description: "Convert gross annual earnings to equivalent hourly, daily, weekly, two-week and average monthly pay.",
    disclaimer: "This is a gross-pay conversion. It does not determine overtime, statutory pay, withholding, deductions or take-home amounts.",
    sections: [
      { heading: "Choose a paid schedule that matches annual earnings", paragraphs: [
        "An annual salary can be restated as a gross amount per scheduled hour, day or pay period. This helps when comparing a salary with a quoted hourly amount. Enter the annual gross compensation being modeled and the paid hours in a working week. Enter paid days per working week and the number of paid weeks for the year. Check the offer's calendar before choosing which weeks belong to that annual amount.",
        "An annual figure may cover paid leave, holidays and weeks when an employee is not scheduled to work, or it may reflect only the weeks that a contract pays. Keep the numerator and denominator consistent with the question. A gross hourly figure based on paid hours can differ from pay per hour actually working when leave is substantial. For a variable schedule, estimate the total paid hours and reconcile the weekly inputs to that total."
      ] },
      { heading: "Relate annual pay to paid weeks and hours", paragraphs: [
        "Multiply paid weeks by hours per week to obtain annual paid hours. Divide annual gross pay by those hours for the hourly equivalent. Weekly pay is annual pay divided by the modeled paid weeks. Divide that weekly figure by the number of days per week for a daily equivalent, or double it for two paid working weeks. The average calendar month instead divides the annual figure by twelve.",
        "For $65,000 annually, 40 paid hours per week and 52 paid weeks, total hours are 2,080 and the hourly equivalent is $31.25. Weekly gross pay is $1,250. With five paid days per week, the daily equivalent is $250, and two working weeks give $2,500. Dividing the annual amount by twelve produces an average calendar month of $5,416.67. The monthly estimate includes more than two pairs of working weeks on average."
      ] },
      { heading: "Keep gross compensation and actual payroll timing separate", paragraphs: [
        "An employer paying biweekly generally issues payments every two weeks, while a semimonthly schedule uses two payments each calendar month. The resulting checks can be different amounts. Use the employer's pay frequency and actual dates when planning cash deposits. Benefits, bonuses and commissions can also have a different payment pattern from salary. Compare total compensation separately if a quoted hourly position offers different benefits.",
        "Overtime, unpaid breaks, shift differentials and holiday arrangements can change what appears in an actual pay period. An annual-to-hourly equivalent does not decide which hours count for overtime or what rate applies. Review written employment terms and any applicable rules. Taxes and deductions also depend on individual circumstances. Use the same gross-pay basis for comparisons rather than mixing an offer stated before taxes with current take-home pay."
      ] },
    ],
    questions: [
      { question: "Can I use fewer than 52 paid weeks?", answer: "For a part-year schedule, enter the number of paid weeks covered by the annual amount, including a fractional week if the total paid hours are known." },
      { question: "Why does the hourly equivalent rise if I reduce the hours?", answer: "The same annual compensation is divided by fewer paid hours. The change describes a different schedule assumption, rather than additional dollars paid." },
      { question: "Can I use the average monthly result to forecast my next payslip?", answer: "It averages gross annual pay across twelve months. Use the actual pay-period schedule and payroll deductions to estimate a particular deposit. A month containing three biweekly paydays, for instance, can have a different cash total from a month with two." },
    ],
  },
};
