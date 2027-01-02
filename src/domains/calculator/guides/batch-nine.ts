import type { CalculatorGuide } from "./types";

export const batchNineGuides: Record<string, CalculatorGuide> = {
  "body-frame-size-calculator": {
    description: "Compare adult wrist circumference and height with the published MedlinePlus body frame table using inches or centimetres.",
    disclaimer: "The frame category is a descriptive measurement. It does not establish body composition, weight goals, health status or medication dosing.",
    sections: [
      { heading: "Compare two measurements with a published reference", paragraphs: [
        "This calculator classifies adult wrist circumference in relation to height using the body frame chart presented in MedlinePlus. It is an interpretation of a measurement table, rather than an estimate of bone density or body fat. The published table uses separate rules for women and men and separates some measurements by height. Select the reference category appropriate for the comparison you intend to make.",
        "Use a firm surface and set a consistent posture when taking height. Record wrist circumference with a flexible tape, using a snug measurement without compressing tissue. If the tape is tilted, loose or tight enough to deform the skin, take another reading. Enter both measurements in inches or both in centimetres. The unit picker describes the numbers you enter. If you change units, convert and replace both values rather than leaving the old numbers in place."
      ] },
      { heading: "Work through the height and wrist comparisons", paragraphs: [
        "The chart is stated in inches. When you enter centimetres, the calculator divides by 2.54 before looking up a category. It uses the height range to choose the applicable wrist thresholds. Suppose a woman is 64 inches tall with a wrist of 6.10 inches. At that height, the middle wrist range extends from 6.00 to 6.25 inches, so the result is Medium. Enter 162.56 centimetres for height and 15.494 for wrist to reach the same category.",
        "For the published men's chart, a height greater than 65 inches is needed. A 70-inch man with a wrist of 7.0 inches falls in the middle category. At 6.5 inches the two printed ranges touch, so the tool reports a small/medium boundary rather than choosing one. If the measurements fall outside coverage specified by the chart, the result identifies that limitation instead of extrapolating a category from another group."
      ] },
      { heading: "Take category boundaries with the measurement precision in mind", paragraphs: [
        "The categories change at specific cutoffs. A tape reading can vary by a fraction of an inch with placement, and a rounding choice can move a measurement across an adjacent boundary. Keep the measurement at the highest precision you can actually observe. If two repeated measurements place you on different sides of a threshold, report both readings or describe the result as being near the boundary.",
        "A wrist circumference covers more than skeletal structure. This chart offers a simple comparison with the reported category ranges. It does not determine ideal weight or distinguish muscle, fat, tissue swelling and bone mass. For a health decision, discuss which measurements are relevant with a clinician. The apparent precision of an inch conversion cannot expand the clinical application of the original chart."
      ] },
    ],
    questions: [
      { question: "How can I reproduce the result if I change units?", answer: "Convert height and wrist measurements together. One inch equals exactly 2.54 centimetres. Keep the unrounded converted figures when a result lies near a threshold." },
      { question: "Why is a men's result outside the published table?", answer: "The source only supplies men's thresholds for heights above 65 inches and wrists from 5.5 inches upward. Other combinations need a different reference." },
      { question: "Can I use this table to set a goal weight?", answer: "The table describes a frame category. Consult an appropriate health professional for individual goals or concerns about weight and body composition. A clinician can review a wider set of measurements and assess whether wrist circumference is relevant for the question at hand." },
    ],
    sources: [{ name: "MedlinePlus body frame chart", url: "https://medlineplus.gov/ency/imagepages/17182.htm" }],
  },
  "mets-based-calorie-burn-calculator": {
    description: "Estimate total and above-rest activity energy using body mass, minutes and a MET value from a preset or your own reference.",
    disclaimer: "MET values describe standardized activity energy costs. Individual energy use can differ. Seek qualified advice when exercise or nutrition choices depend on a medical condition.",
    sections: [
      { heading: "Match the MET value to the movement being modeled", paragraphs: [
        "A metabolic equivalent of task, or MET, relates the oxygen cost of an activity to a standardized resting value. The calculator can use a value you enter or a preset from the 2024 Adult Compendium of Physical Activities. The preset for moderate walking describes a pace of 2.8 to 3.4 miles an hour. The moderate transportation cycling preset uses a different activity description. Neither value represents every person, route or level of effort.",
        "Enter body mass and the time spent at the activity, in minutes. Choose pounds or kilograms and type the amount in that unit. For a session with several intensities, calculate the segments separately. For example, a walk with a substantial long stop can be modeled as a walking segment and a rest segment. The custom mode lets you enter a measured or published MET value that better matches the relevant activity."
      ] },
      { heading: "Convert the oxygen equivalent to an energy estimate", paragraphs: [
        "The oxygen-based formula used here multiplies METs by 3.5 and by body mass in kilograms, then divides by 200 to obtain estimated kilocalories per minute. Multiply by minutes for the total estimated energy. For above-rest energy, subtract the energy from one MET over the same interval. Those two outputs use the same conversion. The resulting total includes energy the body would already have used at the standardized resting rate.",
        "A 70-kilogram adult walking for half an hour at the 3.8 MET preset gets an estimated 139.65 kilocalories in total. The resting portion is 36.75 kilocalories, so the above-rest result is 102.90 kilocalories. At 3.8 MET the modeled rate is about 4.655 kilocalories per minute. Selecting a custom input of 3.8 gives the same calculation with the same mass and duration."
      ] },
      { heading: "Interpret the result as an activity estimate", paragraphs: [
        "Grade, pace, wind, cycling terrain, carrying gear and changes in movement can affect actual energy use. A person's standardized resting rate also differs from a measured resting metabolic rate. The adult Compendium values describe activity categories rather than precisely calibrating every person's response. Use a consistent activity reference if you want to compare sessions across a training log, and avoid interpreting a small numerical change as a measured difference.",
        "Some estimates use the shortcut of one kilocalorie per kilogram per hour for one MET. That is close to the oxygen conversion and may produce slightly different figures. When comparing a wearable or another calculator, check whether it reports total or active energy and which conversion it uses. Activity energy is also only one part of daily energy expenditure. Avoid turning one session estimate into a dietary recommendation without broader context."
      ] },
    ],
    questions: [
      { question: "What happens if I enter a MET value of one?", answer: "The result includes standardized resting energy for the duration. The above-rest estimate is zero because the modeled activity costs the same as rest." },
      { question: "Can I enter a known MET that is different from the preset?", answer: "To use a measured or published MET value, choose custom mode and enter that value. Use the duration for activity at the corresponding intensity." },
      { question: "Why does zero activity time give zero energy?", answer: "The formula measures a selected interval. An interval of zero minutes contains no accumulated activity or resting energy in this model. The per-minute figure still describes the energy rate you would expect for an interval spent at the specified intensity, using the same mass and reference." },
    ],
    sources: [
      { name: "2024 Adult Compendium of Physical Activities", url: "https://pacompendium.com/" },
      { name: "Compendium oxygen and energy conversion formulas", url: "https://pacompendium.com/unite-conversions/" },
    ],
  },
  "body-adiposity-index-bai-calculator": {
    description: "Compute the published body adiposity index from hip circumference and standing height in inches or centimetres.",
    disclaimer: "BAI is an anthropometric proxy with known accuracy limits. It cannot diagnose a condition or substitute for a clinical assessment of body composition.",
    sections: [
      { heading: "Measure circumference and height consistently", paragraphs: [
        "The body adiposity index is a published equation that uses hip circumference and height. It was proposed as an estimate associated with body fat measured in particular groups of adults. The equation does not require a body weight measurement. Use this tool to reproduce the index. To interpret an individual person's composition, keep in mind that error and applicability differ across populations.",
        "Measure standing height and the hip circumference using the procedure applicable to your reference. For a general comparison, stand upright, place a flexible tape horizontally around the broadest part of the hips and buttocks, and avoid compressing clothing or tissue. Note any reason a repeated measurement could differ, such as posture or tape placement. Enter both measurements in the same unit. If you switch between inches and centimetres, convert both numbers before recomputing."
      ] },
      { heading: "Use circumference in centimetres and height in metres", paragraphs: [
        "The original expression divides hip circumference in centimetres by the standing height in metres raised to the power of 1.5. It then subtracts 18. The different units are part of the specific published formula. Converting both measurements to metres and using the first value without multiplying it back to centimetres would make the numerator a hundred times too small. The calculator performs the unit conversions before applying the equation.",
        "For example, enter a hip circumference of 100 centimetres and height of 160 centimetres. Height in metres is 1.60. Raising 1.60 to the power of 1.5 gives approximately 2.02386. Dividing 100 by that number and subtracting 18 gives an index of about 31.411. Using the equivalent measurements in inches gives the same result when the entries retain enough precision. This worked example is an illustration of arithmetic, not a clinical category."
      ] },
      { heading: "Investigate changes and avoid overinterpreting small differences", paragraphs: [
        "A larger hip circumference increases the index if height is held constant. A greater height reduces it at the same circumference. Measurement error from either input changes the result, especially when comparing very small changes over time. For a personal record, use a consistent technique, note the date and leave enough precision to make the measurements reproducible without treating the last displayed digit as a clinical finding.",
        "The original study related its equation to measured body composition in selected samples. Later validation work found differences in accuracy and systematic errors for various groups. There is no cutoff in this calculator that establishes that a value is healthy or unhealthy. A clinician can consider other measures and individual circumstances, especially when age, physical development, pregnancy, disability or a different population make the reference equation unsuitable."
      ] },
    ],
    questions: [
      { question: "Do I need to enter my sex?", answer: "The published equation used here has no sex input. Its accuracy and interpretation can still vary across groups and individuals." },
      { question: "Can I substitute waist circumference?", answer: "Use hip circumference for BAI. An equation that uses waist circumference is a different measurement model with its own interpretation." },
      { question: "Why did the tool reject an extreme set of measurements?", answer: "Check the unit, decimal point and tape reading. The form bounds adult measurement inputs and rejects index values outside the interpretable numeric range. Check whether the tape was marked in inches on one side and centimetres on the other. Repeat the reading rather than adjusting an observed value merely to fit the input limits." },
    ],
    sources: [
      { name: "Bergman and colleagues, original body adiposity index equation", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3275633/" },
      { name: "Systematic review of BAI validity in adults", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6140443/" },
    ],
  },
  "healthy-weight-calculator": {
    description: "Calculate adult BMI and show the masses corresponding to the standard screening thresholds of 18.5 and 25.",
    disclaimer: "Adult BMI is a screening measure for adults age 20 and older. It does not diagnose health or set a personal target weight.",
    sections: [
      { heading: "Use the adult screening framework for its intended age range", paragraphs: [
        "The CDC adult body mass index categories are a screening convention for adults aged 20 and older. BMI compares body mass with squared standing height. This calculator shows the numeric BMI and the thresholds for the category called healthy weight in that screening convention. It does not calculate a single ideal weight, nor does it determine someone's health from the height and body mass entries.",
        "Enter standing height in centimetres and body mass in kilograms. Use measurements taken under reasonably comparable conditions if you plan to review changes over time. Numbers taken from different unit systems should be converted before entry. Record whether the measurement comes from a recent scale reading or a previous estimate. The adult screening categories do not apply directly to children or adolescents, whose assessment follows age- and sex-specific growth references."
      ] },
      { heading: "Calculate BMI and invert the category thresholds", paragraphs: [
        "Convert height in centimetres to metres and square it. Divide body mass in kilograms by squared height to calculate BMI. For the healthy-weight screening band, multiply squared height by 18.5 to find the lower mass and by 25 to find the upper boundary. The lower boundary is included. The upper boundary belongs to the next category, so the healthy-weight range runs from 18.5 up to but below 25.",
        "Consider an adult who is 170 centimetres tall and weighs 70 kilograms. Squared height is 1.70 times 1.70, or 2.89 square metres. Dividing 70 by 2.89 gives a BMI of about 24.221. Multiplying 2.89 by 18.5 gives 53.465 kilograms. Multiplying by 25 gives 72.25 kilograms, the excluded upper boundary. The result falls within the screening category under those inputs."
      ] },
      { heading: "Keep category boundaries separate from individual health decisions", paragraphs: [
        "A BMI result is sensitive to weight and height measurement. Near a cutoff, rounding to one decimal can make values on either side appear identical. The tool classifies using the unrounded value and displays additional decimal places for reference. Day-to-day changes can reflect hydration or measurement conditions. Avoid treating small changes across the boundary as proof of a corresponding sudden change in health.",
        "BMI does not directly measure fat, muscle or where body fat is distributed. Health assessment may also involve blood pressure, activity, medical history, symptoms and other clinical measurements. Special circumstances such as pregnancy or conditions that affect fluid balance can require a different assessment. If you are considering a change in care or nutrition, use a clinician's advice rather than trying to attain a calculated mass solely because it marks a screening threshold."
      ] },
    ],
    questions: [
      { question: "Is a BMI equal to 25 in the healthy-weight category?", answer: "The CDC adult healthy-weight category ends just below a BMI of 25. An exact value of 25 begins the overweight BMI category." },
      { question: "Do all adults with the same BMI have the same body composition?", answer: "Adults with the same BMI can have different body compositions. Different proportions of muscle, fat and other tissues can produce the same relationship between mass and height." },
      { question: "Can I use the displayed band as a treatment goal?", answer: "The band reflects a general screening convention. A qualified clinician can help identify appropriate goals and explain which measures matter in your circumstances." },
      { question: "Why does the mass range change when height changes?", answer: "The range is obtained by multiplying the boundaries by squared height. Taller adults therefore have higher mass boundaries under the same BMI definitions. Verify the height measurement before comparing with an earlier calculation, since entering centimetres in place of a value measured in inches would make the thresholds inconsistent." },
    ],
    sources: [{ name: "CDC adult BMI categories", url: "https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html" }],
  },
  "perimeter-calculator": {
    description: "Find a rectangle, square, triangle or regular polygon perimeter, or a circle circumference from its radius.",
    sections: [
      { heading: "Choose the boundary that matches the object", paragraphs: [
        "A perimeter measures the distance around a closed figure. Measuring along the outline of a piece of material, fence or drawing requires adding the boundary lengths rather than finding the area inside. Choose a rectangle, square, triangle or regular polygon. For a circle the boundary length is called circumference. Enter a radius, which runs from the centre to the edge, rather than the full diameter.",
        "Use the same units for every side you enter. If one length is recorded in metres and another in centimetres, convert one measurement first so that both share a unit. For a regular polygon enter the length of one side and the number of equal sides. If a figure does not have equal sides, applying the regular-polygon formula cannot give its perimeter from just one side."
      ] },
      { heading: "Add the complete path", paragraphs: [
        "A rectangle has two copies of its length and two of its width, giving twice the sum. A square has four equal sides. For a triangle, add all three lengths and require that the two shorter lengths can reach farther than the longest. A regular polygon has its side length repeated as many times as it has sides. A circle has circumference equal to two times pi times radius.",
        "A rectangle eight metres long and five metres wide has a perimeter of 26 metres because the two lengths contribute 16 and the two widths add 10. A square with side eight has perimeter 32 in the same length units. A triangle with sides three, four and five sums to 12. If you enter lengths three, four and seven, the segments would lie flat, so the calculator rejects that as a triangle. A circle of radius five has a circumference of approximately 31.416 length units."
      ] },
      { heading: "Check whether the measured sides really form the outside edge", paragraphs: [
        "For a composite outline made of several adjoining pieces, subtract or omit edges that are internal. For example, two rectangles sharing an edge do not need two copies of that edge in the boundary total. If you are measuring material rather than a mathematical figure, joins, fasteners or cutting allowances can require extra length. Draw an outline and label sides when several repeated dimensions could cause you to miss part of the boundary.",
        "A map, scaled plan or digital drawing can report lengths using a different basis than a job requires. Check scale and choose a unit suitable for the available measurement precision. The tool uses full numeric values entered and rounds only for display. When marking, cutting or ordering, preserve the working precision until the final step. An irregular curved boundary needs its own length measurement rather than replacing it with the radius of a convenient circle."
      ] },
    ],
    questions: [
      { question: "Can I use diameter for a circle?", answer: "Divide diameter by two before entering radius. Equivalently, circumference equals pi times the diameter." },
      { question: "Does perimeter use square units?", answer: "It is a length. If you enter centimetres, the perimeter is in centimetres. Square centimetres would describe area. When estimating a border that also needs a specified width, calculate the amount of material separately from this boundary length." },
      { question: "What if a triangle's lengths are close to forming a straight line?", answer: "Use measurements at their actual precision. The shortest and middle sides together must exceed the longest rather than equal its length." },
    ],
  },
  "angle-converter": {
    description: "Convert an angle among degrees, radians, gradians, turns, arcminutes, arcseconds and milliradians.",
    sections: [
      { heading: "Identify the unit attached to the original angle", paragraphs: [
        "The converter shows one angular displacement on several measurement scales. Enter a number and select the unit it already uses. Degrees and turns are common in everyday rotation, radians in mathematics and physics, and arcminutes and arcseconds in detailed angular measurements. Gradians divide a right angle into one hundred units. Milliradians are thousandths of a radian, which are convenient when an angle is relatively small.",
        "A negative value represents a rotation measured in the opposite direction according to your convention. The calculator preserves the sign and full displacement instead of wrapping the result into a single revolution. If a shaft makes two and a quarter turns, for example, enter 2.25 turns to get the full 810 degrees. For a compass or orientation that requires a specific heading interval, decide separately how the originating system normalizes the angle."
      ] },
      { heading: "Convert through the size of a full turn", paragraphs: [
        "One revolution is 360 degrees, two pi radians, 400 gradians, 21,600 arcminutes or 1,296,000 arcseconds. A full revolution is also 2,000 pi milliradians. To convert, divide the original measurement by the number of its units in one turn, then multiply by the number of destination units in one turn. This route gives the same factor as a direct conversion between any two of the supported units.",
        "For 45 degrees, division by 360 gives one eighth of a turn. Multiply by two pi to get pi divided by four radians, about 0.785398. The same fraction of 400 is 50 gradians. Since a degree contains 60 arcminutes, the angle is 2,700 arcminutes and 162,000 arcseconds. Multiplying its radians by 1,000 gives about 785.398 milliradians. Copy figures at adequate precision if you will use them in later calculations."
      ] },
      { heading: "Keep angular and time notation separate", paragraphs: [
        "Arcminutes and arcseconds describe fractions of angles. Despite similar names, a minute of clock time is not an arcminute without a defined rotation rate. Surveying and astronomy can also express angles as three fields for degrees, arcminutes and arcseconds. Convert the fields to decimal degrees by adding the absolute degree amount plus minutes divided by 60 and seconds divided by 3,600, then apply the sign to the entire angle.",
        "A radian measures angle using the ratio of arc length to radius on a circle. Keeping that connection in mind helps when checking dimensional calculations. Some spreadsheet trigonometry functions expect radians, while a calculator's interactive mode may default to degrees. Confirm the destination tool's setting before copying the converted result. If an answer appears much too large or small, compare it against a quarter turn to check whether the scale was selected correctly."
      ] },
    ],
    questions: [
      { question: "Does a converted angle wrap after a full turn?", answer: "The angle converter preserves the entire entered rotation across multiple revolutions, including a negative rotation in the opposite direction." },
      { question: "How many arcseconds are in one degree?", answer: "One degree contains 60 arcminutes, each containing 60 arcseconds, so there are 3,600 arcseconds in a degree. This conversion keeps whole-degree values intact and lets you convert small angular separations without first rounding them to a fraction of a degree." },
      { question: "Can I paste a degree-minute-second expression directly?", answer: "Convert it to decimal degrees first or enter the corresponding number of arcseconds. The field expects a single numeric value with a selected unit." },
    ],
    sources: [{ name: "NIST SI publication and accepted angular units", url: "https://www.nist.gov/pml/special-publication-330/sp-330-section-5" }],
  },
  "z-score-calculator": {
    description: "Standardize an observation relative to a mean and standard deviation and estimate percentiles under a normal model.",
    sections: [
      { heading: "Choose the distribution used for comparison", paragraphs: [
        "A z-score expresses the distance between an observed value and a reference mean in units of the reference standard deviation. It is useful for comparing observations reported on different scales if both standardizations use appropriate reference groups. Enter the observed value, the mean of the reference group and that group's standard deviation. Use matching units for the observation, mean and deviation.",
        "A positive score lies above the reference mean, a negative score is below it, and zero means the observation equals the mean. This arithmetic works with a reference mean and positive deviation even if a data set is not normally distributed. The optional percentage interpretations shown separately use a standard normal model. They are appropriate only when that distribution is a reasonable model for the population or statistic you are analyzing."
      ] },
      { heading: "Standardize first and then read normal-tail probabilities", paragraphs: [
        "Subtract the mean from the observation and divide by the standard deviation. For a normal model, the estimated fraction below the z-score is the normal cumulative distribution function evaluated at that score. The fraction above is its complement, calculated directly for the smaller tail to avoid unnecessary cancellation. The two-tail result counts observations at least as far from the mean in either direction. The calculator uses a numerical approximation for the cumulative probabilities.",
        "Take an observed score of 75 in a reference group with mean 60 and standard deviation 10. The difference is 15, so dividing it by 10 gives a z-score of 1.5. In a standard normal model about 93.319% of observations are below that z-score, and about 6.681% are above it. Doubling the smaller tail gives a two-tail probability of about 13.361%. The same two-tail probability applies to a score of negative 1.5."
      ] },
      { heading: "Check whether the normal model fits the question", paragraphs: [
        "A strongly skewed group, a bounded test with many maximum scores or a mixture of populations can produce a percentile that differs substantially from the normal estimate. When you have the original reference observations, an empirical percentile can be a more direct way to compare rank. Inspect the distribution and the way the reference group was selected before interpreting the model percentages.",
        "Use the appropriate measure of spread. The standard deviation of individual values is not the standard error of a sample mean. If you are comparing group means in an inference procedure, calculate the relevant standard error and follow the assumptions of that procedure. A standard deviation of zero indicates the reference values are all the same in that model. Division then cannot place observations on a meaningful standardized scale."
      ] },
    ],
    questions: [
      { question: "Can I use a negative observation or mean?", answer: "Enter negative observations or means with their original signs and supply a positive standard deviation. The subtraction evaluates the observation relative to the reference mean." },
      { question: "Does a z-score of two imply the same rank in every data set?", answer: "A z-score of two describes a distance of two standard deviations above the mean. Its percentile depends on the distribution of the reference values." },
      { question: "What happens at the mean?", answer: "The z-score is zero. The normal model places half the distribution on either side and gives a two-tail probability of one." },
      { question: "What does a small normal-tail estimate mean?", answer: "It indicates that observations that far out are unusual under the supplied mean, standard deviation and normal assumption. It is not the probability that the observation was measured incorrectly. Another reference group or a distribution with heavier tails could give a different estimate." },
    ],
    sources: [{ name: "NIST statistical handbook normal distribution", url: "https://www.itl.nist.gov/div898/handbook/eda/section3/eda3661.htm" }],
  },
  "nth-root-calculator": {
    description: "Find the principal real nth root of a signed radicand with a positive whole-number degree.",
    sections: [
      { heading: "Identify the exponent you want to undo", paragraphs: [
        "An nth root reverses raising a number to an integer power. The radicand is the number under the root sign, and the degree identifies the power. Enter a positive whole-number degree. Two asks for a square root, three for a cube root, and one returns the radicand itself. The calculation returns the principal real root, the conventional non-negative value for a positive radicand.",
        "For a negative radicand, an odd degree gives a negative real root. A negative number raised to an odd integer power remains negative. An even power of a real number cannot produce a negative radicand, so the calculator displays an explanation rather than returning a real number. A zero radicand has a root of zero for every allowed positive degree."
      ] },
      { heading: "Work through a signed root and check it by raising to a power", paragraphs: [
        "For a positive radicand, the nth root is the radicand raised to the reciprocal of the degree. For a negative radicand with odd degree, take the same root of the magnitude and attach a negative sign. This avoids interpreting a fractional exponent of a negative number as a complex quantity. As a check, raise the signed result to the original integer degree and compare it with the entered number.",
        "For the cube root of negative 125, enter a radicand of −125 and a degree of 3. The magnitude of the cube root is five because five cubed is 125. Applying the negative sign gives −5 and multiplying −5 by itself three times gives −125. For a positive example, the fourth root of 81 is 3 because 3 multiplied by itself four times is 81."
      ] },
      { heading: "Distinguish root notation from solving an equation", paragraphs: [
        "The principal square root of 9 is 3. The equation asking for all real numbers whose square is 9 has both 3 and −3 as solutions. The distinction matters when isolating a variable in algebra. This tool evaluates the principal root, so it shows one output even where a related polynomial equation may have multiple real or complex solutions.",
        "Many roots are irrational and cannot be written in a finite decimal expansion. The field accepts decimal or scientific input, and the display rounds to a limited precision. For example, squaring a rounded decimal representation of the square root of 2 can give a value close to 2 rather than exactly 2. In a calculation where exact structure matters, retain the symbolic root or delay rounding until the last step. Very high degrees can produce a displayed result near one."
      ] },
    ],
    questions: [
      { question: "Can I enter a degree such as 2.5?", answer: "The calculator uses positive integer degrees. Fractional exponents describe a broader family of operations, with different conventions for negative bases." },
      { question: "What does a radicand between zero and one do?", answer: "With degree greater than one, its principal root is larger than the radicand but still less than one." },
      { question: "Why is there no real square root of −4?", answer: "A real number and its negative both have non-negative squares. Complex roots are outside this real-number calculator." },
      { question: "What does a root tell me about repeated growth?", answer: "If a quantity grows by the same factor in each of several equal periods, taking the corresponding root of the overall growth factor gives the factor per period. For example, an overall factor of eight after three periods has a per-period factor of two. Convert a factor to a rate by subtracting one." },
    ],
  },
  "coefficient-of-variation-calculator": {
    description: "Compute relative dispersion from either a sample or population standard deviation and a positive arithmetic mean.",
    sections: [
      { heading: "Use measurements with a meaningful zero", paragraphs: [
        "The coefficient of variation expresses standard deviation relative to the arithmetic mean. It describes spread as a percentage of the mean and can help compare variability for measurements with different typical sizes. Enter non-negative observations made on the same scale. Use data with a meaningful zero, such as measured distances or times. A temperature scale with an arbitrary zero can give a different coefficient after shifting the scale without any change in the physical spread.",
        "Choose sample mode if the observations are a sample used to estimate spread, or population mode if they make up the complete group you want to describe. Enter the individual values rather than the mean and deviation of each subgroup. The form accepts numbers separated by commas, spaces, semicolons or line breaks. Check that a separator inside a grouped thousands figure is removed so that the figure is not read as two separate observations."
      ] },
      { heading: "Compute the mean and the selected standard deviation", paragraphs: [
        "Add the observations and divide by their count to find the arithmetic mean. Subtract the mean from each observation, square those differences and sum them. Divide the sum of squares by the count for population variance or by one less than the count for sample variance. The square root is the corresponding standard deviation. Divide that deviation by the mean and multiply by 100 to calculate the coefficient of variation.",
        "For the observations 2, 4 and 6, the mean is 4. Squared deviations from the mean are 4, 0 and 4, summing to 8. The sample standard deviation is the square root of 8 divided by 2, or 2. The sample coefficient is 50%. The population standard deviation is the square root of 8 divided by 3, approximately 1.633, so the population coefficient is approximately 40.825%."
      ] },
      { heading: "Consider whether relative spread answers your question", paragraphs: [
        "A higher coefficient can indicate larger variation relative to the mean under a consistent definition. It does not by itself show why values differ or whether the variation crosses a specification. Outliers can influence both dispersion and mean. Review the raw measurements or an appropriate plot before using the single number to compare processes. Pick a spread measure that remains meaningful when the typical level is very small.",
        "Multiplying every value by the same positive unit conversion factor changes the mean and standard deviation in the same proportion. Their ratio is unchanged. Adding a constant can change the ratio and can make comparisons invalid if the constant changes the scale origin. An all-zero list has no meaningful coefficient because the mean is zero. A list of identical positive values has zero spread and a zero coefficient."
      ] },
    ],
    questions: [
      { question: "Why do sample and population results differ?", answer: "Their variance divisors differ. Sample mode divides squared deviations by one less than the number of values and therefore requires at least two." },
      { question: "Should I combine lists with different units?", answer: "Convert observations to the same unit before entering them. Comparing coefficients from separate compatible data sets is different from computing one coefficient for the pooled measurements." },
      { question: "Can I classify a process as safe from its coefficient?", answer: "The coefficient is a measure of relative spread. Safety or performance decisions need the relevant specifications and evidence about the actual measurements. Two processes with the same coefficient can have very different means, operating ranges and outcomes." },
    ],
    sources: [{ name: "NIST definition of coefficient of variation", url: "https://www.itl.nist.gov/div898/software/dataplot/refman2/auxillar/coefvari.htm" }],
  },
  "harmonic-mean-calculator": {
    description: "Calculate the harmonic mean of positive values and compare it with the arithmetic mean.",
    sections: [
      { heading: "Decide whether each rate covers the same amount of work", paragraphs: [
        "The harmonic mean is useful when averaging positive rates over equal amounts of the quantity in each rate's numerator. For example, if the distances traveled at different speeds are equal, averaging the speeds arithmetically misses that the slower segment takes longer. A harmonic mean effectively accounts for the time spent on each segment. It can also describe the reciprocal of an average unit cost or another relationship in which reciprocals are the primary values to add.",
        "Enter the list of positive measurements on a common scale. Use commas, spaces, semicolons or new lines between observations. Do not include a currency symbol, unit label or thousands separator in each number. Write down what makes the observations equally weighted for your purpose. If one part of a trip is twice as long as another, the unweighted harmonic mean of the speeds cannot represent that trip without separate distance weighting."
      ] },
      { heading: "Average the reciprocals and invert once", paragraphs: [
        "Take the reciprocal of each value, add the reciprocals and divide by the number of observations. Then take the reciprocal of the average. Equivalently, divide the number of values by the sum of their reciprocals. The calculator also shows the arithmetic mean, which adds the original values and divides by their count. The harmonic mean is sensitive to small rates because their reciprocals contribute more to the sum.",
        "Suppose you drive 30 miles at 30 miles per hour and another 30 miles at 60 miles per hour. The first segment takes one hour and the second takes half an hour. The trip covers 60 miles in 1.5 hours, or 40 miles per hour. In the calculator, entering 30 and 60 gives a harmonic mean of 40 and an arithmetic mean of 45. The equal distances explain why the harmonic result matches the trip average."
      ] },
      { heading: "Use the right weights and handle gaps explicitly", paragraphs: [
        "If durations are equal instead, averaging the speeds arithmetically gives distance divided by total time. If distances and durations differ, calculate the total amount traveled and total time separately or use weights based on distance. This tool treats each listed value as one observation with equal harmonic weight. Repeated entries can represent repeated equal segments when that is actually how the data were collected.",
        "A zero value makes its reciprocal undefined. A negative value introduces a different mathematical interpretation, possibly including cancellation in the reciprocal sum. Use strictly positive values here. If a zero in your data means a vehicle stopped, account for that stopped time directly in total trip time. A missing speed should be resolved with the original travel record rather than replacing it by zero or silently omitting it."
      ] },
    ],
    questions: [
      { question: "Can the harmonic mean be larger than the arithmetic mean?", answer: "For positive values with equal weights, it is at most the arithmetic mean. The two are equal when every value is the same." },
      { question: "What if all values are expressed in kilometres per hour?", answer: "The resulting harmonic and arithmetic means are both in kilometres per hour if every input uses that unit. Convert all observations first if a trip record mixes miles per hour and kilometres per hour." },
      { question: "How do I average rates on segments of unequal length?", answer: "Divide total distance by the sum of the times. With known segment speeds, each segment time is its distance divided by its speed." },
    ],
  },
};
