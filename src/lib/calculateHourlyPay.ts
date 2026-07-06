import { AVERAGE_WEEKS_PER_MONTH } from "../constants/rates2026";

export interface HourlyPayInput {
  hourlyWage: number;
  /** 하루 근무시간 */
  hoursPerDay: number;
  /** 주당 근무일수 */
  daysPerWeek: number;
}

export interface HourlyPayResult {
  weeklyWorkHours: number;
  /** 주 15시간 이상 근무 시 발생하는 주휴수당(주 단위) */
  weeklyHolidayPay: number;
  monthlyGrossPay: number;
}

/**
 * 시급제 근로자의 월 환산 급여를 계산합니다.
 * 주 15시간 이상 근무하면 근로기준법상 주휴수당(1일치 임금)이 추가로 발생합니다.
 */
export function calculateHourlyPay({
  hourlyWage,
  hoursPerDay,
  daysPerWeek,
}: HourlyPayInput): HourlyPayResult {
  const weeklyWorkHours = hoursPerDay * daysPerWeek;
  const isEligibleForHolidayPay = weeklyWorkHours >= 15;
  const weeklyHolidayPay = isEligibleForHolidayPay ? hourlyWage * Math.min(hoursPerDay, 8) : 0;

  const weeklyTotalPay = hourlyWage * weeklyWorkHours + weeklyHolidayPay;
  const monthlyGrossPay = weeklyTotalPay * AVERAGE_WEEKS_PER_MONTH;

  return {
    weeklyWorkHours,
    weeklyHolidayPay,
    monthlyGrossPay,
  };
}
