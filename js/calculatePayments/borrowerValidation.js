function validateBorrowers(basicInfo, loans) {
    const borrowers_BASE = Object.keys(loans);
    const validBorrowers = structuredClone(borrowers_BASE);

    borrowers_BASE.forEach(borrower => { 
        const noLoans = Object.keys(loans[borrower]).length === 0;
        const noBalance = getBorrowerLoanSum(loans[borrower]) === 0;
        const noRemainingPayments = getRemainingPayments(basicInfo, borrower) === 0;
        if (noLoans || noBalance || noRemainingPayments) {
            validBorrowers.splice(validBorrowers.indexOf(borrower), 1);
        }
    });

    return (validBorrowers.length > 0) ? validBorrowers : null;
}

function getBorrowerLoanSum(borrowerLoans) {
    let total = 0;
    const keys = Object.keys(borrowerLoans);
    for (let i = 0; i < keys.length; i++) {
        const principal = borrowerLoans[keys[i]].principal;
        const interestAccrual = borrowerLoans[keys[i]].interestAccrual;
        total += principal + interestAccrual;
    }
    return total;
}

function getRemainingPayments(basicInfo, borrower) {
    const planMap = ["old", 300, "new", 240, "rap", 360];
    const planIndex = planMap.indexOf(basicInfo[borrower].repaymentPlan) + 1;
    const pslfEligible = basicInfo[borrower].pslfEligible;
    const planMax = (pslfEligible) ? 120 : planMap[planIndex];
    return planMax - basicInfo[borrower].qualifiedPayments;
}

function getBorrowerFilingData(basicInfo, borrower) {
    const isMarried = basicInfo.married;
    const filingJointly = basicInfo.filingJointly;
    const residency = basicInfo.residency;

    let borrowerFamilySize = basicInfo.familySize;
    let borrowerDependents = basicInfo.dependents;
    let borrowerAGI = basicInfo[borrower].agi;
    let greaterAGI = 'self';
    const householdAGI = ['self', 'spouse'].reduce((total, b) => {
        if (basicInfo[b]) {
            const thisBorrowerAGI = basicInfo[b].agi;
            if (thisBorrowerAGI > basicInfo[greaterAGI].agi) greaterAGI = b;
            total += thisBorrowerAGI;
        }
        return total;
    }, 0);

    if (isMarried) {
        if (filingJointly) {
            borrowerAGI = householdAGI;
        } else {
            const isCommunityPropertyState = COMMUNITY_PROPERTY_STATES.indexOf(residency) !== -1;
            if (isCommunityPropertyState) borrowerAGI = householdAGI / 2;
            borrowerDependents = (borrower === greaterAGI) ? borrowerDependents : 0;
            borrowerFamilySize = 1 + borrowerDependents;
        }
    }

    const filingType = (() => {
        if (isMarried) {
            if (filingJointly) return 'MFJ';
            return 'MFS';
        } else {
            if (borrowerFamilySize > 1) return 'HOH';
            return 'SINGLE';
        }
    })();

    return {
        'borrowerAGI': borrowerAGI,
        'borrowerDependents': borrowerDependents,
        'borrowerFamilySize': borrowerFamilySize,
        'borrowerFilingType': filingType,
        'borrowerResidency': residency
    }
}
