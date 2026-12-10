# MS 스토어 제출 안내 (토스 게임 등급을 받기 위한 출시)

- 게임 주소: https://minjong312.github.io/np/
- 개인정보처리방침: https://minjong312.github.io/np/privacy.html

## 1. 이름 예약
파트너 센터(partner.microsoft.com) > 앱 및 게임 > 새 제품 > **MSIX 또는 PWA 앱** > 이름 `주말 점심 카페 알바 체험`
(이름이 이미 쓰이고 있으면 멈추고 확인. 토스 앱 이름과 같아야 함)

## 2. 값 3개 복사
제품 관리 > 제품 ID(Product identity)
- 패키지 ID (Package/Identity/Name)
- 게시자 ID (Package/Identity/Publisher, `CN=`으로 시작)
- 게시자 표시 이름 (PublisherDisplayName)

## 3. 패키지 만들기
1. pwabuilder.com에 게임 주소 입력
2. Package For Stores > Windows > 위 값 3개 붙여 넣기 > 다운로드
3. 압축을 풀면 `.msixbundle`, `.classic.appxbundle` 파일이 나옴

## 4. 제출 칸 채우기
| 칸 | 값 |
|---|---|
| 가격 | 무료 |
| 시장 | 대한민국 포함 |
| 범주 | 게임 (장르는 시뮬레이션이나 캐주얼) |
| 개인정보처리방침 | 위 주소 |
| 패키지 | 3번의 파일 2개 |
| 언어 | 한국어 |
| 스크린샷 | web/images/ 의 ms-1-play, ms-2-home, ms-3-shop |
| 로고 | web/dist/icon-512.png 또는 toss/store/icon-600.png (칸이 요구하는 크기에 맞게) |

**설명**: toss/store/소개글.md의 '상세 설명'을 그대로 붙여 넣기

**인증 참고 사항(Notes for certification)**
No login is required. Click a mode on the start screen to play with the mouse. Right-click puts down the item in your hand, Space finishes a drink, and Esc pauses the game. There are no real-money purchases. Beans are earned only by playing, and the random draw uses only those beans. Draw odds are shown on the draw screen.

## 5. 연령 등급 설문: 사실대로 답하기
실제 문항 표현이 다르면 아래 사실에 맞춰 고름.
- 앱 종류: 게임
- 폭력, 공포, 성적 내용, 욕설, 술·담배·약물: 없음 (커피만 나옴)
- 실제 돈을 거는 도박: 없음
- 디지털 상품을 실제 돈으로 구매: 없음
- 이용자끼리 대화, 사진·글 공유: 없음 (랭킹은 자동으로 지은 이름과 기록만 보임)
- 위치 공유: 없음
- 뽑기에 관한 문항이 있으면: **있음**. 게임에서 얻은 원두로만 뽑고, 현금 구매와 환전은 없음

## 6. 출시 후
1. 게임물관리위원회(grac.or.kr)의 자체등급분류 게임물 조회에서 `주말 점심 카페 알바 체험` 검색
2. 등급분류번호, 일자를 적고 MS 스토어 앱 화면(등급 표시가 보이게) 캡처
3. 토스 콘솔 > 게임 등급분류에 스토어 주소와 함께 입력. 사업자명 `Microsoft Corporation`, 등록자명은 스토어에 보이는 게시자 이름

## 웹 공개판 다시 올리기
`node web/build.mjs` → web/dist 내용을 gh-pages 브랜치에 푸시
