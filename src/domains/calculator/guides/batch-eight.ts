import type { CalculatorGuide } from "./types";

export const batchEightGuides: Record<string, CalculatorGuide> = {
  "profitability-index-calculator": {
    description: "Discount annual project cash flows and calculate profitability index, net present value and conventional internal rate of return.",
    disclaimer: "Discounted cash flow estimates depend on timing, business assumptions and the discount rate. Verify the inputs before making a capital allocation decision.",
    sections: [
      { heading: "Separate the opening commitment from later cash flows", paragraphs: [
        "The profitability index compares the present value of a project's later net cash flows with the investment required at the start. It describes how much discounted future value the scenario produces for each dollar initially committed. You can use it to compare projects when the initial amounts differ. The index stands alongside net present value, which shows the difference in dollars rather than dividing by the initial investment.",
        "Enter a positive opening investment and list forecast net cash flows from year one onward. Separate the annual values with commas and enter zero for a year that has no modeled flow. Use a negative number for a later net cost such as a major overhaul. Use the same currency and the same nominal or inflation-adjusted convention for every entry, and select a discount rate that fits that convention. The calculator places subsequent cash flows at the end of each year."
      ] },
      { heading: "Discount the series and reconcile both results", paragraphs: [
        "For each year's flow, divide the amount by one plus the annual discount rate raised to the number of years since the initial investment. Add these present values, then divide their sum by the initial investment to find the profitability index. Subtract the opening investment from the same sum to find net present value. For conventional flows with only non-negative amounts after the initial outlay, the tool also seeks the rate at which the NPV equals zero.",
        "A project costs $1,000 today and returns $660 after one year and $605 after two years. At a 10% discount rate the first amount is worth $600 today and the second is worth $500. The summed present value is $1,100. The profitability index is 1.10 and the NPV is $100. For a second project with a different upfront investment, use the same approach and compare both the dollars created and the value per initial dollar."
      ] },
      { heading: "Look beyond the ratio when projects compete", paragraphs: [
        "An index above one means the modeled present value exceeds the initial investment at the selected rate. When projects are mutually exclusive, the project with the larger ratio might have a smaller NPV because it uses less capital. When projects have different operating lives, timing and the ability to repeat a project can change how they should be compared. A budget constraint may also require comparing groups of investments rather than each in isolation.",
        "Test assumptions that change the main cash-flow lines. A delay in an expected sale or the addition of a wind-down cost can reduce present value and reverse the ranking. Several changes in cash-flow direction can make an internal rate of return ambiguous, so this tool withholds IRR for nonconventional cash flows. The profitability index and NPV remain available for those flows because both use the discount rate supplied by the analyst."
      ] },
    ],
    questions: [
      { question: "Where does a salvage value belong?", answer: "Include any net salvage value in the final year when it is expected to be received, after allowing for any selling or disposal costs in the scenario." },
      { question: "Should I enter accounting profit as a cash flow?", answer: "Use cash flows relevant to the investment. Accounting profit can include noncash amounts and may omit working-capital movements that change actual cash." },
      { question: "What if the discount rate is zero?", answer: "The later flows are added at their stated amounts. Divide the sum by the initial outlay to obtain the index." },
    ],
    sources: [{ name: "OpenStax introduction to profitability index", url: "https://openstax.org/books/principles-finance/pages/16-4-alternative-methods" }],
  },
  "forex-profit-calculator": {
    description: "Calculate forex profit or loss for a long or short position with an entered pip size and quote-to-account conversion rate.",
    disclaimer: "This is a gross trade calculation. Check execution prices, spreads, charges, currency conversions and margin requirements with your broker.",
    sections: [
      { heading: "Set the position direction independently of the price move", paragraphs: [
        "A currency quote expresses how many units of the quote currency exchange for one unit of the base currency. In a long position you buy the base currency and benefit from a rise in that quoted price. In a short position you sell the base currency and benefit from a fall. Choose the position you actually opened before entering the entry and exit quotes. Opening and closing prices should use the same base and quote currencies.",
        "Enter the number of base units in one lot and the number of lots traded. Set the pip size used by that instrument. A decimal pip size suitable for one pair can be wrong for a pair quoted with a different convention. Then enter how many units of the account currency equal one unit of quote currency at your chosen conversion rate. If those currencies are the same, enter one."
      ] },
      { heading: "Calculate the gross move and convert it to account currency", paragraphs: [
        "For a long trade subtract the entry quote from the exit quote. For a short trade use the reverse difference. Multiplying the signed change by position units gives gross profit or loss in the quote currency. Multiply by the conversion rate to express it in account currency. Signed pips divide the price change by the entered pip size. Pip value multiplies the pip size by the same position units and account conversion.",
        "Consider a long position of 100,000 units with an entry of 1.0850 and an exit of 1.0920. The increase is 0.0070 quote units per base unit. At a pip size of 0.0001, that is 70 pips. If quote and account currencies match, the gross result is 700 account units. A short trade with the same two prices produces a loss of 700. At 100 times leverage, the entry-based margin estimate for either position is 1,085 account units."
      ] },
      { heading: "Treat exposure, margin and trading profit as separate figures", paragraphs: [
        "Exposure is the value of the entered position at the opening quote. Dividing exposure by leverage gives a simplified margin estimate. Trading profit uses the full position units and the price move. Increasing the leverage input for an unchanged position changes the displayed margin and its percentage return, while the gross monetary profit stays the same. Broker margin can vary by instrument, position size or period, and may be recalculated at different rates.",
        "A stop and a target can provide a ratio of planned price distances when each lies on the corresponding side of the entry. The tool leaves that ratio unavailable for inconsistent or missing prices. Spread, commission, financing adjustments, tiered leverage and execution slippage are outside the estimates. An order may execute at a different price than requested during gaps or fast market moves, so the planned distance does not establish a maximum loss."
      ] },
    ],
    questions: [
      { question: "What if my account currency is the base currency?", answer: "Convert from quote to account using that exchange rate. For an account denominated in the base currency, this can be the reciprocal of the applicable base-to-quote price." },
      { question: "Do I need to enter a stop and target?", answer: "Enter zero for any stop or target you want to omit from the forex scenario. Profit or loss is still based on the entered entry and exit prices." },
      { question: "Why is the account statement result different?", answer: "Verify the actual prices, the conversion used by the broker and separately booked financing or commission. This calculator shows gross price movement." },
    ],
    sources: [{ name: "OANDA explanation of realized profit and loss", url: "https://www.oanda.com/us-en/skills-and-insights/education/trading-strategies/building-strategies/what-is-realized-pl-understanding-profits-and-losses-in-investing/" }],
  },
  "fixed-charge-coverage-ratio-calculator": {
    description: "Compare EBIT before included lease payments with lease, interest and scheduled principal charges for the same period.",
    disclaimer: "Fixed-charge definitions vary across loan agreements. Reconcile the components with your covenant and accounting records.",
    sections: [
      { heading: "Start with the earnings basis your comparison requires", paragraphs: [
        "Fixed-charge coverage compares earnings available to meet specified commitments with the charges due over the same period. The version here uses earnings before interest and taxes after an included lease expense. It adds that lease amount back and includes the same amount among fixed charges. This produces a common reporting view where earnings before that lease expense are compared with rent and debt service together, including scheduled principal.",
        "Enter the earnings figure for the entity and period you are evaluating. Enter only a lease amount that was deducted in the starting earnings and is a payment due for the modeled period. Then enter interest and scheduled principal for that period. If the agreement uses EBITDA, after-tax cash flow, taxes, distributions or other fixed charges in its definition, reconcile those adjustments before treating this estimate as a covenant result."
      ] },
      { heading: "Add back the lease and divide by the selected charges", paragraphs: [
        "Add the included lease expense to EBIT to estimate earnings available before the specified payments. The denominator is the sum of lease payments, interest and scheduled principal. Divide the numerator by this sum. The cushion is the difference between earnings available and those charges. If charges total zero, the cushion can still be calculated, while the coverage ratio itself has no numeric value.",
        "Suppose EBIT is $180,000 after $40,000 in leases. Add the $40,000 back to get $220,000 of modeled available income. If interest due is $50,000 and scheduled principal is $60,000, the specified charges total $150,000. Coverage is 220,000 divided by 150,000, or about 1.4667 times. The cushion is $70,000. A change in principal due affects the denominator even though principal repayment is not a line deducted in EBIT."
      ] },
      { heading: "Understand why a ratio can change without a change in sales", paragraphs: [
        "Debt principal may be scheduled unevenly. A large principal installment in one period can reduce coverage even if earnings stay constant. A lease can also be recognized differently for accounting purposes from the cash paid during the same period. Match the version of earnings to the add-back. If it already excludes that lease cost, adding it back again would inflate the result.",
        "The ratio compares entered accrual earnings with specified payment commitments. Billing, collections, seasonal spending and working-capital movements matter when evaluating cash available for an actual due date. A business with positive earnings may still have a near-term cash shortfall. Similarly, a company with a temporary reduction in reported earnings can have cash set aside for payment. Review the underlying schedule and the covenant terms before interpreting a single ratio."
      ] },
    ],
    questions: [
      { question: "Can the numerator be negative?", answer: "In the fixed-charge coverage formula, a sufficiently large operating loss gives negative earnings available and negative coverage when charges are positive. The dollar cushion shows the modeled shortfall in the same reporting currency." },
      { question: "How do I compare quarters with annual debt service?", answer: "Use earnings and charges from the same period. If you need a trailing-year ratio, add the corresponding earnings and payments over that trailing year." },
      { question: "Is there a universal coverage ratio that qualifies a company?", answer: "Use the stated threshold and definition in the applicable agreement. The calculator displays the entered scenario without assigning a credit grade. A covenant can also specify testing dates and how to treat acquisitions or unusual expenses. Record both the definition and reporting date when presenting a compliance calculation." },
    ],
    sources: [{ name: "Corporate Finance Institute overview of fixed-charge coverage", url: "https://corporatefinanceinstitute.com/resources/commercial-lending/fixed-charge-coverage-ratio/" }],
  },
  "debt-to-asset-ratio-calculator": {
    description: "Calculate debt as a percentage of assets using total balances or a breakdown of selected debts and assets.",
    disclaimer: "Confirm the valuation date and the assets and obligations covered by your records. A balance-sheet ratio alone does not establish liquidity or eligibility for credit.",
    sections: [
      { heading: "Choose totals or build the balances from their components", paragraphs: [
        "The debt-to-asset ratio compares amounts owed with the value of the assets included in a balance sheet. It can be calculated on a business or household basis. Choose the totals mode if you have already reconciled both sides. Choose itemized balances if you want to assemble debt and assets directly from the relevant categories. The two modes use the same formula, so they agree when their totals match.",
        "Pick a common date and currency for all entries. Debt should reflect the outstanding amounts you intend to include, such as mortgage principal, vehicle debt and cards. Use the gross value of an asset if the corresponding debt is already shown as a liability. For example, include a home's whole value and its mortgage balance when modeling a household's assets and debts. Entering home equity as an asset and including the mortgage would count the reduction twice."
      ] },
      { heading: "Interpret both the percentage and remaining equity", paragraphs: [
        "Divide the included debt by the value of included assets and multiply by 100. Subtract debt from assets for the net balance after the included obligations. If a balance sheet has $500,000 of assets and $250,000 of selected debt, the ratio is 50% and the net amount is $250,000. The same arithmetic applies above 100%. For example, $550,000 of debt against $500,000 of assets gives 110% and a negative $50,000 net amount.",
        "In detailed mode those $250,000 of debts might be $220,000 mortgage, $20,000 auto loan, $5,000 cards and $5,000 of other balances. The assets might comprise $400,000 of property and vehicles, $20,000 cash, $70,000 investments and $10,000 of other holdings. Enter them separately to reproduce the totals example. Leave any inapplicable lines at zero rather than omitting a category whose amount has not been collected."
      ] },
      { heading: "Check what the numerator includes", paragraphs: [
        "Some lenders define debt as interest-bearing obligations, while other analyses use total liabilities. Include the items appropriate to your definition and record what you used. A company's total liabilities can include payables, provisions or other commitments in addition to the debts an analyst puts in a narrower leverage calculation. Comparing the two without noting the basis can give a misleading difference between businesses or reporting dates.",
        "Decide how to measure the assets. Book amounts, current market values and values after estimated sale costs answer different questions. Even a well-supported asset value does not show whether it can be sold quickly enough to meet a payment deadline. Use dates and cash flow when investigating that question. If asset values change after an appraisal or market move, update both sides as of a coherent date before comparing the ratio."
      ] },
    ],
    questions: [
      { question: "What happens with no assets?", answer: "A zero denominator has no ratio. Enter an amount supported by the same scope and measurement method as the included debts." },
      { question: "Does 50% mean creditors own half of every asset?", answer: "It compares totals. Collateral, liens and creditor rights depend on the separate contracts and property involved. Use the collateral disclosures to identify a particular asset pledged to a creditor." },
      { question: "Why can an itemized result differ from my totals?", answer: "Check for categories that were omitted or recorded twice, and confirm whether asset values are gross of associated loans." },
    ],
  },
  "total-debt-ratio-calculator": {
    description: "Itemize household debts and assets to calculate total debt as a percentage of assets and the value remaining after debt.",
    disclaimer: "Use current statements and consistent valuations. The ratio does not measure payment affordability or prescribe a borrowing limit.",
    sections: [
      { heading: "Build a household balance snapshot", paragraphs: [
        "Use this calculator when you want to list common personal borrowing balances next to the assets you own. Begin with a statement date, then enter mortgage, vehicle, student loan, credit card and other debt outstanding on that date. Use principal or payoff balances that match your purpose. A monthly payment figure cannot take the place of a balance because it only represents a portion of what is owed.",
        "Enter the property value, cash and deposits, investments and vehicles or other included assets. List assets gross of the loan you previously entered. For a vehicle whose current value is $18,000 and whose remaining loan is $15,000, enter the full value and debt in their own fields. Decide which assets and obligations are part of the household snapshot. Where an account is held jointly, avoid combining the full balance with another entry that represents the same account."
      ] },
      { heading: "Total the categories and then divide", paragraphs: [
        "Add the debts and add the assets separately. The calculator divides the first total by the second and converts to a percentage. It also subtracts the debt total from the asset total to give the net amount represented by those entries. If assets are worth less than the debts, the ratio exceeds 100% and the net result is negative. The calculation requires a positive asset value for division.",
        "Enter mortgage debt of $200,000, a $15,000 auto loan, $25,000 in student debt, $5,000 of cards and $5,000 of other debt. This gives $250,000 owed. Suppose real estate is worth $350,000, cash is $30,000, investments are $75,000 and vehicles and other items add $45,000. Assets total $500,000. The debt ratio is 50% and the net total for the items entered is $250,000."
      ] },
      { heading: "Separate long-term value from day-to-day payments", paragraphs: [
        "An asset can have meaningful value while being difficult to sell quickly. A homeowner may have equity and still need cash for a bill coming due this month. Credit card balances can move during the statement cycle and savings balances can change after a transfer. Record the date so an unusual payment or large deposit is understandable when looking back at the result. Incorporate fees incurred on selling an asset if you choose a net realizable valuation basis and can estimate them consistently.",
        "A household can track progress by repeating the calculation on a consistent basis over time. Then a change can be traced to debt repayment, a balance transfer, new debt, cash saved or a different valuation. Keep a separate view of required payments and income for affordability. For example, replacing one debt with another may leave the ratio unchanged even when the monthly payment, length of the loan and amount of interest change."
      ] },
    ],
    questions: [
      { question: "Is this the same as debt-to-income?", answer: "This ratio divides balances by assets. Debt-to-income usually compares periodic obligations with income measured over the same period." },
      { question: "Should I count cars at their original purchase price?", answer: "For a market-value snapshot, use a reasonable current value. Use a consistent method when comparing results over time." },
      { question: "What if one of the listed loans is already repaid?", answer: "Enter zero for that balance. Keep the asset if it still belongs to the household and falls within the scope of the snapshot." },
    ],
  },
  "gross-margin-calculator": {
    description: "Calculate gross margin, gross profit and markup from net sales and the cost of those sales.",
    disclaimer: "Follow your accounting policy when identifying net sales and costs. This estimate does not replace the underlying income statement.",
    sections: [
      { heading: "Match the revenue to the costs that produced it", paragraphs: [
        "Gross margin shows the portion of net sales remaining after the cost of sales. It can be calculated for one item or for a group of sales over a period. Start with the net sales figure for the same products and dates as the costs. If the reports show discounts and returns separately, reconcile the revenue before entering it. A unit-price estimate and a monthly accounting report can both use this calculator, provided the two figures describe the same unit or period.",
        "Enter cost of sales using the business's classification for the goods or services sold. For a shop, the amount usually comes from the cost of inventory recognized for the items sold. A service business may track related labor and delivery costs under its accounting policy. Expenses such as office rent, financing costs and income tax may be recorded elsewhere. Check the classification before comparing the result to a published margin or prior period."
      ] },
      { heading: "Use sales and cost as separate percentage bases", paragraphs: [
        "Subtract the cost of sales from net sales to obtain gross profit. Divide that result by sales and multiply by 100 to obtain the gross margin percentage. To calculate markup instead, divide the same gross profit by cost and multiply by 100. The denominators make a difference. A result can have a positive profit and two different percentages because each compares that dollar amount with a different starting figure.",
        "Suppose you sell an item for $100 net and recognize $60 as its cost. Gross profit is $40. Gross margin divides $40 by $100 for 40%. Markup divides $40 by $60 for about 66.67%. If the net sale falls to $50 while cost remains $60, gross profit becomes negative $10, margin falls to negative 20% and markup is about negative 16.67%. A negative result is a valid indication that those sales did not recover the entered cost."
      ] },
      { heading: "Combine product lines in dollars before calculating a blended rate", paragraphs: [
        "Two lines with different sales volumes contribute different weights to a combined margin. Add their revenues and add their costs before calculating the overall percentage. A simple average of product margin percentages can overstate the result when most revenue comes from lower-margin goods. In a similar way, a few heavily discounted orders can change the group result while most unit selling prices stay constant.",
        "Use the result as a checkpoint in a broader operating review. Higher gross profit may leave more to cover sales costs, administration and other items, but net profit requires those further expenses. Track shifts in product mix, returns, supplier prices and labor costs alongside the percentage. If you want to compare periods, maintain a consistent classification of cost of sales and note where reporting definitions changed."
      ] },
    ],
    questions: [
      { question: "Is gross margin meaningful with no sales?", answer: "No sales means there is no base for the percentage. The calculator still gives the dollar gross profit or loss from the entered amounts." },
      { question: "What if a sale has no recorded direct cost?", answer: "Positive sales with zero cost give a 100% gross margin. Markup is undefined because it divides by cost." },
      { question: "Is 40% margin the same as adding 40% to cost?", answer: "Adding 40% to cost is markup. Use the resulting price as the denominator if you want to calculate gross margin. At $100 of cost, a 40% markup gives $140 in revenue and a margin of about 28.57%." },
    ],
  },
  "quick-ratio-calculator": {
    description: "Compare cash, marketable securities and net receivables with current liabilities in the acid-test or quick ratio.",
    disclaimer: "Check the accounting definition and collectability of assets before relying on the ratio for a financing or liquidity decision.",
    sections: [
      { heading: "Collect figures from a single balance-sheet date", paragraphs: [
        "The quick ratio, also called the acid-test ratio, compares selected short-term assets with current liabilities. It focuses on cash and items that can generally be turned into cash sooner than inventories or prepaid costs. Enter cash and equivalents, eligible short-term marketable securities, current net receivables and current liabilities from the same reporting date. Use the reporting currency consistently across all fields, and make any conversion outside the calculator.",
        "Review what belongs in each component before totaling it. Marketable securities that are not readily available may deserve separate treatment. Receivables should be carried on a net basis that reflects expected uncollectible amounts. Current liabilities normally include accounts payable and the current portion of longer-term debt. A balance due in the next year should be considered according to the applicable reporting or lender definition rather than its original loan length."
      ] },
      { heading: "Add the quick assets and divide by current obligations", paragraphs: [
        "Add cash, marketable securities and net receivables to arrive at quick assets. Divide by current liabilities to get the multiple. Subtract current liabilities to find the dollar difference. A denominator of zero leaves the ratio undefined. The asset total and the dollar difference can still be displayed. Use a positive number for liabilities taken from your report, even if they appear as credits or parenthetical values in a ledger view.",
        "For example, cash of $50,000, short-term securities of $30,000 and net receivables of $80,000 give a quick-asset total of $160,000. Dividing by $100,000 of current liabilities gives 1.60 times. The dollar difference is $60,000. If $20,000 of those receivables were later found uncollectible, adjusting the amount to $60,000 would lower quick assets to $140,000 and the ratio to 1.40 times with liabilities unchanged."
      ] },
      { heading: "Check timing and asset restrictions before assessing liquidity", paragraphs: [
        "A ratio above one means the entered assets exceed entered liabilities on paper. It cannot establish that cash will arrive before a payment comes due. Customer collection patterns, restricted balances and the quality of marketable assets can affect the usefulness of the result. A company with an upcoming large bill may need to make separate arrangements even if the reported quick ratio looks favorable.",
        "Compare results across several dates if working capital varies seasonally. Inventory may be excluded from the quick ratio but still contribute to future cash after it is sold and collected. A current ratio that includes inventory answers a different question. Use a cash forecast when reviewing planned receipts and payments, and apply any lender-specific definitions before using a ratio as a covenant or reporting figure."
      ] },
    ],
    questions: [
      { question: "Where do I enter prepaid expenses?", answer: "They are normally excluded from this form because they do not generally provide cash for payment of current liabilities." },
      { question: "Is a quick ratio of one always sufficient?", answer: "It means the entered balances are equal. Whether those assets can meet payments depends on restrictions, timing and the ability to collect or sell them." },
      { question: "Can delayed customer collections affect the result?", answer: "They can affect the interpretation even if accounting balances are unchanged. An impairment or change to net receivables can also change the numerator. Pair the calculation with an aging report to see which balances are overdue, what portion is disputed and when major invoices are expected to settle." },
    ],
  },
  "margin-of-safety-percentage-calculator": {
    description: "Calculate the dollar and percentage distance between actual or forecast sales and break-even sales.",
    disclaimer: "Verify the break-even estimate and its price, cost and product-mix assumptions before using the result for financial decisions.",
    sections: [
      { heading: "Choose the sales scenario you want to test", paragraphs: [
        "The margin of safety measures how far sales are above, equal to or below break-even sales. It can be used in a budget or to review an operating period. Enter actual or forecast sales and a break-even sales amount for the same time period and product mix. Use monetary revenue for both entries. A break-even count in units must be converted using the prices assumed in the break-even calculation before using a dollar sales figure.",
        "Treat break-even as an estimate derived from your cost-volume-profit assumptions. In a simple case, break-even dollars equal fixed expenses divided by the contribution margin ratio. Contribution margin is sales less variable costs, so this ratio depends on prices and variable costs. In a business that sells several products, the projected sales mix can also affect the break-even revenue. Document the inputs so that the distance from break-even is interpretable."
      ] },
      { heading: "Express the distance in dollars and as a share of sales", paragraphs: [
        "Subtract the break-even amount from the actual or forecast sales amount. Divide the dollar difference by those same sales and multiply by 100. The denominator is actual or forecast sales, which expresses the difference as a share of the scenario being tested. If sales are zero, the dollar gap still exists but the percentage is undefined. When sales are below break-even, both the gap and any numeric percentage are negative.",
        "For example, forecast sales are $250,000 and expected break-even sales are $175,000. Subtracting gives $75,000 above break-even. Divide by $250,000 to obtain 30%. With fixed break-even assumptions, sales could be $75,000 lower before reaching the break-even point. If the sales forecast is revised to $140,000 without changing break-even, the dollar gap becomes negative $35,000 and the margin of safety is negative 25%."
      ] },
      { heading: "Recalculate break-even when costs or mix move", paragraphs: [
        "The dollar cushion is useful only while the break-even case remains applicable. For example, cutting prices might lower the sales forecast and also reduce the contribution earned on each unit sold. The break-even level can rise at the same time projected sales fall. Evaluate both inputs together. Large shifts in product mix or step changes in overhead can also require a different cost-volume model.",
        "A positive margin of safety relates to the operating assumptions behind the break-even calculation. It does not account for the timing of collections and supplier payments, short-term cash balances or obligations outside that calculation. A business may still need additional working capital for an expansion or seasonal purchases. Keep a cash forecast separate when testing whether the business can cover bills on their actual due dates."
      ] },
    ],
    questions: [
      { question: "What if sales equal break-even exactly?", answer: "The dollar difference is zero. With positive sales the percentage is also zero, indicating no cushion in the entered operating scenario." },
      { question: "Why is a negative result possible?", answer: "It means the entered sales amount is below break-even. Use the dollar gap to see how far the scenario is from that threshold." },
      { question: "May I compare monthly sales to annual break-even?", answer: "Convert the figures to a comparable period first. Seasonal costs or revenues can make dividing an annual figure by twelve misleading. For instance, a store whose annual rent is prepaid can track cash payments separately while allocating rent consistently in its monthly operating model." },
    ],
  },
  "annual-recurring-revenue-calculator": {
    description: "Annualize opening and closing MRR, isolate existing-customer retention, and project an optional constant-growth scenario.",
    disclaimer: "Annualized recurring revenue is an operating measure. Reconcile recurring contracts and reporting policy before using it in financial statements or valuations.",
    sections: [
      { heading: "Reconcile the recurring revenue movement for one month", paragraphs: [
        "Annual recurring revenue in this calculator annualizes a monthly recurring revenue snapshot at a particular date. Begin with opening monthly recurring revenue from active recurring arrangements. Enter revenue added from new customers separately from expansion, cancellations and contractions associated with the opening customer cohort. These categories matter because new accounts influence overall growth but do not show retention of the prior customer base.",
        "Use normalized recurring amounts rather than cash receipts. An annual prepaid contract may be represented by one twelfth of its recurring annual value in monthly recurring revenue, according to your reporting policy. Keep implementation fees, nonrecurring support invoices and other one-time collections outside the opening figure. Apply a consistent treatment to usage fluctuations, discounts and currency changes before comparing two months."
      ] },
      { heading: "Build the closing run rate and the cohort retention rate", paragraphs: [
        "Start with opening MRR and add expansion, then subtract cancellations and contraction to find recurring revenue retained from the original cohort. Divide that amount by opening MRR for net revenue retention. Add new business to the retained revenue to obtain closing MRR. Multiply opening and closing MRR by twelve for their annualized values. The tool also shows a twelve-month scenario repeating the observed percentage change, when that percentage can be calculated.",
        "Suppose the starting MRR is $50,000. Add $2,500 from new business and $1,000 of expansion, and subtract $800 of cancellations and $200 of contraction. Closing MRR is $52,500. The opening annualized rate is $600,000 and the closing annualized rate is $630,000. Existing-customer revenue remains $50,000 after those expansion and loss amounts offset. Net revenue retention is therefore 100%, even though total MRR grew 5% during the month."
      ] },
      { heading: "Read annualization separately from earned revenue", paragraphs: [
        "An annualized run rate summarizes the scale at a snapshot in time. It does not measure recognized revenue across the prior year or guarantee revenue over the next year. For a subscription business with a major renewal season, a single month's movement can be atypical. Repeating that movement as a constant percentage is a hypothetical scenario that can be useful for sensitivity testing. Compare it with a contract-level forecast before using it in a plan.",
        "Look out for changing customer definitions, a new reporting currency or an adjustment after collecting late payments. Decide how discounts and partial-month commitments affect recurring measures consistently between periods. With zero opening MRR you can still annualize closing MRR, but there is no baseline for retention or percentage growth. A new book of recurring contracts can start with no opening cohort without requiring an invented growth rate."
      ] },
    ],
    questions: [
      { question: "Where do I put a customer's upgrade?", answer: "Use expansion if the customer already belonged to the opening cohort. Put recurring revenue from accounts first added during the measured period in the new-business field." },
      { question: "Can net retention exceed 100%?", answer: "Net retention exceeds 100% when expansion revenue from existing customers outweighs cancellations and downgrades in that cohort. Revenue from newly acquired customers stays outside this comparison." },
      { question: "Is the projected annualized figure a revenue forecast?", answer: "It repeats an assumed monthly percentage and annualizes the final monthly balance. Expected recognized revenue needs a separate forecast. For that forecast, consider renewal dates, contract start dates and the period over which services are delivered, along with expected changes in price and volume." },
    ],
    sources: [{ name: "Stripe explanation of annual recurring revenue", url: "https://stripe.com/resources/more/what-is-arr-and-how-do-you-calculate-it" }],
  },
  "glycemic-index-calculator": {
    description: "Estimate glycemic load from a published glycemic index and grams of available carbohydrate in a portion.",
    disclaimer: "Glycemic load is an educational food measure. For diabetes care or individual dietary decisions, consult a qualified clinician or dietitian.",
    sections: [
      { heading: "Use a measured index and the portion actually being compared", paragraphs: [
        "Glycemic index describes the average blood glucose response to the carbohydrate in a food under a standardized testing method, relative to a reference food. Here, you supply the measured index in the convention where glucose equals 100. The calculator estimates glycemic load for a portion by combining that measurement with its amount of available carbohydrate. It cannot obtain the index value of a new food from a label or recipe.",
        "Choose a published value for the same food and preparation if possible. Grinding, cooking, ripening and processing can affect measured values. Record the source and note the serving size used on the nutrition label or in the food composition information. Enter the available carbohydrate for the portion you want to compare, expressed in grams. Check whether the source already excludes fibre or uses a total carbohydrate value that includes it."
      ] },
      { heading: "Scale the index by available carbohydrate", paragraphs: [
        "Multiply the reported index by the grams of available carbohydrate in the portion and divide by 100. This gives the glycemic load estimate for that portion. Doubling the amount of the same food doubles the modeled load when carbohydrate content scales proportionally. The original index stays the same because it describes a measured relative response under the test conditions. For a zero amount of available carbohydrate the product gives a zero load.",
        "In a hypothetical example, a food has a measured glycemic index of 60 and the portion contains 25 grams of available carbohydrate. Multiply 60 by 25 and divide by 100 to obtain a glycemic load of 15. Half the portion would contain 12.5 grams and its modeled load would be 7.5. A different food measured at an index of 75 with 10 available grams also has an estimated load of 7.5 for that portion."
      ] },
      { heading: "Compare food measures without predicting an individual response", paragraphs: [
        "The same portion can produce different glucose responses among individuals and on different days. Mixed meals contain other components that can alter the timing and size of a response. This estimate uses one reported test value and one quantity of available carbohydrate. It does not convert the result into a change in blood glucose or into a medication amount. The food source's rounding and measurement variability also affect the apparent precision.",
        "Some sources report index against white bread instead of glucose. Check or convert the scale before using those values in the same comparisons. Recipe substitutions, preparations and portion assumptions can limit comparisons between data sources. A measured value for one cultivar or product should not automatically be assigned to another. Use similar measurement sources when comparing several foods and keep a note of the portion, because the load depends directly on it."
      ] },
    ],
    questions: [
      { question: "Can I calculate glycemic index from the carbohydrates on a package?", answer: "A glycemic index comes from testing the food. The carbohydrate quantity on a label alone cannot supply the index. Use the package to determine grams for the portion and a tested reference for the index." },
      { question: "Should I subtract fibre from the listed carbohydrate?", answer: "Check the labeling convention or composition source. Do not subtract it again if the listed amount already represents available carbohydrate." },
      { question: "Can two portions with the same load have different index values?", answer: "Glycemic index and available carbohydrate grams are separate factors in glycemic load, so equal loads can have different index values. A lower index with more available grams can produce the same calculated product. The figures also tell you nothing about differences in protein, fibre or other nutrients between the portions." },
    ],
    sources: [{ name: "University of Sydney Glycemic Index explanation of glycemic load", url: "https://glycemicindex.com/2021/11/what-do-we-mean-by-a-low-glycemic-load-diet/" }],
  },
};
