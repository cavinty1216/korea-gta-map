import json

g = {d["id"]: d for d in json.load(open("work/korea-gta-map/geocode.json"))}

fix = {
 "seongsu": (37.5445, 127.0557),
 "suwon-chicken": (37.2812, 127.0168),
 "cheomseongdae": (35.83470, 129.21898),
 "palgongsan": (35.9955, 128.6943),
 "mudeungsan": (35.1340, 126.9880),
 "nambu-market": (35.8125, 127.1456),
 "dakgalbi": (37.8806, 127.7272),
 "cheonggyecheon": (37.5690, 126.9784),
 "gwanggyo-lake": (37.2860, 127.0570),
 "busanstation": (35.1151, 129.0410),
 "hallasan": (33.3617, 126.5292),
}
for k, (lat, lon) in fix.items():
    g[k]["lat"], g[k]["lon"] = lat, lon

DESC = {
 "gyeongbokgung": "조선 500년 왕조의 법궁. 근정전 돌계단과 경회루 연못이 포토 스팟.",
 "nseoultower": "남산 정상 236m 전망대. 서울 야경을 한 장에 담는 클래식 뷰.",
 "lotteworldtower": "555m 국내 최고층. 117~123층 서울스카이 전망대.",
 "yeouido-hangang": "한강 한가운데 러닝·치맥 성지. 밤에는 63빌딩 야경.",
 "hongdae": "홍익대 앞 인디 클럽·버스킹·쇼핑의 24시간 구역.",
 "gangnam": "2호선·신분당선 환승 중심. 서울 유동인구 최다 지점.",
 "coex": "별마당 도서관과 아쿠아리움, 지하 쇼핑몰이 이어진 복합공간.",
 "seongsu": "붉은 벽돌 공장지대가 카페·편집숍으로 바뀐 '서울의 브루클린'.",
 "gwangjang": "100년 된 시장. 마약김밥·빈대떡·육회에 줄이 선다.",
 "bukchon": "기와 골목과 한옥 담장. 조용한 주거지라 소음 주의.",
 "cheonggyecheon": "복원된 도심 물길. 여름밤 산책로로 최고.",
 "namsan": "남산 둘레길과 케이블카. 도심 속 숲과 성곽길.",
 "itaewon": "세계 음식과 바가 모인 거리. 옆 골목 경리단길 카페.",
 "jamsil-ballpark": "두산·LG의 홈구장. 치킨과 응원봉은 필수.",
 "lotteworld": "실내 어드벤처와 마법의 성. 연중무휴 테마파크.",
 "seoulstation": "KTX·공항철도·지하철이 겹치는 서울의 관문.",
 "insadong": "전통찻집·공예품·붓글씨. 기념품 사기 좋은 길.",
 "ddp": "자하 하디드가 설계한 은빛 곡면. 야간 조명이 특히 예쁘다.",
 "hannam": "한남대교 북단. 편집숍과 조용한 카페 골목.",
 "nodeul": "한강 위 인공섬. 공연·피크닉·노을 명소.",
 "suwonstation": "수원의 관문. KTX·1호선·분당선 환승역.",
 "hwaseong-haenggung": "정조가 머문 행궁. 행리단길 카페와 이어진다.",
 "suwon-hwaseong": "1796년 정조가 쌓은 성곽. 성곽길 걷기 코스로 유명.",
 "starfield-suwon": "수원 최대 쇼핑몰. 실내 정원과 먹거리 층.",
 "gwanggyo-lake": "광교호수 둘레 산책로와 카페. 해질녘 노을이 예쁘다.",
 "suwon-chicken": "수원 통닭거리. 옛날 통닭과 닭칼국수가 줄 선다.",
 "haeundae": "부산 대표 해변. 여름엔 발 디딜 틈 없고 겨울엔 조용.",
 "gwangalli": "광안대교 야경 정면 뷰. 밤에 더 붐빈다.",
 "gamcheon": "계단식 산복도로 마을. 알록달록 벽화 골목.",
 "jagalchi": "활어회와 씨앗호떡. 새벽 경매도 볼거리.",
 "yonggungsa": "바다 위 절. 일출 명소로 유명하다.",
 "busanstation": "KTX 부산역. 남포동·차이나타운과 가깝다.",
 "huinnyeoul": "영도 절벽 위 흰 벽 마을. 바다 전망 카페.",
 "seomyeon": "부산 최대 번화가. 지하상가와 먹자골목.",
 "seongsan": "제주 동쪽 사화산. 일출과 우도 뷰.",
 "hallasan": "1950m 한라산. 성판악·관음사 코스.",
 "aewol": "애월 해안도로 드라이브. 카페와 바다가 이어진다.",
 "jungmun": "중문 관광단지. 폭포·해변·리조트 밀집.",
 "jejuairport": "제주공항. 렌터카 하우스가 바로 옆.",
 "udo": "우도. 땅콩아이스크림과 흰모래 해변.",
 "hyeopjae": "협재 해변. 얕은 물과 비양도 뷰, 일몰 명당.",
 "songdo": "송도 센트럴파크. 수로 보트와 야경.",
 "incheonairport": "인천국제공항 1·2터미널. 공항철도로 서울까지 43분.",
 "chinatown": "차이나타운. 짜장면 원조 거리와 계단 골목.",
 "wolmido": "월미도. 바다열차와 놀이공원, 회 센터.",
 "eurwangni": "을왕리 해수욕장. 노을 지는 갯벌이 유명.",
 "bulguksa": "신라 천년 사찰. 다보탑과 석가탑.",
 "seokguram": "토함산 석굴. 본존불의 새벽 빛.",
 "hwangnidan": "황리단길. 한옥 카페와 기념품숍 골목.",
 "cheomseongdae": "선덕여왕 때 세운 천문대. 별을 읽던 7세기.",
 "donggung": "동궁과 월지. 밤 조명과 연못 반영.",
 "gyeongpo": "경포해변. 호수와 바다가 나란한 강릉 대표 해변.",
 "anmok": "안목 커피거리. 바다 보며 커피 한 잔.",
 "ojukheon": "율곡 이이 생가. 오죽과 신사임당 유물.",
 "sungsimdang": "대전 성심당. 튀김소보로와 보문산 케이크.",
 "expo-bridge": "엑스포다리. 갑천 위 야경 산책로.",
 "oworld": "대전 오월드. 놀이시설과 사파리.",
 "jeonju-hanok": "전주 한옥마을. 비빔밥·한복 체험·기와 골목.",
 "nambu-market": "남부시장. 야시장 청년몰과 콩나물국밥.",
 "gyeonggijeon": "태조 이성계 어진을 모신 사당.",
 "seomun": "대구 서문시장. 야시장 먹거리와 직물 상가.",
 "palgongsan": "팔공산. 갓바위와 동화사 등산 코스.",
 "mudeungsan": "광주 무등산. 증심사 코스와 입석대.",
 "acc": "국립아시아문화전당. 전시·공연 복합 문화공간.",
 "namiseom": "남이섬. 메타세쿼이아 길과 자전거.",
 "dakgalbi": "춘천 명동 닭갈비 골목. 철판 닭갈비 원조.",
}

