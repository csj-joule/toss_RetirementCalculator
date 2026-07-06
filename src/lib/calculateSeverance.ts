const DAY_MS = 24 * 60 * 60 * 1000;

export interface SeveranceInput {
  hireDate: Date;
  resignDate: Date;
  /** 퇴직 직전 3개월간 지급된 임금 총액 */
  threeMonthTotalPay: number;
}

export interface SeveranceResult {
  serviceDays: number;
  serviceYears: number;
  periodDays: number;
  averageDailyWage: number;
  severancePay: number;
  /** 계속근로기간 1년 미만이면 법정 퇴직금 지급 의무가 없습니다. */
  isEligible: boolean;
}

export function calculateSeverance({
  hireDate,
  resignDate,
  threeMonthTotalPay,
}: SeveranceInput): SeveranceResult {
  const serviceDays = Math.max(0, Math.round((resignDate.getTime() - hireDate.getTime()) / DAY_MS));

  const periodStart = new Date(resignDate);
  periodStart.setMonth(periodStart.getMonth() - 3);
  const periodDays = Math.max(1, Math.round((resignDate.getTime() - periodStart.getTime()) / DAY_MS));

  const averageDailyWage = threeMonthTotalPay / periodDays;
  const severancePay = averageDailyWage * 30 * (serviceDays / 365);

  return {
    serviceDays,
    serviceYears: serviceDays / 365,
    periodDays,
    averageDailyWage,
    severancePay: Math.max(0, severancePay),
    isEligible: serviceDays >= 365,
  };
}
