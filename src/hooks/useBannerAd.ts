import { TossAds } from "@apps-in-toss/web-framework";
import { useEffect, useRef } from "react";

/**
 * 배너(인라인) 광고를 지정한 컨테이너에 붙입니다.
 * 참고문서: https://developers-apps-in-toss.toss.im/ads/intro.html
 */
export function useBannerAd(adGroupId: string) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!adGroupId || !containerRef.current) return;

    try {
      if (!TossAds.attachBanner.isSupported()) return;
    } catch (error) {
      console.info("배너 광고를 지원하지 않는 환경입니다:", error);
      return;
    }

    const { destroy } = TossAds.attachBanner(adGroupId, containerRef.current, {
      theme: "auto",
      variant: "card",
      callbacks: {
        onAdFailedToRender: (payload) => console.error("배너 광고 렌더 실패:", payload),
      },
    });

    return () => destroy();
  }, [adGroupId]);

  return containerRef;
}
