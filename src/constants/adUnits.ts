/**
 * 앱인토스 콘솔(https://apps-in-toss.toss.im)에서 광고 유닛을 발급받은 뒤
 * 아래 테스트 ID를 실제 adGroupId로 교체하세요. 교체 전까지는 테스트 광고만 노출됩니다.
 */
export const AD_UNITS = {
  // TODO: 배너(InlineAd)는 공식 테스트 adGroupId가 문서에 명시되어 있지 않습니다.
  // 앱인토스 콘솔(광고 > 광고그룹 관리)에서 배너 광고그룹을 만들고 발급받은 ID로 채워주세요.
  banner: "",
  interstitial: "ait-ad-test-interstitial-id",
} as const;

/** 전면 광고는 매 계산마다 띄우지 않고 N번째 계산마다 한 번만 노출해 이탈을 줄입니다. */
export const INTERSTITIAL_AD_INTERVAL = 2;
