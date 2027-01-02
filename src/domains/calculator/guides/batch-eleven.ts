import type { CalculatorGuide } from "./types";

export const batchElevenGuides: Record<string, CalculatorGuide> = {
  "microwave-wattage-conversion-calculator": {
    description: "Convert a reference microwave time to an equal-energy estimate for another output wattage.",
    disclaimer: "An equal-energy estimate cannot confirm food is cooked safely. Follow manufacturer and package directions, standing time and the recommended internal temperature.",
    sections: [
      { heading: "Use the cooking output rating for each microwave", paragraphs: [
        "Microwave instructions sometimes give a time for a particular nominal output power. Use this tool to compare the idealized amount of energy supplied by that reference oven with the time needed by another oven at its stated output power. Enter the reference wattage from the directions and the other oven's output wattage from its manual or rating information. A label can show both the power drawn from the electrical supply and the cooking output. Those are different quantities.",
        "Enter the original heating duration as whole minutes and additional seconds. For two minutes and thirty seconds, enter two and thirty. Additional seconds run from zero up to but below sixty. This estimate assumes the same power setting in the sense that the supplied wattages represent effective output during the modeled interval. If the instructions use a special program or lower setting, check the manufacturer's directions instead of assuming a rated full-power number applies directly."
      ] },
      { heading: "Hold the modeled watt-seconds constant", paragraphs: [
        "A watt is one joule per second. Multiplying the reference wattage by the starting time in seconds gives the idealized energy supplied. Divide that energy by the wattage of the second oven to find the number of seconds at the new output power. If the new power is smaller, it takes more time in this model. If both rated powers match, the estimated time is the original duration.",
        "For a reference instruction of two minutes at 1,000 watts, convert two minutes to 120 seconds. Multiplying gives 120,000 joules, or 120 kilojoules. An 800-watt output would take 150 seconds to supply that same amount by the model. The calculator displays two minutes and thirty seconds. If the new oven had a rating of 1,200 watts, the equation would give 100 seconds, or one minute and forty seconds."
      ] },
      { heading: "Check the food and the preparation separately", paragraphs: [
        "Microwave ovens can heat unevenly, and labelled output does not guarantee that a particular amount of energy reaches every part of the food. Food shape, starting temperature, portion size, covering and placement can affect how heating proceeds. A conversion based on output rating does not model those effects. Manufacturer or package directions can specify stirring, turning, power changes and standing time that a simple wattage calculation cannot replace.",
        "Keep timing information separate from the steps needed to confirm safe food temperature. Use the recommended preparation instructions and check applicable internal temperature guidance at the appropriate locations. A longer displayed time alone does not establish that all portions reached the target. The number of seconds shown before rounding lets you compare the two idealized settings, but rounding to a practical timer setting leaves the underlying heat-distribution limitations in place."
      ] },
    ],
    questions: [
      { question: "What if I only know electrical input wattage?", answer: "Look for the cooking output in the manual or specifications. Electrical input is not interchangeable with the output figure used in the equation. Check the exact model number, since ovens with similar names can have different rated cooking power." },
      { question: "Should I scale the standing time by wattage?", answer: "Use the recipe or manufacturer's standing-time directions. This conversion applies to the modeled interval during which the microwave supplies energy." },
      { question: "Can I use zero for the original time?", answer: "A microwave interval of zero seconds supplies zero modeled energy, so the equivalent interval is also zero." },
    ],
    sources: [{ name: "USDA guidance on microwave oven wattage", url: "https://ask.fsis.usda.gov/article/how-do-you-determine-the-wattage-of-your-microwave-oven" }],
  },
  "car-lease-calculator": {
    description: "Estimate vehicle lease depreciation, rent charge, monthly tax and total cash outlay with separate MSRP, price and fees.",
    disclaimer: "Compare the result with the contract and local tax rules. The model covers the listed charges and excludes end-of-lease or buyout costs.",
    sections: [
      { heading: "Separate the price you negotiate from the residual basis", paragraphs: [
        "A lease payment usually includes depreciation over the term and a rent charge for financing the vehicle's use. Enter the MSRP used by the lease contract for its residual percentage, then enter the negotiated vehicle price independently. Even if a dealer discounts the selling price, the lender may still quote the residual as a percentage of a specified MSRP. Check that the two price entries reflect the terms on your worksheet.",
        "Enter the money factor, residual percentage and payment count. Record the cash reduction and net trade equity separately. Enter fees rolled into capitalized cost in the financed field and one-time fees paid separately in the cash field. Select the rate applicable to monthly lease payment taxation. Some jurisdictions collect taxes differently, and this form assumes the entered rate is applied to each modeled payment. Use the written agreement to confirm which taxable base is appropriate."
      ] },
      { heading: "Calculate monthly depreciation, rent and tax", paragraphs: [
        "Add the financed fees to the negotiated price and subtract capitalized-cost reductions from cash and trade equity. This gives adjusted capitalized cost. Multiply MSRP by the residual percentage to get the residual amount. Subtract the residual from adjusted capitalized cost and divide by months for monthly depreciation. Multiply the sum of adjusted capitalized cost and residual by the contractual money factor for the monthly rent charge. Monthly tax applies to depreciation plus rent in this model.",
        "Suppose MSRP is $40,000 and the negotiated price is $36,000. A 50% residual gives $20,000. Put $2,000 down and finance a $400 fee. The adjusted capitalized cost becomes $34,400. Over 36 months, depreciation is $400 monthly. At a money factor of 0.001, rent is $54.40 per month. With a 5% monthly tax, total payment is $477.12. With no separate cash fee or trade, the modeled cash outlay including the initial $2,000 is $19,176.32."
      ] },
      { heading: "Compare cash paid and what a trade contributes", paragraphs: [
        "The calculator totals payments, cash down and separate upfront charges for its cash outlay figure. The comparison that includes trade value adds the value of the trade reduction to that cash outlay. A traded asset helps pay for the lease, even though it does not leave the bank account. Keep the trade credit and any prior payoff clear on the contract. Charges financed into capitalized cost are already recovered through the monthly payments.",
        "Use the same term, taxes and scheduled mileage assumptions when comparing leases. Initial fees, mileage penalties, damage charges, disposition fees and purchase options can differ between offers. The residual is a term used in the payment calculation, and the actual amount to acquire the car at lease end can include charges beyond that amount. Escalating payment schedules or taxes collected in advance require different treatment."
      ] },
    ],
    questions: [
      { question: "Should I add a financed acquisition fee to upfront cash?", answer: "Record the acquisition fee in financed fees if it is rolled into the lease, or in upfront cash fees if it is paid at signing. Including it in both fields duplicates the charge." },
      { question: "What if the adjusted price falls below residual?", answer: "Check the quote and the inputs. This calculator expects a non-negative depreciation component, consistent with the payment breakdown it models." },
      { question: "Why does residual use a separate price input?", answer: "The quoted residual may be a percentage of the lender's MSRP basis while payments use discounted negotiated capitalized cost." },
    ],
    sources: [{ name: "Federal Reserve vehicle lease rent-charge explanation", url: "https://www.federalreserve.gov/pubs/leasing/resource/consider/ongoing_info6.htm" }],
  },
  "early-loan-payoff-savings-calculator": {
    description: "Compare a fixed monthly loan with recurring extra principal and an optional one-time payment at a selected month.",
    disclaimer: "Verify when payments are applied, whether there is any prepayment charge and the actual payoff amount with the lender.",
    sections: [
      { heading: "Start with the balance you still owe", paragraphs: [
        "This calculator compares two schedules for a fixed-rate loan. It estimates the original interest and remaining term, then shows how additional principal may change them. Enter the outstanding balance before the first modeled payment, the contract interest percentage and the number of scheduled installments still remaining. For a loan already in progress, use the remaining balance and term rather than restating the entire original contract.",
        "Enter any additional principal you can pay each month. If there will also be a single larger payment, enter its amount and the payment month when it will be applied. Use one for the first month in this model. An extra payment assumed later gives the lender more time to accrue interest on a larger balance. If you make an extra transfer before the first month begins, check the effective date with the lender or start the calculation from the balance after that transfer."
      ] },
      { heading: "Compare the same rate and scheduled payment with lower balances", paragraphs: [
        "The baseline payment is the fixed annuity installment at the entered rate and term. The accelerated schedule applies the same payment each month, then reduces principal by the entered extras. Calculate interest on the opening balance at the annual rate divided by 1,200. Each accelerated installment first covers the month's interest. The remaining principal and interest cap the final payment, so the schedule stops when the balance is repaid.",
        "For a simple check, enter a $1,200 balance, zero interest and 12 remaining months. The baseline payment is $100. Paying $50 extra per month gives eight payments of $150, advancing payoff by four months. With interest-bearing debt, lowering the balance usually reduces future interest as well. For example, if $1,200 at 12% is fully repaid by the end of the first month, the first month's modeled interest is $12 and no later interest accrues."
      ] },
      { heading: "Review the payoff balance and payment application terms", paragraphs: [
        "The accelerated schedule shows the principal actually paid, including any additional sums credited that month. If a lump sum is scheduled after the modeled payoff date, it is not needed. A lender can process extra funds in different ways. Confirm how to direct an amount to principal rather than moving the next due date forward, and verify the latest posting history when comparing with a calculator result.",
        "The model uses monthly periods and does not accrue interest on the exact days between postings. It also excludes prepayment charges or other fees unless they are already in the starting balance. For a payoff at a specified closing or refinancing date, obtain the lender's effective-dated payoff statement. Before committing extra funds, compare the interest savings and time reduction with your need for cash and any other obligations that are more expensive to carry."
      ] },
    ],
    questions: [
      { question: "Can I model just one extra principal payment?", answer: "For a single extra principal payment, enter zero for the recurring extra and specify the one-time amount and a month within the remaining term." },
      { question: "Does an extra payment lower the required monthly installment?", answer: "The calculator keeps the scheduled payment constant and models earlier payoff. A lender may have a separate recast procedure for changing the payment." },
      { question: "What if my last payment is smaller than planned?", answer: "The model caps it at remaining principal and that month's interest. The previous full payments remain in the schedule. The lender's payoff quote confirms the amount needed for an actual final payment." },
    ],
    sources: [{ name: "CFPB overview of auto loan amortization", url: "https://www.consumerfinance.gov/ask-cfpb/what-is-amortization-and-how-could-it-affect-my-auto-loan-en-771/" }],
  },
  "total-loan-cost-calculator": {
    description: "Calculate total loan outlay, finance charges and amortization with origination and documentation fees paid upfront or financed.",
    disclaimer: "Check the lender's disclosures and cash at closing. The estimated total uses only the specified fees and fixed monthly payment assumptions.",
    sections: [
      { heading: "Identify the starting principal and how fees are collected", paragraphs: [
        "A loan's monthly payment alone does not describe the total amount paid across its term. The costs also include interest and any fees that are part of obtaining the loan. Enter the underlying principal before the separately listed origination and documentation fees. Then pick whether those fees are paid upfront or rolled into the borrowed balance. This comparison assumes all the entered fees follow the chosen treatment.",
        "Use the annual contract interest rate and a term measured in a whole number of monthly payments. The rate used to determine payment can differ from an annual percentage rate that already incorporates charges. If the lender's quote shows fees embedded in amount financed, remove them from the starting principal before entering them separately for a financed scenario. Otherwise they can be counted twice and distort both the estimated payment and the interest."
      ] },
      { heading: "Add fees once and compute interest on the right balance", paragraphs: [
        "In the upfront scenario, the original principal is financed and the two fees are added once to total cash outlay. In the financed scenario the fees increase principal, and their repayment is part of the installments rather than a separate cash charge. Calculate the fixed monthly payment from the starting balance and monthly rate, then pay interest on the balance remaining at the start of each period. The final installment is limited to what is still due.",
        "For example, take a $24,000 principal at 0% for 48 months with a $250 origination fee and $150 documentation fee. Paying the $400 upfront produces a $500 installment and $24,400 of total outlay. Financing the same fees gives a $24,400 starting balance, a payment of about $508.33 and the same total outlay, because the loan has no interest. At a positive rate the financed option adds interest on the larger balance."
      ] },
      { heading: "Reconcile the schedule and compare full-term and shorter holdings", paragraphs: [
        "Look at the interest figure separately from the sum of interest and fees. The first measures the charge for carrying the balance. The second summarizes funding charges in the entered scenario. Total outlay includes repayment of principal in addition to those costs, so compare offers on the same underlying principal. Inspect the monthly table for a particular balance and the yearly table for combined amounts relevant to a household or business budget.",
        "A full-term calculation can overstate or understate actual charges when the contract ends early, fees are charged differently, or interest is accrued daily. If you know when you intend to sell or refinance, use the balance at that point and obtain an actual payoff quote. Verify whether the lender uses a payment before proceeds disburse or whether other closing costs must be modeled outside the loan. That can affect the cash you need even if the quoted installment is unchanged."
      ] },
    ],
    questions: [
      { question: "Why do equally priced upfront and financed fees give different payments?", answer: "The financed fee increases the lender balance and is repaid over the term. An upfront charge is paid outside that balance." },
      { question: "How should I model a loan with no fees?", answer: "Enter zero for both charges. The selected fee treatment then has no effect, and the total is the sum of the scheduled installments." },
      { question: "Does total loan outlay include a vehicle down payment?", answer: "It includes principal repayment, interest and the entered fees. Account for the purchase down payment separately in a full vehicle cash budget." },
    ],
    sources: [{ name: "CFPB guidance on comparing loan costs", url: "https://www.consumerfinance.gov/ask-cfpb/how-do-i-compare-auto-loan-offers-what-should-i-look-at-besides-the-monthly-payment-en-753/" }],
  },
  "monthly-car-payment-to-annual-cost-calculator": {
    description: "Turn a quoted monthly car payment and annual running costs into next-year and five-year cash budgets.",
    disclaimer: "This is a cash-flow estimate based on expenses you enter. Keep separate allowances for uncertain repair bills, changes in rates and resale value.",
    sections: [
      { heading: "Build a car cash budget from known payments", paragraphs: [
        "A monthly payment tells you what the lender collects while the car loan is active. The cash needed to keep the vehicle operating also includes items such as insurance, energy or fuel, maintenance and fees. Use a current payment amount, the count of installments still due and a full-year estimate for each recurring expense. The tool gives a total for the next twelve months and a five-year comparison with the same expense assumptions.",
        "Use a dollar basis that matches the cash leaving your account. If insurance is billed twice a year, add both premiums to enter the annual total. If a vehicle registration is paid every two years, decide whether you are smoothing it for a planning budget or matching the actual billing year. For maintenance, use a recent record or a documented estimate for the coming year. Leave zero in an inapplicable field rather than placing an expense under multiple categories."
      ] },
      { heading: "Count only the scheduled loan installments within the horizon", paragraphs: [
        "Multiply the monthly loan payment by the lesser of the remaining installment count and twelve to get loan cash outlay in the next year. Add the annual operating costs to get the one-year budget. The same method uses up to 60 installments and five years of operating costs for the longer estimate. If installments are no longer due, loan cost is zero but the recurring expenses stay in both totals.",
        "Suppose six $500 installments remain. Annual insurance of $1,200, fuel of $1,800, maintenance of $500, registration of $200 and parking of $300 add up to $4,000. Six payments add $3,000, giving a next-year cash budget of $7,000. The equivalent monthly average is about $583.33. If the operating estimate stayed the same for five years, the total would be $23,000 because the six payments are included once, while the operating costs repeat."
      ] },
      { heading: "Compare cash flow and ownership measures separately", paragraphs: [
        "The estimate counts installments in full. It does not separate principal from interest, since both parts require cash during the period. The approach is useful for planning the funds that need to be available, but it does not show the economic cost of the vehicle or the value you might recover by selling it. For a comparison that incorporates depreciation or a resale estimate, use an ownership-cost calculation instead.",
        "Large repair, tire and registration bills need not fall evenly through the year. Review when you expect to pay them before relying on the displayed monthly average. The five-year estimate carries forward your annual running costs without assuming an inflation rate. To test a change in fuel price, insurance or service level, recalculate under another labeled set of assumptions or prepare a year-by-year budget."
      ] },
    ],
    questions: [
      { question: "Why is the annual loan figure not twelve times my payment?", answer: "If fewer than twelve installments remain, only those installments are included. After the loan ends, there are no further scheduled payments in the model." },
      { question: "Where do I include the cash down payment?", answer: "The form models cash outlay going forward. When budgeting acquisition as well, add any down payment and closing charges separately." },
      { question: "Can I budget for a car I have already paid off?", answer: "For a paid-off car, enter zero remaining payments and fill in the expected operating charges for the coming year. The result will reflect those amounts without a loan payment. Include any anticipated age-related repairs in the appropriate annual budget line." },
    ],
  },
  "total-cost-of-ownership-calculator": {
    description: "Estimate vehicle ownership cost across a chosen holding period using resale value, accrued financing interest and operating expenses.",
    disclaimer: "This is a financial scenario. Use actual financing terms, a defensible resale estimate and your operating budget before making a purchase decision.",
    sections: [
      { heading: "Choose a holding period and expected sale proceeds", paragraphs: [
        "Ownership cost compares what you pay for using a vehicle with what you can recover when you sell it. Enter the purchase price before tax and fees and the proceeds you expect at the end of the selected holding period. Use expected net sale proceeds if you want to reflect costs incurred when disposing of the car. The difference between purchase and resale enters the model as vehicle value lost during ownership.",
        "Provide initial tax and fees, cash down, contract rate and the term of the modeled loan. The loan balance is price plus the entered tax and fees less the entered cash down. Then enter expected miles per year, fuel economy in miles per US gallon and fuel price per US gallon. Fill out annual insurance, service and other operating expenses. Costs already included in another category should be omitted to avoid duplication."
      ] },
      { heading: "Count depreciation, interest and operating expense once", paragraphs: [
        "Calculate fuel by dividing annual miles by miles per gallon, multiplying by price per gallon and scaling by years. Multiply the other annual expenses by the same time. Add the initial taxes and fees, estimated depreciation and interest accrued only through the ownership horizon. Repaying principal is a transfer that reduces what you owe on the asset; the price less resale already accounts for the purchase component in the cost measure.",
        "For example, a car costs $20,000 and is sold for $14,000 after two years. That gives $6,000 of depreciation. Use $1,000 purchase tax and fees and assume zero interest. At 10,000 miles each year, 25 miles per gallon and $3 per gallon, fuel costs $1,200 per year. Other operating costs of $1,800 annually add $3,600 over two years. Total ownership cost is $13,000, which is $0.65 for each of the 20,000 miles."
      ] },
      { heading: "Use remaining principal for sale planning", paragraphs: [
        "The end-of-ownership balance shows how much of the original loan remains at the selected horizon under the modeled amortization. It can help when estimating how much of a sale check will remain after repaying the lender. If the payoff is larger than sale proceeds, cash may be needed to complete the sale. Use a lender payoff quote for a specific date rather than assuming the modeled month-end balance is the settlement amount.",
        "Annual operating and resale assumptions deserve separate sensitivity checks. Driving more can raise fuel, maintenance and depreciation at the same time. A low-mileage estimate may reduce direct operating expenses without changing loan interest. Fuel economy should reflect the mix of city, highway and seasonal use in your plan. Compare alternative vehicles over a common holding period and distance so operating and resale assumptions are comparable."
      ] },
    ],
    questions: [
      { question: "Does a larger down payment count as more ownership cost?", answer: "It changes cash paid upfront and the amount borrowed. The ownership calculation uses the purchase price once and includes only interest from the loan payments." },
      { question: "Can the resale price be above the purchase price?", answer: "A resale price above the purchase price appears as a gain in the ownership cost calculation. Review the assumptions and any selling costs before relying on that scenario." },
      { question: "What happens if I drive zero miles?", answer: "The tool still counts purchase, interest and operating items that may apply. It reports no per-mile cost because no mileage is available as a divisor." },
    ],
  },
  "car-financing-interest-calculator": {
    description: "Calculate lifetime car loan interest from a disclosed balance or a purchase quote and inspect the amortization.",
    disclaimer: "Check the lender's payment basis and the authority's tax treatment. The model assumes equal monthly periods and a fixed contract interest rate.",
    sections: [
      { heading: "Choose a disclosed loan amount or build it from a quote", paragraphs: [
        "Automobile loan interest depends on the amount financed, the contract rate and the scheduled number of payments. Enter the amount financed directly if you have the disclosure. Use the quote mode if you instead know the taxable price, the tax rate, fees and cash down. In direct mode the amount financed already reflects the transaction structure, so the cash down field only appears in the total cash comparison and does not reduce that entered principal again.",
        "Select the payment count in months and use the annual rate that actually determines interest on the balance. A quoted APR can account for fees in addition to the contract rate. Those two figures may be different. The quote mode applies entered purchase tax to full taxable price and then adds fees entered for financing. Use a direct amount from the disclosure if the actual tax base is altered by a trade allowance or other charges."
      ] },
      { heading: "Find the interest charged over the entire schedule", paragraphs: [
        "Determine principal from the selected mode, then divide the annual rate by 1,200 for the monthly decimal rate. Use the fixed payment formula based on the balance, rate and number of months. Each payment row charges interest only on the opening balance in the model. The rest reduces principal. Add the interest across all rows to obtain the lifetime amount. A capped final payment takes care of any numerical remainder.",
        "For an independently checkable one-year example, borrow $12,000 at 0% over 12 months. The monthly payment is $1,000 and scheduled interest is zero. For a single-payment example at a 12% annual rate, borrowing $12,000 for one month accrues $120 of interest. The payment is $12,120. In either case, add any separate down payment to the repayment total only if you want the stated cash-cost comparison."
      ] },
      { heading: "Look at the interest next to the payment and term", paragraphs: [
        "A longer term can make monthly cash flow easier while leaving more time for interest to accrue. Compare terms using the same principal and rate to isolate that effect. In the yearly view, follow the balance after each group of installments. The monthly view is useful for examining early interest and principal allocations or estimating the balance remaining at an intended sale or refinance date.",
        "Vehicle financing can involve a daily rate, different first-payment timing, lender fees or early payoff costs. These contract features can make the lender's actual interest differ from this schedule. Confirm whether a trade-in loan payoff is included when comparing disclosure amounts. Also make sure that refundable deposits or charges already financed are not added to the cash down field. The model does not estimate depreciation, repairs, registration renewals or fuel costs."
      ] },
    ],
    questions: [
      { question: "Can interest be calculated with no loan?", answer: "A zero financed amount produces no scheduled payments and no interest. A percentage comparing interest to principal then has no denominator." },
      { question: "What if I make an extra payment?", answer: "This form uses the regular schedule. To test additional principal payments, use an accelerated payoff model and confirm how the lender posts extra funds." },
      { question: "How do I enter a loan where taxes are paid in cash?", answer: "Use the disclosed amount financed. Keep separately paid taxes in your overall purchase budget rather than adding them to the principal. This keeps the interest estimate tied to the amount the lender actually advances." },
    ],
  },
  "car-affordability-calculator": {
    description: "Convert a monthly loan-payment budget into a modeled pre-tax purchase price after trade equity, fees and sales tax.",
    disclaimer: "The applicable contract and your household budget govern affordability. The price estimate does not establish loan approval.",
    sections: [
      { heading: "Begin with a payment budget specific to the loan", paragraphs: [
        "The affordability calculator works backwards from the monthly amount you can put toward an auto loan. Set that input after allowing for gas or charging, insurance, maintenance, registration and household obligations. These items are part of the cost of a vehicle even if none of them are paid through the monthly installment. The tool solves for the largest modeled pre-tax selling price under the rate, term and other transaction inputs you supply.",
        "Enter cash available for the down payment and any dealer trade-in allowance. If money is still owed against the trade, enter the payoff amount separately. Enter the other charges and a sales tax percentage on the full selling price. Trade-related tax reductions and other taxable adjustments vary by jurisdiction, so compare the model with the tax lines on the actual quote if the dealer applies credits or taxes particular fees."
      ] },
      { heading: "Solve the payment formula for the available amount financed", paragraphs: [
        "A payment budget supports principal equal to the present value of those installments discounted at the monthly contract rate. At zero interest, multiply the monthly budget by the number of payments. Add cash down and net trade equity, which is allowance minus payoff. Subtract the other charges. Divide what remains by one plus the stated sales tax rate expressed as a fraction. Money available for price cannot be positive if fees and negative trade equity already exhaust the modeled budget.",
        "Suppose the payment budget is $500 over 60 months at zero interest. That supports $30,000 of financing. With $3,000 down, a $5,000 trade allowance, a $1,000 payoff and $1,000 in fees, the amount available for price plus tax is $36,000. At a hypothetical 10% purchase tax, the pre-tax price limit is $36,000 divided by 1.10, rounded down to $32,727.27. At that price the modeled payment stays within the $500 budget."
      ] },
      { heading: "Compare price and term with your broader cash plan", paragraphs: [
        "The estimate is sensitive to the entered rate and term. Extending the term allows a larger principal for the same payment but can increase total interest and the time a balance remains on the vehicle. Compare multiple terms and read the full repayment or amortization schedule before choosing based on the displayed maximum price. A comfortable payment at today's income may be less flexible if income, rent, insurance or other obligations change.",
        "A purchase estimate based on full-price sales tax excludes taxes on separately billed items unless those charges are included in the amounts you enter. A trade may bring negative equity that reduces the purchase price available under the same payment target. Verify the dealer's itemized quote and compare independent financing offers when possible. Keep the modeled price ceiling discretionary rather than treating it as a target you are required to spend."
      ] },
    ],
    questions: [
      { question: "Does my monthly loan budget include insurance?", answer: "Enter only the part available for the loan payment. Allow for insurance and other operating expenses separately when setting that figure." },
      { question: "Can I check an all-cash purchase?", answer: "For an all-cash deal, enter zero for the loan payment and the cash down payment you can put toward the purchase. The estimate then depends on cash, trade, fees and tax." },
      { question: "Why does an underwater trade lower the ceiling?", answer: "The payoff exceeds the trade allowance. The shortfall uses some of the funds that otherwise would go toward the replacement vehicle." },
    ],
    sources: [{ name: "CFPB guidance on auto loan affordability", url: "https://www.consumerfinance.gov/ask-cfpb/how-much-can-i-afford-to-borrow-for-a-car-or-auto-loan-en-751/" }],
  },
  "quarter-to-semester-credit-conversion-calculator": {
    description: "Convert quarter and semester credits in either direction and compare a combined semester-credit total with an entered goal.",
    sections: [
      { heading: "Prepare the transcript values before converting", paragraphs: [
        "Some universities record credit on a quarter calendar and others use semester credit hours. A common conversion used in transfer references is two semester credits for every three quarter credits. This calculator applies that ratio or its reciprocal. Choose the starting system that matches the credits you enter. If a single transcript includes terms using different systems, classify them before making the conversion and treat them as separate groups.",
        "Enter the number of credits to convert. You can also enter other credits already expressed in semester units and optionally compare the combined semester total with a personal or program target. The converter does not choose courses to transfer or verify graduation. Treat the resulting credit total as a planning figure until the receiving institution evaluates which credits it recognizes and what requirements they fulfill."
      ] },
      { heading: "Apply the exact conversion before rounding", paragraphs: [
        "For quarter to semester, multiply by two and divide by three. For semester to quarter, multiply by three and divide by two. The combined total stays in semester credits for both modes. When entering quarter credits, add the converted semester figure to other semester credit. When entering semester credits, add the entered semester hours directly to the other semester total. Do not add the converted quarter output to that total.",
        "For example, 45 quarter credits give 30 semester credits. If you already have 12 other semester credits, the combined semester total is 42. With a 120-semester-credit goal, the remaining amount is 78 and the entered credits represent 35% of the target. In the reverse direction, 15 semester credits equal 22.5 quarter credits. The combined total in that mode still uses the original 15 semester credits and any additional amounts you entered."
      ] },
      { heading: "Use official equivalencies for transfer and graduation decisions", paragraphs: [
        "A transfer institution evaluates more than the size of a course. It can consider material covered, learning outcomes, earned grade, overlap with courses already awarded and how recently a course was taken. Credit recorded as an elective might increase the total hours without satisfying a prerequisite or a major requirement. Ask the institution whether it rounds each course, carries fractional credit, or applies the conversion to groups of courses.",
        "Degree completion can include residency rules, minimum grades, specific general education courses and upper-level credits. An overall credit figure that meets the target does not establish that every requirement is complete. The estimate also leaves room for program goals other than 120 semester credits. Enter the specific credit target from your program when comparing your progress, and verify the remaining requirements in the official audit."
      ] },
    ],
    questions: [
      { question: "Why did my school's total differ slightly from this result?", answer: "The registrar may use course-by-course rounding or an equivalency policy. Keep the exact conversion for planning and follow the total awarded on the official record." },
      { question: "What if I want only a unit conversion?", answer: "Leave the additional semester amount at zero and set the goal to zero. The tool still shows the converted credits without a target percentage. Enter the original transcript amount in the starting unit." },
      { question: "Can the displayed share exceed 100%?", answer: "The percentage exceeds 100% when the combined credit count is higher than the entered goal. That result is a credit comparison and does not determine whether the degree is complete. An institution can award extra elective credits while still requiring coursework in specific subjects or levels." },
    ],
    sources: [{ name: "Great Falls College MSU credit conversion reference", url: "https://catalog.gfcmsu.edu/student-services/academic-information/quarter-semester-credit-conversion/" }],
  },
  "adjustable-rate-mortgage-calculator": {
    description: "Model an adjustable-rate mortgage with an introductory period, periodic resets, caps, floor and a re-amortized payment schedule.",
    disclaimer: "Use the ARM disclosure and contract for actual reset rules. The rate changes you enter are scenarios rather than an interest rate or market index forecast.",
    sections: [
      { heading: "Identify when the rate is first allowed to adjust", paragraphs: [
        "An adjustable-rate mortgage can start with a rate that is held for an initial period. Later resets can change the rate and the payment. Enter property price and the down payment used to determine the starting principal. Provide the loan length in months, the initial rate and how many payments occur before the first adjustment. Enter the months between subsequent adjustments, which may differ from the initial period.",
        "Choose a signed change in percentage points to model at each reset. The rate rises with a positive entry and falls with a negative one, subject to the entered limits. Also enter maximum first and later changes and the absolute floor and ceiling. Convert contract limits to the units the fields request. An absolute ceiling of 10.5% and a lifetime change limit of five percentage points imply the same upper rate only if the starting-rate basis is 5.5%."
      ] },
      { heading: "Reset the payment over the remaining term and balance", paragraphs: [
        "The starting payment uses the standard monthly fixed-payment calculation on the original principal. At a reset, limit the modeled signed change by the appropriate change cap. Apply the absolute floor and ceiling to get the adjusted rate. Recalculate principal and interest on the balance outstanding just before that month, using the months still remaining. Each month's interest is charged at the current annual rate divided by 1,200.",
        "For a short illustration, finance $1,200 for two months at an initial rate of zero. Let the fixed period cover the first month, so the first payment is $600. Suppose the modeled rate increase at the second month is three percentage points and the first change limit is two. With an absolute ceiling high enough for that change, the rate becomes 2%. Interest on the $600 balance is $1 for that month, so the final payment is $601."
      ] },
      { heading: "Compare payment scenarios rather than forecasting the index", paragraphs: [
        "Many ARM contracts reset based on a market index plus a margin. They can specify timing, rounding and caps, and some contain features such as minimum rates or unused rate increases carried forward. This calculator follows the entered scenario change at each reset. It does not retrieve a current index or predict its future level. Test changes appropriate to the risk you want to review. If your contract calculates the new payment differently, use its disclosure schedule.",
        "Compare the first modeled payment, the highest modeled payment and the interest over the full term. A lower starting payment can be followed by higher installments if rates rise. The amortization table uses only principal and interest, leaving taxes, insurance, mortgage insurance and escrow adjustments outside the result. Keep those separate amounts in the monthly budget when deciding whether there is room for a new payment after a reset."
      ] },
    ],
    questions: [
      { question: "Can I model a rate that declines over time?", answer: "Enter a negative change per reset. The limited decrease is still subject to the entered floor, so the model cannot fall below the stated minimum." },
      { question: "What if the fixed period lasts for the full term?", answer: "There are no modeled adjustments. The schedule behaves as a fixed-rate loan for the entered length." },
      { question: "What does a zero-month introductory period do?", answer: "The first adjustment applies before the first modeled payment. Verify that this represents the particular scenario you intend to test." },
    ],
    sources: [{ name: "CFPB explanation of adjustable mortgage rate caps", url: "https://www.consumerfinance.gov/ask-cfpb/what-are-rate-caps-with-an-adjustable-rate-mortgage-arm-and-how-do-they-work-en-1951/" }],
  },
};
