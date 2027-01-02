import type { CalculatorGuide } from "./types";

export const batchThreeGuides: Record<string, CalculatorGuide> = {
  "returns-processing-cost-calculator": {
    description: "Estimate the cost of a returned item and the monthly expense of processing returns, including postage, labor, packaging and lost value.",
    disclaimer: "Use this model to budget returns. Confirm refund treatment and inventory write-downs with the people who maintain your accounts.",
    sections: [
      { heading: "Price the work and the value lost on a return", paragraphs: [
        "A return uses money even when the item can be resold. Someone may pay for the label, receive the parcel, check whether the item works and replace damaged packaging. Some products must be written down before resale or discarded entirely. This calculator combines those direct expenses and the expected reduction in recoverable item value, then scales a representative return to a month of activity.",
        "Enter the monthly count and the amount you use as the starting value of one item. For an internal inventory study, choose a value basis that matches your other calculations and use the same basis for the recovery percentage. Enter return postage that your organization pays, labor per item, and repackaging or refurbishment supplies per item. Convert batch costs to a per-item figure first. For instance, spread the cost of a pallet pickup across the returned units in that pickup."
      ] },
      { heading: "Use the expected loss for the same group of items", paragraphs: [
        "The direct processing expense is postage plus labor plus repacking. The value lost is starting item value multiplied by the loss percentage as a fraction. Adding those two amounts gives average cost per return. Multiplying by the number of returns gives monthly cost. When several outcomes are possible, estimate the average lost-value share across the items in the group. If identical items are discarded a quarter of the time and recovered at their full starting value otherwise, the expected loss share is 25%.",
        "Start with 100 monthly returns, an item value of $80 and a 25% loss share. Enter $5 for postage, $4 for labor and $1 for supplies. The direct cost is $10 per return. One quarter of $80 is $20 of value lost, so each return costs an estimated $30. Multiplying by 100 gives $3,000 for the month. An increase to 120 returns would change the monthly total to $3,600 with the same cost mix."
      ] },
      { heading: "Separate inventory recovery from the customer's refund", paragraphs: [
        "Closing a return can produce several accounting events. Refunding a sale, recording the item back into inventory and paying for the return label each describe a different event. The loss percentage here measures value you fail to recover from the item. If you use an existing write-down amount, avoid including it again in the refurbishment or labor field. Use measured labor time and loaded hourly cost to derive the cost per unit.",
        "A single average can conceal expensive product groups. If a small group requires hazardous-material handling or oversized freight, run that group separately with costs from its carrier and warehouse. Add group totals to the monthly budget. The estimate omits revenue retained through exchanges, indirect rent, delays in resale and customer service overhead unless the business allocates a per-unit amount to one of the cost fields."
      ] },
    ],
    questions: [
      { question: "What if customers pay the return postage?", answer: "Enter zero for carrier postage if you pay nothing for the label. If you subsidize part of the label, enter only your own share. The remaining fields still capture the receiving work and loss of value." },
      { question: "Can I use a loss percentage with an open-box markdown?", answer: "An open-box markdown can be expressed as a loss percentage. If your starting amount is $80 and you expect $60 in recoverable value on the same basis, the lost value is $20. Use 25% as the model input." },
    ],
  },
  "rv-loan-payment-calculator": {
    description: "Estimate an RV loan payment from price, trade-in credit and a fixed note rate, then compare the payoff and interest with added principal payments.",
    disclaimer: "Use this estimate to compare financing offers. Confirm tax basis, fees and how extra payments are applied with your dealer or lender.",
    sections: [
      { heading: "Build the amount the lender would finance", paragraphs: [
        "An RV quote may list the purchase price separately from the registration costs, sales tax and credit for a vehicle you are trading. Bring those figures together before comparing monthly payments. Enter the agreed price and your cash down payment as a percentage of price. Use the trade-in credit actually available to reduce the new balance after considering any payoff on the old RV. A loan balance that rolls into the new contract needs to be reflected in the amount the lender finances.",
        "The tool treats sales tax as a percentage of the full entered price. Set that rate to zero if you need to include an already calculated tax amount with the other financed fees. Taxable price and credits can vary across transactions. Confirm the dealer's taxable basis if it differs from the price. Enter the annual note rate and repayment term from the offer. The note rate determines interest on the balance. An advertised APR may include finance charges that have a separate effect from the note rate."
      ] },
      { heading: "Compare the schedule with and without extra payments", paragraphs: [
        "Financed principal equals price plus tax and fees minus cash down and trade-in credit, with zero as the lowest possible balance. Divide the annual percentage by 1,200 to obtain a monthly rate in decimal form. The fixed instalment formula spreads principal and interest across the scheduled payments. At zero interest it divides the financed amount by the number of months. The extra-payment model begins with that payment and adds the amount entered under Advanced Options. It charges interest on each month's opening balance and caps the final payment at the remaining amount due.",
        "Try a $12,000 vehicle with 10% down, $800 in trade-in credit, 5% tax and $400 in fees. Those inputs finance $11,000. At 0% with a five-year term, the scheduled payment is $183.33. Adding $100 a month gives an initial $283.33 payment and retires the debt in 39 months, with a smaller final payment. Interest saved is zero because neither schedule charges interest."
      ] },
      { heading: "Read the total costs as a purchase scenario", paragraphs: [
        "The total includes the price, modeled tax, fees and interest under your selected extra-payment scenario. Cash and trade-in are sources of payment toward the purchase. They reduce the financed balance, while the full purchase remains part of the overall cost. Compare two terms with identical price and fee input so a lower payment can be traced to the term instead of to a different vehicle price.",
        "The schedule assumes fixed interest, monthly payment intervals and extra payments applied to principal. Actual payoff statements may use daily interest, late charges, payment processing delays or a prepayment fee. Running costs such as insurance, storage, fuel and campsite fees are separate from this financing estimate. If one offer includes an extended service contract in the principal, itemize its cost before comparing that quote with an offer that leaves the service contract out."
      ] },
    ],
    questions: [
      { question: "What happens if my down payment and trade-in cover the purchase?", answer: "The amount financed, loan payment and interest are zero. The total purchase cost still includes the price and any modeled fees or taxes." },
      { question: "Why does the estimate show both a scheduled and an initial payment?", answer: "The scheduled payment reflects the required monthly instalment before optional extra principal. The initial payment includes your extra amount, capped at the balance and interest due in that month." },
    ],
  },
  "reaction-time-calculator": {
    description: "Convert a speed and reaction delay into distance traveled before braking, in feet and meters, with a comparison table across speeds.",
    disclaimer: "This is a constant-speed distance calculation. Use official road guidance and professional instruction for driving safety and stopping distances.",
    sections: [
      { heading: "Find the distance covered during a delay", paragraphs: [
        "A vehicle continues to move between the moment a driver detects a situation and the moment the driver begins to respond. Over a short span at a nearly constant speed, distance is the speed multiplied by that span of time. This calculator isolates that interval so students and instructors can compare the effects of speed and delay separately. The number describes travel during the delay you enter, with braking distance considered a separate part of the trip.",
        "Enter the starting speed in miles per hour and the duration of the reaction interval in seconds. Enter 1.5 for one and a half seconds. If a source gives speed in kilometres per hour, divide by 1.609344 before entering it. Calculate to save the values in the result. The table compares the selected delay with two example delays over a set of representative speeds. Those examples describe hypothetical intervals. A recorded stop may involve different stages of perception and action."
      ] },
      { heading: "Convert the speed to distance per second", paragraphs: [
        "There are 5,280 feet in a mile and 3,600 seconds in an hour. Multiplying a speed in miles per hour by 5,280 and dividing by 3,600 converts it to feet per second. Multiply by the entered delay to get feet traveled. The metric value multiplies the unrounded distance in feet by 0.3048 metres per foot. The final display rounds these distances separately, which keeps a rounded feet value from introducing an extra rounding error in metres.",
        "At 60 miles per hour, the conversion gives 88 feet per second. Over 1.5 seconds that is 132 feet. In metres the calculation gives 40.2336, displayed as 40.2 m. A three-second delay at that same speed gives 264 feet. At 30 miles per hour the one-and-a-half-second distance would be 66 feet. Both changes follow directly from the same multiplication. You can also cross-check the metric result by multiplying miles per hour by 0.44704 to get metres per second before applying the delay."
      ] },
      { heading: "Distinguish the model from total stopping distance", paragraphs: [
        "Total stopping distance can include time while the brakes engage and distance while the vehicle slows. Grip, gradient, vehicle condition and brake behavior all affect the slowing phase. A delay-based result has no input for them. For a motion problem where speed changes during the delay itself, use average speed over that interval or integrate the actual speed profile, depending on the information you have.",
        "A common error is to enter the time to a complete stop. That time includes a phase where the constant-speed assumption is especially weak. Another is to enter 90 for 90 km/h directly, which asks the tool to use 90 mph instead. When comparing two results from different sources, record the starting speed, units and exactly when the delay begins and ends. These details establish whether the two figures describe the same event."
      ] },
    ],
    questions: [
      { question: "Why does a zero-speed entry produce zero distance?", answer: "The calculation holds speed at the value entered throughout the interval. A stationary vehicle therefore covers zero feet even if the chosen delay is positive." },
      { question: "Does the chart determine whether a reaction time is safe?", answer: "The chart compares distances for example intervals. It has no measure of driver alertness or road safety. The same delay consumes more distance when the vehicle moves faster." },
    ],
  },
  "personal-loan-payoff-calculator": {
    description: "Estimate the payoff date, interest and total payments for a balance under a fixed payment or a hypothetical balance-based minimum.",
    disclaimer: "Use this for planning. Obtain a payoff statement from the lender for the amount payable on a specific date.",
    sections: [
      { heading: "Estimate how long your remaining balance will last", paragraphs: [
        "A payoff calculation starts with your current principal, so payments made before that balance date do not belong in the model. Enter the balance and the annual interest rate applied to it. Then enter the amount of the fixed payment sent each month and any additional amount you want to allocate to the same balance. Use the payment strategy in Advanced Options to examine a hypothetical balance-based minimum. These scenarios assume you make one payment per month and add no new purchases or borrowing.",
        "The percentage minimum choices use 2% or 3% of the opening balance with a $25 floor. Actual issuers can use a different floor or include fees and interest when setting the minimum. Read the statement agreement before comparing those results to a real account. The annual fee setting models an equal charge each month. If the lender bills a full fee once a year, your monthly balances can differ from the estimate."
      ] },
      { heading: "Follow interest and fees through each payment", paragraphs: [
        "Convert the annual percentage rate used for interest into a monthly decimal by dividing the percentage number by 1,200. Multiply the opening balance by that rate to get monthly interest. Add that interest and one twelfth of the annual fee to the amount due before applying the selected payment. The final payment is limited to what remains due. The principal portion therefore excludes the fee and interest. The tool repeats the process using the balance that remains after the payment.",
        "Enter $1,000 at 12% annual interest with a fixed $520 payment and no fees or extras. In month one the interest is $10. The remaining $510 of the payment reduces the balance to $490. Month two accrues $4.90, and the final payment is $494.90. The result is two months, $14.90 of interest and $1,014.90 paid. With a $500 extra payment the first amount due is still $1,010, so the calculator caps that payment at $1,010 and shows $4.90 of interest saved."
      ] },
      { heading: "Interpret the comparison with the unaccelerated schedule", paragraphs: [
        "Interest saved compares the schedule containing the entered extra payment with the same schedule without that amount. Since the schedules can have different lengths, they may also incur different total fees. The total paid in the main result includes principal, interest and modeled fees for the schedule with extras. When a payment fails to cover monthly interest and fees, the principal cannot start to decline and the result explains why the model fails to clear the balance.",
        "Payoff estimates exclude daily accrual, new transactions, changes in payment amount and prepayment charges. The tool stops after 1,200 modeled months instead of presenting a final date for very slow schedules. For a partial overpayment, confirm whether the lender credits it as additional principal or advances the scheduled due date."
      ] },
    ],
    questions: [
      { question: "Will the tool accept a zero interest rate?", answer: "In a zero-interest payoff, a recurring fee still consumes part of each payment. With both interest and fees at zero, the fixed payment reduces the principal by its face amount until the balance is cleared." },
      { question: "Why do the percentage strategies start at different payments?", answer: "The payment is calculated as the selected share of the current opening balance, subject to the same $25 floor. A lower balance can cause the next month's required payment to fall." },
    ],
  },
  "mortgage-points-calculator": {
    description: "Compare points and no-points mortgage quotes by monthly payment, cash-flow break-even and interest paid before sale or refinancing.",
    disclaimer: "Use these results to compare loan scenarios. Confirm point charges, rate locks and other costs with the lender before committing.",
    sections: [
      { heading: "Use two mortgage quotes for the same principal", paragraphs: [
        "Discount points are an upfront cost associated with obtaining a quoted rate. One point represents one percent of the loan principal, so a point on a $120,000 loan costs $1,200. How much rate reduction the lender offers for that price depends on the loan and market. Enter both quoted annual note rates and the upfront points charged under one option. Keep the principal and term the same so the model isolates the difference in rates and points.",
        "Choose the expected time before sale, refinancing or full payoff. Advanced Options let you apply the same extra principal payment in both scenarios and choose the displayed precision. Start with a horizon you can explain, then compare a shorter and a longer one. The result separates the scheduled cash-flow break-even from interest through that horizon because those quantities answer different questions."
      ] },
      { heading: "Calculate the monthly payment and recover the upfront cost", paragraphs: [
        "The calculator uses the fixed-payment annuity equation. For the decimal monthly rate r, principal P and number of months n, the payment is P times r divided by one minus (1 + r) raised to the power minus n. When the rate is zero, the payment is P divided by n. The cash-flow break-even divides the upfront points cost by the difference between the scheduled payments and rounds up to a completed month when that difference is positive. This comparison uses the quoted instalments before any extras.",
        "For a 15-year, $120,000 illustration, enter 0% with one point and 6% without points. The zero-rate payment is $666.67 and the no-points payment is $1,012.63. The difference is $345.96 a month based on the unrounded payments. The $1,200 price of the point is recovered on the fourth scheduled payment. At a one-year horizon, interest on the 6% loan is about $7,061.54 before any extras. The zero-rate scenario incurs zero interest, leaving $5,861.54 of interest advantage after points."
      ] },
      { heading: "Compare interest through the month you leave the loan", paragraphs: [
        "When selling or refinancing, the remaining balance matters. A lower rate can change how much principal is repaid even when two payments seem close. The horizon result compares total interest to your selected month and subtracts points, so the underlying principal is treated consistently across both loans. Extra payments reduce outstanding principal in both schedules and can change the interest advantage. The amortization ends when each loan is paid off.",
        "This estimate uses nominal cash amounts. It leaves out tax treatment, time value, other differences in fees and any lender credits applied outside the points field. Locate the discount charge in the Loan Estimate and separate it from flat origination fees. Compare offers issued at similar times and under the same rate-lock terms. If one quote includes points in the financed balance, ask for a comparison with cash-paid points or account separately for the extra principal and its interest."
      ] },
    ],
    questions: [
      { question: "Why is the break-even unavailable on some quotes?", answer: "The scheduled payment difference must be positive and large enough to recover the charge within the modeled term. You can still compare the cost at your chosen horizon when the calculation finds no scheduled cash-flow break-even." },
      { question: "Can I use a fractional point?", answer: "The points field accepts decimals. Half a point costs half of one percent of the loan amount. Enter 0.5 and use the loan principal from the same quote." },
    ],
    sources: [{ name: "Consumer Financial Protection Bureau, discount points and lender credits", url: "https://www.consumerfinance.gov/ask-cfpb/how-should-i-use-lender-credits-and-points-also-called-discount-points-en-136/" }],
  },
  "tax-refund-calculator": {
    description: "Estimate a 2026 or 2027 U.S. federal refund or balance due from ordinary income, deductions, withholding, payments and qualified credits.",
    disclaimer: "This ordinary-income estimate is for planning. Use the IRS forms or a qualified tax professional to determine filing status, eligibility and the amount on your return.",
    sections: [
      { heading: "Compare payments with estimated federal income tax", paragraphs: [
        "A federal refund arises when payments and refundable credits exceed the tax due. Federal income tax withheld across the year is one kind of payment. To estimate the difference, select the tax year on the return and the filing status you expect to use. Enter federal adjusted gross income and total federal income tax withheld. Adjusted gross income reflects the income and adjustments reported for federal purposes. A paycheck's gross pay can differ from it because of pretax amounts, other income, or adjustments outside payroll.",
        "Open the expanded fields if you have estimated payments or qualifying credits. Enter confirmed nonrefundable and refundable portions separately. If you use qualified itemized or other deductions in place of the basic standard amount, switch off the standard deduction and enter the total you want applied to adjusted gross income. The ordinary-income schedules and basic deduction values are from IRS Revenue Procedure 2025-32 for tax year 2026 and Revenue Procedure 2026-35 for tax year 2027. They apply to tax years beginning in those calendar years."
      ] },
      { heading: "Apply the bands in order", paragraphs: [
        "The calculator subtracts the deduction from adjusted gross income and floors taxable income at zero. It then applies each rate to the amount of ordinary taxable income in that band. A nonrefundable credit reduces the computed income tax to a minimum of zero. Federal withholding, estimated payments and refundable credits are added and compared with the remaining estimated tax. When the difference is negative the positive magnitude appears as an estimated balance due.",
        "For 2026, take a single filer with $80,000 of adjusted gross income and $9,000 withheld, using the basic deduction of $16,100. Taxable income is $63,900. The first $12,400 costs $1,240 at 10%. The next $38,000 costs $4,560 at 12%. The last $13,500 costs $2,970 at 22%. With no credits or other payments, estimated tax is $8,770 and the refund is $230. The 22% band applies only to the portion above the second band's upper edge."
      ] },
      { heading: "Match each entry to its purpose on the return", paragraphs: [
        "A common mistake is summing state and federal withholding together. Use the federal figures and handle state payments separately. Social Security and Medicare payroll withholdings also have their own treatment. If an amount has already reduced the federal adjusted gross income you entered, do not apply it again as a deduction. Families should enter credit amounts worked out under official eligibility rules, since a child or dependent count alone cannot establish a credit.",
        "The basic schedule may differ from the IRS tax table used when filing. Other rules can change the result for a dependent taxpayer, for age or blindness, or for a couple filing separately when one spouse itemizes. This model omits preferential rates, self-employment tax, alternative minimum tax, penalties and additional taxes. Compare its figures with the applicable official instructions for your own facts."
      ] },
    ],
    questions: [
      { question: "Should I enter the year I file the paperwork?", answer: "Select the year of the income and payments covered by the return. A 2026 return filed in 2027 still uses the 2026 schedule." },
      { question: "Can credits create a refund when the tax is zero?", answer: "Enter qualifying refundable credits in their own field because they count with payments here. A nonrefundable credit can reduce the modeled tax to zero, and the tool ignores the remainder for the refund calculation." },
    ],
    sources: [
      { name: "IRS Revenue Procedure 2025-32, tax year 2026", url: "https://www.irs.gov/irb/2025-45_IRB" },
      { name: "IRS Revenue Procedure 2026-35, tax year 2027", url: "https://www.irs.gov/irb/2026-48_irb" },
    ],
  },
  "alternator-output-calculator": {
    description: "Calculate DC current demand and compare it with measured or specified alternator output at idle and at a second operating point.",
    disclaimer: "This is an electrical load estimate. Have a qualified automotive electrical technician verify charging, wiring, overcurrent protection and equipment ratings.",
    sections: [
      { heading: "Use an available current figure for each condition", paragraphs: [
        "Alternator nameplate current and current available with the vehicle idling can differ. The calculator asks for an available current value at each of two operating points. Use readings from an appropriate load test or specifications that correspond to the chosen speed and temperature. The same running speed can correspond to different alternator shaft speeds on different vehicles, because the pulleys and drive arrangement matter. This calculator uses the current figures you enter without assuming a universal output curve.",
        "Enter the system voltage under the load you are evaluating. Add the vehicle's existing draw and the current of other loads you expect to operate simultaneously. For an accessory specified in electrical input watts, enter that input rating in the appropriate power field. Audio equipment may quote output power to a speaker. The amplifier's input power will depend on its efficiency and operating conditions, so use a measured input or an appropriate technical specification instead."
      ] },
      { heading: "Add direct currents and power-derived currents", paragraphs: [
        "For a DC operating point, power in watts equals voltage times current in amperes. Dividing the total entered DC accessory watts by voltage gives the current assigned to those inputs. Add the entered vehicle draw and any other current loads. Subtract that sum from the available idle current and from the available running current. A negative figure gives the size of the deficit at that point. A positive margin describes surplus under the stated assumptions, before any loads that were left out.",
        "Use 14 V, with available currents of 75 A at idle and 120 A at the chosen running speed. Enter 30 A for the existing vehicle load, 280 W of audio input and 140 W of lighting input. The two power entries total 420 W. Dividing by 14 V gives 30 A, so the combined draw is 60 A. The idle margin is 15 A and the running margin is 60 A. Adding a simultaneous 20 A load would change the idle margin to −5 A."
      ] },
      { heading: "Treat a margin as one operating snapshot", paragraphs: [
        "A hot alternator, smart charging controls or a battery recovering from a start can change the amount of current available to accessories. Switching an intermittent motor on can briefly increase draw beyond its steady value. Decide which loads operate together and compare at more than one operating point if your application includes long idle periods or a large pulsed load. Capture the voltage and current assumptions for each comparison.",
        "A common mistake is putting a load in both watts and amperes. Use one representation for each device. Do not substitute an amplifier's fuse rating for a measured continuous load unless you deliberately want a conservative ceiling and say so. The calculation does not specify cable gauge, fuse sizing, maximum continuous duty, or battery charge state. Those decisions require equipment specifications and installation details. Changing system voltage in this model affects only the loads entered in watts. Current values entered directly should be updated if they change under the new measured conditions."
      ] },
    ],
    questions: [
      { question: "What should I enter if I only know the nameplate current?", answer: "Use it only for an operating point whose test conditions match that rating. Obtain a relevant idle specification or measurement before interpreting the idle margin." },
      { question: "Can the idle margin be exactly zero?", answer: "Zero means the entered loads equal the entered output. Any unmodeled draw or output reduction will change the balance." },
    ],
  },
  "fha-loan-calculator": {
    description: "Estimate fixed-rate FHA principal, interest, financed upfront insurance and first-year monthly MIP using the quoted FHA premium rates.",
    disclaimer: "This is an FHA purchase estimate. Confirm eligibility, local loan limits, appraisal basis, premium rates and payment amounts with an approved lender.",
    sections: [
      { heading: "Enter the purchase loan and recurring housing charges", paragraphs: [
        "A standard FHA forward mortgage can have an upfront mortgage insurance premium and annual mortgage insurance paid in monthly instalments. The calculator starts with the base loan, finances the upfront premium and estimates the principal and interest payment. Annual mortgage insurance is shown separately from housing expenses such as tax, homeowners insurance and association dues. Use the purchase price as the property value for this calculation. If your loan uses a different FHA valuation basis, ask the lender for the official loan-to-value figure.",
        "Enter the purchase price, down payment as a percent, note rate and loan term. Open Advanced Options to enter the upfront and annual MIP percentages from the applicable quote. The starting premium values of 1.75% upfront and 0.55% annually illustrate one standard case under HUD Mortgagee Letter 2023-05, effective for case numbers endorsed from March 20, 2023. The annual rate can differ with the base amount, loan-to-value, and term. Changing these inputs can require entering a new quoted premium."
      ] },
      { heading: "Finance the upfront premium and compute the first-year payment", paragraphs: [
        "Base principal equals the price minus the down payment. Multiply the base principal by the upfront premium rate and add that fee to the amount borrowed. The fixed-rate payment then uses the financed amount. The annual MIP model estimates the monthly premium for each loan year from the average starting principal balances on the original schedule, with the financed upfront premium removed from the premium basis. The displayed monthly total uses the first loan year's MIP. Property tax uses the entered annual percentage of price, homeowners insurance is spread over twelve months, and dues are already monthly.",
        "For a $200,000 purchase with 10% down, a 15-year term and zero interest for illustration, enter a 1.75% upfront rate and a 0.15% annual rate. The $180,000 base amount gives $3,150 of upfront premium and $183,150 financed. Dividing by 180 gives $1,017.50 of principal each month. The first-year average scheduled base balance is $174,500, giving $21.81 in first-year monthly MIP. With no other monthly charges, the first-year total is $1,039.31."
      ] },
      { heading: "Distinguish duration from the initial cost", paragraphs: [
        "This duration model applies the rules for standard cases assigned from June 3, 2013. At origination loan-to-value of 90% or below, the annual premium normally runs for up to 11 years, capped at payoff. Above 90%, the modeled premium lasts through the loan term, up to 30 years. Principal prepayments do not create the same cancellation right as they can for covered conventional PMI. The amount borrowed may include upfront MIP even though the policy's origination loan-to-value uses the base loan amount.",
        "The modeled lifetime total includes the down payment, financed principal and interest, scheduled monthly premiums and the other entered housing costs. It counts the upfront premium through financed principal once. It assumes fixed housing charges over the term. Those estimates exclude future escrow adjustments, program exceptions and local eligibility. Verify the loan limit for the case year, location and number of units with HUD."
      ] },
    ],
    questions: [
      { question: "Where can I find the applicable premium rate?", answer: "Check your loan quote and the applicable edition of HUD Handbook 4000.1. The source below shows the March 2023 schedule used for the illustrative example." },
      { question: "Why can the displayed loan-to-value differ from the financed balance divided by price?", answer: "The duration test starts with base principal. The financed balance also includes the upfront premium, which increases payment and interest without changing the base ratio used for that test." },
    ],
    sources: [
      { name: "HUD Mortgagee Letter 2023-05, effective March 20, 2023", url: "https://archives.hud.gov/news/2024/2023-05hsgml.pdf" },
      { name: "HUD monthly premium calculation", url: "https://www.hud.gov/hud-partners/housing-premium-calculation" },
      { name: "HUD loan limit lookup by year and place", url: "https://entp.hud.gov/idapp/html/hicostlook.cfm?lv=true" },
    ],
  },
  "cost-per-mile-calculator": {
    description: "Estimate average vehicle cost per mile from depreciation, loan interest, recurring costs, ownership years and annual miles.",
    disclaimer: "This is a vehicle budget estimate. Use actual financing, insurance, service and registration costs for a purchase decision or expense record.",
    sections: [
      { heading: "Translate ownership costs into a common distance unit", paragraphs: [
        "A vehicle has costs that accumulate even while it is parked and costs that change with how far it travels. A cost-per-mile estimate divides the model's full ownership bill by the distance you expect to drive during that period. That lets you compare two purchase options for the same pattern of use. Enter the purchase price, planned ownership period, annual miles and expected resale value at the end of that period. Use estimates for the same period and currency on all rows.",
        "Include insurance, fuel, maintenance, registration and parking as annual amounts. If your insurance quote is a six-month premium, annualize it before entering it. Under Advanced Options, include the cash down payment and terms of any installment loan. Enter the complete purchase price as cash down for an unfinanced purchase. A quoted loan's note rate applies to the financed balance, so separate any charges that were quoted in addition to interest."
      ] },
      { heading: "Add depreciation, operating expenses and financing interest", paragraphs: [
        "Depreciation in this estimate equals purchase price minus expected resale value. Since the purchase price already contains the entire amount paid for the vehicle, the estimate adds only financing interest incurred during the holding period. Adding the down payment or principal again would double count part of the cost. For a loan longer than the holding period, interest comes from the modeled monthly schedule up through the holding period, capped at scheduled payoff.",
        "For example, buy a vehicle for $30,000, finance $20,000 at zero interest, drive 12,000 miles per year and keep it for two years. With $24,000 expected resale, depreciation is $6,000. Enter annual expenses of $1,000 for insurance, $2,000 for fuel, $700 for maintenance and $300 for registration. That's $4,000 per year or $8,000 across the period. Adding depreciation gives $14,000. Divide by 24,000 miles to get about $0.58 per mile."
      ] },
      { heading: "Use the right average for the decision", paragraphs: [
        "An average ownership cost is useful for comparing vehicles because it allocates fixed and variable expenses to the same denominator. The cost of one extra trip is a different question. If insurance and parking are already committed, they may stay the same after you drive another ten miles. Conversely, a monthly or lifetime travel budget should consider the expense of keeping the vehicle available throughout the period.",
        "Keep the annual fuel and maintenance estimates consistent with annual mileage. Otherwise increasing estimated miles will mechanically lower the rate while leaving costs that depend on distance unchanged. The resale field models depreciation and accepts values through the purchase price. This estimate leaves out unusual appreciation, insurance claims, opportunity cost and inflation. Use an actual purchase price and resale estimate based on the condition and mileage you expect."
      ] },
    ],
    questions: [
      { question: "Does paying cash remove depreciation?", answer: "A cash purchase removes loan interest from the model. Resale value still determines how much of the price is recovered at the end, so depreciation remains a cost if that resale value is lower." },
      { question: "Why is annual mileage required?", answer: "The denominator is ownership years times annual mileage. A stationary vehicle can still cost money to keep, but the cost per mile cannot be calculated with zero distance." },
    ],
  },
};
