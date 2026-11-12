# TASK-4 작업 맥락

- 화면 명세 원문: `brief.md` 5.3절(UX-03). DESIGN.md: 5.5절. TC 원문: `context/TASK-0b.md`(TC-030~033·045). 시그니처: `context/TASK-0a.md`.

## 1. 사전 등록 저장소(ADR-0001 2.3·2.4 원문)

- 사전 등록만 네트워크를 쓴다. `navigator.onLine` 이 거짓이면 바로, 아니면 10초 안에 응답이 없거나 Firestore 가 실패하면 저장 실패로 본다.
- Cloud Firestore 컬렉션 `preregistrations` 에 문서 하나를 만든다. 필드는 `email`(앞뒤 공백을 지우고 소문자로 바꾼 문자열), `consent`(true), `createdAt`(서버 시각), `source`('pricing') 넷뿐이다.
- 브라우저는 `firebase/firestore/lite` 의 `addDoc` 하나만 부른다. Firebase 웹 설정은 코드나 환경 변수에 적지 않고 Firebase Hosting 예약 주소 `/__/firebase/init.json` 에서 저장 직전에 받는다. 이 설정은 비밀이 아니다(공개 웹 설정).
- 보안 규칙 `firestore.rules`(Source 저장소 루트)는 `preregistrations` 에 `create` 만 허용하고 필드가 위 넷뿐이며 `email` 이 254자 이하·`@` 와 도메인을 가진 문자열이고 `consent == true` 일 때만 받는다. `read`·`update`·`delete` 는 모두 거부한다.
- 화면 검사(이메일 빈칸·꼴, 동의)는 저장 전에 화면에서 하고, 통과하지 못하면 요청을 보내지 않는다. 이메일 꼴은 `^[^\s@]+@[^\s@]+\.[^\s@]+$` 다.
- 시험은 Firestore 에뮬레이터를 쓴다. 빌드 환경 변수 `PREREGISTER_EMULATOR_HOST`(예: `127.0.0.1:8080`)가 있으면 init.json 대신 프로젝트 ID `demo-market-settlement-check` 로 에뮬레이터에 붙는다. 운영 빌드에는 이 변수를 넣지 않는다.

## 2. 화면(UX-03 1·4·5절 요지)

- 위에서부터 돌아가기, 제목과 한 줄 설명, 기능 둘(이름과 설명), 요금 상자(「월 9,900원」 과 출시 전 문장), 양식(이메일, 수집 동의, 「사전 등록」) 순이다.
- 「사전 등록」 을 누르면 이메일 꼴과 동의를 먼저 검사한다. 통과하면 저장 요청을 보내고 응답이 올 때까지 버튼을 한 번 더 누를 수 없게 막는다(보이는 상태를 따로 두지 않는다).
- 입력 오류는 첫 오류 필드로 포커스를 옮기고 각 문구를 aria-describedby 로 필드에 잇는다. 이메일 입력란은 type=email, autocomplete=email, 오류면 aria-invalid.
- 「결과로 돌아가기」·브라우저 뒤로 가기 → UX-02(pop, `router.back()`). 같은 결과·거르기.
