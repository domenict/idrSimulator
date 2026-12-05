// AGI and dependent logic similar in idrCertficiation
function getBorrowerTaxBomb(basicInfo, balance, borrower, year, previousBorrowerData) {
    const { borrowerAGI, borrowerDependents, borrowerFilingType, borrowerResidency } = getBorrowerFilingData(basicInfo, borrower);

    const isPSLF = basicInfo[borrower].pslfEligible;
    const stateTaxesForgiveness = TAXES_IDR_FORGIVENESS.includes(borrowerResidency);
    const stateTaxesPSLF = TAXES_PSLF_FORGIVENESS.includes(borrowerResidency);
    const stateTaxesRequired = (isPSLF) ? stateTaxesPSLF : stateTaxesForgiveness;

    return {
        federalTaxedForgiveness: (isPSLF) ? 0 : calculateBrackets(FEDERAL_GLOBALS, borrowerFilingType, borrowerAGI, borrowerDependents, balance, year, { ...previousBorrowerData, statePSLFOverride: false }),
        stateTaxedForgiveness: (!stateTaxesRequired) ? 0 : calculateBrackets(STATE_GLOBALS[borrowerResidency], borrowerFilingType, borrowerAGI, borrowerDependents, balance, year, { ...previousBorrowerData, statePSLFOverride: Boolean(stateTaxesPSLF) })
    };
}

function calculateBrackets(taxData, filingType, agi, dependents, balance, year, previousBorrowerData, header) {
    const dependentExemptions = taxData.DEPENDENT_EXEMPTION * dependents;
    const personalExemptions = taxData.PERSONAL_EXEMPTIONS[filingType];
    const totalExemptions = dependentExemptions + personalExemptions;

    const deduction = taxData.STANDARD_DEDUCTIONS[filingType] + totalExemptions;
    const brackets = taxData.INCOME_BRACKETS[filingType];
    const growthFactor = Math.pow(taxData.CPI_U_MULTIPLIER, year);
    const scaledDeduction = deduction * growthFactor;

    const sameYearForgiveness = previousBorrowerData.sameYearForgiveness;
    const filingJointly = filingType === 'MFJ';
    const previousBorrowerPSLFEligible = previousBorrowerData.pslfEligible;
    const statePSLFOverride = previousBorrowerData.statePSLFOverride;
    const offsetStart = sameYearForgiveness && filingJointly  && (!previousBorrowerPSLFEligible || statePSLFOverride);

    let start = Math.max(0, agi - scaledDeduction);
    if (offsetStart) start += previousBorrowerData.balance;
    const end = start + balance;

    let total = 0;
    for (const bracket of brackets) {
        const min = bracket.min * growthFactor;
        const max = bracket.max * growthFactor;
        const rate = bracket.rate; 

        if (start >= max || end <= min) continue;

        const overlapMin = Math.max(start, min);
        const overlapMax = Math.min(end, max);
        if (overlapMax > overlapMin) {
            total += (overlapMax - overlapMin) * rate;
        }
    }
    return total;
}
