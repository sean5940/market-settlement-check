# TASK-9 작업 맥락

- TC 원문: `context/TASK-0b.md`(TC-037·038·039·040·041·054, F-BIG).
- 비기능 요구(PRD 3절):
  - NFR-market-settlement-check-01: 주문 3,000행·정산 10,000행 파일의 읽기부터 결과 화면 표시까지 기준 PC(4코어 CPU·8GB 메모리·최신 Chrome)에서 10초를 넘지 않는다.
  - NFR-market-settlement-check-02: 파일 올리기부터 CSV 내려받기까지 브라우저가 보내는 요청 가운데 파일 내용(행 값·주문번호·금액)을 담은 요청의 비율이 0% 다.
  - NFR-market-settlement-check-03: 세 화면의 Lighthouse 접근성 점수가 데스크톱 측정에서 90 이상이다.
  - NFR-market-settlement-check-04: 세 화면의 가로 넘침이 1280px 와 375px 폭에서 0px(`scrollWidth <= innerWidth`)이다.
  - REQ-market-settlement-check-017: 페이지를 연 뒤 네트워크가 끊겨도 파일 읽기·대조·결과 보기·CSV 내려받기가 돌고 사전 등록만 실패 처리로 다룬다.
- 오프라인(ADR-0001 2.3): 정적 내보내기는 경로마다 조각 스크립트를 따로 받는다. 첫 진입 뒤 `/result`·`/pricing` 을 `router.prefetch` 로 미리 받고 워커도 첫 진입 때 띄운다. 서비스 워커는 두지 않는다.
- 출시 전 확인 목록은 `~/.ai-config/references/ui-quality.md` 5절이다.
- ADR-0001 3절 위험: 대용량 XLSX 가 워커 메모리를 넘으면 대조가 멈춘다. F-BIG 측정 때 탭 메모리도 적는다.
