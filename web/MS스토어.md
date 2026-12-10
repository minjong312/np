# MS 스토어 제출: 위에서부터 그대로 붙여 넣기

이름 예약과 패키지 파일은 끝남(2026-12-11). [파트너 센터](https://partner.microsoft.com/dashboard) > 앱 및 게임 > 카페 알바 시뮬레이션 > **제출 시작**.
화면의 메뉴 이름은 조금 다를 수 있음.

제품 종류는 꼭 **MSIX 또는 PWA 게임**. `GDK game`으로 만들면 패키지의 runFullTrust가 거절되고, 종류는 나중에 못 바꿔서 지우고 새로 만들어야 함(2026-12-11에 겪음).

## 1. 가격 및 사용 가능 여부
- 시장: 기본값(모든 시장) 그대로. 대한민국이 꼭 들어가야 함
- 표시 여부: 공개. 스토어에서 검색되게
- 가격: **무료**

## 2. 속성
- 범주: **게임**, 장르는 시뮬레이션(없으면 캐주얼)
- 개인정보를 수집하거나 전송하나요: **예** (랭킹용 무작위 번호와 게임 기록을 서버에 보냄)
- 개인정보처리방침 URL: `https://minjong312.github.io/np/privacy.html`
- 웹 사이트: `https://minjong312.github.io/np/`
- 지원 연락처: `https://github.com/minjong312/np/issues` (이메일은 형식 오류가 났음)
- 주소와 전화번호: **비워 둠**. 개인 개발자는 선택 항목 ([MS 문서](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/support-info))

## 3. 연령 등급: 사실대로 답하기
문항 표현이 다르면 아래 사실에 맞춰 고름. 헷갈리면 캡처해서 물어보기.
- 종류: 게임
- 폭력, 공포, 성적 내용, 욕설, 술·담배·약물: 없음 (커피만 나옴)
- 실제 돈을 거는 도박: 없음
- 실제 돈으로 사는 상품: 없음
- 이용자끼리 대화, 사진·글 공유: 없음 (랭킹에는 자동으로 지은 이름과 기록만 보임)
- 위치 공유: 없음
- 무작위 뽑기: **있음**. 게임에서 얻은 원두로만 뽑고, 현금 구매와 환전은 없음

## 4. 패키지
web/ms-package 폴더의 파일 **2개 모두** 끌어다 놓기. 같은 파일을 두 번 올리지 않기.
- `CafeAlba.msixbundle`
- `CafeAlba.classic.appxbundle`

기기는 Windows 10/11 데스크톱만 선택. (HoloLens는 선택돼 있으면 해제)

## 5. 스토어 목록 (한국어)
- 제품 이름: 카페 알바 시뮬레이션
- 스크린샷(데스크톱): web/images 폴더의 `ms-1-play.png`, `ms-2-home.png`, `ms-3-shop.png`
- 로고: 비워도 되면 비움. 꼭 넣어야 하면 물어보기
- 간단한 설명: `1분 안에 아이스 아메리카노를 만드는 카페 게임`
- 설명:

```
아이스 아메리카노를 손으로 직접 만드는 카페 게임이에요.

게임을 켜고 1분 도전, 3잔 도전, 연습 중 하나를 골라요.
컵을 꺼내 정수기를 누르면 물이 차고, 아이스빈에서 얼음을 퍼서 컵에 담아요.
포터필터를 돌려 빼서 커피 찌꺼기를 털고, 원두를 갈아 누른 뒤 머신에 끼우고 초록 버튼을 누르면 샷이 나와요.
샷을 컵에 붓고 뚜껑과 홀더를 끼운 다음 완성 버튼을 누르면 한 잔이 완성돼요. 순서는 마음대로 정할 수 있어요.

1분 도전은 1분 동안 만든 잔 수, 3잔 도전은 3잔을 만드는 데 걸린 시간을 겨뤄요. 연습은 시간 제한이 없고 한 잔에 몇 초 걸렸는지 알려 줘요.
랭킹보드에서 1분 도전, 3잔 도전, 연습 시간 순위와 내 순위를 볼 수 있어요.

커피를 완성하면 원두가 쌓여요. 원두로 골든 리트리버 찹츄, 시바, 치즈냥이 손과 카페 조명 색을 바꿀 수 있어요.
매일 미션 3개를 하면 미션마다 원두를 30개씩 받아요.
원두 60개로 뽑기를 할 수 있고, 확률은 뽑기 화면에 나와요. 원두는 게임 안에서만 쓰고 돈으로 사거나 바꿀 수 없어요.
```

## 6. 제출 옵션
**인증 참고 사항(Notes for certification)**
```
No login is required. Click a mode on the start screen to play with the mouse. Right-click puts down the item in your hand, Space finishes a drink, and Esc pauses the game. There are no real-money purchases. Beans are earned only by playing, and the random draw uses only those beans. Draw odds are shown on the draw screen.
```

**runFullTrust를 왜 쓰는지 물으면**
```
This is a Progressive Web App packaged with PWABuilder. runFullTrust is required by the PWABuilder launcher to open the web app in Microsoft Edge. The app does not use it for anything else.
```

## 7. 제출
**인증을 위해 제출** 누르기. 다른 개발자 후기로는 심사에 4영업일쯤 걸렸고 완료 메일이 안 왔다고 하니 파트너 센터에서 직접 확인.

## 8. 출시 후
1. 게임물관리위원회(grac.or.kr)의 자체등급분류 게임물 조회에서 `카페 알바 시뮬레이션` 검색
2. 등급분류번호와 일자를 적고, 스토어 페이지를 등급이 보이게 캡처
   - 스토어 주소: https://apps.microsoft.com/detail/9N0D1D5MDKW2
3. 토스 콘솔 > 게임 등급분류에 입력. 자체등급분류사업자명 `Microsoft Corporation`, 등록자명 `dodohyeon`
4. 등록자명이 토스에 적은 본인 이름(사업자명)과 다르면 사유를 적어야 함. 본인 계정이 맞으면: `Microsoft 스토어 개발자 계정의 게시자 표시 이름을 별명(dodohyeon)으로 등록했습니다. 앱인토스 신청인과 같은 사람입니다.`

## 다시 만들 때
- 웹 공개판: `node web/build.mjs` → web/dist 내용을 gh-pages 브랜치에 푸시. 게임 내용만 바뀌면 MS에 다시 제출할 필요 없음
- 패키지: 이름이나 아이콘이 바뀌면 버전을 올려 다시 만들고 제출. PWABuilder에서 앱 이름 칸은 꼭 `카페 알바 시뮬레이션`(기본값은 짧은 이름이라 예약 이름과 달라짐), 값 3개는 파트너 센터 > 제품 ID
