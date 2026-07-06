import {
  loadFullScreenAd,
  showFullScreenAd,
} from "@apps-in-toss/web-framework";
import { useCallback, useEffect, useRef, useState } from "react";

interface UseFullScreenAdReturn {
  isAdLoaded: boolean;
  isSupported: boolean;
  /** 광고가 준비되어 있으면 노출하고, 아니면 조용히 아무 동작도 하지 않습니다. */
  showAd: () => void;
}

/**
 * 전면 광고(인터스티셜) 훅.
 * 참고문서: https://developers-apps-in-toss.toss.im/ads/intro.html
 */
export function useFullScreenAd(adGroupId: string): UseFullScreenAdReturn {
  const [isAdLoaded, setIsAdLoaded] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const unregisterRef = useRef<(() => void) | null>(null);

  const load = useCallback(() => {
    setIsAdLoaded(false);
    try {
      unregisterRef.current = loadFullScreenAd({
        options: { adGroupId },
        onEvent: (event) => {
          if (event.type === "loaded") setIsAdLoaded(true);
        },
        onError: (error) => {
          console.error("전면 광고 로드 실패:", error);
        },
      });
    } catch (error) {
      console.error("전면 광고 로드 실패:", error);
      setIsAdLoaded(false);
    }
  }, [adGroupId]);

  useEffect(() => {
    try {
      const supported = loadFullScreenAd.isSupported();
      setIsSupported(supported);
      if (supported) load();
    } catch (error) {
      console.info("인앱 광고를 지원하지 않는 환경입니다:", error);
      setIsSupported(false);
    }

    return () => {
      try {
        unregisterRef.current?.();
      } catch (error) {
        console.error("광고 정리(cleanup) 중 에러:", error);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showAd = useCallback(() => {
    if (!isSupported || !isAdLoaded) return;

    try {
      showFullScreenAd({
        options: { adGroupId },
        onEvent: (event) => {
          if (event.type === "dismissed" || event.type === "failedToShow") {
            setIsAdLoaded(false);
            load();
          }
        },
        onError: (error) => {
          console.error("전면 광고 표시 실패:", error);
          setIsAdLoaded(false);
          load();
        },
      });
    } catch (error) {
      console.error("전면 광고 표시 실패:", error);
      setIsAdLoaded(false);
      load();
    }
  }, [adGroupId, isAdLoaded, isSupported, load]);

  return { isAdLoaded, isSupported, showAd };
}
