import type { CalculatorGuide } from "./types";

export const batchSevenGuides: Record<string, CalculatorGuide> = {
  "capital-asset-pricing-model-calculator": {
    description: "Estimate a CAPM expected return from the risk-free rate, market return and asset beta.",
    disclaimer: "CAPM is a financial model. Use documented assumptions and consider additional evidence before valuing an asset or choosing an investment.",
    sections: [
      { heading: "Set a market and a time horizon", paragraphs: [
        "The capital asset pricing model estimates how much return an investor might require to bear exposure to a market. It starts with a risk-free benchmark and adds compensation proportional to the asset's sensitivity to that market. In a valuation the figure can be used as an assumed cost of equity. It can also illustrate why two assets with different market exposure lead to two different required return assumptions, even when the analyst uses a single market forecast.",
        "Enter the risk-free rate and expected market return as percentages for the same horizon. Choose a currency consistent with the cash flows you plan to discount. Then enter beta relative to the market represented by your return assumption. A beta estimated from domestic shares may be unsuitable for a calculation whose expected market return describes a worldwide portfolio. Record the benchmark, date and method used to obtain beta before comparing scenarios."
      ] },
      { heading: "Build the required return in percentage points", paragraphs: [
        "Subtract the risk-free rate from the expected market return to find the market risk premium. Multiply that premium by beta to get the asset's market risk premium. Add the risk-free rate to get the CAPM expected return. Beta is entered as a unitless multiple. A beta of one gives the expected market return, and a beta of zero gives the risk-free rate. With a negative beta, the sign of the premium reverses relative to the sign of the market premium.",
        "For example, enter 4.5% for the risk-free rate and 10.5% for the expected market return. The difference is six percentage points. An asset beta of 1.2 gives a 7.2-point asset premium, and adding 4.5 gives an expected return of 11.7%. Keep the benchmark and rates fixed and change beta to 0.5. The model now assigns a three-point premium and returns 7.5%. That difference represents the assumptions about market exposure in those two cases."
      ] },
      { heading: "Check where each assumption came from", paragraphs: [
        "Beta estimates can move with the sample period, return frequency, benchmark and the capital structure of the company. An analyst using a peer estimate may need to adjust it consistently for financial leverage. An expected market return is also an assumption about the future. Historical market returns can inform it, but they cannot establish what the premium will be over the years covered by the model.",
        "The model isolates systematic market exposure. Other risks may appear in cash flow projections or a separate analysis. For instance, an individual business might face a contract renewal, operational disruption or credit shortage that changes its projected cash flows. CAPM by itself does not establish volatility or a Sharpe ratio. Do not infer a portfolio's variability from the beta supplied here. Keep nominal rates with nominal cash flows and real rates with inflation-adjusted cash flows."
      ] },
    ],
    questions: [
      { question: "Is beta of 1.2 the same as 120% volatility?", answer: "Beta measures sensitivity to the chosen market. Total volatility also depends on risk unrelated to that market. They answer different questions." },
      { question: "Can I enter a negative market premium?", answer: "CAPM accepts a negative premium when the expected market rate is below the risk-free rate. A negative premium is worth reviewing for horizon, currency and benchmark consistency." },
      { question: "Does the result predict next year's return?", answer: "It is an estimate from your assumptions. An asset can earn much more or less than the result over any particular period." },
    ],
    sources: [{ name: "OpenStax explanation of CAPM", url: "https://openstax.org/books/principles-finance/pages/15-3-the-capital-asset-pricing-model-capm" }],
  },
  "yield-to-call-calculator": {
    description: "Estimate the nominal yield on a callable bond if it is redeemed at a specified call date and price.",
    disclaimer: "Check the bond indenture, market convention and settlement terms. An issuer may exercise a different call feature or allow the bond to reach maturity.",
    sections: [
      { heading: "Enter one redemption scenario from the bond terms", paragraphs: [
        "A callable bond can end before its scheduled maturity if the issuer exercises a contractual right to redeem it. Yield to call measures the yield conditional on a specific exercise date and price. Enter the purchase price, the bond's face value and the annual coupon rate. Enter the amount the issuer pays at the selected call date. Face value determines the coupon, and the separate call price determines the principal-like amount returned in the call scenario.",
        "Choose the coupon frequency and the remaining years until this call date. The tool assumes settlement on a coupon date followed by a whole number of equal coupon periods. Quote purchase price, face value and the call price on the same basis. A bond priced at 105 with a call price of 102 per 100 can be entered at those values with a face value of 100. The same ratio results if you enter the corresponding amounts for a $1,000 bond."
      ] },
      { heading: "Discount the coupons and the final call payment", paragraphs: [
        "The coupon each period equals face value times the annual coupon rate divided by payments per year. The calculator places each coupon at the end of its period and adds the call redemption amount to the final payment. It then finds the periodic discount rate that makes those payments' present value equal the purchase price. Multiplying by the coupon frequency gives the nominal annual yield. The optional current yield comparison looks only at annual coupons divided by purchase price.",
        "For a bond purchased at $1,000 with face value $1,000, a 6% coupon and annual payments, imagine a call after one year at $1,020. The expected final cash flow under that scenario is $60 coupon plus $1,020 call proceeds, or $1,080. The one-year yield to call is 8%. Current yield is 6%. The two-point difference comes from the call premium received over the price paid in this specific scenario."
      ] },
      { heading: "Compare different call dates without assuming exercise", paragraphs: [
        "An indenture may list several eligible call dates with different redemption prices. Calculate a separate result for each relevant scenario. A later date can offer more coupons and a different call premium. When an investor wants to report yield to worst, compare the applicable yields under the bond's actual redemption features and maturity. A single call date by itself cannot establish either yield to worst or the likelihood of early repayment.",
        "An issuer might refinance when it can borrow at a lower rate, but financing conditions, bond provisions and issuer decisions matter. Even when exercise occurs, reinvesting proceeds may produce a different realized return. Market prices between coupon dates can involve accrued interest. Short or long initial coupon periods and amount-based call provisions need conventions this regular-period arithmetic does not implement. Use a broker's confirmation or the issuer's documents to check those cases."
      ] },
    ],
    questions: [
      { question: "Does the coupon change when I enter a higher call price?", answer: "The coupon is calculated from face value and stays the same when the call price changes. The call price affects only the redemption cash flow for that date." },
      { question: "How should I enter one semiannual period?", answer: "Use 0.5 years with semiannual frequency. The model then treats the next coupon and redemption as occurring together." },
      { question: "Can yield to call be negative?", answer: "A bond purchase price above the sum of the undiscounted call proceeds and coupons produces a negative yield under that scenario." },
    ],
    sources: [{ name: "FINRA discussion of bond yields", url: "https://www.finra.org/sites/default/files/NoticeDocument/p013616.pdf#page=13" }],
  },
  "zero-coupon-bond-calculator": {
    description: "Discount a zero-coupon bond's redemption value using an effective annual yield and time to maturity.",
    disclaimer: "This model prices a single promised payment. Verify settlement conventions, credit risk, fees and tax consequences separately before investing.",
    sections: [
      { heading: "Value a bond that makes a single payment", paragraphs: [
        "A zero-coupon bond has no regular coupon payments in the scenario modeled by this calculator. The investment value today is the present value of the amount payable at redemption. A discount means the redemption amount is higher than the amount you pay. In a negative-yield case, the starting price can be higher than the final payment. The calculator separates the dollar difference from the percentage return over the full holding period.",
        "Enter the promised redemption amount, effective annual yield and years remaining. If a quote is given as a price per hundred of face value, keep the same scale when comparing it with the result. Find out how the quoted yield is compounded. A nominal yield based on twice-yearly compounding can differ from an effective annual percentage. Convert the rate before using it here to avoid comparing different yield conventions."
      ] },
      { heading: "Discount the redemption amount back to the purchase date", paragraphs: [
        "Convert the entered percentage into a decimal and add one. Raise that factor to the entered years to obtain the growth factor over the term. Divide the redemption amount by that factor to find present value. Subtract price from redemption to find the nominal gain or loss. Divide that difference by the price to calculate the total return over the full term. At a zero yield, price equals the amount payable at maturity and the total return is zero.",
        "Suppose the redemption amount is $1,210 in two years and the effective yield assumption is 10%. The growth factor is 1.10 squared, or 1.21. Dividing $1,210 by 1.21 gives a present value of $1,000. The difference is $210, which is 21% of the $1,000 price. That 21% describes two years combined. The 10% input is an annual rate, and multiplying it by two would ignore compounding."
      ] },
      { heading: "Keep fees and real-world settlement conventions separate", paragraphs: [
        "The model assumes the issuer pays the full amount at the end. An investor who sells earlier receives the market price at the sale date, which can change with yields, issuer credit and demand for that bond. A rise in discount rates generally lowers the modeled present value of an unchanged payment. A purchase fee can also raise the effective initial outlay without increasing the contractual proceeds.",
        "Actual bonds can use a stated basis for dates, periods and settlement amounts. A fractional year in this tool discounts by a fractional power of the effective annual growth factor. It does not calculate a market day-count basis from two settlement dates. The absence of coupon cash does not determine when tax is due. For example, tax treatment of original issue discount can depend on the security, account and jurisdiction. Check the security and tax documents before using a net return."
      ] },
    ],
    questions: [
      { question: "Can I use this on a bond that pays coupons?", answer: "Use a bond valuation that includes every scheduled coupon. Discounting only redemption would omit those earlier cash flows. A paid coupon changes both the amount and timing used to calculate investment return." },
      { question: "What does an effective yield of zero produce?", answer: "The present value matches the redemption amount, because the time discount factor is one for any valid term." },
      { question: "Why can a negative yield make price larger?", answer: "The growth factor is below one. Dividing redemption by that factor produces a larger price and a modeled loss if held to redemption." },
    ],
    sources: [{ name: "Investor.gov definition of zero-coupon bonds", url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/zero-coupon-bond" }],
  },
  "cagr-calculator": {
    description: "Find annualized compound growth, project future value, or solve for the years needed to reach a positive target.",
    disclaimer: "These projections assume a constant growth rate. For investments with deposits and withdrawals, use cash-flow records and a return calculation suited to those flows.",
    sections: [
      { heading: "Choose the unknown in the compound growth equation", paragraphs: [
        "Compound annual growth rate, or CAGR, describes the constant annual rate that would move a starting value to an ending value over the given period. Use it for quantities such as portfolio values with no added contributions, sales from a consistent reporting period or balances expressed in the same currency. Positive and negative annual rates can both make sense. An increase or decrease in the same number of dollars can yield different annual rates depending on the starting base and elapsed time.",
        "Choose Find the annual growth rate when both observed values and the period are available. Choose Find the future value when you have a starting value, a growth rate and a horizon. Choose Find the years required when the starting value, target and rate are given. Use a rate with the right sign to reach the target. An investment growing at a positive constant rate cannot reach a lower target under these assumptions."
      ] },
      { heading: "Apply the compounding factor over the whole period", paragraphs: [
        "To get CAGR, divide the ending value by the starting value, take the root corresponding to the number of years and subtract one. To get a future value, multiply the starting value by one plus the annual rate raised to the number of years. To find elapsed years, divide the logarithm of target over starting value by the logarithm of the annual growth factor. A target equal to the starting value has already been reached.",
        "A value rising from $10,000 to $14,641 in four years has a growth factor of 1.4641. Its fourth root is 1.10, so the CAGR is 10%. Entering $10,000 at 10% for four years instead gives the same $14,641 using the future-value mode. Start from $10,000 with a $14,641 target and a 10% rate to recover the four-year horizon. The total percentage increase is 46.41%, even though the annualized rate is 10%."
      ] },
      { heading: "Compare balances measured on comparable bases", paragraphs: [
        "If you want to evaluate an account that received a large additional contribution, ending balance alone cannot show investment performance. A small gain may look large once a deposit is included. For portfolio analysis, distinguish a return calculation that accounts for outside cash flows from a comparison of two balances. If you compare revenue, consider acquisitions, currency changes and whether each starting and ending number covers the same part of the business.",
        "CAGR smooths the path between the observations. Growth might have stalled, faltered or accelerated during the period. The result conveys the start-to-end relationship while leaving those intermediate events out. A fractional year represents a fraction of the annual compounding factor. For a future value scenario, check how sensitive the ending value is to both horizon and rate before applying it to a budget."
      ] },
    ],
    questions: [
      { question: "Can CAGR measure a decline?", answer: "CAGR represents a decline as a negative annualized rate. An ending value between zero and the starting value gives a negative CAGR, and a complete loss of ending value gives −100%." },
      { question: "What does a zero rate mean for a future-value estimate?", answer: "It leaves the starting value unchanged. In time-to-target mode a zero rate cannot reach a different value." },
      { question: "Why do I need a positive starting value?", answer: "The calculation measures an end or target relative to the starting amount. A zero or negative base does not support the percentage growth model used here." },
    ],
  },
  "rule-of-72-calculator": {
    description: "Estimate a doubling time or required growth rate and compare the Rules of 72, 70 and 69.3 with exact annual compounding.",
    disclaimer: "A constant-rate doubling estimate does not account for investment risk, taxes, fees or changes in returns.",
    sections: [
      { heading: "Choose whether time or rate is unknown", paragraphs: [
        "The Rule of 72 gives a quick estimate of doubling time for a steadily growing amount. Enter an effective annual percentage when you want to estimate years. Alternatively, enter a target number of years to estimate the rate needed. The approximation is useful when you want a quick sense of the relationship before doing a detailed calculation. The tool shows an exact annual-compounding figure beside the estimate so you can assess the approximation's error for your inputs.",
        "Choose a rate consistent with the type of amount you are modeling. A nominal quoted rate may differ from an effective annual rate if compounding occurs several times per year. Convert the quote before using the annual-compounding result. Decide whether you are modeling an amount before recurring fees or after them. Fees or regular withdrawals can slow growth, and a zero or negative growth rate cannot double a positive amount under this model."
      ] },
      { heading: "Compare the shortcut with the exact compound growth equation", paragraphs: [
        "Divide 72 by the annual rate in percentage points to estimate years. To go the other way, divide 72 by the target years to estimate the annual percentage. The tool also uses 70 and 69.3 in the same positions. For exact time, divide the natural logarithm of two by the logarithm of one plus the annual rate as a fraction. For an exact rate, take the root of two corresponding to the years to double and subtract one.",
        "At 8% annual growth, the Rule of 72 gives nine years. The exact answer is about 9.006 years because the logarithm of two divided by the logarithm of 1.08 gives that duration. In the reverse direction, aiming to double in nine years gives an 8% shortcut estimate, and the exact rate is about 8.006%. The error shown compares the shortcut to the exact figure, so it has a sign indicating overestimate or underestimate."
      ] },
      { heading: "Use steady growth as a scenario, not a promise", paragraphs: [
        "The rule works by simplifying the relationship between growth and time. Its error can be more substantial at very low and very high rates. Compare the result against the exact calculation whenever the time or rate matters to a decision. Whole calendar years can also matter. An account that credits interest annually might cross the target at a year-end posting even though the mathematical result is a fraction of a year.",
        "A real balance may grow unevenly or have additional deposits, withdrawals or fees. Adding money to the balance can reach a dollar target early without showing higher investment performance. Conversely, a steady market return before fees can yield slower growth after expenses. If you are comparing several options, place rates on the same basis and compare the terms that affect when interest is credited or earned."
      ] },
    ],
    questions: [
      { question: "Why do the different shortcuts disagree?", answer: "Their constants approximate the logarithmic compounding equation at different conditions. Compare each directly with the exact annual-compounding answer. When modeling continuous compounding, the logarithm of two gives a different reference calculation." },
      { question: "Does the starting amount affect the result?", answer: "For a doubling target with constant proportional growth and no external cash flows, it cancels from the equation." },
      { question: "Can I use the same idea for a target of three times the original?", answer: "Use a compound growth calculation with a target ratio of three. The rules here are specific to doubling." },
    ],
    sources: [{ name: "Investor.gov introduction to compounding", url: "https://www.investor.gov/additional-resources/information/youth/teachers-classroom-resources/what-compound-interest" }],
  },
  "loan-to-cost-ltc-ratio-calculator": {
    description: "Calculate loan-to-cost, compare it with an entered lender cap and distinguish it from loan-to-value.",
    disclaimer: "The cap comparison uses your inputs. Verify the lender's eligible cost basis, appraisal and other credit requirements.",
    sections: [
      { heading: "Use the lender's eligible budget as the denominator", paragraphs: [
        "Loan-to-cost measures the proportion of a property project or other specified budget funded by a loan. A developer can use the ratio when comparing an equity budget with an indicative financing quote. To get a consistent estimate, start with a line-item budget and determine which lines the lender recognizes as eligible costs. Two lenders can quote the same maximum ratio and still lend different amounts if they define the cost base differently.",
        "Enter the proposed loan amount and eligible project cost in matching dollars. Include the loan amount relevant to the quote, such as the committed amount at completion, rather than mixing funded-to-date balances with a total project budget. If you have an appraisal for the relevant stage, enter it to calculate loan-to-value as a separate measure. Enter the lender's maximum loan-to-cost only as a comparison limit and check that it applies to the loan type being modeled."
      ] },
      { heading: "Calculate leverage and the cash left to raise", paragraphs: [
        "Divide the proposed loan by project costs and express the result as a percentage. Multiply the cost by the quoted maximum percentage to get a modeled cap in dollars. Subtract the proposed loan from project cost to get the remaining amount to fund, floored at zero. The tool also identifies any amount borrowed above eligible project cost. Loan-to-value divides the loan by the appraised value using the same loan numerator.",
        "Suppose an eligible development budget is $800,000, the proposed loan is $600,000, and the finished property is appraised at $1 million. Loan-to-cost is 75% and loan-to-value is 60%. The remaining project cost is $200,000. If the quoted maximum loan-to-cost is 70%, the cost-based cap is $560,000. The proposed loan is above that limit. Reducing the proposal to $560,000 would leave $240,000 of project cost to cover from other funds."
      ] },
      { heading: "Reconcile lender policy with cash and appraised value", paragraphs: [
        "A lender may also impose a loan-to-value maximum, coverage covenant, borrower liquidity requirement or minimum equity contribution. Ask which constraints set the actual size of the loan. A cost cap is only one of those constraints. Even borrowing within the modeled limit can require more funds at closing or during construction when a lender releases money in stages after verifying paid invoices.",
        "Check that financing costs, land price, development fees and contingency are treated consistently in the denominator. Some expenses may be necessary for the borrower but excluded from eligible costs. Keep a separate budget of those items. An appraisal might describe the property at purchase, on completion or after stabilization. Use the intended basis for loan-to-value comparison and retain its date, since later valuation changes can affect one ratio without altering the original eligible cost."
      ] },
    ],
    questions: [
      { question: "What if I do not have an appraisal?", answer: "Enter zero for appraisal. The loan-to-cost and cap calculations still use project cost. Loan-to-value requires a separate valuation. A purchase contract alone may not establish what the lender considers the qualifying value." },
      { question: "Can I model a project without borrowing?", answer: "For a project funded without borrowing, a zero loan gives a zero loan-to-cost ratio and leaves the full entered cost to be raised from cash or other funding." },
      { question: "Why would a ratio exceed 100%?", answer: "The entered loan is above the entered eligible budget. Review the components and currency in both fields before treating it as a financed amount above cost." },
    ],
  },
  "mortgage-recast-calculator": {
    description: "Estimate a recast payment on reduced principal at the same interest rate and remaining term, with a separate cash fee.",
    disclaimer: "The lender controls recast eligibility, fees, posting and the resulting schedule. Confirm the terms before sending a principal payment.",
    sections: [
      { heading: "Model a new payment after paying down principal", paragraphs: [
        "A mortgage recast can lower the required principal and interest by re-amortizing a smaller remaining balance over the remaining term. It is distinct from refinancing into a new loan with different pricing. Enter the current mortgage principal, the annual interest rate and the number of regular payment months still scheduled. Use a balance as of the date just before the modeled principal payment and confirm that your lender would recalculate the payment using those terms.",
        "Enter the lump sum that will be applied to principal and the amount charged in cash for the recast. These two amounts serve different purposes. The principal payment reduces the loan balance. The fee is an expense of arranging the change and does not reduce principal. The form estimates the old payment from the inputs, so compare that amount with the principal-and-interest portion of the bill before interpreting monthly savings."
      ] },
      { heading: "Keep the interest and term constant on both sides", paragraphs: [
        "Use the regular fixed-rate formula with the current principal and remaining months for the old payment. Subtract the lump sum from principal and apply the same formula again for the new payment. At zero interest each balance is spread evenly over the same scheduled months. The payment difference times the remaining months includes the principal paid as a lump sum. Subtract that lump sum to isolate interest avoided, then subtract the fee to report interest savings after the recast fee.",
        "A balance of $120,000 at 0% with 120 months remaining has a modeled $1,000 payment. Paying $24,000 toward principal leaves $96,000 for the recast. Over the same 120 months the payment becomes $800, a reduction of $200 monthly. Both schedules charge zero interest. A $250 fee therefore produces negative $250 of interest savings after fees, even though the future payment obligation is lower."
      ] },
      { heading: "Compare lower obligations with keeping your old payment", paragraphs: [
        "An extra principal payment without a recast may shorten the loan instead of decreasing the required payment. If your goal is to reduce interest rather than change the monthly obligation, model accelerated payoff separately. Consider how much cash remains available for other commitments after paying the lump sum. Also distinguish savings in interest from an economic comparison that accounts for the time value of putting cash into the loan today.",
        "Lenders may set minimum principal amounts, wait times, fees or product eligibility rules. Check when a new payment would begin and which part of the bill it affects. Taxes and insurance can change separately from principal and interest. A change in an adjustable rate or a different remaining term requires updated inputs rather than a single recast scenario. If you pay the entire balance, request a payoff quote and check closing charges."
      ] },
    ],
    questions: [
      { question: "Will a recast change my interest rate?", answer: "The modeled recast keeps the same annual interest rate and remaining months. Your lender's written terms determine what happens on the account." },
      { question: "Can I put my monthly escrow amount into the inputs?", answer: "The calculation uses loan principal and interest. Keep escrow separate when comparing the impact on the total bill. Ask the servicer for the escrow projection if the amount being collected has also changed." },
      { question: "How can the result show a fee larger than the interest saved?", answer: "The fee is a cash cost. On a low-rate loan, or with few payments remaining, it can outweigh the interest avoided on the balance reduction." },
    ],
    sources: [{ name: "Fannie Mae guidance on processing a recast", url: "https://singlefamily.fanniemae.com/job-aid/loan-delivery/topic/processing_a_principal_curtailment_on_a_recast_loan.htm" }],
  },
  "business-loan-payment-calculator": {
    description: "Estimate a business loan's periodic payment, net proceeds, cost rate after a withheld fee and modeled cash coverage.",
    disclaimer: "Confirm fees, repayment conventions and cash available for debt service with your advisers and lender. This model does not determine approval or eligibility.",
    sections: [
      { heading: "Use the lender's balance and fee information", paragraphs: [
        "A fixed-term business loan can quote a face amount and withhold a fee when sending the money to your account. The full face amount may still be the balance used to compute payments. Enter that amount, the fixed annual contract rate and the number of monthly installments. Then enter the origination fee withheld from proceeds. Check that your quote distinguishes a fee withheld now from one that has already been added to principal.",
        "Enter the monthly cash you expect to have available for this debt service. Start with cash received and account for regular operating costs, other payments and reserves appropriate to your scenario. Gross revenue can be much larger than the amount actually available to repay this loan. If the lender defines coverage differently, use its written definition for an underwriting comparison and identify which debt payments the denominator should cover."
      ] },
      { heading: "Keep payment, proceeds and cost in view together", paragraphs: [
        "Calculate the fixed monthly payment from the principal amount, annual contract rate divided into monthly periods and term. When there is no interest, payments equal principal divided by term. Net proceeds are principal minus the withheld fee. The modeled cost rate is twelve times the monthly rate that discounts the scheduled payments to those net proceeds. Coverage divides monthly cash available by the payment. The monthly and annual schedules show the same repayment path at different levels of detail.",
        "Consider a $12,000 loan with zero contract interest, a $600 withheld fee and 12 monthly payments. Each installment is $1,000 and net proceeds are $11,400. The loan charges no periodic interest but the financing cost is $600. If the business can devote $1,500 monthly to this loan, payment coverage is 1.5 times. The nominal cost rate remains positive because the amount received is below the total repayments."
      ] },
      { heading: "Account for repayment terms that change the cash path", paragraphs: [
        "A business might receive a quote with daily payments, irregular disbursements, a balloon, an interest-only phase or a factor rate. Equal monthly installments are one contract structure. Check the payment timing and how the lender sets the interest before relying on the amortization table. A payment schedule can look affordable when smoothed across a month but conflict with the dates the business receives cash.",
        "Prepare a stress case for the cash available if a major invoice is paid late or operating costs rise. Compare money available for repayment with both the amount and due date of each bill. A business with seasonal receipts can have a reasonable annual pattern and still face a single month that cannot cover scheduled outlays. Use the monthly figure for the cash flow you actually expect during the comparison period, rather than assuming average turnover is always available."
      ] },
    ],
    questions: [
      { question: "Why is the modeled cost rate higher than the contract rate?", answer: "A withheld fee lowers what you receive and leaves the scheduled payments tied to the gross balance. The cost-rate calculation uses the lower initial proceeds." },
      { question: "Can available cash be negative?", answer: "Negative cash available for debt service describes a period when operating funds are insufficient before this loan payment, giving negative modeled coverage." },
      { question: "Is this the lender's official APR disclosure?", answer: "The tool gives an annualized cost rate for the entered regular payment flows. The contract and any applicable disclosures control actual fees and billing." },
    ],
  },
  "loan-origination-fee-calculator": {
    description: "Compare paying an origination fee upfront, financing it and having it deducted from loan proceeds.",
    disclaimer: "Compare the estimate with the lender's closing disclosure and check the fee base, permitted financing and any credits.",
    sections: [
      { heading: "Identify the fee base and how the lender collects it", paragraphs: [
        "An origination fee can change the cash needed at settlement or the balance carried into the loan. Enter the purchase price and the percentage of that price paid down in cash. The tool uses price less the deposit as the base loan. Enter the fee as a percentage of that base, and specify other closing expenses paid in cash. Check the itemization to see if the quote uses the base loan or applies its fee to a larger amount including financed charges.",
        "Choose paying the fee upfront, financing it, or having the lender deduct it from proceeds. In the deduction scenario the face loan is unchanged, but less money reaches the purchase, leaving you to make up the difference at closing. Enter the fixed annual rate and term to compare how much rolling the fee into the balance changes monthly principal and interest and the interest over the stated term."
      ] },
      { heading: "Trace the fee through settlement and repayment", paragraphs: [
        "Multiply the base loan by the origination fee percentage and round it to cents. If you pay upfront, add the fee to the cash cost along with the deposit and other cash closing costs. If you finance the fee, add it to loan principal. A deducted fee instead reduces the amount disbursed toward the purchase and leaves the original principal balance. Compute the regular payment using the applicable principal and rate, with zero interest modeled as a simple division over the term.",
        "On a $100,000 purchase with 20% down, the base loan is $80,000. A 1% fee is $800. With $500 of other cash closing costs, paying upfront requires $21,300 in cash and leaves an $80,000 balance. Deducting the fee leaves the same required cash and balance but disburses $79,200 toward the purchase. Financing the charge gives a starting balance of $80,800 and leaves the required cash at $20,500."
      ] },
      { heading: "Compare the full cost of two offers", paragraphs: [
        "Financing a fee helps preserve cash at closing, but interest accrues on the financed fee along with the rest of the balance. To analyze the financing choice, compare the increase in payment and the total interest increase over the entered term. If you will refinance or sell sooner, that full-term interest estimate can differ from the amount actually paid. Check the relevant remaining balance and timing.",
        "A lender may offer paid points, a lender credit or charges that it labels as application, processing or administration. Identify which lines belong in the percentage field and which are included in other settlement cash. A fee collected before closing should be reconciled with the final transaction so it appears once in your own plan. Check whether the lender permits financing any of those items and whether doing so changes the rate or mortgage insurance terms."
      ] },
    ],
    questions: [
      { question: "Why would deducted and upfront fees require the same total cash?", answer: "You either pay the fee directly or replace the portion withheld from purchase proceeds. The modeled cash total captures both ways of settling the same fee." },
      { question: "Can I use zero for the origination fee?", answer: "With a zero origination fee, all three modes give the same balance and cash requirement when there is no fee to pay, finance or withhold." },
      { question: "Do other closing costs enter the loan?", answer: "The model treats that field as cash at closing. If the agreement finances other charges, obtain the lender's itemized loan amount separately." },
    ],
  },
  "cash-back-vs-low-interest-calculator": {
    description: "Compare total purchase cost with a vehicle rebate or a lower financing rate, including potential early payoff.",
    disclaimer: "Use terms and fees from the same purchase agreement. Verify applicable rebates, qualifying rates, taxes and early payoff conditions with the seller and lender.",
    sections: [
      { heading: "Compare two offers on the same vehicle and term", paragraphs: [
        "A rebate can reduce the amount financed. A lower promotional interest rate can instead reduce the cost of borrowing against a larger principal. Comparing only interest paid misses the amount of the rebate. This tool estimates payments and full-term purchase outlay for each choice under the same price, cash down payment and repayment period. Input the vehicle price before the rebate and exclude any other discounts already applied to that price.",
        "Enter the rebate as a percent of the vehicle price. If the offer lists a flat amount, divide it by the price and multiply by 100 before entering it. Provide the interest rate available with the rebate and the alternative rate. Check that you are eligible for the terms on the same vehicle and that the quoted repayment months agree. A particularly low rate may be available for a shorter term than the rebate deal."
      ] },
      { heading: "Add the repayment of principal back into the comparison", paragraphs: [
        "For the rebate scenario, subtract the rebate and cash down from the price to find principal. The alternative subtracts only the cash down. Use the usual fixed-rate formula for each payment and cap the final payment at remaining principal plus interest. Full-term cost adds all loan payments to cash already paid down. To estimate an early-payoff crossover, the tool compares cumulative interest difference against the original rebate as each payment is reached.",
        "Take a $20,000 price and $5,000 down. Suppose the rebate equals 5% of price, and for this simple example both quoted rates are zero over 50 months. The $1,000 rebate leaves $14,000 financed and a payment of $280. Choosing the other offer gives $15,000 financed and a payment of $300. Cash plus payments totals $19,000 with the rebate and $20,000 without it. The rebate wins by $1,000 despite both offers charging zero interest."
      ] },
      { heading: "Check the financing contract and the intended payoff date", paragraphs: [
        "If you plan to replace the vehicle before the term ends, compare how much principal remains and how much interest each option charges through the intended payoff month. Paying off early may favor an upfront discount even where the lower-rate option costs less over a full term. The reported crossover is the first modeled month when the interest difference has used up the rebate's initial advantage.",
        "The model assumes the rebate directly reduces what you borrow and does not separately compute sales tax, dealer fees, trade-in balances or opportunity costs. If a fee varies by offer or a rebate is taxable in a way that changes settlement, reconcile it before treating the modeled totals as comparable. Keep any amount you must pay at purchase in your overall budget even when it is common to both offers."
      ] },
    ],
    questions: [
      { question: "Should I enter the rebate as part of the down payment?", answer: "Use the rebate field and enter only your own cash as the down payment. Entering it twice would make the modeled principal too low." },
      { question: "What if the lower rate is also available with the rebate?", answer: "Use the rate associated with each actual offer. If both can be combined, the rebate scenario can use that rate." },
      { question: "What does an unavailable crossover mean?", answer: "No month in the modeled term met the crossover condition. Inspect the full-term totals and verify early-payoff terms separately. A contract payoff quote may include interest through a later settlement date." },
    ],
    sources: [{ name: "CFPB guidance on comparing and negotiating dealer rates", url: "https://www.consumerfinance.gov/ask-cfpb/can-i-negotiate-the-interest-rate-on-an-auto-loan-with-the-dealer-en-795/" }],
  },
};
