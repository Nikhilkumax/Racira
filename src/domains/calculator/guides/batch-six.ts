import type { CalculatorGuide } from "./types";

export const batchSixGuides: Record<string, CalculatorGuide> = {
  "home-loan-emi-calculator-india": {
    description: "Calculate a home loan EMI in Indian rupees with a term in years or months and a reducing-balance repayment schedule.",
    disclaimer: "Use the sanction letter and repayment schedule to confirm the applicable rate, dates, charges and how the lender handles rate resets.",
    sections: [
      { heading: "Enter the amount you expect to borrow in rupees", paragraphs: [
        "An equated monthly instalment is a regular payment that covers interest for a month and reduces your loan principal. This calculator estimates the instalment, overall interest and annual repayment schedule for financing expressed in Indian rupees. It works for a loan with a fixed rate or for a snapshot in which the current rate is assumed to remain in effect. Results in lakh or crore are compact display units. Enter the underlying amount in rupees.",
        "Use the amount actually financed after the property deposit and any closing expenses paid in cash. If the sanction amount includes costs beyond the purchase price, check the amount the lender plans to disburse. Enter the annual rate as a percentage and choose the term unit before entering the tenure. Twenty years and twenty months are different commitments. The conversion must produce a whole number of instalments. For example, a 2.5-year term gives 30 months."
      ] },
      { heading: "Follow the balance through 24 instalments", paragraphs: [
        "Divide the annual percentage rate used for interest by 1,200 to obtain the monthly decimal rate. For principal P, monthly rate r and n payments, the EMI equals P times r divided by one minus the reciprocal of one plus r raised to the number of payments. If the rate is zero, principal is divided evenly among the payments. In the monthly schedule, interest is the opening balance times r. The rest of the instalment reduces the balance.",
        "Enter ₹120,000 at an annual contract rate of 12% with 24 months of tenure. The monthly rate is 0.01. Substituting those values into the fixed-payment formula gives about ₹5,648.82 per month. Interest in the first month is ₹1,200, leaving about ₹4,448.82 of principal paid. Across the term the modeled interest is approximately ₹15,571.60. Entering two years in place of 24 months gives the same result."
      ] },
      { heading: "Use the annual balances to plan for rate changes", paragraphs: [
        "Look at the outstanding balance at the end of each year to see where you might be if the lender revises a floating rate. Re-enter that remaining principal with the new rate and remaining term to estimate a revised EMI. Some agreements use a different approach by changing the remaining tenure instead of the monthly amount. Your statements and the lender's reset notice describe which adjustment is being made.",
        "A loan released in stages for a property under construction may accrue interest before regular instalments start. This calculator begins with a fully drawn balance and a first payment one month later. It also leaves out processing fees, ancillary insurance, penalties and charges triggered by prepayment. Keep those amounts in a separate worksheet when comparing lender proposals, and distinguish the monthly scheduled EMI from the total cash needed at settlement."
      ] },
    ],
    questions: [
      { question: "Do I enter fifty for a loan of ₹50 lakh?", answer: "Enter 5000000 rupees. A lakh is 100,000 rupees. The result may use a compact lakh display for large totals." },
      { question: "Can I use this on the balance of an existing mortgage?", answer: "To estimate EMIs on an existing mortgage, enter the remaining principal and the rate and term you want to model. Confirm the balance on the date your revised schedule would begin." },
      { question: "Why can the total differ from multiplying the displayed EMI?", answer: "The schedule uses the calculated payment before display rounding and adjusts the final payment to the remaining balance. A lender may also round individual periods to its currency precision." },
    ],
  },
  "commercial-loan-calculator": {
    description: "Estimate commercial property debt service, DSCR, LTV and the additional balloon balance for a fixed-rate loan.",
    disclaimer: "Use this model for underwriting scenarios. Verify the lender's definitions, qualifying income, reserves and payment terms before relying on the results.",
    sections: [
      { heading: "Distinguish amortization from the contract maturity", paragraphs: [
        "A commercial loan can set its payment using one horizon while requiring repayment on an earlier date. Enter the period over which the payment would amortize the principal and the contract term over which those payments are actually due. If the term is shorter, the calculator reports the remaining balance immediately after the final regular payment. That amount is additional to the scheduled payment covering the last month.",
        "Enter the contract interest rate, financed principal and property valuation. Open the additional inputs for the quoted maturity and annual net operating income. Use estimated operating income for the same property and period as the debt service. An underwriting team can apply its own conventions for vacancies, capital reserves or management expenses, so obtain the lender's stated basis when you need to match its coverage calculation."
      ] },
      { heading: "Calculate payment, coverage and the remaining principal", paragraphs: [
        "Divide the annual rate by 1,200 for the monthly decimal rate. The regular fixed payment is principal times that rate divided by one minus the discount factor for the final amortization month. At zero interest, spread the loan across all amortization months. Multiply the regular payment by twelve for an annualized debt-service amount. Debt service coverage ratio is net operating income divided by that annualized figure. Loan-to-value is the loan amount divided by the property valuation.",
        "Consider a property valued at $1.2 million with a $600,000 loan. Use a ten-year amortization, a five-year maturity, zero interest and $90,000 of annual net operating income. The payment is $5,000 per month and annual debt service is $60,000. Coverage is 1.50, and loan-to-value is 50%. After sixty $5,000 payments, $300,000 of principal remains as the additional balloon. Interest over the term is zero in this simplified example."
      ] },
      { heading: "Prepare for cash needs at maturity", paragraphs: [
        "The coverage ratio shown uses recurring payments. A property can cover those payments and still lack the cash to meet a balloon. If the loan terms call for both amounts on the maturity date, add the final regular payment to the displayed remaining principal. A refinance can expose a borrower to changes in interest rates, lending criteria and property valuation. Consider the resulting cash needs separately when modeling renewal or sale. A lender's estimate of net proceeds from refinancing should be compared with the full amount due after fees and closing adjustments.",
        "An annual debt-service figure based on a full year can differ from payments actually made in the first or last calendar year. Stub periods, daily interest, origination fees, interest-only phases and variable rates can all change the contract schedule. The model uses equal months and a single fixed rate. It also assumes net operating income remains at the entered amount for the coverage snapshot. Compare projected and stressed income scenarios with consistent expense assumptions."
      ] },
    ],
    questions: [
      { question: "What happens when maturity equals amortization?", answer: "The scheduled payments repay the entire balance and the additional balloon is zero, subject to the modeled final-payment adjustment." },
      { question: "Should I subtract the mortgage payment from net operating income?", answer: "Use operating income before debt service for this ratio. The calculator divides that figure by the payment-derived debt service separately." },
      { question: "Can I enter negative net operating income?", answer: "Negative property operating income produces a negative debt service coverage ratio, showing that the property is running an operating loss before paying the loan." },
    ],
    sources: [{ name: "CFPB explanation of balloon payments", url: "https://www.consumerfinance.gov/ask-cfpb/what-is-a-balloon-payment-when-is-one-allowed-en-104/" }],
  },
  "education-loan-calculator": {
    description: "Estimate education borrowing, simple interest during a grace period and payments after interest is paid or added at repayment.",
    disclaimer: "Use your loan agreement and current servicer disclosures for accrual, capitalization, subsidy and repayment terms. This is a single-disbursement financial projection.",
    sections: [
      { heading: "Find the amount left after savings and aid", paragraphs: [
        "Start with education spending you expect to finance. For one modeled disbursement, enter tuition, living expenses and other costs for the same period. Enter scholarships and grants separately from personal savings. These amounts reduce the gap you plan to cover with borrowing. If aid and cash cover the full expense, the modeled loan is zero. A real program may restrict eligible expenses or make payments in stages over multiple academic periods.",
        "Enter the annual interest rate, months before regular repayment and the repayment term. Choose whether the simple interest during the grace period is paid as it accrues or added to principal at the start of repayment. This is a scenario choice. Subsidies and rules about capitalizing interest vary by agreement and loan program. Use the zero-grace setting to see a schedule that begins without an initial accrual period."
      ] },
      { heading: "Compare the same loan with and without capitalized interest", paragraphs: [
        "The model multiplies the net amount borrowed by the annual rate divided by 1,200 and by the entered number of grace months. If you pay that interest during the grace period, regular repayment begins with the original amount borrowed. If you capitalize it, the regular schedule starts with the original amount plus that interest, rounded to the cent. The resulting balance is repaid using a fixed monthly annuity formula, or by equal principal installments when the interest rate is zero.",
        "Take $15,000 in net eligible school and living expenses before $3,000 of grants and savings. That leaves $12,000 borrowed. At 12% for six grace months, simple interest is $720. Over 24 repayment months, paying that interest during grace leaves monthly repayment of approximately $564.88. If instead $720 is added at repayment, principal rises to $12,720 and the modeled payment rises to $598.77. Both estimates use the same annual rate and repayment term."
      ] },
      { heading: "Check timing before comparing interest totals", paragraphs: [
        "Your servicer may accrue interest on the balance each day. Disbursing half the loan at the beginning of the year and the rest later can create less interest than the model, which assumes the full amount is outstanding from the beginning. A shorter or longer count of days in a payment period can also affect interest. For a more detailed projection, use the actual disbursement and payment dates and the contractual day-count basis.",
        "When interest is capitalized, it becomes part of the amount that accrues interest after repayment starts. It still counts as an interest cost over the life of the model. If a subsidy pays it or if the contract keeps it in a separate non-interest-bearing balance, the cash flows differ. Compare the balance, rate and treatment of accrued interest with the official notice. The calculator models a level payment and leaves out income-based payment resets, repayment assistance and forgiveness."
      ] },
    ],
    questions: [
      { question: "Does a grace period mean interest is always waived?", answer: "The treatment depends on the loan. Some loan programs subsidize interest for certain periods. Check the effective terms for your disbursement." },
      { question: "What if I have two loans at different rates?", answer: "Model them separately using their balances, dates and terms. Add projected payments only for the months those payments actually overlap." },
      { question: "What should I enter if repayment begins immediately?", answer: "Use zero grace months. Both choices for handling grace interest then give the same payment because no starting interest accrues." },
    ],
    sources: [{ name: "Federal Student Aid on subsidized and unsubsidized loans", url: "https://studentaid.gov/articles/subsidized-vs-unsubsidized-loans/" }],
  },
  "rv-loan-calculator": {
    description: "Calculate an RV loan with a trade payoff, optional tax credit and the choice to pay or finance tax and fees.",
    disclaimer: "Confirm the allowed trade credit, fees, financing rate and documents with the lender, dealer and applicable taxing authority.",
    sections: [
      { heading: "Itemize the purchase and the trade", paragraphs: [
        "Use the selling price of the RV and the cash you plan to contribute when you close the purchase. If trading a vehicle, record the dealer's allowance and the amount required to clear its lien. The dealer may quote an allowance without accounting for the outstanding loan on the trade. Find the latest payoff statement and make sure the model's trade amount and the lien are both entered rather than collapsing them into a single guess.",
        "Enter the annual interest rate and term in whole years. Use the additional inputs for the quoted title, registration and dealer charges. Enter the sales tax rate applicable to the transaction and choose whether an eligible trade allowance reduces the tax base. Then indicate whether you will finance taxes and fees or pay them upfront. These switches affect different parts of the calculation, so check both against the purchase worksheet."
      ] },
      { heading: "Trace principal from price to monthly payment", paragraphs: [
        "Subtract cash down and the net equity of the trade from the RV price. The net equity is the trade allowance less the lien payoff. If the payoff is larger, the resulting negative equity increases the financed amount. The tax basis is either the full price or the price less the qualifying allowance, floored at zero. Add the modeled tax and other fees to loan principal when financed. Repayment follows the standard fixed monthly annuity formula. A zero interest rate simply divides the principal by the number of payments.",
        "For an RV costing $36,000, use $6,000 down, a $5,000 trade offer and a $7,000 payoff on the trade. The trade contributes $2,000 of negative equity. Apply a hypothetical 5% tax to the full price and add $200 of fees. The loan is $34,000 when financing the tax and fees. At zero interest over five years, this gives $566.67 monthly. If you pay the same $2,000 of fees and tax at purchase, principal drops to $32,000 and the payment to $533.33."
      ] },
      { heading: "Consider the vehicle budget after financing", paragraphs: [
        "RVs can have expenses tied to how and where they are used. A buyer who stores a motorhome off season may face a different total cash need from someone who travels throughout the year. Set aside storage, insurance, maintenance, registration renewals and similar charges separately from the dealer and lender figures modeled here. The loan schedule shows the balance remaining after a period of payments and can help estimate what must be cleared before selling.",
        "Distinguish cash outlay from the total economic cost of a trade. The allowance may reduce the money changing hands while still representing an asset you give to the seller. An extension of the repayment term also changes the timing and amount of interest. Compare offers using comparable prices, fees and interest assumptions. When a lender computes daily interest or adds a balloon, obtain the actual payment schedule from the lender."
      ] },
    ],
    questions: [
      { question: "Should I enter a dealer's APR as the interest rate?", answer: "Use the contract rate if APR includes financing charges in addition to interest. The modeled instalment uses only the periodic interest rate and principal." },
      { question: "What if I have no loan remaining on my trade?", answer: "Enter zero for the payoff and put the full quoted allowance in the trade field. Then verify the separate tax-credit setting." },
      { question: "Do financed fees increase the taxes in this model?", answer: "Taxes are based on the modeled purchase price and trade-credit selection. Ask the dealer for an itemized tax base if the agreement taxes particular fees as well." },
    ],
  },
  "payment-calculator": {
    description: "Estimate fixed payments and total interest by weekly, biweekly, monthly, quarterly or yearly repayment frequency.",
    disclaimer: "Use the payment interval and interest conventions in your contract. This model uses equal periods and excludes separate finance charges.",
    sections: [
      { heading: "Pick a payment frequency and a compatible term", paragraphs: [
        "A fixed instalment pays the interest due for its period and a portion of principal. This calculator compares level payments made weekly, every two weeks, monthly, quarterly or annually. Enter a starting principal, a quoted annual interest rate and a term in years. Choose the payment frequency specified for the scenario and use a term that produces a whole number of payments. For example, half a year works with monthly repayment and gives six payments.",
        "Use the amount you owe at the start of the schedule. Include financed charges in principal if they are part of the loan balance. Enter the annual nominal rate as a percentage. The periodic rate is calculated by dividing the annual rate by payments per year. A lender can quote a different compounding basis from the payment interval. If it does, translate the rate to the contractual period basis first or use the lender's actual schedule."
      ] },
      { heading: "Use equal payments to retire principal and interest", paragraphs: [
        "Multiply years by payments per year to get the number of instalments. Divide the annual rate by 100 and by payments per year to get the rate for each instalment period. The repeating amount equals principal times that periodic rate divided by one minus the final-period discount factor. When the rate is zero, the regular payment is principal divided by total payments. Each row uses the opening balance for interest, then subtracts the principal portion.",
        "At 12% for a single annual payment on $1,200, the balance grows by $144 and the payment equals $1,344. At the same rate with quarterly payment over a year, each quarter uses 3% and the principal is paid in four installments, so the periodic payment and total interest both change. For a zero-rate comparison on $5,200 over one year, weekly means 52 payments of $100 while quarterly means four payments of $1,300. Both repay $5,200 in the model."
      ] },
      { heading: "Compare modeled interest on a consistent basis", paragraphs: [
        "The effective annual rate describes what the periodic rate would compound to across a full year if interest were reinvested or left to compound. This is distinct from total interest actually paid on an amortizing loan, since the principal normally declines. If you compare an annual schedule with weekly payments, consider how often principal declines and how changing the period rate affects each payment. The tool reports these figures separately.",
        "A year's worth of scheduled payments multiplies one payment by the frequency. If the loan ends mid-year, the actual final year's expense corresponds to the remaining payments. Use the per-payment view to reconcile payments and balances, or group by loan year for a budget. Calendar differences, irregular first payments, changes in rates and finance charges are outside this model. An annual payment also gives a different cash-flow burden from small weekly debits even if their totals look similar."
      ] },
    ],
    questions: [
      { question: "Is every two weeks the same as twice a month?", answer: "The loan schedule counts 26 payments per modeled year for a two-week frequency. Twice per month usually produces 24. Pick the frequency used by the actual loan before comparing totals." },
      { question: "Why is the final payment different on a schedule?", answer: "The last payment is capped at remaining principal plus the period's interest. This keeps numerical rounding from leaving a negative balance." },
      { question: "Can I enter an extra amount each month here?", answer: "This calculator uses equal scheduled instalments. A separate amortization scenario with extra principal is suited to modeling accelerated repayment." },
    ],
  },
  "amortization-calculator": {
    description: "Build a monthly or annual amortization schedule and compare required payments with accelerated payoff from extra principal.",
    disclaimer: "This equal-month model estimates repayment. Check payment application, extra-payment instructions and payoff quotes with the lender.",
    sections: [
      { heading: "See what each payment does to the balance", paragraphs: [
        "A loan amortization schedule records interest charged, principal repaid and the remaining balance. The move from one row to the next lets you reconcile the original amount borrowed with the balance at a later date. Use the tool to compare the contractual schedule with a scenario where an extra amount is applied to principal every month. The scheduled payment stays the same while the last payment date can change.",
        "Enter the opening balance and an annual fixed interest rate. Enter the loan's original or remaining term, depending on whether you are building a schedule for a new loan or modeling an existing debt. For an existing loan, compare the required payment to your statement first. If the account was amortized under different terms, the modeled schedule may use a different monthly amount. Enter zero for extra payment when you only want the baseline."
      ] },
      { heading: "Use the payment formula and then apply extra principal", paragraphs: [
        "The monthly payment divides principal times the monthly rate by one minus the final-month discount factor. The monthly rate is the annual percentage divided by 1,200. At zero, divide principal by the number of monthly periods. Accrued interest is the opening balance times the monthly rate. After paying interest, the rest of the scheduled payment plus extra principal reduces the loan balance. Once the remaining balance plus current interest is less than the planned payment, only that final amount is due in the model.",
        "Enter $1,200, a 0% interest rate and one year. The required payment is $100 a month, so the baseline has 12 payments. Add $50 of extra principal each month and eight payments of $150 clear the balance. The tool reports an earlier payoff of four months and no interest savings because no interest was charged. For an interest-bearing loan, the extra payment reduces future interest by lowering the opening balance used in later calculations."
      ] },
      { heading: "Use monthly detail for payments and yearly totals for planning", paragraphs: [
        "The annual view combines the underlying schedule rows by loan year, including a partial final year when the loan finishes early. The year-end balance is taken from the last payment in that group. Annual totals do not imply that interest was computed once a year. Switch to the monthly table if you need the balance used to calculate a particular interest charge or the amount used for the last payment.",
        "Before sending extra money, check whether the lender applies it to principal or treats it as an advance of the next bill. The model assumes a direct, same-period reduction of principal. Daily simple-interest loans, late charges and adjustments to the first or last payment can all change the lender's actual numbers. For a sale or refinance, request a payoff amount effective on the actual settlement date and compare that figure with this planning schedule."
      ] },
    ],
    questions: [
      { question: "Should I put escrow in the extra payment field?", answer: "Use only the additional cash applied to principal. Escrow deposits and other charges can be paid with the loan bill without reducing the outstanding principal." },
      { question: "Will the required payment automatically go down?", answer: "The scheduled payment remains the same in this scenario. Paying extra principal normally changes the balance and payoff date. A lender must confirm any recast or adjusted payment." },
      { question: "What if the extra amount exceeds the outstanding debt?", answer: "The last payment is capped at what remains due, including the period's interest. Later scheduled rows are omitted." },
    ],
  },
  "apr-calculator": {
    description: "Estimate nominal APR for an equal-month installment loan by treating prepaid finance charges as reductions in amount financed.",
    disclaimer: "This calculation models a regular closed-end scenario. Confirm applicable finance charges and the disclosed APR using the transaction documents and current rules.",
    sections: [
      { heading: "Compare net proceeds and the payment stream", paragraphs: [
        "An annual percentage rate can account for financing charges that change the relationship between the amount a borrower receives and the installments they owe. Enter the gross loan balance used to compute payments, the annual contract interest percentage and the term in months. Enter prepaid finance charges separately, using the amounts that should reduce amount financed in the calculation you are checking.",
        "The model assumes one advance at the beginning and equal payments at the end of successive months. It computes the scheduled payment from gross balance, then computes APR from net proceeds and those payments. Charges paid separately can still be prepaid finance charges if the applicable rules require it. Look at the itemized disclosure for the charge categories. Entering the same fee in more than one field will overstate the cost and change the interest-rate comparison."
      ] },
      { heading: "Solve for the monthly discount rate", paragraphs: [
        "The fixed-payment formula uses the contract rate divided by 1,200 and the number of monthly payments. That payment stays the same when a prepaid fee changes net proceeds. To find the modeled APR, solve for the monthly discount rate at which the present value of all payments equals net proceeds. Multiply that monthly rate by twelve and express it as a percentage. The regular monthly convention follows the actuarial approach described in Regulation Z Appendix J.",
        "For a simple one-month example, enter a $1,050 loan, zero contract interest and a $50 prepaid financing fee. The single payment equals $1,050. Net proceeds are $1,000. The monthly discount rate is 5%, since discounting $1,050 by a factor of 1.05 gives $1,000. Multiplying 5% by twelve produces a modeled APR of 60%. The total financing charge in this example is $50, and none of it is charged through the contract interest rate."
      ] },
      { heading: "Use the disclosure when other charges or dates matter", paragraphs: [
        "APR is useful for comparing the cost of borrowing on an annual basis. The amount you pay in dollars still depends on the term and timing of payments. Compare the term, total financing charges and the cash due at closing alongside the APR, especially when a larger upfront amount secures a lower rate. If there are no prepaid financing charges in the modeled structure, APR equals the nominal annual contract rate.",
        "Some contracts have an unusual first period, more than one advance, a large final payment or different rates over time. Regulation Z includes methods for features outside the equal-month calculation. Use the complete disclosure and an appropriate calculation before relying on this estimate for a contract with those features. Compare the amount financed as well as the initial balance. A charge financed in the loan can require different treatment from a fee subtracted from cash drawn at closing."
      ] },
    ],
    questions: [
      { question: "Why must net proceeds be positive?", answer: "The rate equates cash received at the beginning with later repayments. If prepaid fees consume all proceeds, there is no positive initial advance to compare against them." },
      { question: "Does a zero interest rate guarantee a zero APR?", answer: "A financing fee can make net proceeds less than the amount repaid, as the one-month example shows. Both rate and fees must be zero in this model for a zero APR." },
      { question: "Is this the same as the annual rate with compounding?", answer: "This model annualizes the monthly discount rate by multiplying by twelve. An effective annual rate instead compounds the periodic rate through the year." },
    ],
    sources: [{ name: "CFPB Regulation Z Appendix J, closed-end APR computations", url: "https://www.consumerfinance.gov/rules-policy/regulations/1026/j/" }],
  },
  "0-apr-promotion-payoff-calculator": {
    description: "Estimate the payment needed to clear a true zero-interest promotion and model monthly interest on any balance remaining afterward.",
    disclaimer: "Verify the promotion end date, balances, payment allocation and later interest rate on your card agreement and statements.",
    sections: [
      { heading: "Count payments that post before the promotion expires", paragraphs: [
        "A true zero-interest introduction can give a borrower several months to repay a balance without accruing interest. Enter the total promotional balance, the number of payments that will post before the offer ends, the regular annual rate afterward and the amount you intend to pay each month. Include any posted transfer fee in the starting balance if it receives the same treatment as the purchase. Count actual payment opportunities from the statement rather than assuming the number in the advertisement matches your remaining plan.",
        "Some offers described as no interest require full payoff by a specified date to avoid deferred interest from the original purchase. Check the agreement for that condition. This calculator applies no interest in the promotional window and applies interest only to a balance still outstanding after that window. It also assumes every dollar of the payment goes to the entered balance. Other balances, penalty fees and interest allocation can change the result."
      ] },
      { heading: "Calculate the remaining balance and a lump-free target", paragraphs: [
        "During the window, subtract the planned monthly payment from the balance until it reaches zero or until all promotional payments have been made. To target full payoff during a window that still has payments available, divide the starting balance by those payments and round up to the cent. Afterward, interest in each modeled month is the starting balance for that month times the annual percentage divided by 1,200, rounded to the cent. Cap the last payment at the amount still due.",
        "Suppose a $2,000 promotional balance has one payment left on the offer and you plan to pay $1,100 each month. The first payment leaves $900. If the subsequent rate is 12%, the next month contributes $9 of modeled interest. The final payment is $909, and payoff takes two months with $9 of modeled interest. To clear the debt before expiry you would instead need a single promotional payment of $2,000."
      ] },
      { heading: "Stress-test the amount you can consistently pay", paragraphs: [
        "A planned payment smaller than the interest on the balance after the promotion can leave the debt outstanding. The calculator identifies plans that do not clear within the modeled horizon instead of substituting a minimum payment that you never entered. Find the actual minimum on your statement and keep meeting it. Paying at least the minimum can keep a card current while still leaving a substantial balance when the introduction ends.",
        "Card issuers can use an average daily balance, daily periodic rates and payment allocation rules. The monthly approximation here is for budgeting. Check which balance each payment reduces, particularly after adding a new purchase with a different rate. If the end date and the payment due date are close, verify when a payment must post to be included. Use statements to update the model rather than assuming interest from the first run represents the amount the issuer will bill."
      ] },
    ],
    questions: [
      { question: "What if the promotion has already ended?", answer: "Enter zero remaining promotional payments. The starting balance is then used for the regular-interest scenario immediately." },
      { question: "Why round the required payment up?", answer: "Rounding down could leave a few cents on the balance at expiration. You can still verify the exact final balance with the issuer before making the last payment." },
      { question: "What if I add new charges to the card?", answer: "Update the balance if the charges are under the same offer. If they have a different rate, confirm payment allocation and model their effect separately." },
    ],
    sources: [{ name: "CFPB distinction between zero interest and deferred interest", url: "https://www.consumerfinance.gov/archive/blog/six-tips-when-offered-retail-store-credit-card/" }],
  },
  "1031-exchange-timeline-calculator": {
    description: "Calculate the standard 45-day identification date and the earlier of the 180-day replacement deadline or supplied tax return due date.",
    disclaimer: "This calendar model does not establish tax eligibility or special deadline relief. Confirm the effective dates and transaction facts with your adviser and qualified intermediary.",
    sections: [
      { heading: "Record the transfer date and the applicable return deadline", paragraphs: [
        "A standard deferred exchange under section 1031 has separate deadlines for identifying potential replacement real property and receiving the replacement property. Start with the day you transferred the relinquished property. Then enter the due date for the return of the relevant tax year, including an extension if you actually have one that applies. The tool compares that return date with the statutory 180-day period. It will use the earlier date for the modeled deadline to receive replacement property.",
        "Use documents that establish when the original transfer occurred. A listing date, date of signing a purchase agreement, escrow opening or planned closing can differ from the date on the completed exchange records. If there are several relinquished properties in the same deferred exchange, establish the operative transfer date under the applicable regulations before entering the data. The IRS instructions for Form 8824 explain the standard identification and receipt periods."
      ] },
      { heading: "Count calendar days from the transfer", paragraphs: [
        "Count the day following the transfer as the first day. The identification date shown is 45 days after transfer. The maximum receipt date shown is 180 days after transfer. Compare the maximum date with the separately supplied return deadline. The calculator works with date-only values so a daylight-saving shift does not introduce another day. It does not apply an adjustment based on the weekday or attempt to establish eligibility for a deadline extension.",
        "For a hypothetical December 1, 2026 transfer, 45 days later is January 15, 2027, and 180 days later is May 30, 2027. If the entered return due date is April 15, 2027, the calculator gives April 15 for receipt of the replacement property. If a valid return extension produces an applicable due date later than May 30, the ordinary 180-day cap still applies. Use the actual return date for the entity and tax year involved in your exchange."
      ] },
      { heading: "Plan the identification and closing separately", paragraphs: [
        "Identification is an action that may require a description and written notice to an appropriate party. The date displayed does not send that notice or check its content. The closing timeline is also separate. Identifying a property preserves an option under the applicable rules, while the replacement still has to be received on time. Build room in your timeline for title, financing and closing delays. Keep proof of what you did and when it occurred.",
        "A disaster-related notice or a specific ruling can change the deadlines applicable to a transaction. Obtain instructions for your location, transaction and tax year before assuming relief is available. Reverse or improvement exchanges, transactions with multiple transfers, and related-party situations can require different consideration. Use the calculator's ordinary dates as a starting point and compare them with written instructions from the qualified intermediary handling the transaction."
      ] },
    ],
    questions: [
      { question: "Does the calculator automatically extend a date that falls on a Sunday?", answer: "It reports the calendar count for the ordinary timeline. Verify any claimed extension or relief before relying on a different final date." },
      { question: "Where do I enter the date of a valid return extension?", answer: "Enter the applicable extended due date in the return deadline field. The 180-day limit still caps the ordinary receipt period." },
      { question: "Can closing replace the identification step?", answer: "The 2026 instructions explain when receiving replacement property within the initial 45-day period satisfies the identification requirement. Confirm the facts with your adviser." },
    ],
    sources: [{ name: "IRS Instructions for Form 8824, 2026", url: "https://www.irs.gov/instructions/i8824" }],
  },
  "yield-to-maturity-calculator": {
    description: "Calculate nominal bond yield to maturity across annual, semiannual, quarterly and monthly coupon schedules.",
    disclaimer: "The tool assumes scheduled cash flows are paid as stated. Bond yields can depend on settlement, accrued interest, call provisions and market conventions.",
    sections: [
      { heading: "Start on a coupon date with a regular payment schedule", paragraphs: [
        "Yield to maturity is the discount rate that brings a bond's scheduled coupons and principal redemption to a value equal to its purchase price. Enter the price and redemption amount in the same units. For instance, a dealer may quote a price per $100 of face value while the trade is for $1,000 of principal. Scale the price or face value so the two entries describe the same investment.",
        "Set the annual coupon rate from the bond terms and choose how often coupons occur. Enter the time to redemption in years, using a value that ends on a whole coupon period. This version assumes the purchase occurs on a coupon date and that coupons are equally spaced. If there is accrued interest or an irregular first period, confirm the cash price, settlement rules and yield basis independently. A zero-coupon bond can be evaluated by setting its coupon rate to zero."
      ] },
      { heading: "Discount coupons and redemption at the same periodic rate", paragraphs: [
        "Calculate the coupon payment by multiplying face value by the annual coupon percentage and dividing by the number of payments per year. A trial periodic yield discounts the first coupon for one period, later coupons for their respective periods, and the redemption amount for the full term. The tool adjusts the trial rate until the summed value equals the price. Multiplying the resulting periodic rate by the coupon frequency gives the reported nominal annual yield.",
        "For a $1,000 bond priced at $1,000, with a 6% coupon and four quarterly payments a year, each coupon is $15. A yield of 1.5% per quarter makes the discounted payment stream worth $1,000, because each coupon exactly supplies that rate on the face amount. Four times 1.5% gives a nominal annual yield of 6%. Current yield also happens to be 6% in this example, because current yield divides annual coupon income by price."
      ] },
      { heading: "Read market, redemption and income measures separately", paragraphs: [
        "A bond trading at a discount typically has a yield to maturity above its coupon rate, assuming repayment at face and the stated coupons. At a premium, redemption returns less than you invested, and yield can fall below the coupon. The periodic rate can be negative when the price exceeds the undiscounted value of all future payments. The price sensitivity view changes the discount rate while leaving payments alone, so it represents a single bond under alternative yield assumptions.",
        "Yield to maturity assumes the scheduled future cash flows are paid. If the issuer calls the bond before maturity, the investor may receive a different amount or a shorter stream of coupon payments. An investor who sells early can realize a different return as market prices change. Reinvesting coupon income at a different rate can also change the accumulated wealth at maturity. Review any benchmark convention before comparing this nominal yield with an effective annual rate or an issuer's quoted yield."
      ] },
    ],
    questions: [
      { question: "How does current yield differ from yield to maturity?", answer: "Current yield divides annual coupons by purchase price. The yield to maturity also reflects the value and timing of principal redemption." },
      { question: "What happens if my coupon rate is zero?", answer: "Only the redemption value contributes to the discounted cash flows. The difference between price and that final payment determines the result." },
      { question: "What if the bond was quoted at 98.5?", answer: "For a quote of 98.5% of face, you can enter 98.50 with face 100, or 985 with face 1,000. Keep the same basis for both fields." },
    ],
    sources: [{ name: "FINRA explanation of yield to maturity and call yield", url: "https://www.finra.org/sites/default/files/NoticeDocument/p013616.pdf#page=13" }],
  },
};