order = ["gyeongbokgung","nseoultower","lotteworldtower","yeouido-hangang","hongdae","gangnam","coex","seongsu","gwangjang","bukchon","cheonggyecheon","namsan","itaewon","jamsil-ballpark","lotteworld","seoulstation","insadong","ddp","hannam","nodeul",
 "suwonstation","hwaseong-haenggung","suwon-hwaseong","starfield-suwon","gwanggyo-lake","suwon-chicken",
 "haeundae","gwangalli","gamcheon","jagalchi","yonggungsa","busanstation","huinnyeoul","seomyeon",
 "seongsan","hallasan","aewol","jungmun","jejuairport","udo","hyeopjae",
 "songdo","incheonairport","chinatown","wolmido","eurwangni",
 "bulguksa","seokguram","hwangnidan","cheomseongdae","donggung",
 "gyeongpo","anmok","ojukheon","sungsimdang","expo-bridge","oworld",
 "jeonju-hanok","nambu-market","gyeonggijeon","seomun","palgongsan","mudeungsan","acc","namiseom","dakgalbi"]

missing = set(g) - set(order)
assert not missing, missing
assert len(order) == len(set(order))

lines = ["/* 대한민국 스팟 데이터 — 좌표는 OpenStreetMap Nominatim 기준(2026-12) */",
         "window.SPOTS = ["]
for sid in order:
    d = g[sid]
    assert d["lat"], sid
    lines.append('  {{"id":"{}","ko":"{}","en":"{}","city":"{}","cat":"{}","lon":{:.5f},"lat":{:.5f},"desc":"{}"}},'.format(
        sid, d["ko"], d["en"].replace('"', '\\"'), d["city"], d["cat"], d["lon"], d["lat"], DESC[sid]))
lines.append("];")
open("work/korea-gta-map/spots.js", "w").write("\n".join(lines) + "\n")
print("wrote", len(order), "spots")
