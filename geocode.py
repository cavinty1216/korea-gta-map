import json, time, urllib.parse, urllib.request

SPOTS = [
 # id, ko, en, city, cat, query
 ("gyeongbokgung","경복궁","Gyeongbokgung Palace","SEOUL","landmark","경복궁 서울"),
 ("nseoultower","N서울타워","N Seoul Tower","SEOUL","landmark","N서울타워"),
 ("lotteworldtower","롯데월드타워","Lotte World Tower","SEOUL","landmark","롯데월드타워"),
 ("yeouido-hangang","여의도 한강공원","Yeouido Hangang Park","SEOUL","nature","여의도한강공원"),
 ("hongdae","홍대입구","Hongdae","SEOUL","play","홍대입구역"),
 ("gangnam","강남역","Gangnam Station","SEOUL","transit","강남역"),
 ("coex","코엑스","COEX","SEOUL","shop","코엑스 서울"),
 ("seongsu","성수동","Seongsu-dong","SEOUL","food","성수동 카페거리"),
 ("gwangjang","광장시장","Gwangjang Market","SEOUL","food","광장시장"),
 ("bukchon","북촌한옥마을","Bukchon Hanok Village","SEOUL","landmark","북촌한옥마을"),
 ("cheonggyecheon","청계천","Cheonggyecheon Stream","SEOUL","nature","청계천"),
 ("namsan","남산공원","Namsan Park","SEOUL","nature","남산공원 서울"),
 ("itaewon","이태원","Itaewon","SEOUL","food","이태원역"),
 ("jamsil-ballpark","잠실야구장","Jamsil Baseball Stadium","SEOUL","play","잠실야구장"),
 ("lotteworld","롯데월드 어드벤처","Lotte World Adventure","SEOUL","play","롯데월드 어드벤처"),
 ("seoulstation","서울역","Seoul Station","SEOUL","transit","서울역"),
 ("insadong","인사동","Insadong","SEOUL","shop","인사동"),
 ("ddp","동대문디자인플라자","Dongdaemun Design Plaza","SEOUL","landmark","동대문디자인플라자"),
 ("hannam","한남동","Hannam-dong","SEOUL","food","한남동"),
 ("nodeul","노들섬","Nodeul Island","SEOUL","nature","노들섬"),
 ("suwonstation","수원역","Suwon Station","SUWON","transit","수원역"),
 ("hwaseong-haenggung","화성행궁","Hwaseong Haenggung","SUWON","landmark","화성행궁"),
 ("suwon-hwaseong","수원화성","Suwon Hwaseong Fortress","SUWON","landmark","수원화성"),
 ("starfield-suwon","스타필드 수원","Starfield Suwon","SUWON","shop","스타필드 수원"),
 ("gwanggyo-lake","광교호수공원","Gwanggyo Lake Park","SUWON","nature","광교호수공원"),
 ("suwon-chicken","수원 통닭거리","Suwon Chicken Street","SUWON","food","수원 통닭거리"),
 ("haeundae","해운대해수욕장","Haeundae Beach","BUSAN","nature","해운대해수욕장"),
 ("gwangalli","광안리해수욕장","Gwangalli Beach","BUSAN","nature","광안리해수욕장"),
 ("gamcheon","감천문화마을","Gamcheon Culture Village","BUSAN","landmark","감천문화마을"),
 ("jagalchi","자갈치시장","Jagalchi Market","BUSAN","food","자갈치시장"),
 ("yonggungsa","해동용궁사","Haedong Yonggungsa","BUSAN","landmark","해동용궁사"),
 ("busanstation","부산역","Busan Station","BUSAN","transit","부산역"),
 ("huinnyeoul","흰여울문화마을","Huinnyeoul Culture Village","BUSAN","landmark","흰여울문화마을"),
 ("seomyeon","서면","Seomyeon","BUSAN","shop","서면 부산"),
 ("seongsan","성산일출봉","Seongsan Ilchulbong","JEJU","nature","성산일출봉"),
 ("hallasan","한라산","Hallasan","JEJU","nature","한라산"),
 ("aewol","애월 해안도로","Aewol Coastal Road","JEJU","nature","애월읍"),
 ("jungmun","중문관광단지","Jungmun Resort","JEJU","play","중문관광단지"),
 ("jejuairport","제주공항","Jeju Airport","JEJU","transit","제주국제공항"),
 ("udo","우도","Udo Island","JEJU","nature","우도 제주"),
 ("hyeopjae","협재해변","Hyeopjae Beach","JEJU","nature","협재해수욕장"),
 ("songdo","송도 센트럴파크","Songdo Central Park","INCHEON","nature","송도 센트럴파크"),
 ("incheonairport","인천국제공항","Incheon Airport","INCHEON","transit","인천국제공항"),
 ("chinatown","인천 차이나타운","Incheon Chinatown","INCHEON","food","인천 차이나타운"),
 ("wolmido","월미도","Wolmido","INCHEON","play","월미도"),
 ("eurwangni","을왕리해수욕장","Eurwangni Beach","INCHEON","nature","을왕리해수욕장"),
 ("bulguksa","불국사","Bulguksa","GYEONGJU","landmark","불국사"),
 ("seokguram","석굴암","Seokguram","GYEONGJU","landmark","석굴암"),
 ("hwangnidan","황리단길","Hwangnidan-gil","GYEONGJU","food","황리단길"),
 ("cheomseongdae","첨성대","Cheomseongdae","GYEONGJU","landmark","첨성대"),
 ("donggung","동궁과 월지","Donggung Palace and Wolji","GYEONGJU","landmark","동궁과 월지"),
 ("gyeongpo","경포해변","Gyeongpo Beach","GANGNEUNG","nature","경포해변"),
 ("anmok","안목해변","Anmok Beach","GANGNEUNG","food","안목해변"),
 ("ojukheon","오죽헌","Ojukheon","GANGNEUNG","landmark","오죽헌"),
 ("sungsimdang","성심당","Sungsimdang","DAEJEON","food","성심당"),
 ("expo-bridge","엑스포다리","Expo Bridge","DAEJEON","landmark","엑스포다리 대전"),
 ("oworld","대전 오월드","Daejeon O-World","DAEJEON","play","오월드 대전"),
 ("jeonju-hanok","전주 한옥마을","Jeonju Hanok Village","JEONJU","landmark","전주한옥마을"),
 ("nambu-market","전주 남부시장","Jeonju Nambu Market","JEONJU","food","전주 남부시장"),
 ("gyeonggijeon","경기전","Gyeonggijeon","JEONJU","landmark","경기전"),
 ("seomun","서문시장","Seomun Market","DAEGU","food","대구 서문시장"),
 ("palgongsan","팔공산","Palgongsan","DAEGU","nature","팔공산"),
 ("mudeungsan","무등산","Mudeungsan","GWANGJU","nature","무등산"),
 ("acc","국립아시아문화전당","Asia Culture Center","GWANGJU","landmark","국립아시아문화전당"),
 ("namiseom","남이섬","Nami Island","CHUNCHEON","nature","남이섬"),
 ("dakgalbi","춘천 닭갈비 골목","Chuncheon Dakgalbi Alley","CHUNCHEON","food","춘천 명동 닭갈비"),
]

out = []
for sid, ko, en, city, cat, q in SPOTS:
    url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode({
        "format": "jsonv2", "countrycodes": "kr", "limit": 2,
        "accept-language": "ko", "q": q})
    req = urllib.request.Request(url, headers={"User-Agent": "korea-gta-map/1.0 (cavinty1216)"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            data = json.load(r)
    except Exception as e:
        data = []
        print("ERR", sid, e, flush=True)
    if data:
        d = data[0]
        out.append({"id": sid, "ko": ko, "en": en, "city": city, "cat": cat,
                    "lat": float(d["lat"]), "lon": float(d["lon"]),
                    "display": d.get("display_name", "")[:90]})
        print(f"OK  {sid:20s} {d['lat'][:8]},{d['lon'][:9]} {d.get('display_name','')[:50]}", flush=True)
    else:
        out.append({"id": sid, "ko": ko, "en": en, "city": city, "cat": cat, "lat": None, "lon": None})
        print("MISS", sid, q, flush=True)
    time.sleep(1.1)

json.dump(out, open("work/korea-gta-map/geocode.json", "w"), ensure_ascii=False, indent=1)
print("saved", len(out))
