/**
 * Korean Stock Option Tax Calculator Logic (2024-2025)
 */

// 2024 Progressive Income Tax Brackets (South Korea)
const INCOME_TAX_BRACKETS = [
  { limit: 14000000, rate: 0.06, deduction: 0 },
  { limit: 50000000, rate: 0.15, deduction: 1260000 },
  { limit: 88000000, rate: 0.24, deduction: 5760000 },
  { limit: 150000000, rate: 0.35, deduction: 15440000 },
  { limit: 300000000, rate: 0.38, deduction: 19940000 },
  { limit: 500000000, rate: 0.40, deduction: 25940000 },
  { limit: 1000000000, rate: 0.42, deduction: 35940000 },
  { limit: Infinity, rate: 0.45, deduction: 65940000 },
];

/**
 * Calculates progressive income tax
 * @param {number} taxableIncome 
 * @returns {number}
 */
export const calculateIncomeTax = (taxableIncome) => {
  if (taxableIncome <= 0) return 0;
  
  const bracket = INCOME_TAX_BRACKETS.find(b => taxableIncome <= b.limit) || INCOME_TAX_BRACKETS[INCOME_TAX_BRACKETS.length - 1];
  const tax = taxableIncome * bracket.rate - bracket.deduction;
  return Math.max(0, tax);
};

/**
 * Calculates total tax for stock options
 * @param {Object} params
 * @param {number} params.quantity - Number of shares
 * @param {number} params.exercisePrice - Price at which option is exercised
 * @param {number} params.marketPriceAtExercise - Market price at the time of exercise
 * @param {number} params.salePrice - Price at which shares are sold
 * @param {number} params.annualSalary - Estimated annual salary (before exercise profit)
 * @param {boolean} params.isVenture - Whether the company is a certified venture company
 * @param {number} params.ventureExemptionUsed - Previously used venture exemption amount (cumulative)
 */
export const calculateStockOptionTax = ({
  quantity,
  exercisePrice,
  marketPriceAtExercise,
  salePrice,
  annualSalary = 0,
  isVenture = false,
  ventureExemptionUsed = 0,
}) => {
  // 1. Exercise Stage
  const exerciseProfitPerShare = Math.max(0, marketPriceAtExercise - exercisePrice);
  let totalExerciseProfit = exerciseProfitPerShare * quantity;
  
  let exemptAmount = 0;
  if (isVenture) {
    // Venture company exemption: Up to 200M KRW per year, 500M KRW cumulative
    const annualLimit = 200000000;
    const cumulativeLimit = 500000000;
    const remainingCumulative = Math.max(0, cumulativeLimit - ventureExemptionUsed);
    
    exemptAmount = Math.min(totalExerciseProfit, annualLimit, remainingCumulative);
  }
  
  const taxableExerciseProfit = Math.max(0, totalExerciseProfit - exemptAmount);
  
  // Income tax calculation: Tax on (Salary + Profit) - Tax on (Salary)
  const taxWithProfit = calculateIncomeTax(annualSalary + taxableExerciseProfit);
  const taxWithoutProfit = calculateIncomeTax(annualSalary);
  const incomeTax = taxWithProfit - taxWithoutProfit;
  const localIncomeTax = incomeTax * 0.1; // 10% of income tax
  
  const totalExerciseTax = incomeTax + localIncomeTax;
  
  // 2. Sale Stage
  const saleProfitPerShare = Math.max(0, salePrice - marketPriceAtExercise);
  const totalSaleProfit = saleProfitPerShare * quantity;
  
  // Capital Gains Tax (Yangdo)
  // Simplified: 10% for small shareholders in non-listed/listed companies (differs but 10% is common for small shares)
  // We'll use 11% (including local tax) for simplicity, or 22% for large amounts.
  // For this calculator, let's stick to 10% + 1% = 11%
  const capitalGainsTaxRate = 0.1;
  const capitalGainsTax = totalSaleProfit * capitalGainsTaxRate;
  const localCapitalGainsTax = capitalGainsTax * 0.1;
  
  const totalSaleTax = capitalGainsTax + localCapitalGainsTax;
  
  // Securities Transaction Tax (Jeung-gwon)
  // 0.18% for unlisted or common cases in 2024
  const transactionTaxRate = 0.0018;
  const transactionTax = (salePrice * quantity) * transactionTaxRate;
  
  return {
    exercise: {
      totalProfit: totalExerciseProfit,
      exemptAmount,
      taxableProfit: taxableExerciseProfit,
      incomeTax,
      localIncomeTax,
      totalTax: totalExerciseTax,
      netProfit: totalExerciseProfit - totalExerciseTax
    },
    sale: {
      totalProfit: totalSaleProfit,
      capitalGainsTax,
      localCapitalGainsTax,
      transactionTax,
      totalTax: totalSaleTax + transactionTax,
      netProfit: totalSaleProfit - (totalSaleTax + transactionTax)
    },
    summary: {
      totalInvested: exercisePrice * quantity,
      totalRevenue: salePrice * quantity,
      totalTax: totalExerciseTax + totalSaleTax + transactionTax,
      totalNetProfit: (totalExerciseProfit + totalSaleProfit) - (totalExerciseTax + totalSaleTax + transactionTax)
    }
  };
};
