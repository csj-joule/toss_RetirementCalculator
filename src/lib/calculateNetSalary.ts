import {
  EARNED_INCOME_DEDUCTION_BRACKETS,
  EARNED_INCOME_TAX_CREDIT_LIMITS,
  EMPLOYMENT_INSURANCE_RATE,
  HEALTH_INSURANCE_RATE,
  INCOME_TAX_BRACKETS,
  LOCAL_INCOME_TAX_RATE,
  LONG_TERM_CARE_RATE,
  NATIONAL_PENSION_INCOME_CAP,
  NATIONAL_PENSION_INCOME_FLOOR,
  NATIONAL_PENSION_RATE,
  PERSONAL_DEDUCTION_PER_PERSON,
} from "../constants/rates2026";

export interface NetSalaryInput {
  /** 세전 월급여(비과세액 포함 총액) */
  monthlyGrossPay: number;
  /** 본인 포함 부양가족 수 (최소 1) */
  dependents: number;
  /** 월 비과세액 (식대 등) */
  nonTaxableAmount: number;
}

export interface NetSalaryResult {
  monthlyGrossPay: number;
  taxableMonthlyPay: number;
  nationalPension: number;
  healthInsurance: number;
  longTermCare: number;
  employmentInsurance: number;
  incomeTax: number;
  localIncomeTax: number;
  totalDeduction: number;
  monthlyNetPay: number;
  annualNetPay: number;
}

/** 구간별 "기준액 + (금액 - 이전구간상한) × 요율" 형태 계산 (근로소득공제) */
function calcEarnedIncomeDeduction(annualPay: number): number {
  let prevUpTo = 0;
  for (const bracket of EARNED_INCOME_DEDUCTION_BRACKETS) {
    if (annualPay <= bracket.upTo) {
      return bracket.base + (annualPay - prevUpTo) * bracket.rate;
    }
    prevUpTo = bracket.upTo;
  }
  return 0;
}

/** 누진세율표 기반 산출세액 계산: 과세표준 × 세율 - 누진공제액 */
function calcProgressiveTax(taxBase: number): number {
  for (const bracket of INCOME_TAX_BRACKETS) {
    if (taxBase <= bracket.upTo) {
      return Math.max(0, taxBase * bracket.rate - bracket.deduction);
    }
  }
  return 0;
}

/** 총급여 구간별 근로소득세액공제 한도(선형 체감 구간 포함) */
function calcTaxCreditLimit(annualPay: number): number {
  const [tier1, tier2, tier3, tier4] = EARNED_INCOME_TAX_CREDIT_LIMITS;
  if (annualPay <= tier1.upTo) return tier1.limit;
  if (annualPay <= tier2.upTo) {
    return Math.max(tier2.limit, tier1.limit - (annualPay - tier1.upTo) * 0.008);
  }
  if (annualPay <= tier3.upTo) {
    return Math.max(tier3.limit, tier2.limit - (annualPay - tier2.upTo) * 0.5);
  }
  return Math.max(tier4.limit, tier3.limit - (annualPay - tier3.upTo) * 0.5);
}

function calcEarnedIncomeTaxCredit(calculatedTax: number, annualPay: number): number {
  const rawCredit =
    calculatedTax <= 1_300_000
      ? calculatedTax * 0.55
      : 1_300_000 * 0.55 + (calculatedTax - 1_300_000) * 0.3;
  return Math.min(rawCredit, calcTaxCreditLimit(annualPay));
}

/**
 * 월 급여 기준 실수령액을 계산합니다.
 * 소득세는 국세청 근로소득 간이세액표의 산출 근거(근로소득공제 → 인적/특별소득공제 →
 * 누진세율 → 근로소득세액공제)를 그대로 연산해 근사한 값으로, 실제 간이세액표 조회값과
 * 소폭 오차가 있을 수 있습니다. 정밀한 값이 필요하면 국세청 홈택스 모의계산으로 대조하세요.
 */
export function calculateNetSalary({
  monthlyGrossPay,
  dependents,
  nonTaxableAmount,
}: NetSalaryInput): NetSalaryResult {
  const taxableMonthlyPay = Math.max(0, monthlyGrossPay - nonTaxableAmount);

  const pensionBase = Math.min(
    Math.max(taxableMonthlyPay, NATIONAL_PENSION_INCOME_FLOOR),
    NATIONAL_PENSION_INCOME_CAP,
  );
  const nationalPension = Math.round(pensionBase * NATIONAL_PENSION_RATE);
  const healthInsurance = Math.round(taxableMonthlyPay * HEALTH_INSURANCE_RATE);
  const longTermCare = Math.round(healthInsurance * LONG_TERM_CARE_RATE);
  const employmentInsurance = Math.round(taxableMonthlyPay * EMPLOYMENT_INSURANCE_RATE);

  const annualTaxablePay = taxableMonthlyPay * 12;
  const earnedIncomeDeduction = calcEarnedIncomeDeduction(annualTaxablePay);
  const earnedIncomeAmount = Math.max(0, annualTaxablePay - earnedIncomeDeduction);

  const personalDeduction = Math.max(1, dependents) * PERSONAL_DEDUCTION_PER_PERSON;
  const annualSocialInsurance =
    (nationalPension + healthInsurance + longTermCare + employmentInsurance) * 12;

  const taxBase = Math.max(0, earnedIncomeAmount - personalDeduction - annualSocialInsurance);
  const calculatedTax = calcProgressiveTax(taxBase);
  const taxCredit = calcEarnedIncomeTaxCredit(calculatedTax, annualTaxablePay);
  const determinedAnnualTax = Math.max(0, calculatedTax - taxCredit);

  const incomeTax = Math.round(determinedAnnualTax / 12);
  const localIncomeTax = Math.round(incomeTax * LOCAL_INCOME_TAX_RATE);

  const totalDeduction =
    nationalPension + healthInsurance + longTermCare + employmentInsurance + incomeTax + localIncomeTax;
  const monthlyNetPay = monthlyGrossPay - totalDeduction;

  return {
    monthlyGrossPay,
    taxableMonthlyPay,
    nationalPension,
    healthInsurance,
    longTermCare,
    employmentInsurance,
    incomeTax,
    localIncomeTax,
    totalDeduction,
    monthlyNetPay,
    annualNetPay: monthlyNetPay * 12,
  };
}
