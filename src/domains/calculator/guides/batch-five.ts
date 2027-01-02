import type { CalculatorGuide } from "./types";

export const batchFiveGuides: Record<string, CalculatorGuide> = {
  "home-loan-calculator": {
    description: "Estimate a fixed-rate home loan payment and amortization, with property tax, insurance and association dues shown separately.",
    disclaimer: "Use your loan estimate, insurance quote and property records before making a financial commitment. The modeled payment and ownership expenses can differ from a lender's figures.",
    sections: [
      { heading: "Turn the purchase price into a loan amount", paragraphs: [
        "Start with the price of the property and the cash that will be applied to the purchase. Enter the cash contribution as a dollar amount or as a percentage of the property price. For example, typing twenty in the percentage mode means one fifth of the property price. Enter the fixed annual interest rate and the loan term. Pick a term that matches the offer, even if you plan to sell sooner, because the scheduled payment will reflect the full repayment period.",
        "Open the carrying-cost inputs if you have estimates for annual property tax, annual homeowners insurance or monthly association dues. Enter only the portions you expect to pay for the property you are evaluating. Check whether the property has more than one association. Ask which charges the lender would collect in escrow and which the household will pay directly. The combined monthly result budgets these costs together even though the money may go to different parties."
      ] },
      { heading: "Use the fixed-rate annuity formula", paragraphs: [
        "The amount borrowed equals price minus the down payment. Express the contract's annual interest rate in percent and divide it by 1,200 for the monthly rate. Use the number of monthly payments as the term. For a positive rate, the monthly principal and interest payment is the amount borrowed times the monthly rate divided by one minus the discount factor for the final month. At zero interest, divide principal by the number of payments. Divide annual property tax and insurance by 12 and add the monthly association dues to find the budgeted monthly total.",
        "Suppose a property costs $125,000 and you put $25,000 down. A 30-year term at a 4% interest rate finances $100,000 and produces $477.42 in monthly principal and interest. This matches the rounded mortgage example published by the CFPB. Enter annual tax of $1,200, annual insurance of $600 and dues of $25 per month. These add $100, $50 and $25 per month, so the estimate becomes $652.42 per month."
      ] },
      { heading: "Read the amortization schedule and compare quotes", paragraphs: [
        "Each monthly amortization row uses the balance at the start of the month to calculate interest. The remainder of the scheduled payment reduces principal. Early payments can contain more interest because the balance is high. The annual view groups the same payment rows by loan year. It helps show how much principal would remain before a planned sale or refinance. Escrowed tax and insurance have no role in paying down that balance.",
        "Purchasing the property typically requires more cash than the down payment, such as inspection fees, settlement items or initial escrow deposits. The model holds the entered annual costs steady and omits any mortgage insurance, changes to local taxes, repairs and future association assessments. Ask whether the tax projection reflects a recent assessment or a reassessment after sale. Compare estimates at the same interest rate, term and loan amount to isolate changes in carrying costs."
      ] },
    ],
    questions: [
      { question: "Does a percentage down payment use the asking price or the loan?", answer: "The percentage applies to the entered property price. Use the intended transaction price and check what the lender uses when it evaluates the loan-to-value ratio." },
      { question: "Where do I put points and closing costs?", answer: "Keep them in your separate cash-to-close estimate. The calculator shows repayments and the specified ongoing costs over the loan term." },
      { question: "What if I pay the full price in cash?", answer: "Enter a down payment equal to the price. The loan payment is zero. Entered property tax, insurance and dues can still apply." },
    ],
    sources: [{ name: "CFPB explanation of mortgage payments", url: "https://www.consumerfinance.gov/ask-cfpb/how-do-mortgage-lenders-calculate-monthly-payments-en-1965/" }],
  },
  "auto-loan-calculator": {
    description: "Compare car loan payments with a down payment, trade equity, rebates, tax and dealer fees using a fixed monthly schedule.",
    disclaimer: "Compare the calculation with the dealer's itemized sale price and your lender's disclosure. The tool uses your entered tax assumptions.",
    sections: [
      { heading: "Reconcile the transaction before comparing monthly payments", paragraphs: [
        "Auto loan offers often start with the price of the car, but the amount borrowed also reflects the rest of the transaction. Add the cash paid at closing and the trade-in allowance. If the vehicle you are trading still has a lien, ask the lender for a payoff figure as of the expected date and enter it separately. Cash incentives are entered once and reduce what you need to finance. Ask the dealer to itemize rebates separately from negotiated discounts already reflected in the car price.",
        "Input the annual interest rate and term in months. In the advanced inputs, record the tax percentage and whether the trade-in allowance may reduce the taxable amount. Fees belong in the title and registration field or the other dealer fees field according to the quote. Select whether tax and fees are financed or paid at closing. A quote can require some fees upfront, so check that the model matches the structure before using the result in a comparison."
      ] },
      { heading: "Follow the loan calculation from the dealer's figures", paragraphs: [
        "Start with the vehicle price and subtract the down payment, rebate and net trade-in equity. Net equity is the trade-in allowance minus the amount owed. When a payoff is larger than the trade allowance, the negative equity adds to the financing calculation. Apply the entered tax rate to the selected taxable base. Add tax and fees to principal if financed. Divide the annual interest rate by 1,200 and use the standard fixed-payment annuity formula with the entered number of months. A zero rate divides principal into equal installments.",
        "Consider a $20,000 car with $2,000 down, an allowance of $3,000 and $4,000 still owed on the trade. Enter a $500 rebate, a 5% tax rate on the full vehicle price and $500 in total fees. The trade has negative equity of $1,000 and the tax is $1,000. When you finance tax and fees, the principal is $20,000. With a zero rate and 40 equal payments, the payment is $500. Pay the tax and fees upfront instead and principal falls to $18,500, or $462.50 per month."
      ] },
      { heading: "Distinguish the lender balance and the cash you spend", paragraphs: [
        "Cash outlay includes the down payment, repayments and charges that you pay yourself at closing. It can account for a previous lien because the lender advances money to settle it. The trade allowance itself is an asset value given to the seller. If you compare using cash or a trade as the deposit, capture the value of that asset in your own comparison. Use the amortization schedule to see how quickly the lender balance falls.",
        "A larger down payment can help reduce interest, and extending the term can reduce the payment while increasing interest expense. Look at the principal on the disclosure when comparing quotes that include different vehicle add-ons. The calculator models equal monthly periods. Payment dates, daily interest, APR treatment of fees and early payoff policies can change actual payments and charges."
      ] },
    ],
    questions: [
      { question: "Should I enter a rebate in the down payment field?", answer: "Use the rebate field for incentives and the down payment field for your own cash. If the written price already reflects a discount, leave that discount out of both fields." },
      { question: "How can I tell whether a trade-in credit affects sales tax?", answer: "Check the tax basis with the seller or the tax authority where you register the vehicle. Use the full-price basis when the transaction receives no trade-in deduction." },
      { question: "Can I use the monthly quote to infer how much I borrowed?", answer: "Compare the lender's itemized amount financed using the same term and contract rate. Payments with different fees or timing can look similar even when the principal differs." },
    ],
    sources: [{ name: "CFPB explanation of auto loan amortization", url: "https://www.consumerfinance.gov/ask-cfpb/what-is-amortization-and-how-could-it-affect-my-auto-loan-en-771/" }],
  },
  "biweekly-mortgage-calculator": {
    description: "Compare normal monthly mortgage principal and interest with half payments every 14 days and optional extra principal.",
    disclaimer: "Confirm your servicer's posting rules, fees and payment schedule before changing how you pay a mortgage.",
    sections: [
      { heading: "Identify the two schedules being compared", paragraphs: [
        "A half payment every two weeks occurs 26 times across 364 days, which is the equivalent of paying thirteen monthly installments over that period. Two half payments per calendar month would add up to twelve monthly installments each year. The schedules can look similar on a household budget while producing different repayment totals. Before entering figures, check the mortgage's remaining principal and remaining months and verify whether the loan has a fixed rate.",
        "Enter the amount outstanding and the interest rate used for principal and interest. Use the remaining term for a new comparison of an existing mortgage, and cross-check the formula's monthly result with your payment notice. If you have already paid ahead, the reconstructed payment may differ from the amount originally set by your lender. Enter any additional principal you plan to add to each 14-day installment. Keep reserves for escrow, dues and servicing fees separate."
      ] },
      { heading: "Apply interest and stop when the principal is repaid", paragraphs: [
        "The monthly schedule uses the standard fixed-rate annuity formula and a rate of one twelfth of the annual rate. Its installment is halved for the 14-day scenario, then extra principal is added if entered. Interest in the 14-day scenario is the balance times the annual rate times 14 divided by 365. Each payment first covers that period's interest and applies the remainder to principal. A final installment stops at the remaining principal plus interest. The modeled time uses elapsed days divided by 365.",
        "For a $12,000 balance at zero interest over two years, the monthly payment is $500 and there are 24 installments. The basic 14-day installment is $250, so 48 payments retire the balance after 672 days, around 1.84 years. If you add $50 to each half payment, $300 every 14 days clears the debt after 40 payments, or 560 days. The schedules all charge zero interest in this example. The earlier finish reflects extra payments alone."
      ] },
      { heading: "Compare the model with the way your servicer posts payments", paragraphs: [
        "A servicer can hold an incomplete payment in a suspense account until a full payment arrives. A payment program may send funds to the loan in a different rhythm from the way it draws them from your bank. This calculator assumes each half payment is posted on its modeled date. If your servicer posts monthly, ask how it applies amounts beyond the required installment. The calendar and interest basis in your agreement govern the actual balance.",
        "Some people compare a 14-day program with continuing monthly payments and sending extra principal when their budget permits. To weigh those choices, account for program fees, the dates funds leave your bank and any principal instructions your servicer requires. The modeled interest difference focuses on principal and interest. Paying the loan off early does not cancel property taxes, homeowners insurance or similar obligations that may have previously been collected with the mortgage payment."
      ] },
    ],
    questions: [
      { question: "Is paying twice per month the same as paying every 14 days?", answer: "Twice a month gives 24 installments over twelve calendar months. Every 14 days gives 26 installments in a span of 364 days." },
      { question: "Should I halve my full mortgage bill?", answer: "Use the modeled principal and interest portion for this comparison. Confirm what the servicer wants collected for taxes and insurance before making a real payment." },
      { question: "How does an additional principal payment change the next bill?", answer: "The model retains the regular installment and reduces the time needed to repay. Contracts may allow a separate recast procedure if you want to change the required installment." },
    ],
    sources: [{ name: "CFPB mortgage terms and biweekly payments", url: "https://www.consumerfinance.gov/consumer-tools/mortgages/answers/key-terms/" }],
  },
  "sale-leaseback-value-calculator": {
    description: "Compare holding an asset with selling and leasing it back using sale proceeds, lease costs, avoided ownership costs and the terminal asset value.",
    disclaimer: "This compares unlevered cash flows. Have your advisers evaluate sale recognition, income taxes, financing and the lease contract before acting on the estimate.",
    sections: [
      { heading: "Value a sale and leaseback against holding the asset", paragraphs: [
        "Selling an operating property and leasing it back can free cash while allowing the seller to keep using the property. The cash received is only the first step in a comparison. Future rent, the ownership costs that would disappear and the value of the asset that the seller gives up all matter. The calculator combines those cash flows in today's dollars against the alternative of retaining the property over the same number of years.",
        "Enter the gross sale price and seller's transaction costs paid at closing. Put the first year's full lease cost in the rent field and enter any annual escalation quoted in the agreement. Enter the ownership expense the seller would avoid, after checking which obligations the lease shifts back to the tenant. At the end of the comparison, enter what the asset could be worth net of selling costs if it were held and sold. Choose an annual discount rate for valuing payments across years."
      ] },
      { heading: "Build the cash-flow timeline from closing to the last year", paragraphs: [
        "Cash at closing is sale proceeds less transaction costs. Discount each year's rent and avoided ownership expense by dividing the amount by one plus the discount rate raised to that year. Keep avoided costs level in the model. The first rent escalation goes into year two. Deduct the discounted terminal asset value because that amount would remain with the owner under the hold scenario. A higher present value for selling and leasing means that its entered cash flows are more favorable at the chosen rate.",
        "An asset sells for $1,000,000 with $20,000 of seller costs. Assume $80,000 annual rent, $20,000 of ownership costs avoided annually and $900,000 of net value retained after two years if the seller holds. At a 10% discount rate, the immediate proceeds are $980,000. Subtract $60,000 divided by 1.10 at the first year-end and $960,000 divided by 1.10 squared at the second. The result, $132,066.12, is the modeled net present value of selling and leasing versus holding."
      ] },
      { heading: "Keep comparable costs in the two cases", paragraphs: [
        "An owner can still pay insurance, repairs, tax or operating charges under some leases. Identify the difference between what you pay as owner and what you pay as tenant, then enter only the costs avoided or move the incremental tenant costs into the lease figure. Check whether the offer includes tenant improvement allowances, early termination payments or renewal options. An agreement with several irregular changes in cash flow needs its own dated cash-flow model.",
        "The model evaluates the asset before financing. A company that needs to retire existing debt at closing or uses sale proceeds for another project may need a separate funding analysis. The choice of discount rate already puts a value on timing, so adding an assumed reinvestment return as a second benefit risks counting that effect twice. Financial reporting under IFRS 16 or another standard uses rules for recognizing a sale and measuring lease liabilities. An accountant should review that treatment separately from the cash comparison."
      ] },
    ],
    questions: [
      { question: "When does the model place annual payments?", answer: "Recurring costs occur at each year-end. Closing proceeds are immediate and the terminal asset value belongs at the final year-end. For rent paid upfront, move the timing in a separate cash-flow schedule." },
      { question: "What if I expect the property to appreciate?", answer: "Use an estimated net sale value for the year you selected as the end of the comparison. It can be above or below the original sale price." },
      { question: "What does a zero discount rate show?", answer: "It sums the cash flows in their stated dollar amounts. This can help reconcile the inputs before using a rate for a time-value comparison." },
    ],
    sources: [
      { name: "OpenStax Principles of Finance, net present value", url: "https://openstax.org/books/principles-finance/pages/16-2-net-present-value-npv-method" },
      { name: "IFRS Interpretations Committee sale and leaseback discussion, June 2020", url: "https://www.ifrs.org/content/dam/ifrs/supporting-implementation/agenda-decisions/2020/ifrs16-sale-and-leaseback-with-variable-payments-june-20.pdf#page=1" },
    ],
  },
  "gymnastics-difficulty-score-calculator": {
    description: "Reconcile a gymnastics difficulty score from recognized element values, credited requirements and bonuses, with optional execution and neutral deductions.",
    sections: [
      { heading: "Reconcile scores from an already evaluated routine", paragraphs: [
        "The difficulty score in an artistic gymnastics routine includes the values of the elements that actually count, plus credited requirements and bonuses where applicable. Start with a judged breakdown or a planned count prepared using the relevant apparatus rules. Enter each counting element's numerical value, separated by a comma, and record the separate points awarded for composition or element groups and for connections or other bonuses.",
        "Choose the FIG women's or men's artistic mode for a non-vault routine under the 2025–2028 Code of Points. The modes accept up to eight already selected element values. The selection is an input since it can involve repetition, apparatus-specific composition and the dismount. Use manual mode to total a score breakdown provided under another competition ruleset. Before entering a neutral deduction, check whether the execution value you received is already net of execution deductions and whether the deduction is shown separately."
      ] },
      { heading: "Add difficulty components and apply neutral deductions once", paragraphs: [
        "The calculation adds the entered element values, awarded requirements and awarded bonuses to give a difficulty total. If you enable the combined score, it adds execution and subtracts separate neutral deductions. For example, the FIG women's Code of Points presents a difficulty calculation with three C, three D and two E elements. Enter three values of 0.30, three of 0.40 and two of 0.50. They contribute 3.10 points. With 2.00 awarded for requirements and 0.60 awarded for connections, the difficulty score is 5.70.",
        "Continue the example with an execution score of 9.00 and a separately assessed 0.10 neutral deduction. The calculator shows 14.60 for the combined score. If you only have a planned D-score, switch off the combined result. It will then show the difficulty figure with no assumptions about presentation, landing or neutral penalties. Use the exact values from your score sheet, including any increments beyond two decimal places that the event publishes."
      ] },
      { heading: "Separate credited difficulty from performance lists", paragraphs: [
        "A list of elements a gymnast attempted differs from the list evaluated for credit. A repeated element can be invalid for difficulty even when attempted successfully, and a variation can receive another value based on what the judges recognize. Some apparatus balance different categories of skill, and a dismount can affect which eight elements count. Copy the credited list when checking an official score. If you are planning a routine, use the apparatus section and the edition applicable to the event to choose the values before using this form.",
        "Vault follows apparatus-specific scoring rules. Likewise, a domestic, junior or compulsory program can have its own requirements, caps or scoring scales. Check the published meet rules before comparing scores across competitions. The calculator handles the arithmetic of score components already determined by the appropriate panel. An apparent difference from a published score may come from a neutral deduction assessed after the initial display or from scores posted at different levels of precision."
      ] },
    ],
    questions: [
      { question: "Should I deduct a fall from the execution score again?", answer: "Use the execution score after any execution deductions. Put only deductions applied independently to the final score in the separate neutral field." },
      { question: "Which values go in the bonus field?", answer: "Use credited connection value and other difficulty bonuses separately awarded under the event's rules. Leave the field at zero if the judged breakdown awards no bonus." },
      { question: "Can I enter the names of skills instead?", answer: "Enter recognized point values. Skill names alone can leave ambiguity about the code entry, apparatus, execution and whether the element is eligible to count." },
    ],
    sources: [
      { name: "FIG Women's Artistic Gymnastics Code of Points, 2025–2028", url: "https://www.gymnastics.sport/publicdir/rules/files/en_1.1%20-%20WAG%20COP%202025-2028.pdf" },
      { name: "FIG Men's Artistic Gymnastics Code of Points, 2025–2028", url: "https://www.gymnastics.sport/publicdir/rules/files/en_1.1%20-%20MAG%20Code%20of%20Points%202025-2028.pdf" },
    ],
  },
  "car-registration-fee-calculator": {
    description: "Add a quoted base registration charge, plate and title fees, local charges and a value-based amount calculated from your official assessment.",
    disclaimer: "Use the relevant motor vehicle agency and tax authority's published assessment and rate for your vehicle and transaction date.",
    sections: [
      { heading: "Start from the correct registration notice", paragraphs: [
        "Registration charges can combine a flat fee with amounts determined by the type of vehicle or transaction. Re-registering a vehicle you already own calls for a different set of inputs from obtaining a title and new plates at purchase. Collect an itemized estimate first. The calculator totals a flat-rate schedule with a single optional value-based charge from numbers you supply. Its starting numbers form a hypothetical example, so replace them with the amounts from your notice.",
        "Put the agency's assessed amount in the value field if the charge is based on value. The assessed amount may differ from the dealer price or a vehicle valuation obtained privately. Enter the applicable value tax as a percentage. If a charge is a fixed amount, enter it in the relevant fee field. Enter title and plate charges only when the transaction includes them, and use the advanced inputs for a published local flat charge or an already calculated late fee."
      ] },
      { heading: "Check each amount before calculating a total", paragraphs: [
        "The value-based charge equals the assessed amount times the percentage expressed as a fraction, rounded to the nearest cent. Add the base fee, plate charge, title charge, local amount and late charge. If the agency computes a value tax using several rates, caps or tiers, use its assessed tax and include it as a separate flat amount. Leave the value rate at zero in that case so that the same charge appears once in the arithmetic.",
        "For a hypothetical notice with an assessment of $25,000 and a 1.5% rate, the value-based charge is $375. Add a base registration fee of $50, a plate fee of $25 and a title fee of $15. With zero local or late charges, the total is $465. If a local line of $12 and an official late charge of $8 both apply, the new total is $485. This illustrates the formula independently of any agency's effective fees."
      ] },
      { heading: "Use each agency's applicability and billing date", paragraphs: [
        "A transaction may include transfer charges, emissions testing, inspection, weight fees, surcharges tied to a fuel type or a replacement document. Ask whether those are included in the base amount or should be carried as separate costs. The applicable date can also matter when an agency changes fees during the year. Save a dated copy of the notice or estimate with your calculation, and verify whether an amount covers one year or a longer registration period.",
        "Keep sales tax on the purchase, dealer paperwork charges and government registration charges itemized in your quote. When a seller collects several amounts at closing, compare the labels on the official schedule with the seller's lines to avoid double-counting. If you need to review the bill for a deduction or reimbursement, retain the source breakdown. A calculator total provides less evidence about a specific charge than a receipt identifying the governing assessment."
      ] },
    ],
    questions: [
      { question: "What if my jurisdiction uses no value-based registration charge?", answer: "Enter zero for the value tax rate. The remaining fields add the flat fees on the notice. Enter zero for assessed value if the notice has none." },
      { question: "What changes for an ordinary renewal?", answer: "Use the fees on the renewal notice. Enter zero for any title or plate line absent from that notice, and keep any renewal surcharges counted once." },
      { question: "Can I estimate a future late charge by leaving it blank?", answer: "Enter the charge established by the agency as of the relevant payment date, or enter zero when it does not apply. This calculator does not model the agency's penalty schedule." },
    ],
  },
  "plan529-calculator": {
    description: "Estimate 529 education savings at enrollment, a funding gap and the monthly deposits for a target based on your cost and return assumptions.",
    disclaimer: "Investment returns and education bills can vary. This model provides neither a tax calculation nor a determination of which distributions qualify. Check federal and state rules and your plan documents.",
    sections: [
      { heading: "Build an enrollment target from savings and costs", paragraphs: [
        "A 529 education savings account can accumulate contributions before a beneficiary enrolls. This calculator projects the balance before the first year of school and compares it with estimated nominal education expenses. Enter the balance already saved, the planned monthly deposit and the whole years to enrollment. Enter an assumed nominal annual investment return, after the fees you expect to bear. Use a separate rate for changes in education costs.",
        "Base the annual cost on a program or plausible mix of programs you are considering. Decide whether the savings account is meant to pay a share of a bill or the entire bill. For example, you might estimate two years at a community college and two years at a university with different costs. That situation needs separate expense projections before interpreting a single average. Separate costs you expect to be paid from other sources if you plan to fund them elsewhere."
      ] },
      { heading: "Follow the contributions and tuition assumptions separately", paragraphs: [
        "The calculator compounds existing assets monthly at the entered nominal return divided by twelve. Each contribution goes in at the end of the month and earns returns in subsequent months. For the savings target, each year of school starts with a current cost increased by the entered annual cost change through that academic year. The estimate sums those nominal bills, assuming zero investment earnings during school. The amount to save each month is the remaining target after projected growth on existing savings divided by the value at enrollment from one dollar contributed each month.",
        "Assume $2,000 already saved, $100 monthly deposits, two years to school, and a zero investment return. The balance grows to $4,400 after 24 deposits. If the annual cost today is $2,000 and rises 10% per year, three modeled bills are $2,420, $2,662 and $2,928.20. They total $8,010.20, a gap of $3,610.20. To have the full amount ready at enrollment, monthly deposits would need to be $250.43, rounded up to the cent."
      ] },
      { heading: "Treat return and cost rates as scenario inputs", paragraphs: [
        "Run the same cost estimate with several plausible net returns. A negative assumption models a steady loss and can show how much of the plan depends on investment performance. Real returns arrive unevenly and the timing of a loss can matter. Avoid equating a high historical return with a promise from the plan, and update the starting value using an account statement as enrollment approaches.",
        "Keep the eligible-expense decision separate from the savings forecast. The IRS describes 529 programs as qualified tuition programs and explains how qualifying expenses and distributions are treated. Your state may provide its own incentives or use different rules. Review which expenses qualify in the year you pay them and coordinate them with any other education tax benefits. If enrollment has already started, the current modeled gap is more useful than a required monthly deposit for a saving window that has already ended."
      ] },
    ],
    questions: [
      { question: "What does zero years until enrollment do?", answer: "The existing balance is used unchanged. If that amount falls short of the cost target, the calculator identifies funding needed at enrollment rather than dividing it by zero months." },
      { question: "Should I enter the amount after scholarships?", answer: "Use the expenses you want to fund from savings. If a grant covers part of the expected bill, record that assumption and check any coordination rules before requesting a distribution." },
      { question: "How should I account for an annual account fee?", answer: "Use a nominal return assumption net of recurring fees for this model. Check whether your plan applies a separate flat charge that should be held outside the projected balance." },
    ],
    sources: [{ name: "IRS Topic 313, qualified tuition programs", url: "https://www.irs.gov/taxtopics/tc313" }],
  },
  "bike-loan-calculator": {
    description: "Estimate motorcycle loan payments and cash outlay with gear, registration charges, trade payoff, tax basis and cash or financed fees.",
    disclaimer: "Verify the contract rate, deal structure, eligibility of financed gear and tax treatment with the dealer and lender before committing to a loan.",
    sections: [
      { heading: "Itemize the motorcycle, gear and trade allowance", paragraphs: [
        "A motorcycle deal can include gear, accessories and installation in addition to the price of the bike. Use the quoted motorcycle price for the main field and enter the accessories that are part of the financing scenario separately. If you plan to buy gear independently, keep it in your riding budget instead. Put in the amount of cash you will actually pay at purchase and enter both the trade allowance and the remaining lien if you have a motorcycle to trade.",
        "Enter the fixed annual interest rate and a term in months. Use the title and registration field for the quoted fees. Enter a sales tax percentage for your transaction and choose the trade allowance deduction only when the transaction permits it. The model taxes the entered gear along with the motorcycle. If equipment on the quote receives different tax treatment, calculate that tax separately and reconcile the total with the written contract before comparing financing."
      ] },
      { heading: "Work out how the principal changes", paragraphs: [
        "Add bike price and financed gear. Subtract the cash down payment and net equity in the trade. Net equity is trade allowance less the amount required to pay off the previous lien. A trade that is worth less than its outstanding balance adds the difference to the model. Include the tax and title charges when financing them. Divide the nominal annual interest rate by 1,200 to get the monthly rate, then use the fixed-payment annuity formula. With zero interest, the principal is simply shared across all payment months.",
        "Take a motorcycle at $9,000 with $800 of financed gear. Put $1,000 down and enter a $2,000 trade with a $2,800 lien payoff. The negative equity adds $800. For this illustration, use 5% on the full $9,800 price and $210 in title fees. Financing the $490 tax and $210 fees brings principal to $10,300. At zero interest over 50 months, that is $206 per month. Paying those taxes and fees upfront reduces principal to $9,600, giving a $192 monthly payment with $1,700 due at purchase."
      ] },
      { heading: "Check the outlay along with the maintenance budget", paragraphs: [
        "Gear can add interest expense when you put it in the loan. Spend time comparing the amount financed, interest over the full term and cash required at purchase. An allowance for a trade can reduce cash payments, but it also brings the value of the old motorcycle into the deal. A higher allowance may come with a higher negotiated price. Compare complete line items to separate those figures.",
        "The schedule tracks principal and interest month by month, with a yearly view of the same payments. The amount left after a particular year helps when estimating the lien you would settle if you sold the bike early. The model excludes insurance, fuel, maintenance, registration renewals and storage. Put those in a separate ownership budget. A lender using daily interest or a different first payment date can produce a slightly different payoff than the equal-period illustration."
      ] },
    ],
    questions: [
      { question: "Can I enter protective gear in the calculator?", answer: "Include the part sold and financed in the motorcycle contract. Keep cash purchases from another seller outside the loan estimate and add them to your total budget separately." },
      { question: "Why is tax calculated before I subtract my down payment?", answer: "The down payment changes how much principal you borrow. The modeled tax base is the price and accessories, adjusted only by the selected trade-in deduction." },
      { question: "Where do I enter the value of a paid-off trade?", answer: "Enter the offered trade allowance and set the amount owed to zero. In that case the entire allowance reduces the modeled balance." },
    ],
    sources: [{ name: "CFPB explanation of installment loan amortization", url: "https://www.consumerfinance.gov/ask-cfpb/what-is-amortization-and-how-could-it-affect-my-auto-loan-en-771/" }],
  },
  "boat-loan-calculator": {
    description: "Estimate fixed-rate boat payments and cash outlay using price, down payment, a trade allowance, entered tax and financed fees.",
    disclaimer: "Use the lender and dealer's written terms for purchase decisions. Check the actual tax base and what purchases and fees the lender can finance.",
    sections: [
      { heading: "Use a price basis that matches the sale agreement", paragraphs: [
        "A boat quote can cover a hull alone, or it can include an engine, a trailer and dealer-installed equipment. Enter the amount the lender and dealer treat as the price in the same contract. Add the cash you intend to put down and any trade-in allowance available as equity toward the purchase. This estimate assumes the entered trade is free of liens. If an old lender has to be paid, reconcile that obligation separately with the new dealer before evaluating the price or principal.",
        "Enter the annual interest rate and the repayment term in whole years. Open Advanced Options for the tax rate and the fees you will finance. Select the trade allowance deduction only if the tax authority permits it. If the trailer or separate equipment is taxed differently, use the official itemized quote to reconcile the expected tax. A lending quote may include processing or documentation fees with different treatment for disclosures and financing."
      ] },
      { heading: "Calculate principal and the equal monthly payment", paragraphs: [
        "Add the modeled sales tax and dealer or registration fees to the purchase price, then subtract cash down and the credited trade allowance. The result is principal borrowed. With interest, multiply that principal by the monthly rate and divide by one minus the discount factor for the final payment. The number of installments is the entered years times twelve. At zero interest, divide the principal by that installment count. The cash outlay includes your down payment and all loan repayments.",
        "A $24,000 boat with $5,000 down and a $4,000 trade has a balance before fees and tax of $15,000. In a hypothetical case with 5% tax on the full boat price and $600 of fees, the tax is $1,200 and the amount financed is $16,800. At zero interest over five years the payment is $280, and cash outlay is $21,800. If the same quote qualifies for the trade deduction on the tax base, the taxable amount is $20,000 and the modeled monthly payment falls to $276.67."
      ] },
      { heading: "Compare the loan alongside seasonal expenses", paragraphs: [
        "The summary separates principal and interest. When evaluating a boat you may keep for only a few seasons, request a balance projection or payoff schedule from the lender with actual payment dates. Loans with a balloon payment or a variable rate require a different schedule. Understand how the payment would fit in the months the boat is stored as well as during the season when you expect to use it.",
        "A cost comparison often needs items beyond the installment, such as a survey, storage, winterization, berth fees, insurance, repairs, winter hauling and registration renewals. Track them separately so the loan estimate stays comparable across offers. The trade has economic value even though the cash outlay shown excludes that delivered asset. If comparing a trade with a private sale, consider the costs and timing of receiving funds and whether either path changes the tax basis."
      ] },
    ],
    questions: [
      { question: "What if the boat, motor and trailer are financed together?", answer: "Enter the price of the package on the agreement. If taxable and financed amounts differ, reconcile the dealer's itemized figures before using the estimate to compare offers." },
      { question: "Does putting down more cash reduce tax in this calculation?", answer: "The calculator applies tax to the selected price basis. Increasing cash down reduces what is financed while the modeled tax stays the same." },
      { question: "Can I use the tool to model a full cash purchase?", answer: "For a cash purchase, set the down payment to the entire amount due after any trade credit, tax and fees. The monthly loan payment then becomes zero." },
    ],
    sources: [{ name: "CFPB explanation of fixed monthly amortization", url: "https://www.consumerfinance.gov/ask-cfpb/what-is-amortization-and-how-could-it-affect-my-auto-loan-en-771/" }],
  },
};
