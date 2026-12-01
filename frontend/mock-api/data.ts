export interface Suggestion {
  id: string
  text: string
}

const REGIONS = [
  '서울', '부산', '대구', '인천', '광주', '대전', '울산', '제주', '강남', '홍대',
  '성수', '판교', '해운대', '수원', '전주', '경주', '속초', '여수', '강릉', '춘천',
]

const PLACE_TOPICS = [
  '맛집', '카페', '날씨', '가볼만한 곳', '숙소', '주차장', '데이트 코스', '병원',
  '헬스장', '미용실', '빵집', '야경 명소', '축제', '놀거리', '부동산 시세',
]

const PRODUCTS = [
  '아이폰 16', 'iPhone 16 Pro', '갤럭시 S25', '갤럭시 Z 플립', '에어팟 프로',
  '맥북 에어', '아이패드 미니', '닌텐도 스위치', '플레이스테이션 5', '다이슨 에어랩',
  'LG 그램', '애플워치', '갤럭시 버즈', '로봇청소기', '전기자전거',
]

const PRODUCT_TOPICS = ['가격', '리뷰', '할인', '중고', '최저가', '사용법', '출시일', '비교']

const FOODS = [
  '김치찌개', '된장찌개', '제육볶음', '떡볶이', '잡채', '불고기', '계란말이', '카레',
  '파스타', '김밥', '닭갈비', '순두부찌개', '감자전', '미역국', '비빔밥',
]

const FOOD_TOPICS = ['레시피', '칼로리', '만드는 법', '보관법']

const EVERYDAY = [
  '오늘 날씨', '내일 날씨', '주말 날씨', '미세먼지 농도', '달러 환율', '엔화 환율',
  '유로 환율', '로또 당첨 번호', '연말정산 기간', '공휴일 달력', '수능 날짜',
  '토익 시험 일정', '운전면허 갱신', '여권 발급', '주민등록등본 발급', '택배 조회',
  '버스 시간표', '지하철 막차 시간', 'KTX 예매', '고속버스 예매', '영화 순위',
  '넷플릭스 신작', '드라마 추천', '웹툰 추천', '책 추천', '노트북 추천', '키보드 추천',
  '모니터 추천', '의자 추천', '선물 추천',
]

const MISC = [
  'React 훅 사용법', 'React useEffect 정리', 'React 상태 관리 비교', 'TypeScript 제네릭',
  'TypeScript 유틸리티 타입', 'JavaScript 클로저', 'JavaScript 이벤트 루프', 'Node.js 스트림',
  'Next.js 라우팅', 'Vue 컴포지션 API', 'Kotlin 코루틴', 'Swift 옵셔널', 'Java 스트림 API',
  'Spring Boot 트랜잭션', 'Python 리스트 컴프리헨션', 'Python 가상환경 만들기', 'Go 고루틴',
  'Rust 소유권', 'C++ 입문', 'C++ 스마트 포인터', 'C# 비동기 프로그래밍', 'C# LINQ 예제',
  'Git 브랜치 전략', 'Git rebase와 merge 차이', 'Docker 컴포즈 사용법', '쿠버네티스 입문',
  'SQL 조인 종류', '정규식 \\d+ 의미', '정규식 .*와 .+ 차이', 'a*b 곱셈 공식',
  'HTML <br> 태그 사용법', 'HTML <script> 태그 위치', 'XSS 예시 <img src=x onerror=alert(1)>',
  'Q&A 게시판 만들기', 'C:\\Program Files 경로', '1+1 행사 상품', '50% 할인 쿠폰',
  '(주)원티드랩 채용', '[공지] 서비스 점검 안내', '$100 원화 환율', '🎄 크리스마스 선물 추천',
  '서울에서 부산까지 KTX 타고 가는 방법과 소요 시간 그리고 요금 비교',
]

function combine(heads: string[], tails: string[]): string[] {
  return heads.flatMap((head) => tails.map((tail) => `${head} ${tail}`))
}

const texts = [
  ...combine(REGIONS, PLACE_TOPICS),
  ...combine(PRODUCTS, PRODUCT_TOPICS),
  ...combine(FOODS, FOOD_TOPICS),
  ...EVERYDAY,
  ...MISC,
]

export const SUGGESTIONS: readonly Suggestion[] = [...new Set(texts)].map((text, index) => ({
  id: String(index + 1),
  text,
}))
