/**
 * 2026년 기준 4대보험 요율 및 소득세 계산 상수
 * 매년 1월 요율이 개정되므로, 연도별로 파일을 분리해 관리합니다.
 * (예: rates2027.ts를 새로 만들고 아래 값만 갱신)
 *
 * 출처: 보건복지부 고시(건강보험료율), 국민연금공단(기준소득월액 상·하한액),
 *       고용노동부(고용보험료율), 국세청(근로소득공제·세율·근로소득세액공제)
 */

export const YEAR = 2026;

/** 국민연금: 근로자 부담분 (전체 요율 9.5%의 절반) */
export const NATIONAL_PENSION_RATE = 0.0475;
/** 국민연금 기준소득월액 상한액/하한액 (2026.7~2027.6 적용분) */
export const NATIONAL_PENSION_INCOME_CAP = 6_590_000;
export const NATIONAL_PENSION_INCOME_FLOOR = 410_000;

/** 건강보험: 근로자 부담분 (전체 요율 7.19%의 절반) */
export const HEALTH_INSURANCE_RATE = 0.03595;
/** 장기요양보험: 건강보험료 대비 요율 */
export const LONG_TERM_CARE_RATE = 0.1295;

/** 고용보험: 근로자 부담분 */
export const EMPLOYMENT_INSURANCE_RATE = 0.009;

/** 월 비과세액(식대 등) 기본값 - 사용자가 화면에서 조정 가능 */
export const DEFAULT_NON_TAXABLE_AMOUNT = 200_000;

/**
 * 근로소득공제 (연 환산 총급여 기준, 소득세법 제47조)
 * 실수령액 계산기 대부분이 사용하는 표준 공제표입니다.
 */
export const EARNED_INCOME_DEDUCTION_BRACKETS = [
  { upTo: 5_000_000, rate: 0.7, base: 0 },
  { upTo: 15_000_000, rate: 0.4, base: 3_500_000 },
  { upTo: 45_000_000, rate: 0.15, base: 7_500_000 },
  { upTo: 100_000_000, rate: 0.05, base: 12_000_000 },
  { upTo: Infinity, rate: 0.02, base: 14_750_000 },
];

/** 종합소득세 누진세율표 (2025년 개정 기준, 8단계) */
export const INCOME_TAX_BRACKETS = [
  { upTo: 14_000_000, rate: 0.06, deduction: 0 },
  { upTo: 50_000_000, rate: 0.15, deduction: 1_260_000 },
  { upTo: 88_000_000, rate: 0.24, deduction: 5_760_000 },
  { upTo: 150_000_000, rate: 0.35, deduction: 15_440_000 },
  { upTo: 300_000_000, rate: 0.38, deduction: 19_940_000 },
  { upTo: 500_000_000, rate: 0.4, deduction: 25_940_000 },
  { upTo: 1_000_000_000, rate: 0.42, deduction: 35_940_000 },
  { upTo: Infinity, rate: 0.45, deduction: 65_940_000 },
];

/** 인당 인적공제(기본공제) 금액 */
export const PERSONAL_DEDUCTION_PER_PERSON = 1_500_000;

/** 지방소득세는 소득세의 10% */
export const LOCAL_INCOME_TAX_RATE = 0.1;

/**
 * 근로소득세액공제 한도 (총급여 구간별, 소득세법 제59조)
 * 산출세액에서 이 공제를 뺀 금액이 최종 결정세액이 됩니다.
 */
export const EARNED_INCOME_TAX_CREDIT_LIMITS = [
  { upTo: 33_000_000, limit: 740_000 },
  { upTo: 70_000_000, limit: 660_000 }, // 74만원 - (총급여-3300만원)*0.8%, 최소 66만원
  { upTo: 120_000_000, limit: 500_000 }, // 66만원 - (총급여-7000만원)*50%, 최소 50만원
  { upTo: Infinity, limit: 200_000 }, // 50만원 - (총급여-1.2억)*50%, 최소 20만원
];

/** 주휴수당 계산에 쓰는 월 평균 주수 (365일 / 12개월 / 7일) */
export const AVERAGE_WEEKS_PER_MONTH = 4.345;
