# 월급 실수령액 계산기

앱인토스(App in Toss) 미니앱입니다. 연봉·시급을 입력하면 4대보험·세금을 뗀 실수령액을,
입사일·퇴사일과 최근 급여를 입력하면 예상 퇴직금을 계산해줍니다. 서버 없이 클라이언트에서만 동작해요.

## 시작하기

```bash
npm install
npm run dev
```

토스 시뮬레이터/샌드박스 앱이 아닌 일반 브라우저에서 열면 인앱광고·세이프에어리어 등 네이티브 브릿지 기능은
"지원하지 않는 환경" 으로 처리되어 콘솔에 안내 로그만 찍히고 화면은 정상 동작합니다.

## 출시 전 꼭 확인하세요 (TODO)

- [ ] `granite.config.ts`의 `brand.icon`을 앱인토스 콘솔에 업로드한 아이콘 URL로 교체
- [ ] `src/constants/adUnits.ts`의 `interstitial`, `banner` 값을 콘솔에서 발급받은 실제 `adGroupId`로 교체
      (배너는 공식 테스트 ID가 없어 콘솔에서 먼저 배너 광고그룹을 만들어야 로컬에서도 확인할 수 있어요)
- [ ] `src/constants/rates2026.ts`의 4대보험 요율·소득세 상수를 매년 1월 최신 고시값으로 갱신
- [ ] `src/lib/calculateNetSalary.ts`의 소득세 계산은 근로소득 간이세액표의 산출 근거식을 근사한 값입니다.
      홈택스 모의계산 결과와 여러 연봉 구간(3천/5천/8천/1.2억 등)으로 대조 검증 후 출시하세요.

## 배포하기

앱인토스 배포 API 키는 [앱인토스 콘솔](https://apps-in-toss.toss.im/) > 워크스페이스 > API 키 > 콘솔 API 키 에서 발급받을 수 있어요.

```bash
npm run build
npm run deploy
```

## 프로젝트 구조

```
src/
├─ constants/       # 연도별 세율·요율, 광고 유닛 ID
├─ lib/             # 순수 계산 함수 (실수령액, 시급 환산, 퇴직금)
├─ hooks/           # 인앱광고(배너/전면) 훅
├─ components/      # 공용 UI 조각 (배너 광고)
├─ pages/           # 홈 / 실수령액 계산기 / 퇴직금 계산기
└─ App.tsx          # 페이지 전환
```

## 유용한 링크

- [앱인토스 콘솔](https://apps-in-toss.toss.im/)
- [앱인토스 개발자센터](https://developers-apps-in-toss.toss.im/)
- [앱인토스 개발자 커뮤니티](https://techchat-apps-in-toss.toss.im/)
