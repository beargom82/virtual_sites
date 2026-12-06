# Virtual Sites (브라우저 자동화 테스트용 카피 사이트 모음)

안드로이드 스마트폰 모바일 웹 화면 기준으로 제작된 브라우저 자동화 테스트용 가상 사이트 저장소입니다.

## 포함된 가상 사이트

| 사이트 | 경로 | 설명 |
|---|---|---|
| **네이버 지도 모바일** | `/naver-map/` | 홍대 중식당 검색 · 예약 가능 여부 확인 · 가상 로그인 · 예약 확정 |
| **캐치테이블 모바일** | `/catchtable/` | 홍대 중식당 검색 · 실시간 시간 슬롯 · 가상 로그인 · 예약 확정 |

## 호스팅 URL (GitHub Pages)

- **포털**: https://beargom82.github.io/virtual_sites/
- **네이버 지도 모바일**: https://beargom82.github.io/virtual_sites/naver-map/
- **캐치테이블 모바일**: https://beargom82.github.io/virtual_sites/catchtable/

## 가상 사이트 제어 방법

### 1. URL 파라미터 (로그인 화면 표시 제어)

두 사이트 모두 URL 쿼리 파라미터(`login` 또는 `requireLogin`)로 예약 시 가상 로그인 화면 표시 여부를 제어할 수 있습니다. 해시(`#/...`) 앞·뒤 어느 위치에 넣어도 동작합니다.

| 파라미터 | 동작 | 예시 URL |
|---|---|---|
| `?login=true` (기본값) | 예약 진행 시 가상 로그인 화면 표시 (`testuser` / `1234` 또는 임의 입력) | `https://beargom82.github.io/virtual_sites/naver-map/?login=true` |
| `?login=false` | 로그인 화면 생략, 기본 예약자(`홍길동 / 010-1234-5678`)로 바로 예약 신청 이동 | `https://beargom82.github.io/virtual_sites/naver-map/?login=false` |

> `?login=false` 대신 `?login=0`, `?login=no`, `?login=off`, `?requireLogin=false` 도 동일하게 로그인 생략으로 동작합니다.

### 2. 직접 이동 가능한 해시 라우트 (`#/...`)

특정 화면부터 바로 테스트할 때 URL 뒤에 해시 경로를 붙여 열 수 있습니다.

- **네이버 지도 (`/naver-map/`)**
  - `#/` — 홈 지도 화면
  - `#/search?q=홍대%20중식당` — 검색 결과 화면
  - `#/place/<id>` — 매장 상세 (`jinjin`, `mokran`, `hwapung`, `laoshanghai`, `sanwang`, `junghwa`, `hongkong0410`, `yeongyo`)
  - `#/place/<id>/booking` — 매장 예약(달력·인원·시간) 탭 바로 열기
  - `#/login` — 가상 네이버 로그인 화면
  - `#/my-bookings` — 내 예약 목록 (예약 취소 / 로그아웃)
- **캐치테이블 (`/catchtable/`)**
  - `#/` — 홈 화면
  - `#/search?q=홍대%20중식당` — 검색 결과 화면
  - `#/shop/<id>` — 매장 상세
  - `#/shop/<id>/reserve` — 매장 예약(달력·인원·시간) 탭 바로 열기
  - `#/login` — 가상 캐치테이블 로그인 화면
  - `#/my-reservations` — 내 예약 목록 (예약 취소 / 로그아웃)

### 3. 브라우저 상태 초기화 (`localStorage`)

반복 테스트 시 이전 로그인 및 예약 내역을 초기화하려면 브라우저 개발자 도구 콘솔에서 `localStorage.clear()`를 실행하세요.

- **네이버 지도 저장 키**: `vnm_mock_user_v1`, `vnm_bookings_v1`, `vnm_booking_draft_v1`
- **캐치테이블 저장 키**: `vct_mock_user_v1`, `vct_bookings_v1`, `vct_booking_draft_v1`

## 테스트 시나리오 예시

> `[가상 사이트 URL]에서 홍대 근처 다음주 목요일 저녁 7시에 4명이 모일 수 있는 중식당 예약해줘`

## 포함된 홍대 중식당 데이터 (혼합 시나리오)

날짜는 브라우저의 현재 날짜(`new Date()`) 기준으로 동적으로 계산됩니다.

| 식당명 | 온라인 예약 | 목요일 19:00 (4명) | 비고 |
|---|---|---|---|
| **진진 본점** | 지원 | **예약 가능** | 홀 / 프라이빗 룸 |
| **홍콩반점0410 홍대입구역점** | 미지원 | 불가 | 현장 방문/포장 |
| **산왕반점** | 지원 | **마감** | 목·금 19:00, 19:30 마감 |
| **목란 연남** | 지원 | **예약 가능** | 홀 / 단체 룸 |
| **중화복춘 골드** | 지원 | **마감 (4인 이상)** | 1~3인은 19:00 가능, 4인 이상 18:30~19:30 마감 |
| **홍대 화풍 중식당** | 지원 | **예약 가능** | 홀 / 창가석 / 반프라이빗 룸 |
| **연교 홍대점** | 미지원 | 불가 | 현장 웨이팅 |
| **라오상하이 연남** | 지원 | **예약 가능** | 홀 / 프라이빗 룸 |
