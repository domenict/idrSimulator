function getBorrowerTaxBomb(basicInfo, balance, borrowers, borrower, year, previousBorrowerData) {
    let dependents = basicInfo.dependents;
    const isMarried = basicInfo.married;
    const filingJointly = basicInfo.filingJointly;
    const filingType = (() => {
        if (isMarried) {
            if (filingJointly) return 'MFJ';

            const borrowerWithGreaterAGI = borrowers.reduce((highest, b) => basicInfo[b].agi > basicInfo[highest].agi ? b : highest);
            if (borrower !== borrowerWithGreaterAGI) dependents = 0;
            return 'MFS';
        } else {
            if (basicInfo.familySize > 1) return 'HOH';
            return 'SINGLE';
        }
    })();

    const filingBorrowers = filingType === 'MFJ' ? borrowers : [borrower];
    const agi = filingBorrowers.reduce((total, borrower) => {
        total += basicInfo[borrower].agi; //agi already scaled with annualGrowth during monthly payment simulation
        return total;
    }, 0);

    const isPSLF = basicInfo[borrower].pslfEligible;
    const state = basicInfo.residency;
    const stateTaxesForgiveness = TAXES_IDR_FORGIVENESS.includes(state);
    const stateTaxesPSLF = TAXES_PSLF_FORGIVENESS.includes(state);
    const stateTaxesRequired = (isPSLF) ? stateTaxesPSLF : stateTaxesForgiveness;

    return {
        federalTaxedForgiveness: (isPSLF) ? 0 : calculateBrackets(FEDERAL_GLOBALS, filingType, agi, dependents, balance, year, { ...previousBorrowerData, statePSLFOverride: false }),
        stateTaxedForgiveness: (!stateTaxesRequired) ? 0 : calculateBrackets(STATE_GLOBALS[state], filingType, agi, dependents, balance, year, { ...previousBorrowerData, statePSLFOverride: Boolean(stateTaxesPSLF) })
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
