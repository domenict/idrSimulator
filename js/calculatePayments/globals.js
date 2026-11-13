/* -------------------------------------------------
    GLOBAL VARIABLES / PROTOTYPES (F0R 2026)
------------------------------------------------- */
const COMMUNITY_PROPERTY_STATES = ['az', 'ca', 'id', 'la', 'nv', 'nm', 'tx', 'wa', 'wi'];
const TAXES_IDR_FORGIVENESS = ['ms', 'nc', 'in', 'ar', 'wi'];
const TAXES_PSLF_FORGIVENESS = ['ms'];

// Update annually via https://aspe.hhs.gov/topics/poverty-economic-mobility/poverty-guidelines and AI tools
// "Consumer Price Index for All Urban Consumers" estimate for next 30 years
const FEDERAL_GLOBALS = {
    'BASE_POVERTY': { ak: 19550, hi: 17990, base: 15650 },
    'INCREMENT_POVERTY': { ak: 6880, hi: 6330, base: 5500 },
    'CPI_U_MULTIPLIER': 1.028,  
    'STANDARD_DEDUCTIONS': {
        'SINGLE'    : 16100,
        'HOH'       : 24150,
        'MFJ'       : 32200,
        'MFS'       : 16100,
    },
    'PERSONAL_EXEMPTIONS': {
        'SINGLE' : 0,
        'HOH'    : 0,
        'MFJ'    : 0,
        'MFS'    : 0,
    },
    'DEPENDENT_EXEMPTION': 0,
    'INCOME_BRACKETS': {
        'SINGLE': [
            {'min': 0,          'max': 12400,       'rate': 0.10 },
            {'min': 12401,      'max': 50400,       'rate': 0.12 },
            {'min': 50401,      'max': 105700,      'rate': 0.22 },
            {'min': 105701,     'max': 201775,      'rate': 0.24 },
            {'min': 201776,     'max': 256225,      'rate': 0.32 },
            {'min': 256226,     'max': 640600,      'rate': 0.35 },
            {'min': 640601,     'max': Infinity,    'rate': 0.37 },
        ],
        'HOH': [
            {'min': 0,          'max': 17700,       'rate': 0.10 },
            {'min': 17701,      'max': 67450,       'rate': 0.12 },
            {'min': 67451,      'max': 105700,      'rate': 0.22 },
            {'min': 105701,     'max': 201750,      'rate': 0.24 },
            {'min': 201751,     'max': 256200,      'rate': 0.32 },
            {'min': 256201,     'max': 640600,      'rate': 0.35 },
            {'min': 640601,     'max': Infinity,    'rate': 0.37 },
        ],
        'MFJ': [
            {'min': 0,          'max': 24800,       'rate': 0.10 },
            {'min': 24801,      'max': 100800,      'rate': 0.12 },
            {'min': 100801,     'max': 211400,      'rate': 0.22 },
            {'min': 211401,     'max': 403550,      'rate': 0.24 },
            {'min': 403551,     'max': 512450,      'rate': 0.32 },
            {'min': 512451,     'max': 768700,      'rate': 0.35 },
            {'min': 768701,     'max': Infinity,    'rate': 0.37 },
        ],
        'MFS': [
            {'min': 0,          'max': 12400,       'rate': 0.10 },
            {'min': 12401,      'max': 50400,       'rate': 0.12 },
            {'min': 50401,      'max': 105700,      'rate': 0.22 },
            {'min': 105701,     'max': 201775,      'rate': 0.24 },
            {'min': 201776,     'max': 256225,      'rate': 0.32 },
            {'min': 256226,     'max': 384350,      'rate': 0.35 },
            {'min': 384351,     'max': Infinity,    'rate': 0.37 },
        ],
    }
}

