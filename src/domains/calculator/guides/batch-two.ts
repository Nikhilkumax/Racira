import type { CalculatorGuide } from "./types";

export const batchTwoGuides: Record<string, CalculatorGuide> = {
  "ddp-vs-exw-cost-comparison-calculator": {
    description: "Compare Delivered Duty Paid and Ex Works quotes using the same shipment, currency and destination, including freight, taxes and duties.",
    disclaimer: "Use this comparison for budgeting. Check customs values, duties, taxes and contractual delivery obligations with a qualified broker or trade adviser.",
    sections: [
      { heading: "Put two shipment quotes on the same basis", paragraphs: [
        "A goods-only price and a delivered price answer different questions. Under Ex Works (EXW), the seller makes the goods available at a named point and the buyer generally handles the onward shipment and clearances. Under Delivered Duty Paid (DDP), the seller handles transport to the named destination and the applicable customs formalities, including import duty. The calculator adds the buyer's EXW outlays and compares them with the buyer's total under the delivered offer. Choosing between the offers also involves contractual risk and administrative work.",
        "Start with two offers for the same goods, shipment quantity and destination. Convert the quotes into a common currency before entering them. Put the factory or other named-point price in Supplier EXW Price. List the costs you will pay after pickup in Your Logistics Estimate. Put the applicable duty and import tax you expect to pay into the import field, keeping any taxes you can recover on the same basis in both offers. For the DDP field use the delivered price plus any buyer-paid items, such as separate unloading costs stipulated in your agreement."
      ] },
      { heading: "Add EXW costs and compare the totals", paragraphs: [
        "The EXW total is the price of goods plus the logistics estimate plus the duty and tax estimate. The DDP total is the amount entered in the delivered quote field. The absolute difference is the higher amount minus the lower amount. The displayed premium expresses that difference as a share of the lower cost. A zero lower quote still has a dollar difference, while the percentage comparison is unavailable.",
        "For example, a $35,000 factory quote with $6,500 in logistics and $4,200 in duty and tax totals $45,700. A DDP quote of $51,000 for the same shipment comes out $5,300 higher. Dividing $5,300 by $45,700 gives a premium of about 11.6%. Besides comparing the price, check whether a freight carrier will accept your pallet dimensions and whether the person shown as importer can actually clear the shipment. Those practical questions can determine which quote you can use."
      ] },
      { heading: "Watch for charges between the quoted endpoints", paragraphs: [
        "An ocean freight quote may stop at a port while a delivered quote names a warehouse. Include drayage, handling, broker fees and applicable surcharges needed to reach the same point. When the EXW quotation names the factory, ask who loads the goods and confirm where risk passes. Short inland legs can carry fixed charges that change the comparison materially on small shipments.",
        "Incoterms® 2020 allocates many delivery and customs obligations. Obtain the tariff rate and the customs valuation basis separately. Confirm commodity classification, origin and any fees that your tariff schedule imposes. Treat duty receipts and reimbursable taxes separately when needed for accounting. If currency or freight pricing is volatile, run a second scenario with updated quotes and record which amounts moved."
      ] },
    ],
    questions: [
      { question: "Why is my EXW quote lower before the calculator adds freight?", answer: "The EXW quote typically ends near the seller's point of delivery. Adding buyer-paid transport and import charges gives the amount you would actually budget through your destination. For collection at a factory, confirm that your forwarder's quote covers the pickup address you were given." },
      { question: "Can I reuse this for multiple identical shipments?", answer: "Compare either the cost of one shipment on both sides or the full group on both sides. A broker's fixed cost might apply per shipment while the tariff estimate applies across the entire order." },
    ],
    sources: [{ name: "International Chamber of Commerce, EXW and DDP under Incoterms® 2020", url: "https://academy.iccwbo.org/incoterms/article/incoterms-2020-exw-or-ddp/" }],
  },
  "calorie-calculator": {
    description: "Estimate an adult's resting energy expenditure with the Mifflin–St Jeor equation and compare daily energy scenarios for different activity levels.",
    disclaimer: "This calculator provides educational energy estimates for adults. A qualified healthcare professional can advise on nutrition, weight changes or energy needs when personal health circumstances matter.",
    sections: [
      { heading: "Estimate energy at rest and under activity assumptions", paragraphs: [
        "The resting result estimates the energy the body uses without adding the energy requirements of daily movement. The daily scenario shows what happens when you apply an activity multiplier to that resting estimate. This distinction matters because a steady desk schedule and a day spent moving equipment can have quite different energy demands even when height, weight and age are the same. Use the tool to see the scale of your estimate and how much it moves when you change the assumptions.",
        "Enter age in whole years, height in centimetres and weight in kilograms. Choose the coefficient corresponding to the sex categories used in the published equation. Then select an activity scenario. The options show the multipliers so you can see what has been assumed. All five are also shown together once the inputs are valid. The study that developed this equation used healthy adults aged 19 to 78, which is why the tool accepts those ages. A reasonable answer also requires correctly measured height and weight."
      ] },
      { heading: "Apply the Mifflin–St Jeor equation", paragraphs: [
        "The common simplified form adds ten times body mass in kilograms to 6.25 times height in centimetres, subtracts five times age in years and applies a sex-specific constant. Use plus five for the male coefficient or minus 161 for the female coefficient. The result is kilocalories per day at rest. To obtain a daily scenario, multiply the unrounded resting value by the selected factor and round for display at the end.",
        "As an example, enter 30 years, 178 cm and 78 kg and choose the male coefficient. Add 780 and 1,112.5, subtract 150, then add five. The resting estimate is 1,747.5 kcal/day and the display rounds to 1,748. At the moderate factor of 1.55 the calculation uses the unrounded value and obtains 2,708.625 kcal/day, displayed as 2,709. With the same measurements and the female coefficient, the resting result is 1,581.5 and the daily figure rounds to 2,451."
      ] },
      { heading: "Use the activity table as a sensitivity check", paragraphs: [
        "The published resting equation and the activity choices are separate parts of the tool. The factors are scenario inputs. For a week that alternates between exertion and recovery, compare two scenarios to see the effect of uncertainty in the multiplier. Entering exercise minutes elsewhere and adding the calories again to a high activity estimate can count the same movement twice. Comparing the resting result with the daily result shows how much energy the chosen multiplier assigned above rest.",
        "Sex coefficients, body dimensions and age capture some population-level patterns. Individual energy expenditure also varies with body composition, health conditions, medication, environmental conditions and measurement protocol. Pregnancy, lactation, growth, recovery and athletic fueling each need their own assessment. If the amount is used in research or a care plan, report the equation and activity assumption alongside the figure. An apparently precise whole number can still represent a wide range of plausible needs."
      ] },
    ],
    questions: [
      { question: "Why does the result change when I alter the activity option?", answer: "The resting estimate stays the same. Only the multiplier changes, so the resulting increase or decrease reflects the activity assumption. Keep the measurements fixed when using this feature to compare the five daily scenarios." },
      { question: "Can I enter inches or pounds?", answer: "Convert first. Multiply inches by 2.54 to obtain centimetres, and multiply pounds by 0.45359237 to obtain kilograms. Enter the converted values with the available precision to avoid extra rounding." },
    ],
    sources: [{ name: "Mifflin and colleagues, resting energy expenditure equation (1990)", url: "https://pubmed.ncbi.nlm.nih.gov/2305711/" }],
  },
  "hours-calculator": {
    description: "Calculate net shift time, overnight hours, unpaid breaks and estimated regular and overtime pay with optional shift rounding.",
    disclaimer: "The pay breakdown applies your assumptions to one shift. Consult your employer's payroll policy and applicable labor rules for official time and pay.",
    sections: [
      { heading: "Turn a clock interval into paid hours", paragraphs: [
        "Two clock times define the time between the start and end of a shift. The elapsed time includes breaks, while paid time in this tool deducts breaks you mark as unpaid. Enter the start and end first and use the unpaid break field for the total minutes spent on that kind of break. Paid rest breaks stay in the elapsed work time. If the displayed shift is supposed to span midnight, enter the actual evening and morning clock times.",
        "The calculator uses a 24-hour clock and treats an earlier end as an end on the following day. Identical start and end times give zero elapsed time. A full-day shift, a shift crossing more than one midnight, a daylight saving transition, or a time-zone change requires using actual date and offset information separately. If your timesheet records lunch as two separate shift entries, avoid also deducting lunch from each entry."
      ] },
      { heading: "Subtract the break before rounding", paragraphs: [
        "The calculation converts each clock time to minutes since midnight. Subtract the start from the end, adding a day's 1,440 minutes when the end is earlier. Deduct the unpaid break from that elapsed span. A break longer than the shift is an invalid input. When a rounding option is chosen, the calculator rounds the resulting paid minutes, then divides by 60 to get hours. This differs from rounding each punch before measuring the interval.",
        "For example, a 21:30 start and a 06:15 finish give eight hours and 45 minutes across midnight. With a 30-minute unpaid break there are 495 paid minutes, or 8.25 hours. Use an eight-hour regular threshold, $25 an hour and an overtime multiplier of 1.5. The first eight hours earn $200.00, and the quarter hour above the threshold earns $9.375 before display rounding. The calculator displays $209.38 in gross pay. Nearest-five and nearest-fifteen rounding leave this particular 495-minute shift unchanged."
      ] },
      { heading: "Match rounding and overtime rules to your purpose", paragraphs: [
        "Put the real hourly amount in the rate field if you want the pay estimate. Advanced settings set the regular-hours cutoff and multiplier, change rounding or adjust display precision. The tool counts the lesser of the cutoff and paid minutes as regular time. The remaining minutes are paid at the regular rate times the multiplier. This models a single shift. A workweek, contract or local law can use a separate threshold and may assign double time, premiums or different rules for certain days.",
        "When reconciling a timesheet, keep the exact minutes even if the payroll report shows only one or two decimal places. A display of 8.3 hours to one decimal could refer to eight hours and 18 minutes if read as a precise decimal. It can also be a rounded display of the 8.25 example. The hours-and-minutes figure keeps the recorded duration visible. Compare raw time first, then apply the organization's required rounding consistently across the pay period."
      ] },
    ],
    questions: [
      { question: "What do I enter when I took no unpaid break?", answer: "Enter zero minutes. The paid span then starts with the full clock interval and changes only if you select shift rounding. Use the same convention on any other shifts you compare." },
      { question: "Can I use the calculator only for duration?", answer: "Enter zero hourly pay to focus on the hours-and-minutes breakdown. The result will still show regular and overtime hours according to your selected threshold. Set the threshold to match the classification you want." },
    ],
  },
  "gpa-calculator": {
    description: "Calculate credit-weighted term and cumulative GPA on a 4.0 scale, including projected GPA for an upcoming set of graded credits.",
    sections: [
      { heading: "Give each grade its credit weight", paragraphs: [
        "A grade point average combines grades from multiple courses. Usually a four-credit class contributes twice as much as a two-credit class with the same grade. Enter the credit value that appears on the transcript and select the letter for each graded course. The calculator uses a fixed 4.0 scale with plus and minus grades. Course names help you identify rows while checking them. Changing a name leaves the calculation unchanged.",
        "Enter the courses from the current term in the main list. Add a row for each course and remove any example rows that do not belong in your term. In Advanced Options, enter earlier GPA-bearing credits and the cumulative GPA for those credits before the displayed term. For the projection, enter the additional graded credits and a single expected average for them. Enter zero earlier or upcoming credits if you want to omit either part of the calculation."
      ] },
      { heading: "Compute quality points and divide by credits", paragraphs: [
        "The quality points from each row are its grade point value multiplied by its credits. Add the quality points across courses and divide by the sum of GPA-bearing credits to find the term GPA. For a cumulative result, reconstruct earlier quality points as prior GPA times prior credits, then add the new term points and divide by combined credits. The projection repeats the same weighted operation with the expected average and upcoming credit count.",
        "An A in four credits contributes 16 quality points, and a B in three credits contributes nine. Dividing the sum of 25 by seven gives a term GPA of approximately 3.57. If you previously had a 3.20 across 30 credits, there are 96 previous points. Combined with this term, 121 points over 37 credits gives 3.27. If you later expect a 3.50 average across six additional credits, add 21 more points and divide 142 by 43. The projected result is 3.30."
      ] },
      { heading: "Use the same scale and credit rules throughout", paragraphs: [
        "Before comparing with a transcript, confirm the school's values for plus and minus grades. On this scale A+ and A both earn 4.0. Some schools use a different value for A+ or a different conversion for a B-minus. This calculator uses the letter recorded by your school to determine the row's points. Honors weights and percentage thresholds depend on the institution, so check both before choosing which letters to enter.",
        "The billed, attempted and earned credits on a transcript can differ. An F commonly earns no credit toward a degree, while its attempted credits may still appear in the GPA denominator under school policy. A pass-only transfer course can appear in earned credit totals without affecting GPA. Withdrawals, repeats, incomplete courses and grade forgiveness have rules that vary by institution. Enter only the GPA-bearing credits you intend to count. If your school supplies an exact point total, this calculator's reconstruction from a rounded existing GPA may differ slightly from the official result."
      ] },
    ],
    questions: [
      { question: "What do the best and worst projections represent?", answer: "They hold the completed transcript fixed and set the upcoming average to 4.0 and 0.0 respectively. Treat them as model limits for the additional credits. You can also change the expected average to compare two plausible plans." },
      { question: "Why does averaging all my letter grades disagree?", answer: "An unweighted mean treats every row as one equal course. Here a grade's influence depends on its credit value. The two methods coincide when all course credits match." },
    ],
    sources: [{ name: "University of Maryland registrar, grade points and GPA calculation", url: "https://www.registrar.umd.edu/grades-records/grades/gpa-calculation" }],
  },
  "pmi-calculator": {
    description: "Estimate conventional PMI, FHA mortgage insurance, VA funding fees and USDA guarantee fees alongside fixed-rate principal and interest.",
    disclaimer: "Use these estimates to compare financing scenarios. Confirm rates, program eligibility and insurance cancellation terms with your lender or servicer.",
    sections: [
      { heading: "Enter the loan and identify the premium", paragraphs: [
        "Private mortgage insurance on a conventional loan is typically a recurring charge tied to the financing. FHA mortgage insurance includes upfront and recurring premiums under the modeled program rules. VA financing can include a funding fee, and the USDA guarantee program has a separate fee structure. The calculator distinguishes these charges so you can see both the scheduled loan payment and the initial recurring housing cost in the same scenario.",
        "Start with the home value and either a dollar or percentage down payment. For cancellation estimates, enter the original value applicable to the mortgage. Enter the annual note rate, term and loan type. Open Advanced Options to set property costs, extra payments and premium assumptions. Enter the PMI rate from a quote when you have one. Example mode uses a fixed 0.50% assumption for comparison. Enter the VA funding fee your lender quoted, or zero for an exemption. Enter the quoted USDA rates for your case and confirm the upfront financing assumption."
      ] },
      { heading: "Follow the loan balance and separate quoted rates", paragraphs: [
        "Subtract the down payment from the home value to obtain the base principal. Conventional example PMI equals that base principal times the annual premium rate divided by twelve when the model charges PMI. With a $300,000 home, 10% down, 6% note interest and a 30-year term, the initial principal is $270,000. An annual PMI quote of 0.50% gives $112.50 a month. The fixed monthly principal and interest payment is $1,618.79. With the example property costs cleared to zero, the initial total is $1,731.29.",
        "For conventional primary residences covered by the Homeowners Protection Act, the model illustrates a request at 80% of original value, subject to the lender approving it. The statute has applied to covered transactions since July 29, 1999. The separate 78% automatic termination rule generally uses the original schedule and requires the loan to be current. Appreciation changes the hypothetical chart curve without changing the original-value request threshold. Check with your servicer on borrower history, appraisal and lien conditions."
      ] },
      { heading: "Check the timing rules on government-backed financing", paragraphs: [
        "The FHA selection models standard Title II forward purchases under HUD Mortgagee Letter 2023-05, effective March 20, 2023, with that schedule's base loan amount, loan-to-value and term bands. It finances the upfront premium. The annual MIP estimate follows the declining scheduled balance, and the initial recurring amount reflects the first loan year. The separate VA rate chart is effective April 7, 2023. Its fee depends on loan category, down payment, prior use and exemptions. The calculator uses the rate entered in the field and models it as financed. The USDA fields show illustrative values from lender training and apply the annual fee to scheduled principal.",
        "Biweekly and weekly options approximate accelerated payment plans that make one additional equivalent monthly principal-and-interest payment over a full year. Your lender's application dates, servicing practice and rounding affect any actual savings. Budget separately for closing costs, rate changes and future changes in escrow. Use the breakdown as a comparison, and check the Loan Estimate for charges due at closing and during the first year."
      ] },
    ],
    questions: [
      { question: "Will the lender remove PMI on the modeled date?", answer: "The modeled date illustrates the balance threshold for a borrower request. Send the request and confirm eligibility with the servicer before excluding PMI from your own budget." },
      { question: "Why do an upfront fee and a recurring fee appear separately?", answer: "If financed, an upfront fee becomes part of the starting principal and affects the interest calculation. Recurring premiums or guarantee fees are charged over time and may use different balances in their calculation." },
    ],
    sources: [
      { name: "Homeowners Protection Act, 12 U.S.C. § 4902", url: "https://www.law.cornell.edu/uscode/text/12/4902" },
      { name: "CFPB, conventional PMI cancellation and termination", url: "https://www.consumerfinance.gov/ask-cfpb/when-can-i-remove-private-mortgage-insurance-pmi-from-my-loan-en-202/" },
      { name: "HUD Mortgagee Letter 2023-05", url: "https://archives.hud.gov/news/2024/2023-05hsgml.pdf" },
      { name: "VA funding fee rate charts effective April 7, 2023", url: "https://www.va.gov/housing-assistance/home-loans/funding-fee-and-closing-costs/" },
      { name: "USDA lender training, fee structure", url: "https://www.rd.usda.gov/media/file/download/new-lending-training-part-1-508.pdf" },
    ],
  },
  "cycling-calories-calculator": {
    description: "Estimate total and above-rest energy for road, mountain, BMX and stationary rides using the 2024 Adult Compendium's cycling activity values.",
    disclaimer: "Cycling energy estimates are approximate and are intended for education. Consult a qualified healthcare or sports nutrition professional for health and fueling decisions.",
    sections: [
      { heading: "Match the activity to the ride you recorded", paragraphs: [
        "A ride can contain easy pedaling, hard hills and time spent stopped. This tool estimates energy for the minutes you assign to a specific cycling activity. The dropdown includes familiar road speeds, general and uphill mountain cycling, BMX, and several stationary bike activities. Each option maps to a listed activity in the 2024 Adult Compendium of Physical Activities. For off-road and indoor riding, the activity descriptions may fit the work better than a speed reading.",
        "Enter body weight in pounds or kilograms. Switching the unit converts the current weight entry. Use active riding minutes for the chosen scenario and select a matching activity. If one part of the ride was hard and the rest was easy, run each part with its own time and category and add the energy estimates. Use the recorded moving time when the alternative would include a long stop between segments."
      ] },
      { heading: "Work from the MET value to kilocalories", paragraphs: [
        "A MET is a metabolic equivalent. In this calculation, one standard MET corresponds to oxygen consumption of 3.5 millilitres per kilogram per minute. Using five kilocalories per litre of oxygen as an approximation gives the conversion MET × 3.5 × kilograms ÷ 200. The result is kilocalories per minute, so multiplying by the riding minutes estimates total energy. The above-rest figure repeats the calculation after subtracting one MET from the selected intensity.",
        "Set kilograms, weight 70, duration 60 minutes and road cycling from 12 to 13.9 mph. The 2024 Compendium assigns 8.0 MET to that activity. The total is 8 × 3.5 × 70 ÷ 200 × 60 = 588 kcal. Subtracting the one-MET resting allowance of 73.5 kcal gives 514.5 kcal above rest, which displays as 515. Total energy for a 30-minute segment at those assumptions would be half the 60-minute total, or 294 kcal."
      ] },
      { heading: "Pick either total or above-rest energy for comparisons", paragraphs: [
        "Some devices report the total energy during an exercise interval. Other devices subtract estimated resting expenditure and use a label such as active calories. Check the field definition before comparing it with the calculator. If you use above-rest energy with a daily calculation that already included the resting period, you avoid including the same hour's resting expenditure again.",
        "Wind, grade, drafting, aerodynamic position, tire pressure, bicycle assistance and rider efficiency all affect the energy needed for a given speed. The reference MET is an activity average. An indoor resistance dial uses settings that vary between models. On a stationary machine with a calibrated watt reading, select the appropriate published power band if available. If the ride spans several watt bands, record minutes separately and report the reference assumptions with your approximate total.",
        "Above-rest energy uses the same standard resting allowance for people of the same weight. Actual resting energy can differ even between riders who weigh the same amount. This matters when comparing a laboratory result, a fitness watch and a table-based estimate. Include the method and its units when passing the number to a coach or training partner."
      ] },
    ],
    questions: [
      { question: "Why did two rides at the same speed feel different?", answer: "The speed can match while effort differs. One route may include a steady headwind or an ascent, while another lets you coast. Use the selected category as a rough indicator and keep those conditions in mind." },
      { question: "Can I enter a ride that lasted zero minutes?", answer: "Both accumulated energy estimates are zero for a zero-minute interval. The hourly figure still describes the modeled activity rate." },
    ],
    sources: [{ name: "2024 Adult Compendium of Physical Activities, bicycling", url: "https://pacompendium.com/bicycling/" }],
  },
  "basketball-shooting-percentage-calculator": {
    description: "Check basketball field goal, three-point and free throw percentages, plus effective field goal percentage and true shooting from one box score.",
    sections: [
      { heading: "Start with complete and consistent shot counts", paragraphs: [
        "A basketball box score records field goals and free throws separately. The field goal entries include both two-point and three-point shots. Put their totals in the all-field-goal inputs, then enter three-pointers in their own pair. The three-point counts are a subset of the field goal numbers. Put free throws in the final pair. This layout allows the calculator to reconstruct points and evaluate several shooting measures from the same set of attempts.",
        "Use the same player or team and the same period for all columns. A player may have no three-point attempts across a game, and that is a valid box score. Enter zero makes and zero attempts in that pair. A percentage with no attempts is undefined and appears as unavailable. The reference-rate fields take any comparison percentages from 0 to 100. Their default figures are examples. Enter a value from your league or competition when comparing against its players."
      ] },
      { heading: "Separate accuracy from points per opportunity", paragraphs: [
        "Ordinary field goal, three-point and free throw percentages each divide makes by attempts and multiply by 100. Effective field goal percentage adds half the number of made threes to the total made field goals before dividing by field goal attempts. That extra half credits the third point as half of a conventional two-point scoring unit. True shooting divides all points by twice the sum of field goal attempts and 0.44 times free throw attempts. Points are calculated as two times all field goals made, plus one additional point for each made three, plus the made free throws.",
        "For eight field goals on 16 attempts, including two made threes on six attempts, and five free throws on six attempts, the player scores 23 points. Field goal percentage is 50.0%, three-point percentage is 33.3%, and free throw percentage is 83.3%. Effective field goal percentage is 9 ÷ 16, or 56.3% rounded to one decimal. True shooting is 23 ÷ [2 × (16 + 0.44 × 6)], or about 61.7%. With a 45% FG reference, the result is five percentage points above the reference."
      ] },
      { heading: "Combine underlying totals before calculating a season rate", paragraphs: [
        "A player who goes one for one in one game and two for nine in another is three for ten across both games. The season line for those games is 30%, while averaging the two game percentages would give each game equal weight despite the unequal attempts. Add makes, attempts and free throws across all the games you want to include, then enter the totals. For a league comparison, use the same season and competition level as your box score.",
        "The free throw coefficient in true shooting approximates trips to the line across many types of plays. A technical free throw, a three-shot foul and a free throw awarded after a made basket use possessions differently. The formula provides a consistent box-score comparison with an approximate denominator. It also omits passing, turnovers and defense, so it answers a shooting efficiency question. A report of shooting efficiency should carry the attempt counts, since a high figure from a few shots is harder to interpret."
      ] },
    ],
    questions: [
      { question: "Why can eFG or true shooting exceed 100%?", answer: "The metrics use two-point scoring units. Three points on a single made three yield 150% effective field goal percentage." },
      { question: "A box score lists two-point shooting separately. What do I enter?", answer: "Add the two-point and three-point makes to obtain total field goals made. Add their attempts the same way, then also enter the three-point subset in the separate fields." },
    ],
    sources: [{ name: "NBA statistics glossary, effective field goal and true shooting percentages", url: "https://www.nba.com/stats/help/glossary" }],
  },
};
