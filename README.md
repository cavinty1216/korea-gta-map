# 🗺️ KOREA GTA MAP

대한민국 전체를 GTA 스타일 인터랙티브 지도로 구현한 웹앱.
**MapLibre GL JS** + **OpenFreeMap** 무료 벡터 타일, 빌드·서버·API 키 없음.

**▶ https://cavinty1216.github.io/korea-gta-map/**

GTA 6 모드(기본)와 GTA 5 모드를 상단 토글로 즉시 전환할 수 있습니다. 선택은 브라우저에 저장됩니다.

## 모드
- **GTA 6 (Vice Pastel)** — 파스텔 민트/크림 지형, 스카이 블루 바다, 네온 마젠타 `#ff2e93` 웨이포인트, 딥 네이비 글래스 HUD
- **GTA 5 (Los Santos Classic)** — 다크 차콜 육지, 딥 오션 블루, 화이트/골드 도로, 클래식 퍼플 `#a855f7` 웨이포인트, 블랙&화이트 각진 HUD
- 상단 HUD의 `GTA 6 / GTA 5` 토글로 즉시 전환, 선택은 `localStorage`에 저장

## 기능
- 상단 HUD: 실시간 KST 시계, 도시 퀵 점프(12개), MAP·SEARCH·GUIDE 탭, LAYERS 패널, 2D/3D·효과음·북쪽 정렬
- LAYERS 패널: 3D 건물 · 위성 사진(Esri World Imagery) · 도로망 · 지명·라벨 · 스팟 핀 ON/OFF, `localStorage`에 유지, `위성 + 3D 건물` 원탭 프리셋
- 3D 뷰: `T`(또는 3D 버튼) → pitch 60°, 건물이 보이는 줌(14.8)까지 자동 확대, `fill-extrusion` 3D 건물 상시 렌더(불투명도 0.92, 위성 모드에서는 반투명 유리 톤 0.7)
- 좌측 툴바: 카테고리 필터(랜드마크·맛집·놀이·자연·쇼핑·교통·즐겨찾기), 웨이포인트 모드, 줌
- 좌하단 미니맵 레이더: 현재 시야 범위 표시, 클릭 이동
- 우하단 키 HUD: RECENTER·2D/3D·ROTATE·FACE NORTH·CLEAR WAYPOINT·GUIDE (+ 키보드 R/T/Q/N/X/G/L, S/M, 6/5 모드)
- 66개 스팟 핀(서울 20 · 수원 6 · 부산 8 · 제주 7 · 인천 5 · 경주 5 · 강릉 3 · 대전 3 · 전주 3 · 대구 2 · 광주 2 · 춘천 2)
- 스팟 카드: 설명, SET WAYPOINT, ★ 즐겨찾기, 카카오맵 열기
- 웨이포인트 경로: 네온 경로선 + 직선 거리·예상 이동시간, 지도 클릭으로 커스텀 핀
- SEARCH: 내장 스팟 즉시 필터 + OpenStreetMap Nominatim 전국 지명·역 검색
- GUIDE: 서울·수원·부산·제주 추천 코스(핀 하이라이트 + 코스 라인)

## 데이터
- 타일: © OpenStreetMap contributors · OpenFreeMap · MapLibre GL
- 위성 사진: Esri World Imagery (Esri, Maxar, Earthstar Geographics)
- 스팟 좌표: OpenStreetMap Nominatim (2026-12). 학습·참고용이며 실제 운영 정보와 다를 수 있습니다.