const STATE_GLOBALS = {
    'ms': {
        'CPI_U_MULTIPLIER': 1,
        'STANDARD_DEDUCTIONS': {
            'SINGLE' : 2300,
            'HOH'    : 3400,
            'MFJ'    : 4600,
            'MFS'    : 2300,
        },
        'PERSONAL_EXEMPTIONS': {
            'SINGLE' : 6000,
            'HOH'    : 8000,
            'MFJ'    : 12000,
            'MFS'    : 6000,
        },
        'DEPENDENT_EXEMPTION': 1500,
        'INCOME_BRACKETS': {
            'SINGLE': [
                {'min': 0,      'max': 10000,    'rate': 0.00 },
                {'min': 10001,  'max': Infinity, 'rate': 0.04 },
            ],
            'HOH': [
                {'min': 0,      'max': 10000,    'rate': 0.00 },
                {'min': 10001,  'max': Infinity, 'rate': 0.04 },
            ],
            'MFJ': [
                {'min': 0,      'max': 20000,    'rate': 0.00 },
                {'min': 20001,  'max': Infinity, 'rate': 0.04 },
            ],
            'MFS': [
                {'min': 0,      'max': 10000,    'rate': 0.00 },
                {'min': 10001,  'max': Infinity, 'rate': 0.04 },
            ],
        }
    }, 
    'nc': {
        'CPI_U_MULTIPLIER': 1,
        'STANDARD_DEDUCTIONS': {
            'SINGLE' : 12750,
            'HOH'    : 19125,
            'MFJ'    : 25500,
            'MFS'    : 12750,
        },
        'PERSONAL_EXEMPTIONS': {
            'SINGLE' : 0,
            'HOH'    : 0,
            'MFJ'    : 0,
            'MFS'    : 0,
        },
        'DEPENDENT_EXEMPTION': 0,
        'INCOME_BRACKETS': {
            'SINGLE': [
                {'min': 0,      'max': Infinity, 'rate': 0.0399 },
            ],
            'HOH': [
                {'min': 0,      'max': Infinity, 'rate': 0.0399 },
            ],
            'MFJ': [
                {'min': 0,      'max': Infinity, 'rate': 0.0399 },
            ],
            'MFS': [
                {'min': 0,      'max': Infinity, 'rate': 0.0399 },
            ],
        }
    }, 
    'in': {
        'CPI_U_MULTIPLIER': 1,
        'STANDARD_DEDUCTIONS': {
            'SINGLE' : 0,
            'HOH'    : 0,
            'MFJ'    : 0,
            'MFS'    : 0,
        },
        'PERSONAL_EXEMPTIONS': {
            'SINGLE' : 1000,
            'HOH'    : 1000,
            'MFJ'    : 2000,
            'MFS'    : 1000,
        },
        'DEPENDENT_EXEMPTION': 1500,
        'INCOME_BRACKETS': {
            'SINGLE': [
                {'min': 0,      'max': Infinity, 'rate': 0.0295 },
            ],
            'HOH': [
                {'min': 0,      'max': Infinity, 'rate': 0.0295 },
            ],
            'MFJ': [
                {'min': 0,      'max': Infinity, 'rate': 0.0295 },
            ],
            'MFS': [
                {'min': 0,      'max': Infinity, 'rate': 0.0295 },
            ],
        }
    }, 
    'ar': {
        'CPI_U_MULTIPLIER': Math.min(1.03, FEDERAL_GLOBALS.CPI_U_MULTIPLIER),
        'STANDARD_DEDUCTIONS': {
            'SINGLE' : 2470,
            'HOH'    : 2470,
            'MFJ'    : 4940,
            'MFS'    : 2470,
        },
        'PERSONAL_EXEMPTIONS': {
            'SINGLE' : 0,
            'HOH'    : 0,
            'MFJ'    : 0,
            'MFS'    : 0,
        },
        'DEPENDENT_EXEMPTION': 0,
        'INCOME_BRACKETS': {
            'SINGLE': [
                {'min': 0,      'max': 5600,     'rate': 0.00  },
                {'min': 5601,   'max': 11200,    'rate': 0.02  },
                {'min': 11201,  'max': 16000,    'rate': 0.03  },
                {'min': 16001,  'max': 26400,    'rate': 0.034 },
                {'min': 26401,  'max': Infinity, 'rate': 0.037 },
            ],
            'HOH': [
                {'min': 0,      'max': 5600,     'rate': 0.00  },
                {'min': 5601,   'max': 11200,    'rate': 0.02  },
                {'min': 11201,  'max': 16000,    'rate': 0.03  },
                {'min': 16001,  'max': 26400,    'rate': 0.034 },
                {'min': 26401,  'max': Infinity, 'rate': 0.037 },
            ],
            'MFJ': [
                {'min': 0,      'max': 5600,     'rate': 0.00  },
                {'min': 5601,   'max': 11200,    'rate': 0.02  },
                {'min': 11201,  'max': 16000,    'rate': 0.03  },
                {'min': 16001,  'max': 26400,    'rate': 0.034 },
                {'min': 26401,  'max': Infinity, 'rate': 0.037 },
            ],
            'MFS': [
                {'min': 0,      'max': 5600,     'rate': 0.00  },
                {'min': 5601,   'max': 11200,    'rate': 0.02  },
                {'min': 11201,  'max': 16000,    'rate': 0.03  },
                {'min': 16001,  'max': 26400,    'rate': 0.034 },
                {'min': 26401,  'max': Infinity, 'rate': 0.037 },
            ],
        }
    }, 
    'wi': {
        'CPI_U_MULTIPLIER': FEDERAL_GLOBALS.CPI_U_MULTIPLIER,
        'STANDARD_DEDUCTIONS': {
            'SINGLE' : 13960,
            'HOH'    : 18030,
            'MFJ'    : 25840,
            'MFS'    : 12270,
        },
        'PERSONAL_EXEMPTIONS': {
            'SINGLE' : 700,
            'HOH'    : 700,
            'MFJ'    : 1400,
            'MFS'    : 700,
        },
        'DEPENDENT_EXEMPTION': 700,
        'INCOME_BRACKETS': {
            'SINGLE': [
                {'min': 0,      'max': 15110,    'rate': 0.035  },
                {'min': 15111,  'max': 51950,    'rate': 0.044  },
                {'min': 51951,  'max': 332720,   'rate': 0.053  },
                {'min': 332721, 'max': Infinity, 'rate': 0.0765 },
            ],
            'HOH': [
                {'min': 0,      'max': 15110,    'rate': 0.035  },
                {'min': 15111,  'max': 51950,    'rate': 0.044  },
                {'min': 51951,  'max': 332720,   'rate': 0.053  },
                {'min': 332721, 'max': Infinity, 'rate': 0.0765 },
            ],
            'MFJ': [
                {'min': 0,      'max': 20150,    'rate': 0.035  },
                {'min': 20151,  'max': 69260,    'rate': 0.044  },
                {'min': 69261,  'max': 443630,   'rate': 0.053  },
                {'min': 443631, 'max': Infinity, 'rate': 0.0765 },
            ],
            'MFS': [
                {'min': 0,      'max': 10080,    'rate': 0.035  },
                {'min': 10081,  'max': 34630,    'rate': 0.044  },
                {'min': 34631,  'max': 221820,   'rate': 0.053  },
                {'min': 221821, 'max': Infinity, 'rate': 0.0765 },
            ],
        }
    }
}
