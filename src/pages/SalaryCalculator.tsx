import { colors } from "@toss/tds-colors";
import {
  DoughnutChart,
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
import { DEFAULT_NON_TAXABLE_AMOUNT } from "../constants/rates2026";
import { useFullScreenAd } from "../hooks/useFullScreenAd";
import { calculateHourlyPay } from "../lib/calculateHourlyPay";
import { calculateNetSalary, type NetSalaryResult } from "../lib/calculateNetSalary";
import { commaize, formatWon, parseFormattedNumber } from "../lib/format";

interface SalaryCalculatorProps {
  onBack: () => void;
}

type SalaryType = "annual" | "hourly";

const priceFormat = {
  transform: (value: string | number) => commaize(value),
  reset: (value: string | number) => String(parseFormattedNumber(value)),
};

function toPositiveInt(rawValue: string): number {
  const digitsOnly = rawValue.replace(/[^0-9]/g, "");
  return digitsOnly === "" ? 0 : Number(digitsOnly);
}

export function SalaryCalculator({ onBack }: SalaryCalculatorProps) {
  const [salaryType, setSalaryType] = useState<SalaryType>("annual");
  const [annualSalary, setAnnualSalary] = useState(0);
  const [hourlyWage, setHourlyWage] = useState(0);
  const [hoursPerDay, setHoursPerDay] = useState(8);
  const [daysPerWeek, setDaysPerWeek] = useState(5);
  const [dependents, setDependents] = useState(1);
  const [nonTaxableAmount, setNonTaxableAmount] = useState(DEFAULT_NON_TAXABLE_AMOUNT);
  const [result, setResult] = useState<NetSalaryResult | null>(null);

  const calcCountRef = useRef(0);
  const interstitial = useFullScreenAd(AD_UNITS.interstitial);

  const monthlyGrossPay = useMemo(() => {
    if (salaryType === "annual") return annualSalary / 12;
    return calculateHourlyPay({ hourlyWage, hoursPerDay, daysPerWeek }).monthlyGrossPay;
  }, [salaryType, annualSalary, hourlyWage, hoursPerDay, daysPerWeek]);

  const canCalculate = monthlyGrossPay > 0;

  const handleCalculate = () => {
    if (!canCalculate) return;
    setResult(calculateNetSalary({ monthlyGrossPay, dependents, nonTaxableAmount }));

    calcCountRef.current += 1;
    if (calcCountRef.current % INTERSTITIAL_AD_INTERVAL === 0) {
      interstitial.showAd();
    }
  };

  return (
    <>
      <TopNavigation
        leading={<TopNavigationBackButton aria-label="뒤로 가기" onClick={onBack} />}
        content="실수령액 계산기"
      />

      <div style={{ padding: "8px 24px 120px", display: "flex", flexDirection: "column", gap: 20 }}>
        <SegmentedControl value={salaryType} onChange={(v) => setSalaryType(v as SalaryType)}>
          <SegmentedControl.Item value="annual">연봉제</SegmentedControl.Item>
          <SegmentedControl.Item value="hourly">시급제</SegmentedControl.Item>
        </SegmentedControl>

        {salaryType === "annual" ? (
          <TextField
            variant="box"
            label="연봉 (세전)"
            placeholder="0"
            suffix="원"
            inputMode="numeric"
            value={annualSalary || ""}
            onChange={(e) => setAnnualSalary(Number(e.target.value))}
            format={priceFormat}
          />
        ) : (
          <>
            <TextField
              variant="box"
              label="시급"
              placeholder="0"
              suffix="원"
              inputMode="numeric"
              value={hourlyWage || ""}
              onChange={(e) => setHourlyWage(Number(e.target.value))}
              format={priceFormat}
            />
            <TextField
              variant="box"
              label="하루 근무시간"
              placeholder="8"
              suffix="시간"
              inputMode="numeric"
              value={hoursPerDay || ""}
              onChange={(e) => setHoursPerDay(toPositiveInt(e.target.value))}
            />
            <TextField
              variant="box"
              label="주당 근무일수"
              placeholder="5"
              suffix="일"
              inputMode="numeric"
              value={daysPerWeek || ""}
              onChange={(e) => setDaysPerWeek(toPositiveInt(e.target.value))}
            />
          </>
        )}

        <TextField
          variant="box"
          label="부양가족 수 (본인 포함)"
          placeholder="1"
          suffix="명"
          inputMode="numeric"
          value={dependents || ""}
          onChange={(e) => setDependents(toPositiveInt(e.target.value))}
        />

        <TextField
          variant="box"
          label="월 비과세액 (식대 등)"
          placeholder="0"
          suffix="원"
          inputMode="numeric"
          value={nonTaxableAmount || ""}
          onChange={(e) => setNonTaxableAmount(Number(e.target.value))}
          format={priceFormat}
        />

        {result && <SalaryResult result={result} />}

        <BannerAd />
      </div>

      <FixedBottomCTA disabled={!canCalculate} onClick={handleCalculate}>
        실수령액 계산하기
      </FixedBottomCTA>
    </>
  );
}

function SalaryResult({ result }: { result: NetSalaryResult }) {
  const deductionRows: Array<[string, number]> = [
    ["국민연금", result.nationalPension],
    ["건강보험", result.healthInsurance],
    ["장기요양보험", result.longTermCare],
    ["고용보험", result.employmentInsurance],
    ["소득세", result.incomeTax],
    ["지방소득세", result.localIncomeTax],
  ];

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
        <div style={{ color: colors.grey600, fontSize: 15, marginBottom: 6 }}>월 실수령액</div>
        <div style={{ color: colors.blue500, fontSize: 28, fontWeight: 700 }}>
          {formatWon(result.monthlyNetPay)}
        </div>
        <div style={{ color: colors.grey500, fontSize: 14, marginTop: 6 }}>
          연 실수령액 {formatWon(result.annualNetPay)}
        </div>

        <div style={{ display: "flex", justifyContent: "center", marginTop: 20 }}>
          <DoughnutChart
            size={140}
            showLabel
            labelPosition="bottom"
            data={[
              { label: "실수령액", color: colors.blue500, value: Math.max(0, result.monthlyNetPay) },
              { label: "공제액", color: colors.grey200, value: result.totalDeduction },
            ]}
          />
        </div>
      </div>

      <List>
        {deductionRows.map(([label, value]) => (
          <ListRow
            key={label}
            contents={
              <ListRow.Texts type="1RowTypeA" top={label} topProps={{ color: colors.grey700 }} />
            }
            right={<span style={{ color: colors.grey800 }}>{formatWon(value)}</span>}
          />
        ))}
        <ListRow
          contents={
            <ListRow.Texts
              type="1RowTypeA"
              top="공제액 합계"
              topProps={{ color: colors.grey800, fontWeight: "bold" }}
            />
          }
          right={
            <span style={{ color: colors.grey800, fontWeight: 700 }}>
              {formatWon(result.totalDeduction)}
            </span>
          }
        />
      </List>
    </div>
  );
}
