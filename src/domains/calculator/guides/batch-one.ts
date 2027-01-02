import type { CalculatorGuide } from "./types";

export const batchOneGuides: Record<string, CalculatorGuide> = {
  "metered-billing-cost-calculator": {
    description: "Calculate the recurring bill and first invoice for a metered pricing plan with an included allowance, an overage rate and an optional setup fee.",
    disclaimer: "Use the results for pricing estimates. Confirm billable quantities, rounding, taxes and fees against the signed contract and your invoicing rules.",
    sections: [
      { heading: "Price a plan with one overage rate", paragraphs: [
        "Metered billing adds a charge when recorded usage crosses the allowance in a plan. For a service that includes 10,000 requests each month, two customers can share the same plan and pay different amounts. One may stay within those requests and owe only the base price. Another may cross the allowance and pay an additional amount for every billable request beyond it. The calculator handles a single allowance and a single overage rate, which is useful for quoting or checking a straightforward monthly plan.",
        "Enter amounts for one customer and one billing period. The base price is the recurring charge before usage. Included units are the quantity covered by that price. Enter the charge for one overage unit, taking care to match it to the unit in the usage fields. Open Advanced options to add the number of customers with identical usage and a setup fee. Clearing a field requires entering an amount again. Enter zero explicitly when there is no allowance, fee or usage."
      ] },
      { heading: "Calculate the bill and the starting revenue", paragraphs: [
        "Billable overage is the greater of zero and actual usage minus included units. Multiply it by the per-unit price, round that charge to cents, and add the base price to find the recurring bill. The first bill adds setup to that amount. Each revenue estimate then multiplies the relevant per-customer bill by the number of customers. Utilization divides actual usage by the allowance and multiplies by 100. With no allowance the percent is undefined, so the result says there are no included units.",
        "For example, set a $49 base charge, 10,000 included requests, a price of $0.005 per extra request and actual usage of 14,500. There are 4,500 extra requests and a $22.50 overage charge, so the monthly bill is $71.50. The customer reached 145% of the allowance. With 500 identical customers and a $15 setup fee, the first bill is $86.50 per customer, recurring revenue is $35,750.00 and first-month revenue is $43,250.00."
      ] },
      { heading: "Keep the usage definition consistent", paragraphs: [
        "If your provider quotes $5 per thousand requests, the unit rate for individual requests is $0.005. If the contract charges for every started block of a thousand, count and round the blocks under that contract before entering an amount. If a usage export contains both billable requests and requests excluded from the contract, separate them first. A monthly retention charge and a per-gigabyte transfer charge are two different meters and should be calculated independently.",
        "A group average can understate revenue when some accounts exceed the allowance and others do not. For two customers using 5,000 and 15,000 requests on a 10,000-request plan, average usage is 10,000, while the second customer still incurs 5,000 overage units. Run each group that shares a usage level separately and add the recurring amounts. The model has no volume discounts, tier bands, credit balances, prorated billing, or tax engine."
      ] },
    ],
    questions: [
      { question: "Can I model usage-only pricing?", answer: "Set the base price and included units to zero. The overage then equals actual usage. A zero setup fee gives identical first and recurring bills." },
      { question: "Why does rounding my aggregate usage give a different bill?", answer: "Each modeled customer receives a bill rounded to cents before the customer count is applied. Rounding one batch invoice can produce a different total when a customer's overage charge contains a fraction of a cent." },
    ],
  },
  "repunit-length-calculator": {
    description: "Build a repunit from a base and length, check divisibility by a small integer, and distinguish exact values from approximate magnitudes.",
    sections: [
      { heading: "Build an integer made of ones", paragraphs: [
        "A repunit contains only the digit one in its chosen base. That choice changes which decimal integer the digits represent. Three ones in base ten represent 111, whereas three ones in base two represent seven. Length counts the ones in the working base. The output reports the decimal representation when it is short enough, along with the decimal digit count and a divisor check.",
        "Enter a whole-number base from 2 through 36 and a length from 1 through 500,000. Enter a test divisor from 2 through 1,000,000. Under Advanced Options, set how long the repunit may be before the leading result switches from exact digits to scientific notation. The quick lengths are reference exponents for base-ten repunit primes. Selecting one fills the length field. Set the base separately, then calculate again to update the result."
      ] },
      { heading: "Evaluate the geometric series", paragraphs: [
        "With base b and length n, the repeated ones represent 1 + b + b² through b raised to n minus 1. Multiply the series by b and subtract the original series. The overlapping terms cancel, leaving b raised to n minus 1. Dividing by b minus 1 gives the exact repunit. For very long repunits the page estimates magnitude using the logarithm of that quotient and avoids creating a huge decimal string.",
        "Set the base to ten, length to six, and divisor to seven. The decimal result is (1,000,000 − 1) ÷ 9 = 111,111. The digit sum is six. Integer division gives 15,873 with remainder zero, so the answer to the divisor check is yes. The shorter numbers 1, 11, 111, 1111 and 11111 leave remainders 1, 4, 6, 5 and 2 when divided by seven. That makes six the first working length for seven in base ten."
      ] },
      { heading: "Read the prime and divisibility results", paragraphs: [
        "A composite length provides a factor of the repunit. When a shorter length divides the full length, the full string breaks into equal blocks of ones. Each block has the value of the shorter repunit shifted by some number of places, so the shorter repunit divides the whole. A prime length removes this particular factorization. A short counterexample shows why that alone is insufficient. Base ten has length three, a prime number, while 111 equals 3 times 37.",
        "A search for the smallest successful length can stop at the search limit. The checkbox-style yes or no for the entered length is a separate exact calculation. The program can also prove impossibility in the simple case where a divisor and base share a factor. Every repunit is one more than a multiple of its base, so that shared factor cannot divide any repunit in that base. Length one is another special case because the represented integer is one in every base."
      ] },
    ],
    questions: [
      { question: "Why does the display show 31 for five ones in base two?", answer: "The result uses decimal notation. Summing the binary place values 16, 8, 4, 2 and 1 gives 31. The decimal display therefore has two digits and digit sum four." },
      { question: "How much of the exact value is available?", answer: "The calculator builds exact values for lengths up to 200 in the working base. The display limit can hide those digits while leaving the divisor decision and digit information available." },
    ],
    sources: [{ name: "Wolfram MathWorld, Repunit Prime", url: "https://mathworld.wolfram.com/RepunitPrime.html" }],
  },
  "kaizen-event-savings-calculator": {
    description: "Estimate net annual savings, first-year return and simple payback for a process improvement, including labor, scrap, inventory and recurring costs.",
    disclaimer: "This is an undiscounted planning model. Ask your finance or engineering team to confirm cost rates, realizable savings and project assumptions before approving spending.",
    sections: [
      { heading: "Use measured changes from a process improvement", paragraphs: [
        "A kaizen event can release capacity on a production line without changing next month's payroll. It can also eliminate a cost that would otherwise appear on every invoice. This calculator helps price both effects under an explicit set of assumptions. Record the baseline and the new process over comparable workloads. A slow week after a change can look like an improvement because there was less work to begin with. Use a stable weekly difference and an annual period that reflects the site calendar.",
        "Enter total weekly hours saved, the burdened labor rate, baseline annual quality costs and the one-off event cost. Advanced Options include working weeks, the portion of hours that were overtime, the overtime multiplier, quality cost reduction, inventory carrying cost, space, recurring costs, a payback target and display precision. The default assumptions include advanced values, so inspect them before applying the estimate to your business. If there is no source of savings on a line, set that line to zero."
      ] },
      { heading: "Calculate annual savings and payback", paragraphs: [
        "Multiply total hours saved by working weeks and the burdened hourly rate. Since those hours already include overtime, add only the overtime premium: overtime hours times weeks times the hourly rate times the multiplier minus one. Quality savings equal baseline quality costs times the expected fraction eliminated. Multiply the released inventory value by the annual carrying rate and the released area by its annual value per square foot. Add those lines and subtract new recurring expenses to find net annual savings.",
        "Suppose a change saves 10 hours a week, including two overtime hours, for 50 weeks. At $30 an hour and a 1.5 overtime multiplier the labor value is $15,000 plus $1,500 in premium. Reducing $10,000 of quality cost by 20% adds $2,000. A $10,000 inventory reduction at 10% adds $1,000. Releasing 100 square feet worth $5 each year adds $500. Gross savings are $20,000. With $2,000 in annual upkeep and a $9,000 event cost, the calculator reports $18,000 net annual savings, six months to simple payback, and $9,000 first-year net benefit. That first-year surplus divided by $9,000 gives a 100% first-year return."
      ] },
      { heading: "Separate capacity, cash and timing", paragraphs: [
        "Released space has a dollar value if it replaces a lease, offsets an approved expansion, or supports another identifiable use. Avoid counting the whole inventory balance as savings every year. The annual line uses carrying cost, while the initial cash released by selling or running down stock is separate. Check whether your carrying rate already includes storage, because counting the same space again overstates the savings.",
        "Simple payback divides the investment by net annual savings and converts years into months. It assumes savings arrive evenly and begin immediately. The result excludes financing, tax, startup delays, inflation, and the time value of money. If savings are mostly seasonal or arrive in a lump, sketch the actual cash schedule before comparing two events."
      ] },
    ],
    questions: [
      { question: "What happens if ongoing costs exceed savings?", answer: "The result shows a negative net annual saving and no payback under those assumptions. Verify that recurring costs are annual and use the same rate basis as the benefits." },
      { question: "May I enter a zero event cost?", answer: "A zero event budget and positive net savings imply immediate payback, while the return percentage is unavailable because its denominator is zero." },
    ],
  },
  "sird-epidemic-model-calculator": {
    description: "Explore an educational SIRD compartment model and check how active infections, recoveries, deaths and cumulative cases change over a chosen period.",
    disclaimer: "This is an educational model for hypothetical populations. Use public health authorities and qualified professionals for real outbreak assessment or health decisions.",
    sections: [
      { heading: "Follow four groups through time", paragraphs: [
        "The SIRD model divides a closed population into susceptible, infectious, recovered and deceased compartments. At day zero, put the chosen initial count in the infectious group and place everyone else in the susceptible group. As the model advances, some susceptible people move into the infectious group, while some infectious people move into one of the two outcome groups. A person who has recovered remains outside the susceptible group for the rest of the scenario.",
        "Enter the total population and the number initially infectious as whole numbers. The transmission and removal inputs are fractions for a daily step. A removal value of 0.1 means one tenth of the current infectious compartment leaves it in a step. The fatality share uses percent, so enter 2 to send two percent of removals into the deceased compartment. Set the number of whole days before calculating. The chart includes the starting state so the first day's change has a visible baseline."
      ] },
      { heading: "Work through a single step", paragraphs: [
        "For the daily step, multiply the transmission fraction by the number susceptible, multiply by the number infectious, and divide by the original population. That is the flow into the infectious group. The total flow out is the starting infectious count times the removal fraction. The fatality share splits this outgoing flow between recovery and death. Counts in the model may be fractional and the displayed counts are rounded separately. Cumulative infections include the people still infectious and everyone who has left that compartment.",
        "For a one-day exercise, enter a population of 1,000, an initial infectious count of 100, a transmission fraction of 0.2, a removal fraction of 0.1 and a 20% fatality share. The susceptible group begins at 900. The model adds 0.2 × 900 × 100 ÷ 1,000 = 18 infections during that step. Of the 10 removals, eight recover and two die. The peak is 108 infectious on day one and cumulative infections are 118, which equals 108 active plus eight recovered plus two deceased."
      ] },
      { heading: "Interpret the ratios and rounding", paragraphs: [
        "The reproduction number displayed is the transmission fraction divided by the removal fraction. This is the model's starting ratio for a fully susceptible population, so the exact initial growth in an example also depends on how many people are already susceptible. A threshold derived from that ratio is a theoretical statement about homogeneous mixing. It has no input for prior immunity, vaccination, age, movement between locations or changes in behavior.",
        "The calculator applies daily forward steps. It holds all parameters fixed and assumes everyone mixes uniformly with the rest of the closed population. Real infections can involve delays between exposure, symptoms and reporting, plus separate timing for recovery and death. The toy compartments combine some of these stages and exclude others. A rounded total can differ by one from a sum of independently rounded compartments. Use the calculation to check what the assumptions imply for that example."
      ] },
    ],
    questions: [
      { question: "How can I model a scenario with no secondary infections?", answer: "Set the transmission value to zero. Existing infectious people can still leave the infectious compartment, while cumulative infections remain at the initial count." },
      { question: "Why does a chart sometimes show its peak at day zero?", answer: "The maximum includes the starting state. When active infections fall on every simulated day, the largest count is the count entered at the beginning." },
    ],
    sources: [{ name: "Compartment equations and population conservation in a published SIRD model", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9352705/" }],
  },
  "data-size-converter": {
    description: "Convert decimal and binary storage units from bytes through petabytes and pebibytes, with results in bytes and bits.",
    sections: [
      { heading: "Choose the units printed by your source", paragraphs: [
        "A drive manufacturer, a file manager and a storage invoice can all describe the same quantity using different units. The converter puts their figures on a common scale. Decimal prefixes use powers of 1,000. Binary prefixes use powers of 1,024 and carry an extra letter in their symbols. A gigabyte has the symbol GB and contains one billion bytes. A gibibyte has the symbol GiB and contains 1,073,741,824 bytes. Once you know which convention your source used, you can compare its numbers directly.",
        "Enter the amount and pick its source unit first. Pick the destination unit in the second menu. Conversions update while you edit the fields, and the result compares the same amount across the other supported units. Swap units changes the direction while keeping the numeric input unchanged. Use Reset to return to the example of 1,024 MiB converted to GiB. Copy result takes the displayed converted value and its destination symbol."
      ] },
      { heading: "Convert through the byte", paragraphs: [
        "Multiply the entered quantity by the number of bytes in its starting unit. Divide that intermediate byte count by the number of bytes in the destination unit. Use a factor of eight to turn the same byte count into bits. Decimal kilobytes, megabytes and gigabytes use factors of 1,000, 1,000,000 and 1,000,000,000. Their binary counterparts KiB, MiB and GiB use the factors 1,024, 1,048,576 and 1,073,741,824.",
        "For the default example, 1,024 × 1,048,576 produces 1,073,741,824 bytes. Dividing by the GiB factor leaves exactly 1 GiB. Multiplying those bytes by eight gives 8,589,934,592 bits. For a mixed example, enter 1 TB and select GiB. A decimal terabyte is 1,000,000,000,000 bytes, so the division yields approximately 931.322574615 GiB. The byte count remains the same whichever unit you choose to display."
      ] },
      { heading: "Account for labels and precision", paragraphs: [
        "Some older software labels a power-of-two quantity with a decimal-looking name. If the same tool gives an exact byte count, use it to identify the convention. You can also check whether its reported one-unit value corresponds to 1,000 or 1,024 of the unit immediately below it. Copy the symbol along with the value when comparing against a purchase order. Otherwise a recipient may mistake a binary capacity for its decimal equivalent.",
        "A transfer rate needs a time unit as well. A label such as Mb/s uses bits, whereas the converter's MB uses bytes. For a fixed bitrate, dividing by eight gives the equivalent byte rate before overhead. The result here has no elapsed time, encoding overhead or throughput estimate. Very large and very small conversions use scientific notation, and the shown digits are rounded. For exact file inventories use the original whole-byte counts rather than adding converted figures that were rounded first."
      ] },
    ],
    questions: [
      { question: "Can the equivalent count include a fraction of a byte?", answer: "Converting a decimal quantity can translate a fraction of a larger unit into a fractional byte. For an actual file, the byte count is an integer, so start with its reported byte count if exactness matters." },
      { question: "Does the converter show how much space a file takes on a disk?", answer: "It expresses the size you entered in other units. A file system may allocate blocks larger than the data and reserve space for metadata. Check the allocated size reported by that file system when capacity planning depends on it." },
    ],
    sources: [{ name: "NIST guide to IEC binary prefixes", url: "https://physics.nist.gov/cuu/Units/binary.html" }],
  },
  "critical-density-of-universe-calculator": {
    description: "Use the Friedmann equation to calculate critical density from H₀ and compare matter, radiation and vacuum density parameters.",
    sections: [
      { heading: "Find the density scale for a chosen expansion rate", paragraphs: [
        "Critical density is the mass-equivalent density associated with spatial flatness at a given expansion rate in the Friedmann model. It provides a reference for comparing matter, radiation and dark energy on the same scale. The calculator first turns a Hubble constant into that reference density, then applies your chosen density parameters. You can use the result to reproduce the units in a cosmology problem and to check how assumptions change its geometrical interpretation.",
        "Enter H₀ in kilometres per second per megaparsec. Enter the matter and dark-energy density parameters as fractions, such as 0.25 for one quarter. The advanced settings accept a radiation parameter and a custom gravitational constant in SI units. The professional comparison accepts an observed mass-equivalent density in kilograms per cubic metre. Press Calculate to apply edits. The built-in G value is 6.67430 × 10⁻¹¹ in SI units from the 2022 CODATA adjustment. The default cosmology values are illustrative."
      ] },
      { heading: "Convert H₀ and apply the Friedmann equation", paragraphs: [
        "One megaparsec equals roughly 3.08567758 × 10²² metres. Multiply H₀ by 1,000 and divide by that distance to express the rate in inverse seconds. The flat-space relation gives critical density as 3H₀² ÷ (8πG). A component density is its dimensionless density parameter times that result. Subtract the sum of those parameters from one to get the curvature parameter.",
        "For H₀ of 70 km/s/Mpc, the converted rate is about 2.2685 × 10⁻¹⁸ per second. Squaring it and applying the expression with the default gravitational constant yields 9.204 × 10⁻²⁷ kg/m³ at the tool's display precision. Set matter to 0.25, dark energy to 0.75 and radiation to zero for a flat example. Matter contributes about 2.301 × 10⁻²⁷ kg/m³ and dark energy contributes about 6.903 × 10⁻²⁷ kg/m³. In professional mode, an observed density equal to half the critical density gives an observed ratio of approximately 0.5000 and deviation of −50%."
      ] },
      { heading: "Keep geometry, composition and time distinct", paragraphs: [
        "The composition chart compares shares of the selected components. Each slice is normalized by their sum so it can be displayed as a percentage. The curvature calculation uses their original values. If a problem supplies percentages of critical density, divide those percentages by 100 before entering them. A composition chart alone cannot tell you whether the original component parameters add to one.",
        "The matter and cosmological-constant equality calculation assumes matter falls off with the inverse cube of scale factor and vacuum density stays constant. They match at the cube root of the present matter-to-vacuum ratio. A negative redshift in that calculation describes a future equality for the input model. The reported Hubble time is the inverse expansion rate and is different from integrating the model's expansion history to find its age. Likewise the Hubble radius is a distance scale from speed of light divided by H₀. The extra de Sitter value is an asymptotic estimate for positive vacuum density."
      ] },
    ],
    questions: [
      { question: "Why is there a hydrogen-atom equivalent?", answer: "Dividing the critical density by the mass of one hydrogen atom gives an intuitive mass comparison. The unit conversion does not imply that radiation, matter and vacuum energy consist of hydrogen." },
      { question: "What if my model has zero matter or zero dark energy?", answer: "The equality fields show that there is no equality epoch in this calculation. The critical density still follows from H₀ and G." },
    ],
    sources: [
      { name: "NASA Goddard cosmology notes, critical energy density", url: "https://asd.gsfc.nasa.gov/Volker.Beckmann/physics316/download/PHYS316_summary_final.pdf" },
      { name: "2022 CODATA fundamental constants", url: "https://physics.nist.gov/cuu/pdf/JPCRD2022CODATA.pdf" },
      { name: "IAU definition of the parsec, Resolution B2 (2015)", url: "https://www.iau.org/static/resolutions/IAU2015_English.pdf#page=5" },
    ],
  },
};
