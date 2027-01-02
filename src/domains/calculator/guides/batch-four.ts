import type { CalculatorGuide } from "./types";

export const batchFourGuides: Record<string, CalculatorGuide> = {
  "function-point-calculator": {
    description: "Calculate unadjusted IFPUG function points from five component types and estimate effort from a productivity rate you supply.",
    sections: [
      { heading: "Count functions at the application boundary", paragraphs: [
        "Function points express the functional size of an application by counting recognizable data and transactions from the user's perspective. A team can use a count to compare project scope through time even when the implementation languages or hosting arrangements differ. Start with a written boundary and a specific release. If business users interact with one application while another application maintains a shared customer file, the location of the boundary matters to the way that file is classified.",
        "Enter counts for external inputs, external outputs, external inquiries, internal logical files and external interface files. Each row accepts a separate count for low, average and high complexity. Apply the classification rules from the IFPUG counting method before entering the numbers. If an analyst hands you a count, keep the inventory alongside the result so that another person can check why each function landed in its category. An inventory of screens, API endpoints or database tables will rarely map one to one."
      ] },
      { heading: "Apply the weights and check the subtotal", paragraphs: [
        "For external inputs and inquiries, low, average and high functions weigh three, four and six points. Outputs weigh four, five and seven. Internal logical files weigh seven, ten and fifteen. External interface files weigh five, seven and ten. Multiply the count in each cell by its weight and add the products. The sum is the unadjusted function point count. With an empty scope the count is zero, which can be useful when recording changes against an earlier baseline.",
        "For a small inventory example, put eight average external inputs, four average outputs, six average inquiries, two average internal logical files and one average external interface file in the table. Their contributions are 32, 20, 24, 20 and 7 points. The tool returns 103 unadjusted points. Enter ten points per person-month and a loaded cost of $8,000 per person-month to see 10.3 person-months and $82,400. Those figures use the example team's productivity and cost assumptions."
      ] },
      { heading: "Estimate effort with comparable work", paragraphs: [
        "Divide points by a measured delivery rate to estimate effort. Base the rate on projects with a similar definition of done. A team that records only application coding time should avoid comparing its published rate directly with a team that records design, delivery, integration and rollout. Adding a loaded cost per person-month converts effort to a labor estimate. Check which expenses the loaded rate includes before putting the figure in a budget.",
        "Effort is the sum of people's work. Calendar duration also depends on sequencing, staffing, review and release constraints. A data migration or regulatory submission could dominate the calendar even if it delivers few new user functions. Keep such items visible in a separate estimate. For a change project, establish which version of the counting rules the project uses and whether deleted and changed functions belong in the scope being measured."
      ] },
    ],
    questions: [
      { question: "Should I count each API endpoint separately?", answer: "Classify the user-recognizable elementary processes under the counting rules. Several endpoints can support the same process, and one endpoint can support different processes. Use their functional behavior to decide." },
      { question: "Can I calculate points without entering a labor rate?", answer: "The five function-count rows determine the points without a labor rate. Entering a positive productivity rate adds an effort estimate. Enter a loaded cost if you also want to price that effort." },
      { question: "How should I document a revised count?", answer: "Keep the earlier scope, version and count. Record what changed and the classification decision for each affected process or file, especially when different reviewers need to reproduce the total." },
    ],
    sources: [
      { name: "IFPUG Function Point Analysis standards", url: "https://ifpug.org/ifpug-standards/fpa" },
      { name: "IFPUG 4.3 weights quick reference", url: "https://totalmetrics.com/__data/assets/pdf_file/0012/2046/R087_Function-Points-IFPUG-4.3-Quick-Reference.pdf#page=2" },
    ],
  },
  "soccer-goals-per-game-calculator": {
    description: "Compare soccer goals per appearance and per 90 minutes, estimate goals across more appearances and measure a player's share of team goals.",
    sections: [
      { heading: "Compare scoring by appearance and by minutes", paragraphs: [
        "A player who comes off the bench for fifteen minutes and a player who finishes the whole match both record an appearance. Dividing goals by appearances answers how often the player scores across matches in which they take part. Dividing goals by elapsed playing time answers a different question about the scoring rate during that player's minutes. The calculator shows both rates so that each can be interpreted with its own denominator.",
        "Collect the player's goals, appearances and total minutes for one defined set of matches. Use the same source for all three if possible. Put the number of future appearances you want to model in the projection field. For a share of team goals, enter the team's goal total over the comparison window and describe the window alongside the result. A result over all league fixtures can answer a different question from a share measured only in games the player entered."
      ] },
      { heading: "Work through a season sample", paragraphs: [
        "A player scores 12 goals in 20 appearances and plays 1,600 minutes. Dividing 12 by 20 gives 0.60 goals per appearance. Multiplying 12 by 90 and dividing by 1,600 gives 0.675 goals per 90 minutes, displayed as 0.68 at two decimal places. Minutes per goal is 1,600 divided by 12, or 133.33 with the same display setting. If the team recorded 30 goals over the comparison window, the player scored 40% of them.",
        "Projecting the same appearance rate across 38 appearances gives 0.60 multiplied by 38, or 22.80 projected goals. The fractional value is a scaled average. Changing the precision affects what the result displays while calculations continue to use the underlying ratios. For example, rounding 0.675 first and then multiplying by the number of 90-minute periods in a larger sample can introduce a difference that has nothing to do with new performances."
      ] },
      { heading: "Define a comparable match window", paragraphs: [
        "Check whether the two records use the same competition, season and match types. Extra time can count toward minutes in cup data, and different data providers can treat second-half stoppage time differently. A penalty shootout is a separate event and including its kicks as match goals would distort a scoring rate. Decide how you will treat penalties scored in ordinary play and record the choice for both players in a comparison.",
        "Role, chances created by teammates, competition strength and playing time can all change. A substitute introduced against a tired defense can produce a high per-90 rate over a short sample without maintaining it as a starter. A forward may also benefit from penalties won by other players. Pair the result with sample size and match context when using it for player evaluation. A projection assumes the observed rate continues for the selected number of appearances."
      ] },
    ],
    questions: [
      { question: "What if the player scored zero goals?", answer: "With recorded minutes and appearances the scoring rates are zero. Minutes per goal remains undefined because there is no goal to divide the accumulated minutes by." },
      { question: "Does a player on the bench for the whole game get an appearance?", answer: "Use appearances from the match records. A match where the player was available but never entered contributes neither minutes nor a player appearance." },
      { question: "Can I combine league and cup goals?", answer: "Yes, provided you add the corresponding cup minutes and appearances as well. Label the combined scope when you compare it with a league-only statistic." },
    ],
  },
  "championship-points-calculator": {
    description: "Calculate 2027 Formula 1 race or sprint points by distance, position and ties, or add an official points award for another series.",
    sections: [
      { heading: "Select the session and its rules", paragraphs: [
        "Use this calculator to add an individual Formula 1 event award to a running total. The race and sprint tables use Section A of the FIA's 2027 Formula 1 regulations, Issue 01 dated December 10, 2026. Shortened races use different tables depending on distance completed. A shortened sprint has a separate minimum. Check the issue of the regulations applicable to the event, since the rulebook may change during a season.",
        "Enter the winning lap count and the scheduled session distance in laps. Use the official event classification, then enter the position and the number of competitors sharing that position. In a dead heat, supply the first position in the tie. Mark whether the minimum of two consecutive laps completed by the leader without Safety Car or Virtual Safety Car intervention was met. For series or sessions outside this rule set, use the manual points option with the confirmed event award."
      ] },
      { heading: "Determine the distance band before awarding points", paragraphs: [
        "For a race below 25% of the scheduled distance, the first five scores are 6, 4, 3, 2 and 1 if the two-lap requirement was met. From 25% up to 50%, the first score is 13 and nine positions earn points. From 50% up to 75%, the first score is 19 and ten positions earn points. At 75% and above, the winner earns 25 and the runner-up earns 18. Sprint points are awarded from half distance if the minimum green laps condition is also met, with eight for first and one for eighth.",
        "Suppose a race ends after 36 of 60 scheduled laps with the two-lap condition satisfied. The distance is 60%, so second place earns 14 points. Enter 100 as the running total to see 114. If two competitors tied for second under the same table, they would divide 14 plus 12 points between them and each receive 13. The earlier running total becomes 113 for the driver in this example."
      ] },
      { heading: "Use the official classification for unusual finishes", paragraphs: [
        "An unofficial lap counter, frozen broadcast graphic or position at the moment of a red flag may differ from the result adopted by officials. When an event is stopped, consult the classification and applicable distances recorded by officials before copying a score to a standings sheet. A competitor who has no classified position should use the manually confirmed award from the series rather than assigning a guessed finishing position.",
        "The session score is added to the previous points total without attempting to determine a champion. Season standings can depend on countback, exclusions, sanctions, entry eligibility or adjustments to earlier races. When using the manual option, determine the award independently from the relevant series regulations or results. Select the specific driver or entrant for the previous total so that a team award does not get added to a driver's individual tally."
      ] },
    ],
    questions: [
      { question: "At exactly 75% distance, which race table applies?", answer: "The full race table applies at 75%, provided the required green laps were met. At exactly 25% or 50%, use the table beginning at that threshold." },
      { question: "What does a three-way dead heat do to the score?", answer: "Add the points for the three occupied positions, including any position beyond the scoring cutoff as zero, and divide by three." },
      { question: "Where do I enter a fastest lap bonus?", answer: "The supplied Formula 1 tables do not award fastest-lap points. For another ruleset, enter the confirmed points including any applicable bonus in manual mode." },
    ],
    sources: [
      { name: "FIA 2027 Formula 1 Regulations, Section A, Issue 01 (December 10, 2026)", url: "https://www.fia.com/system/files/documents/fia_2027_f1_regulations_-_section_a_general_provisions_-_iss_01_-_2026-12-10.pdf#page=10" },
    ],
  },
  "wetland-mitigation-ratio-calculator": {
    description: "Estimate wetland compensation acreage and cost using an approved area ratio, functional-credit requirement or both.",
    disclaimer: "This planning calculation provides no permit determination. Confirm the applicable requirements, service area, credit eligibility and site design with the permitting authority and your wetland specialist.",
    sections: [
      { heading: "Start with the permit's method of measurement", paragraphs: [
        "Wetland mitigation can be described in acres, functional credits or other units adopted for a project. An acre is a physical area. A functional credit represents something credited under a specific assessment or accounting method. Use this tool when you already have an approved requirement or a documented assumption for a preliminary budget. For projects under the U.S. federal compensatory mitigation rule, the district engineer determines the appropriate amount of compensatory mitigation. Local and state obligations may also matter.",
        "Choose the acreage ratio mode when the requirement states compensation acres per affected acre. Enter the area that counts as an impact and the stated ratio. Choose the functional credit mode when an assessment supplies a credit obligation, and enter a credible number of eligible credits per acre. Use the combined mode only if both thresholds must be met by the same proposed work. For each mode, enter any separate buffer area and the modeled cost per acre, including zero if you are sizing acreage only."
      ] },
      { heading: "Convert each requirement to comparable acreage", paragraphs: [
        "Multiply impact acres by the required compensation ratio to find the replacement acreage. For the second method, divide the credit obligation by the expected eligible credits per compensation acre. When both requirements bind on the same footprint, select the larger acreage. Add the separately specified buffer and multiply the resulting acreage by the modeled cost per acre. The calculation applies the same per-acre price to replacement and buffer acreage.",
        "For a two-acre impact and a required ratio of two compensation acres per impacted acre, the acreage result is four acres. Assume the same project must replace three credits and a proposed site yields half a credit per acre. The credit requirement calls for six acres, which controls when both requirements must be met. A one-acre buffer brings the total to seven acres. At $10,000 an acre, the simplified budget is $70,000."
      ] },
      { heading: "Discuss the yield and budget with the project team", paragraphs: [
        "An acreage ratio can already reflect factors such as the proposed mitigation method, the location, the resources affected and expected success. Adding another generic multiplier can double-count those considerations. Confirm the numerator and denominator of the ratio and whether a surveyed boundary matches the area described in the permit. If several wetland types have separate requirements, model them independently before combining compatible quantities.",
        "Credit eligibility can depend on the kind of resource, the service area and the release schedule. A buyer who can purchase eligible mitigation bank credits at a quoted price per credit should budget that purchase in credit units without assuming a price per acre. A site development budget might also need a survey, access arrangements, construction, financial assurances, monitoring and long-term maintenance. Ask which costs the acreage quote covers and carry the excluded items separately."
      ] },
    ],
    questions: [
      { question: "Do I enter the full parcel as the impact area?", answer: "Enter the affected area used in the applicable assessment or permit condition. A parcel boundary may enclose dry portions or wetland acreage left undisturbed." },
      { question: "How do I handle a buffer that earns credits?", answer: "Use the approved credit accounting. Enter only buffer area that must be added to the acreage used for replacement so that a parcel portion serving both purposes is counted once." },
      { question: "Can I compare two land options with different yields?", answer: "Enter the same credit obligation with each site's documented yield and cost. Verify site eligibility separately before treating the results as comparable proposals." },
    ],
    sources: [{ name: "U.S. compensatory mitigation rule, 33 CFR 332.3", url: "https://www.law.cornell.edu/cfr/text/33/332.3" }],
  },
  "angel-investment-return-calculator": {
    description: "Model ownership dilution, proceeds, profit, return multiple and annualized return for one startup investment and a single equity exit.",
    disclaimer: "This simplified financial scenario is for planning. Check the cap table, transaction terms and applicable taxes with the company and your advisers before evaluating an investment.",
    sections: [
      { heading: "Track your share from financing to exit", paragraphs: [
        "A payout from a startup exit depends on the investor's ownership at the time of the exit and the amount distributable to that ownership. This calculator models a single initial investment, a single exit and a straightforward share of the distributable equity. It can show how a larger financing round or more dilution changes the exit needed to reach a return objective. Keep all financial inputs in the same currency and use the timing of your actual cash outlay as the starting point.",
        "Enter the amount you invest, the pre-money valuation and the total new equity going into that round. Include your check in the total. The two valuation inputs together determine the modeled post-money valuation. Enter the additional dilution you expect between that financing and the exit. Use a compounded cumulative figure if there are multiple rounds. Two later rounds that each reduce existing holders' ownership by 10% leave 81% of their original shares of the company, so the cumulative dilution to enter is 19%."
      ] },
      { heading: "Follow the arithmetic through one payout", paragraphs: [
        "Initial ownership is the investment divided by post-money valuation. Multiply that fraction by the share remaining after dilution to find exit ownership. Gross proceeds equal the distributable equity value times that updated ownership share. Subtract the investment to find profit or divide proceeds by the investment to find the multiple. For a single payout, annualized return equals the multiple raised to one divided by the elapsed years, minus one.",
        "A $50,000 check in a $1 million round at a $4 million pre-money valuation buys 1% in this model. At 20% additional dilution, the modeled exit stake is 0.8%. With $50 million in distributable equity the proceeds are $400,000, profit is $350,000 and the investment returns eight times its original amount. At seven years, that multiple compounds to about 34.59% annually. A target of ten times requires $500,000 in proceeds. Divide $500,000 by 0.008 to find a required equity exit of $62.5 million."
      ] },
      { heading: "Read the equity waterfall before trusting a multiple", paragraphs: [
        "A headline acquisition figure can describe enterprise value, an equity purchase price, an earn-out or a package involving other payments to employees or lenders. Enter only the distributable equity amount corresponding to the ownership being modeled. A signed cap table and payout waterfall can show how preference seniority, participation and conversions affect each class. If an investor has different rights from the shares used in the model, reproduce the actual waterfall separately.",
        "The example assumes a single investment date and one distribution. A follow-on check changes both the cost basis and the timing of cash flows. Likewise, escrow or a later earn-out might require splitting proceeds between periods. Use a dated cash-flow calculation when you have multiple flows. Compare returns with a consistent interpretation of taxes, fees and dilution, especially when comparing a quoted startup result with the performance of another asset."
      ] },
    ],
    questions: [
      { question: "What does zero distributable equity show?", answer: "The model returns zero proceeds and a loss equal to the original investment. The compounded loss is displayed at the floor of minus 100%." },
      { question: "Where does an employee option pool belong?", answer: "Use a pre-money valuation and capitalization basis consistent with the financing documents. Add later reductions in your percentage stake to the cumulative dilution assumption." },
      { question: "Is a ten-times target the same as a 1,000% profit?", answer: "Ten times describes total proceeds relative to the original investment. A $100 outlay returned as $1,000 leaves $900 of profit, or 900% of the outlay." },
    ],
  },
  "ssd-tbw-calculator": {
    description: "Compare SSD host writes with a published endurance rating and estimate time to the rating with constant or annually increasing writes.",
    disclaimer: "Use the manufacturer's endurance and warranty terms for your exact drive, alongside backups and the operating requirements of the system.",
    sections: [
      { heading: "Translate a host write workload into drive endurance", paragraphs: [
        "SSD specifications often state endurance as terabytes written, or TBW. A drive with more capacity can have a larger write rating than another member of the same product family. Find the endurance rating and warranty period for the exact capacity and model you want to compare. The calculator divides the rating among your expected host writes and shows the time at which cumulative writes reach the rating. It also shows the share of the rating used over the entered warranty period.",
        "Measure host writes over a representative period. If the system reports a cumulative host-write counter, take readings at the beginning and end of the period and convert the difference using the documentation for that counter. Include imports, backups and scheduled jobs that make some days more active. Enter capacity and average daily writes in GB when using decimal TB for endurance. Use GiB and TiB when all of your figures have been converted to the binary basis."
      ] },
      { heading: "Use the same units for the workload and the rating", paragraphs: [
        "Drive writes per day for the workload is daily host writes divided by capacity, expressed in the same units. Annual host writes use a 365-day planning year. In decimal mode 1,000 GB equals one TB. In binary mode 1,024 GiB equals one TiB. Divide the endurance by annual writes to find time to the rating with zero growth. With growth, the daily rate is constant within a year and steps up at its anniversary. The tool totals whole years and prorates the remaining writes within the following year.",
        "A 1,000 GB SSD rated for 600 TB written and averaging 50 GB daily records 0.05 drive writes per day. It writes 18.25 TB per year. With constant demand, 600 divided by 18.25 gives about 32.88 planning years to the write threshold. Over five years it would write 91.25 TB, around 15.21% of the rating. An exact anniversary example starts at 100 GB per day and grows by 100%. A 73 TB rating is reached after 36.5 TB in year one and another 36.5 TB halfway through year two."
      ] },
      { heading: "Treat the threshold as a specification", paragraphs: [
        "A write limit is one part of the manufacturer's warranty and qualification process. Electronics can fail at much lower lifetime writes and many drives can continue operating after a rated workload. Inspect the conditions that accompany the vendor's warranty, including whether it ends at a time limit or a counter limit. Operating temperature, power interruptions, data retention requirements and the nature of writes can affect the choice of a device independently of this arithmetic.",
        "Host write counters and NAND program activity describe different layers. A controller can rewrite more data internally than the host sends, which is called write amplification. Use host writes with a host-write rating. For a drive already installed, check cumulative usage. Enter the remaining rated amount to model remaining headroom and keep a copy of the original factory rating for warranty records."
      ] },
    ],
    questions: [
      { question: "Should I enter the capacity displayed by the operating system?", answer: "Identify its units first. The marketed decimal capacity and the binary amount reported by some systems can describe the same drive. Convert capacity, rating and workload to a consistent basis." },
      { question: "What does a zero growth rate assume?", answer: "Daily writes stay constant across the modeled interval. A large migration or a periodic surge should be reflected in an average or recorded as a separate scenario." },
      { question: "Does a small write percentage guarantee five years of service?", answer: "The percentage describes writes under the entered workload. Service decisions also depend on the warranty conditions, operating environment and your tolerance for data loss or downtime." },
    ],
    sources: [{ name: "Kingston explanation of TBW and drive writes per day", url: "https://www.kingston.com/en/ssd/dwpd" }],
  },
  "break-bulk-cargo-cost-calculator": {
    description: "Estimate breakbulk handling, lashing, storage, inland haulage, insurance and port charges from line items you enter.",
    disclaimer: "Use the totals to compare documented logistics assumptions. Confirm charge bases, contract scope and any pass-through fees with the carrier, terminal, insurer or broker.",
    sections: [
      { heading: "Build a comparison from quoted handling charges", paragraphs: [
        "Breakbulk cargo moves as pieces or units that require individual handling. A rate for unloading a machine can have a different basis from a warehouse storage quote or a truck movement. This calculator adds quoted rates on their individual bases to estimate the charges shown. Use it to check whether two handling proposals cover similar work or to prepare questions about an allowance. Note the shipment, origin or destination, currency and validity period on the quote you are modeling.",
        "Enter shipment mass in metric tonnes and volume in cubic metres, stevedoring and lashing rates per tonne, port handling per cubic metre, and storage per tonne per day. For inland trucking, enter the quoted distance, truck count and rate per truck per kilometre. Enter the insured value and premium percentage from the insurance proposal. Port fees and documentation fees are entered as totals. Use the optional benchmark to compare another quote that covers the same services."
      ] },
      { heading: "Calculate the sum and compare rate bases", paragraphs: [
        "Stevedoring and lashing are each the relevant rate times shipment mass. Volume handling uses cubic metres. Storage multiplies mass by the daily rate and billed days. Trucking multiplies trucks by distance and the per-kilometre rate. The modeled insurance charge is the insured amount times the premium rate expressed as a fraction. Add those results and the two fixed fees to get the subtotal. For reference the tool uses the larger of the tonne and cubic metre numbers as a weight-or-measure quantity.",
        "Take 250 tonnes and 400 cubic metres, with $18 a tonne stevedoring, $3.50 a cubic metre handling and $4 a tonne lashing. These lines give $4,500, $1,400 and $1,000. Storage at $0.90 per tonne for five days adds $1,125. Two trucks travel 60 km at $2.40 per kilometre for $288. A 0.3% premium on $250,000 adds $750. With $1,200 port fees and $450 documentation, the modeled total is $10,713. Compared with $9,000, the difference is $1,713."
      ] },
      { heading: "Keep unfamiliar services outside the comparison", paragraphs: [
        "Weight-or-measure pricing can follow a carrier's tariff or a different contract definition. Use the displayed reference ratio only when the quote uses one metric tonne or one cubic metre as comparable freight units. Divide a pallet's full outer dimensions into the shipment volume if those dimensions govern the quote. Look for heavy-lift charges, minimum billable volumes, yard moves and special equipment. Their costs can be meaningful on one shipment even if they scarcely affect a larger batch.",
        "The calculator covers the displayed charges. Ocean freight, fuel surcharges, customs duties, inspections and holiday overtime can be priced separately. A booking with a per-day storage minimum or an insurer with a minimum premium may need an independent line calculation before you compare totals. Use comparable delivery terms across quotes. Responsibility for paying and the timing of risk transfer are contract matters and can differ even when two estimates have the same subtotal."
      ] },
    ],
    questions: [
      { question: "How should I enter storage billed after free days?", answer: "Use only billed days in the storage field. If the rate changes after a threshold, calculate the separate periods in the quote before using a combined amount in your budget." },
      { question: "Should trucking distance be one-way or round-trip?", answer: "Use the distance the provider bills per truck. A round-trip local move and a one-way transfer can price very differently at the same published kilometre rate." },
      { question: "Can I compare a dollar quote with a euro quote?", answer: "Convert the underlying amounts to the same currency using a recorded exchange assumption. Check the quote scope and currency conversion costs before comparing the two totals." },
    ],
  },
};
