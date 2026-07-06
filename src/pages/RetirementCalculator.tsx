import { colors } from "@toss/tds-colors";
import {
  FixedBottomCTA,
  List,
  ListRow,
  SegmentedControl,
  TextField,
  TopNavigation,
  TopNavigationBackButton,
} from "@toss/tds-mobile";
import { useMemo, useRef, useState } from "react";

import { BannerAd } from "../components/BannerAd";
import { AD_UNITS, INTERSTITIAL_AD_INTERVAL } from "../constants/adUnits";
import { useFullScreenAd } from "../hooks/useFullScreenAd";
import { calculateSeverance, type SeveranceResult } from "../lib/calculateSeverance";
import { commaize, formatWon, parseFormattedNumber } from "../lib/format";

interface RetirementCalculatorProps {
  onBack: () => void;
}

type InputMethod = "recentPay" | "annualSalary";

const priceFormat = {
  transform: (value: string | number) => commaize(value),
  reset: (value: string | number) => String(parseFormattedNumber(value)),
};

export function RetirementCalculator({ onBack }: RetirementCalculatorProps) {
  const [hireDate, setHireDate] = useState("");
  const [resignDate, setResignDate] = useState("");
  const [inputMethod, setInputMethod] = useState<InputMethod>("recentPay");
  const [recentThreeMonthPay, setRecentThreeMonthPay] = useState(0);
  const [annualSalary, setAnnualSalary] = useState(0);
  const [result, setResult] = useState<SeveranceResult | null>(null);

  const calcCountRef = useRef(0);
  const interstitial = useFullScreenAd(AD_UNITS.interstitial);

  const threeMonthTotalPay = useMemo(
    () => (inputMethod === "recentPay" ? recentThreeMonthPay : (annualSalary / 12) * 3),
    [inputMethod, recentThreeMonthPay, annualSalary],
  );

  const canCalculate = Boolean(hireDate) && Boolean(resignDate) && threeMonthTotalPay > 0;

  const handleCalculate = () => {
    if (!canCalculate) return;

    setResult(
      calculateSeverance({
        hireDate: new Date(hireDate),
        resignDate: new Date(resignDate),
        threeMonthTotalPay,
      }),
    );

    calcCountRef.current += 1;
    if (calcCountRef.current % INTERSTITIAL_AD_INTERVAL === 0) {
      interstitial.showAd();
    }
  };

  return (
    <>
      <TopNavigation
        leading={<TopNavigationBackButton aria-label="뒤로 가기" onClick={onBack} />}
        content="퇴직금 계산기"
      />

      <div style={{ padding: "8px 24px 120px", display: "flex", flexDirection: "column", gap: 20 }}>
        <TextField
          variant="box"
          label="입사일"
          type="date"
          value={hireDate}
          onChange={(e) => setHireDate(e.target.value)}
        />
        <TextField
          variant="box"
          label="퇴사일"
          type="date"
          value={resignDate}
          onChange={(e) => setResignDate(e.target.value)}
        />

        <SegmentedControl value={inputMethod} onChange={(v) => setInputMethod(v as InputMethod)}>
          <SegmentedControl.Item value="recentPay">최근 3개월 급여</SegmentedControl.Item>
          <SegmentedControl.Item value="annualSalary">연봉으로 환산</SegmentedControl.Item>
        </SegmentedControl>

        {inputMethod === "recentPay" ? (
          <TextField
            variant="box"
            label="퇴직 직전 3개월 총 지급액"
            help="세전 기본급 + 각종 수당(상여금 제외)의 3개월 합계예요."
            placeholder="0"
            suffix="원"
            inputMode="numeric"
            value={recentThreeMonthPay || ""}
            onChange={(e) => setRecentThreeMonthPay(Number(e.target.value))}
            format={priceFormat}
          />
        ) : (
          <TextField
            variant="box"
            label="연봉 (세전)"
            help="연봉을 12로 나눈 뒤 3개월치로 환산해 평균임금을 추정해요."
            placeholder="0"
            suffix="원"
            inputMode="numeric"
            value={annualSalary || ""}
            onChange={(e) => setAnnualSalary(Number(e.target.value))}
            format={priceFormat}
          />
        )}

        {result && <RetirementResult result={result} />}

        <BannerAd />
      </div>

      <FixedBottomCTA disabled={!canCalculate} onClick={handleCalculate}>
        퇴직금 계산하기
      </FixedBottomCTA>
    </>
  );
}

function RetirementResult({ result }: { result: SeveranceResult }) {
  const years = Math.floor(result.serviceDays / 365);
  const remainingDays = result.serviceDays % 365;
  const months = Math.floor(remainingDays / 30);
  const days = remainingDays % 30;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 4 }}>
      <div
        style={{
          textAlign: "center",
          padding: "28px 0 20px",
          background: colors.grey50,
          borderRadius: 16,
        }}
      >
        <div style={{ color: colors.grey600, fontSize: 15, marginBottom: 6 }}>예상 퇴직금</div>
        <div style={{ color: colors.blue500, fontSize: 28, fontWeight: 700 }}>
          {formatWon(result.severancePay)}
        </div>
        <div style={{ color: colors.grey500, fontSize: 14, marginTop: 6 }}>
          재직기간 {years}년 {months}개월 {days}일 (총 {result.serviceDays}일)
        </div>
      </div>

      {!result.isEligible && (
        <div
          style={{
            background: "#FFF4E5",
            color: "#B8590C",
            borderRadius: 12,
            padding: "14px 16px",
            fontSize: 14,
            lineHeight: 1.5,
          }}
        >
          계속근로기간이 1년 미만이면 근로기준법상 법정 퇴직금 지급 의무가 없어요. 이 결과는 참고용
          추정치예요.
        </div>
      )}

      <List>
        <ListRow
          contents={<ListRow.Texts type="1RowTypeA" top="1일 평균임금" topProps={{ color: colors.grey700 }} />}
          right={<span style={{ color: colors.grey800 }}>{formatWon(result.averageDailyWage)}</span>}
        />
        <ListRow
          contents={<ListRow.Texts type="1RowTypeA" top="평균임금 산정기간" topProps={{ color: colors.grey700 }} />}
          right={<span style={{ color: colors.grey800 }}>{result.periodDays}일</span>}
        />
      </List>
    </div>
  );
}
