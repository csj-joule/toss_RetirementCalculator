import { AD_UNITS } from "../constants/adUnits";
import { useBannerAd } from "../hooks/useBannerAd";

/**
 * 화면 하단에 배치하는 배너(인라인) 광고.
 * adGroupId가 비어 있으면(콘솔에서 발급 전) 아무것도 렌더링하지 않습니다.
 */
export function BannerAd() {
  const containerRef = useBannerAd(AD_UNITS.banner);

  if (!AD_UNITS.banner) return null;

  return <div ref={containerRef} style={{ padding: "8px 24px 24px" }} />;
}
