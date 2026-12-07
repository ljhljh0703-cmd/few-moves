<!-- Few Moves 하이퍼캐주얼판(토스 미니앱 웹) 안내 -->
# Few Moves 하이퍼캐주얼판

밀어서 파란 말을 파란 점에 세우면 다음 판. 원래 Unity판의 미끄럼 규칙과 손판 12개를 옮기고, 풀이로 검증한 판 1,000개를 붙였다. 1,000판 이후는 판을 돌려서 이어 간다.

## 명령

    pnpm install --frozen-lockfile
    node tools/gen-levels.mjs      # 판 목록 다시 만들기(같은 씨앗이면 같은 결과)
    node tools/gen-coop.mjs        # 협동 판 목록 다시 만들기
    node tools/check-levels.mjs    # 모든 판이 적힌 최소 횟수로 풀리는지 검사
    npx vite build && ./node_modules/.bin/ait build   # few-moves.ait

## 협동

친구와 말 하나씩(동그라미, 다이아몬드) 맡아 번갈아 민다. 넘기기 가능, 둘 다 자기 목표에 서면 다음 판. 원래 협동 판 3개를 포함해 200판. 방과 이동 판정은 `server/`(클라우드플레어 워커)가 맡고, 초대는 토스 공유 링크(`intoss://few-moves?room=방번호`)로 한다. 서버 주소는 빌드 변수 `VITE_COOP_SERVER`.

## 광고

- 힌트 버튼: 보상형 광고를 끝까지 보면 다음에 밀 방향을 화살표로 보여 준다. 광고를 못 불러오면 그냥 보여 준다.
- 판 사이: 8판부터, 3판마다, 직전 광고 뒤 60초 이상일 때 전면 광고.
- 광고 그룹 번호는 저장소 변수 `FEW_MOVES_AD_REWARDED`, `FEW_MOVES_AD_INTERSTITIAL`. 비어 있으면 토스 공식 시험용 번호로 빌드된다. 출시판은 콘솔에서 만든 번호를 넣고 빌드한다.

## 올리기

`codex/few-moves-preview`에 이 폴더 변경을 올리면 `.github/workflows/hypercasual-preview.yml`이 검사, 빌드 후 토스 테스트 환경에만 올린다. 심사 요청과 출시는 콘솔에서 따로 한다.
