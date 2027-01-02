import type { CalculatorGuide } from "./types";

export const batchTwelveGuides: Record<string, CalculatorGuide> = {
  "asset-coverage-ratio-calculator": {
    description: "Calculate tangible asset coverage for debt after removing intangible assets and current liabilities other than short-term debt.",
    disclaimer: "Check the accounting basis and the exact covenant language. Book-value coverage is not a forecast of recoveries or a determination of financing eligibility.",
    sections: [
      { heading: "Align the reporting date and definition of debt", paragraphs: [
        "The asset coverage ratio compares selected tangible assets net of non-debt current liabilities with debt outstanding. It is one way to describe how much book asset value remains after the current liabilities that are already outside the debt denominator. Start with a balance sheet and its debt breakdown from the same reporting date. Total debt must include the same short-term debt that you identify separately as part of current liabilities.",
        "Enter total assets and the carrying amount of intangible assets included in them. Enter current liabilities in their entirety, then enter the part of current liabilities classified as current or short-term debt. Check for the portion of long-term debt coming due within the next year. Depending on the report or covenant, that amount may appear in current liabilities and still belong in total debt. Use a consistent source for all of these entries."
      ] },
      { heading: "Remove intangibles and avoid counting short-term debt twice", paragraphs: [
        "Subtract intangible assets from total assets to get tangible assets. Subtract short-term debt from current liabilities to isolate the non-debt current amounts in this convention. Deduct that non-debt figure from tangible assets. Divide by total debt, including the short-term part. The reported multiple compares the adjusted asset amount with debt. If there is no debt, the numerator remains meaningful as an amount but division does not give a coverage multiple.",
        "For a company with $10 million in assets and $1.5 million of intangibles, tangible assets are $8.5 million. If current liabilities are $2 million and $500,000 is short-term debt, non-debt current liabilities are $1.5 million. The adjusted asset figure is $7 million. If total debt including the short-term portion is $3 million, the ratio is about 2.3333 times. A value smaller than zero is possible if those non-debt obligations exceed tangible assets."
      ] },
      { heading: "Interpret book values with the appropriate limits", paragraphs: [
        "Book value does not say what creditors could recover after costs in a forced sale. Specialized plant, inventory and receivables can have realizable values different from the amounts shown in the accounts. A lien can also give one creditor priority over assets that appear in the overall figure. Review the maturity terms and any collateral schedules before using an asset coverage number to discuss recovery or debt capacity.",
        "A lender may set a minimum ratio and prescribe valuation adjustments, asset exclusions or which liabilities to include. Industry-wide rules of thumb do not establish what a particular credit agreement requires. Compute the ratio with the relevant definition and retain the underlying reconciliation. For internal reviews, compare periods on the same basis and explain significant changes, such as new borrowing, changes to asset valuations or a shift of debt from long-term to current classification."
      ] },
    ],
    questions: [
      { question: "Why is short-term debt subtracted from current liabilities?", answer: "It remains in total debt. Subtracting it from current liabilities before adjusting assets avoids counting the same debt both above and below the division." },
      { question: "Where do goodwill and similar assets go?", answer: "Include intangible balances that are part of total assets in the separate intangible field when those balances are excluded under the coverage definition." },
      { question: "Is an asset coverage ratio the same as a liquidity measure?", answer: "Asset coverage compares carrying values with debt, while liquidity concerns the funds available to meet obligations when due. A cash forecast and maturity schedule are better suited to assessing whether payments can be met on a particular date." },
    ],
    sources: [{ name: "AccountingTools asset coverage ratio definition", url: "https://www.accountingtools.com/articles/asset-coverage-ratio-definition-and-usage.html" }],
  },
  "buy-down-calculator": {
    description: "Estimate borrower payments and subsidy funding for a temporary 1–0, 2–1 or 3–2–1 mortgage buydown.",
    disclaimer: "A temporary buydown is governed by the loan and buydown agreements. Confirm funding, payment amounts and eligibility with the lender.",
    sections: [
      { heading: "Distinguish a temporary subsidy from a permanent note rate", paragraphs: [
        "A temporary mortgage buydown can have a separate account that covers part of the regular payment in the first years. The loan still has a fixed note rate, and the scheduled amount to the lender is based on that rate. The borrower pays a reduced portion according to the temporary schedule. This tool estimates both the borrower portions and the total funding needed to cover the differences for the chosen program.",
        "Enter loan principal, the fixed note rate and the original term in years. Choose 1–0 for a one-point reduction in the first year, 2–1 for reductions of two and one points respectively in the first two years, or 3–2–1 for three temporary years. Choose the program that matches the written quote. A mortgage permanently repriced by paying points uses a different calculation and should be modeled with its actual note rate and fees."
      ] },
      { heading: "Compute each temporary payment at its scenario rate", paragraphs: [
        "Calculate the standard principal-and-interest payment using the original loan amount, full term and note rate. For each reduced year, calculate a payment using the same original amount and term at the note rate less the specified percentage points. The difference between full payment and temporary borrower payment is the monthly amount covered by the subsidy. Multiply each year's monthly difference by twelve and add the years before the regular borrower payment resumes.",
        "Take a $300,000 mortgage at 6% with a 30-year term and a 2–1 arrangement. The standard model payment is approximately $1,798.65. At the first year's 4% equivalent rate, the borrower amount is $1,432.25. At 5% in year two, it is $1,610.46. The difference is about $366.41 and $188.19 per month in the two respective years. Using unrounded payments for the scenario gives a funding estimate of $6,655.11."
      ] },
      { heading: "Budget for the payment after the funding ends", paragraphs: [
        "A temporary reduction changes the borrower's initial cash payments. It does not change the fixed rate used for the mortgage's underlying amortization. Compare the regular principal and interest payment with your expected budget after the subsidy is exhausted. Escrow for tax and insurance can also change independently, and those amounts are outside the temporary payment figures shown here. Ask for the full payment breakdown from the lender before committing.",
        "Determine who supplies the buydown funds and whether the provider's credits could be used in a different way. A seller contribution, for example, may be subject to loan program requirements or have another permitted use. If the loan is refinanced or repaid before the temporary arrangement ends, check the agreement for treatment of unused funds. Use the financing disclosure and closing documents to match any differences in timing or cent rounding."
      ] },
    ],
    questions: [
      { question: "Do taxes and insurance also drop during the buydown?", answer: "The calculation models principal and interest only. Check escrow and other charges separately when estimating the total monthly bill." },
      { question: "Why does the tool reject a note rate below the first reduction?", answer: "The simple schedule is limited to non-negative equivalent rates. A nonstandard structure needs the payments written in the agreement." },
      { question: "Who contributes the subsidy?", answer: "That depends on the transaction. Confirm the contributor, funding method and unused balance terms in the buydown agreement. Check whether the amount comes out of a capped seller credit or is shown as a distinct contribution." },
    ],
    sources: [{ name: "Fannie Mae temporary buydown guidance, edition dated August 7, 2024", url: "https://selling-guide.fanniemae.com/sel/b2-1.4-04/temporary-interest-rate-buydowns" }],
  },
  "gross-income-calculator": {
    description: "Convert gross pay from an hourly, daily, weekly, biweekly, semimonthly, monthly or annual basis.",
    disclaimer: "This calculator annualizes gross compensation. It does not determine overtime, tax withholding, employment entitlements or take-home pay.",
    sections: [
      { heading: "Choose the pay period used in the offer or statement", paragraphs: [
        "Gross income is pay before employee taxes and deductions. You can estimate annual gross income from an hourly wage, a daily rate, a weekly amount or several common salary periods. Start by identifying how the stated amount is quoted, then choose the matching input mode. A biweekly amount applies to two paid weeks. A semimonthly amount normally applies to one of two pay periods in each calendar month.",
        "When the offer quotes an hourly or daily rate, enter the paid working schedule as well. Specify paid hours per week for an hourly wage or paid days per week for a daily rate. Enter the paid weeks the annual scenario actually covers. For a contract that gives a weekly amount or every-two-weeks amount, only the paid week count is needed. For a monthly, semimonthly or annual input, the calculator uses the selected calendar count instead."
      ] },
      { heading: "Annualize the amount, then spread it over the comparison periods", paragraphs: [
        "For hourly pay, multiply hourly pay by paid weekly hours and paid weeks. For daily pay, use paid days per week and paid weeks instead. Multiply a weekly rate by paid weeks, or multiply a two-week amount by paid weeks divided by two. A semimonthly quote has 24 periods a year and a monthly one has 12. Entering an annual amount uses it directly. The output also divides annual income into average monthly, semimonthly and 26-payment equivalents.",
        "A worker earning $35 an hour for 40 paid hours per week and 52 paid weeks models gross annual income of $72,800. The calendar-month average is $6,066.67. In a separate example, someone paid $3,000 semimonthly has annual gross of $72,000, because the year contains 24 scheduled amounts. Do not multiply the semimonthly rate by 26 to compare it with a biweekly offer."
      ] },
      { heading: "Keep irregular work and payroll rules separate", paragraphs: [
        "For an hourly role with variable hours, compute a representative total over the actual scheduled period or run separate high and low cases. Overtime pay, shift premiums, commissions, bonuses and paid or unpaid leave may change gross compensation. Add those explicitly using the applicable terms rather than assuming the calculator applies statutory or contract rules. A seasonal job can have fewer paid weeks than a full calendar year.",
        "The 26-payment figure describes an equivalent amount per payment over a modeled year. The actual payroll calendar can make individual payments land in different months, and an unusual year can have a different count. Use the employer's calendar when predicting bank deposits. To evaluate net pay, reconcile employer deductions and amounts withheld separately. Comparing one gross figure with another net figure obscures what changed in compensation."
      ] },
    ],
    questions: [
      { question: "Do unpaid vacation weeks go in the paid week count?", answer: "Use weeks covered by the stated compensation. If a week is unpaid under the planned schedule, exclude it from the paid weeks used to annualize the amount." },
      { question: "Can I estimate a full year from one bonus check?", answer: "Treat regular wages and one-time bonuses separately. Annualizing an exceptional pay period can greatly overstate recurring compensation. For a budget, use the base-pay result and add each anticipated bonus on the expected payment date." },
      { question: "Can I compare an hourly and annual offer with this tool?", answer: "Compare an hourly offer and a salary by converting both to annual gross pay in separate runs, including only the work hours and other amounts you expect to be paid." },
    ],
  },
  "housing-ratio-calculator": {
    description: "Calculate housing costs as a percentage of monthly gross income, using annual or monthly income and a user-selected target.",
    disclaimer: "Use your lender's definition or your own documented budget target. The calculator does not establish underwriting eligibility or payment affordability.",
    sections: [
      { heading: "Use income and housing expenses from comparable periods", paragraphs: [
        "A housing ratio expresses selected monthly housing costs as a share of gross monthly income. It can be used to check one part of a mortgage quote or build a housing budget. Choose annual or monthly gross income, and include only the eligible income you expect to use for the comparison. The tool divides annual income by 12. For variable income, verify what period and source a lender would consider stable.",
        "Enter principal and interest, property taxes, homeowner insurance, association charges and mortgage insurance as monthly values. If the quoted monthly total already includes tax and insurance, separate out the principal-and-interest portion before typing those amounts again. For a yearly tax bill, divide by 12 for a uniform planning estimate. Set a comparison ratio suitable for your analysis or quote, rather than treating the default example as an approval rule."
      ] },
      { heading: "Sum the costs and compare them with monthly gross income", paragraphs: [
        "Add all included monthly housing charges, then divide by monthly gross income and multiply by 100. Multiply monthly gross income by your comparison ratio as a decimal to determine the housing amount at that ratio. Subtract your entered costs from that amount to obtain the remaining headroom, which can be negative if the costs exceed the target. The dollar figure after housing uses gross income and does not represent take-home pay.",
        "For $120,000 of gross income per year, monthly gross income is $10,000. Enter $2,200 principal and interest, $400 tax, $150 homeowner insurance, $200 association dues and zero mortgage insurance. The monthly total is $2,950 and the ratio is 29.5%. If your example comparison ratio is 28%, the corresponding target is $2,800 monthly. The displayed headroom is negative $150. Entering $10,000 in monthly mode gives the same result."
      ] },
      { heading: "Distinguish housing costs from the rest of a household budget", paragraphs: [
        "A loan program may compare all required debt payments with gross income as well. Car loans, student loans and other monthly obligations are outside this housing ratio. Maintenance, repairs, utilities and other expenses also matter for affordability even when not part of a lender's housing ratio. Use take-home income, savings goals and other household obligations in a separate cash budget before committing to a mortgage.",
        "Association dues and property taxes may change after purchase. An escrow deposit or a fee paid once at closing should not be added to a recurring monthly field as if it would repeat every month. Examine the details of the lender's estimate and any separate dues notices. Run a second scenario with expected increases if future payment levels could affect your decision, and retain the dates and assumptions for each set of figures."
      ] },
    ],
    questions: [
      { question: "Should I enter net income?", answer: "The housing ratio here uses gross income before taxes and deductions. Use net income for a separate cash-flow budget." },
      { question: "Does the target apply equally to every mortgage?", answer: "The housing ratio calculator compares your costs with the threshold you enter for that mortgage scenario. Lenders and loan programs may use different measures and consider factors beyond the ratio." },
      { question: "What if my tax and insurance are paid outside the mortgage?", answer: "Include them once as monthly-equivalent costs if they are part of the housing measure you want to check. For managing cash, also set aside enough to meet their separate due dates, which may not coincide with the monthly loan payment." },
    ],
    sources: [{ name: "CFPB definition of debt-to-income ratio", url: "https://www.consumerfinance.gov/ask-cfpb/what-is-a-debt-to-income-ratio-en-1791/" }],
  },
  "net-income-calculator": {
    description: "Estimate net pay by subtracting documented annual payroll tax amounts and employee deductions from gross pay.",
    disclaimer: "Enter amounts from payroll records or a consistent scenario. This calculator does not determine tax liability, withholding or statutory benefit limits.",
    sections: [
      { heading: "Gather gross pay and actual withholding figures", paragraphs: [
        "Net pay is what remains after taxes and employee deductions from gross pay. Enter the annual gross amount first, then enter annual dollar amounts for the applicable withholding categories. Use figures from the same payroll period or annualization basis. If you are modeling an offer, obtain the amounts from a payroll estimate or your own documented assumptions. This tool subtracts the amounts you supply without applying a tax bracket or assuming a statutory payroll rate.",
        "Separate federal, state and local withholding from employee payroll taxes. Put employee medical and retirement deductions in their own fields and include any other amounts withheld only once. Use employee amounts, rather than a total that combines your contribution and the employer's share. A monthly insurance deduction should be multiplied by the matching number of months, while a per-paycheck contribution should be multiplied by the appropriate number of checks."
      ] },
      { heading: "Reconcile the totals against a consistent gross amount", paragraphs: [
        "Add each category of entered taxes and separately add the entered other deductions. Subtract both totals from gross pay. Divide the annual result by twelve for a calendar-month average and by 26 for a biweekly comparison. The tax share shown divides entered tax withholding by gross pay. An annual gross of zero gives no meaningful percentage, while the dollar reconciliation can still show the effect of any deductions typed into the scenario.",
        "Suppose gross pay is $75,000 and the annual tax amounts entered are $9,000 federal, $3,000 state, zero local and $5,000 in employee payroll taxes. They total $17,000. Assume $1,800 health deductions and $3,750 retirement contributions, with no other deductions. Net pay is $52,450 for the scenario. That averages about $4,370.83 monthly or $2,017.31 when divided across 26 payments."
      ] },
      { heading: "Check how payroll handles pretax items and irregular pay", paragraphs: [
        "A pretax employee contribution can reduce taxable wages for some taxes without reducing each withholding base in the same way. The calculator starts from gross pay and expects the corresponding tax amounts after the payroll system has applied its rules. If you begin from a net taxable-wages field instead, subtracting the same contribution again can double-count it. Review which gross figure is used before entering any amounts.",
        "Withholding is money collected through payroll and is not necessarily the final tax owed. Bonuses, a job change and filing circumstances can affect final liability or actual payments. Annualized deductions can overstate or understate a paycheck when benefits or withholding change midyear. A negative net result shows that the entered deductions exceed gross pay. Check the units, signs and period before interpreting such a scenario as a payroll outcome."
      ] },
    ],
    questions: [
      { question: "What if a deduction appears on each paycheck?", answer: "Annualize it according to how many times it is actually withheld. Semi-monthly and biweekly deduction counts are different." },
      { question: "Does this tell me how much federal tax I owe?", answer: "It uses the amount you enter and does not estimate final tax. Review applicable official guidance or an appropriate withholding estimator for a tax calculation." },
      { question: "Can I use last year's figures to model this year?", answer: "Use them as an explicit scenario, and update them if income, benefits, payroll deductions, or withholding assumptions changed. A benefit enrollment change or a contribution that ends after reaching a limit can shift the timing even when annual gross pay remains stable." },
    ],
    sources: [{ name: "IRS information on tax withholding", url: "https://www.irs.gov/payments/tax-withholding" }],
  },
  "total-car-cost-per-mile-calculator": {
    description: "Calculate annual vehicle economic and operating cost per mile using fuel, interest, value change and entered expenses.",
    disclaimer: "Use documented costs and a consistent estimate of lost vehicle value. This measure does not determine a tax deduction or reimbursement rate.",
    sections: [
      { heading: "Build the annual cost basis for the mileage you enter", paragraphs: [
        "Cost per mile spreads the specified year of vehicle ownership across the miles driven. Enter the total mileage for that year and the fuel economy achieved over comparable use. Use a price per US gallon and input the annual insurance, maintenance and other running expenses on the same basis. If the year included several different fuel prices, a weighted average based on quantities can better reflect that period than one posted price.",
        "Enter the annual decrease in vehicle value between the start and end of your comparison. You can use documented valuations or a clearly stated assumption. If the vehicle increased in value, enter a negative loss. Then enter the interest paid during the year, using the lender's records or a related loan amortization schedule. The calculator counts the loss of asset value and the cost of borrowing separately, so do not replace interest with the entire loan payment."
      ] },
      { heading: "Convert mileage to fuel cost and then find cost per mile", paragraphs: [
        "Divide miles traveled by miles per gallon for the estimated gallons consumed. Multiply by the fuel price per gallon. Add fuel, annual value loss, loan interest, insurance, maintenance and other ownership charges. Divide the sum by annual mileage. With zero miles the model still totals the ownership expenses, but a per-mile rate is undefined because there are no miles over which to allocate them.",
        "For an example with 15,000 miles, 25 miles per gallon and fuel at $3.50, the vehicle uses 600 gallons costing $2,100. Add $4,500 of annual value loss, $1,200 of interest, $1,200 insurance, $800 maintenance and $200 other charges. Total annual cost is $10,000. Dividing by 15,000 miles gives about $0.67 per mile. The underlying estimate uses the unrounded ratio before display."
      ] },
      { heading: "Compare similar mileage, costs and definitions", paragraphs: [
        "Some costs are fixed for a year, while others depend on travel. A driver with fewer miles may spend less on fuel but have a higher total cost per mile because insurance and value changes are spread across less driving. A high-mileage scenario might also change maintenance and resale value, not just gallons. Update all the assumptions connected to the projected mileage if you want a meaningful ownership comparison.",
        "A cost-per-mile estimate for an owned car differs from the additional cost of one trip. An incremental trip generally changes fuel and may change service wear, while the existing insurance premium might remain unchanged. A tax deduction or employer reimbursement rate can use a prescribed rate or a different expense definition. Verify the requirements for that separate purpose with the applicable authority and keep receipts or mileage logs when needed."
      ] },
    ],
    questions: [
      { question: "Should I enter all my payments under loan interest?", answer: "Enter only the financing interest attributable to the period for which you calculate cost per mile. Including repayment of principal alongside the change in vehicle value would mix cash flow with an ownership cost measure." },
      { question: "Can I use litres and kilometres directly?", answer: "Convert distance, fuel economy and price to the stated US-gallon and mile basis before calculating. Mixing fuel units distorts both gallons and cost." },
      { question: "How can I compare annual mileage scenarios?", answer: "Run each scenario separately, changing ownership and operating assumptions when they actually change. Record the mileage and expense assumptions alongside the result. More driving can affect tire replacement dates and expected resale value in addition to fuel use." },
    ],
  },
  "miles-per-gallon-calculator-advanced": {
    description: "Calculate fuel economy from trip miles or odometer readings and show fuel cost, metric consumption and a theoretical tank range.",
    sections: [
      { heading: "Measure miles and gallons over the same interval", paragraphs: [
        "Miles per gallon relates the distance covered by a vehicle to the amount of fuel consumed. Choose the trip distance mode if you have a trip counter or know the measured miles. Choose the odometer mode if you have readings before and after the trip. In either case, use US gallons for fuel. Enter the corresponding fuel price if you want to estimate the cost for that interval, and enter tank capacity only if a theoretical range is useful.",
        "A practical measurement is to fill the tank, record the odometer or reset the trip counter, then drive and fill again to a comparable level. Use the gallons added during the second fill as an estimate of fuel used during the interval. A partial fill that leaves a different tank level can make the result unrepresentative. Use matching fill methods and aggregate several intervals if a single fuel purchase gives too much measurement noise."
      ] },
      { heading: "Calculate the two fuel-economy conventions correctly", paragraphs: [
        "The odometer mode subtracts the initial miles from the final miles. Divide the distance by gallons consumed for miles per US gallon. To express consumption in litres per 100 kilometres, multiply the gallons by 3.785411784 and the miles by 1.609344. Then divide litres by kilometres and multiply by 100. Fuel cost is gallons times price per gallon. Cost per mile divides the fuel cost by distance for the measured interval.",
        "Suppose you travel 300 miles and use 12 US gallons. Your measured efficiency is 25 miles per gallon. Fuel at $3.50 per gallon costs $42 total, or $0.14 per mile. The equivalent metric consumption is about 9.409 litres per 100 kilometres. With a 16-US-gallon tank, multiplying capacity by 25 gives a theoretical range of 400 miles at the same rate. That figure does not reserve any fuel for a safety margin."
      ] },
      { heading: "Interpret changes in fuel economy and theoretical range", paragraphs: [
        "Driving conditions affect fuel use. A mix of urban starts, cold weather, idling and highway driving may produce a different number from a trip with steady speeds. When combining trips, add miles and gallons separately before dividing. A simple average of individual MPG readings can give a different answer because each interval can use a different amount of fuel. Keep receipts and odometer readings if you want to compare fuel spending over time.",
        "Tank capacity indicated in documentation can differ from the amount available before you plan to refuel. Reserve levels, gradients and future driving conditions affect usable range. Plan refueling from the available fuel and observed conditions rather than assuming the theoretical full-tank distance is guaranteed. The per-mile figure here covers fuel alone. For broader cost comparisons, include insurance, maintenance, financing expense and changes in vehicle value separately."
      ] },
    ],
    questions: [
      { question: "Why does a zero-distance interval have no cost per mile?", answer: "Fuel can be consumed while idling, but dividing its cost by zero miles is undefined. The calculator can still show fuel cost and zero MPG for the measured interval." },
      { question: "Can I use imperial gallons?", answer: "Convert them to US gallons first. The units differ, so the same numerical amount in imperial gallons will not produce the matching US MPG." },
      { question: "How should I handle a negative odometer difference?", answer: "Verify the observation order or enter the actual trip distance. The form does not infer a rollover or substitute a positive distance." },
    ],
    sources: [{ name: "U.S. Department of Energy and EPA guidance on calculating MPG", url: "https://fueleconomy.gov/mpg/MPG.do?action=calcMPG" }],
  },
};
