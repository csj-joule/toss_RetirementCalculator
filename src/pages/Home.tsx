import { colors } from "@toss/tds-colors";
import { List, ListRow, Top } from "@toss/tds-mobile";

import { BannerAd } from "../components/BannerAd";

export type Page = "home" | "salary" | "retirement";

interface HomeProps {
  onNavigate: (page: Page) => void;
}

export function Home({ onNavigate }: HomeProps) {
  return (
    <>
      <Top
        title={<Top.TitleParagraph size={22}>월급 계산기</Top.TitleParagraph>}
        subtitleBottom={
          <Top.SubtitleParagraph size={17}>
            연봉과 시급으로 실수령액을, 근무 기간으로 퇴직금을 확인해보세요.
          </Top.SubtitleParagraph>
        }
      />

      <List>
        <ListRow
          verticalPadding="large"
          onClick={() => onNavigate("salary")}
          contents={
            <ListRow.Texts
              type="2RowTypeA"
              top="실수령액 계산기"
              topProps={{ color: colors.grey800, fontWeight: "bold" }}
              bottom="연봉·시급 입력하고 4대보험·세금 뗀 실수령액 확인"
              bottomProps={{ color: colors.grey600 }}
            />
          }
          right={<span style={{ color: colors.grey400, fontSize: 20 }}>›</span>}
        />

        <ListRow
          verticalPadding="large"
          onClick={() => onNavigate("retirement")}
          contents={
            <ListRow.Texts
              type="2RowTypeA"
              top="퇴직금 계산기"
              topProps={{ color: colors.grey800, fontWeight: "bold" }}
              bottom="입사일·퇴사일과 최근 급여로 예상 퇴직금 확인"
              bottomProps={{ color: colors.grey600 }}
            />
          }
          right={<span style={{ color: colors.grey400, fontSize: 20 }}>›</span>}
        />
      </List>

      <BannerAd />
    </>
  );
}
