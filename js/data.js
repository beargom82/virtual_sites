// Virtual Naver Map Mobile - Restaurant Dataset & Dynamic Availability Engine

export const TIME_SLOTS = [
  { time: '11:30', label: '오전 11:30', period: '점심' },
  { time: '12:00', label: '오후 12:00', period: '점심' },
  { time: '12:30', label: '오후 12:30', period: '점심' },
  { time: '13:00', label: '오후 1:00', period: '점심' },
  { time: '17:30', label: '오후 5:30', period: '저녁' },
  { time: '18:00', label: '오후 6:00', period: '저녁' },
  { time: '18:30', label: '오후 6:30', period: '저녁' },
  { time: '19:00', label: '오후 7:00', period: '저녁' },
  { time: '19:30', label: '오후 7:30', period: '저녁' },
  { time: '20:00', label: '오후 8:00', period: '저녁' },
  { time: '20:30', label: '오후 8:30', period: '저녁' },
];

export const RESTAURANTS = [
  {
    id: 'jinjin',
    name: '진진 본점',
    category: '중식당',
    area: '홍대',
    subArea: '서교동',
    rating: 4.78,
    visitorReviews: 2410,
    blogReviews: 892,
    distanceText: '홍대입구역 2번 출구에서 420m',
    walkMinutes: 6,
    address: '서울 마포구 월드컵북로1길 60 1층',
    phone: '02-322-7890',
    hours: '매일 11:30 - 22:00 (브레이크타임 15:00 - 17:00)',
    lastOrder: '21:00 라스트오더',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 8,
    seatTypes: ['홀 테이블', '프라이빗 룸 (4~8인)'],
    priceRange: '2~4만원대',
    tags: ['미쉐린 빕 구르망', '멘보샤', '대게살볶음', '단체석'],
    facilities: ['예약', '단체 이용 가능', '무선 인터넷', '남/녀 화장실 구분', '콜키지 가능'],
    description: '왕육성 셰프의 정통 중식을 합리적인 가격에 즐길 수 있는 홍대 대표 중식당입니다. 바삭한 멘보샤와 대게살볶음이 인기 메뉴이며 4인 이상 모임에 적합한 테이블과 룸이 준비되어 있습니다.',
    color: '#D94E34',
    accent: '#FCECE8',
    emoji: '🥟',
    mapPos: { x: 138, y: 128 },
    menus: [
      { name: '멘보샤 (6pcs)', price: '19,000원', popular: true, desc: '바삭한 식빵 사이 통새우를 채워 튀긴 시그니처' },
      { name: '대게살볶음', price: '28,000원', popular: true, desc: '부드러운 대게살과 청경채를 곁들인 고급 요리' },
      { name: '칭찡우럭', price: '36,000원', popular: false, desc: '신선한 우럭을 간장 소스로 쪄낸 광동식 생선요리' },
      { name: '어향가지', price: '22,000원', popular: false, desc: '겉바속촉 가지에 매콤달콤한 어향 소스' },
      { name: 'XO볶음밥', price: '12,000원', popular: false, desc: '해산물 XO소스로 고슬고슬하게 볶아낸 볶음밥' },
    ],
    reviews: [
      { author: '미식가민수', date: '3일 전', rating: 5, text: '4명 모임으로 예약하고 다녀왔는데 멘보샤가 정말 바삭하고 맛있어요. 네이버 예약으로 편하게 자리 잡았습니다.' },
      { author: '연남동러버', date: '1주 전', rating: 5, text: '홍대 중식당 중 단연 최고입니다. 룸이 조용해서 저녁 모임하기 딱 좋아요.' },
      { author: '지연park', date: '2주 전', rating: 4.5, text: '대게살볶음이랑 어향가지 강추! 저녁 시간에는 예약하고 가는 걸 추천합니다.' },
    ],
  },
  {
    id: 'hongkong0410',
    name: '홍콩반점0410 홍대입구역점',
    category: '중식당',
    area: '홍대',
    subArea: '동교동',
    rating: 4.32,
    visitorReviews: 1520,
    blogReviews: 412,
    distanceText: '홍대입구역 9번 출구에서 160m',
    walkMinutes: 2,
    address: '서울 마포구 양화로 156 지하1층',
    phone: '02-333-0410',
    hours: '매일 11:00 - 22:30',
    lastOrder: '22:00 라스트오더',
    isOpen: true,
    reservationSupported: false,
    reservationRule: 'none',
    maxPartySize: 0,
    seatTypes: [],
    priceRange: '1만원 미만',
    tags: ['짬뽕', '탕수육', '혼밥', '포장'],
    facilities: ['포장', '배달', '무선 인터넷'],
    description: '불향 가득한 짬뽕과 쫀득한 탕수육을 부담 없이 즐길 수 있는 캐주얼 중식당입니다. 별도 온라인 예약 없이 현장 방문 순으로 이용 가능합니다.',
    color: '#C8372D',
    accent: '#FDECEC',
    emoji: '🍜',
    mapPos: { x: 205, y: 175 },
    menus: [
      { name: '짜장면', price: '6,500원', popular: true, desc: '진한 춘장 소스의 클래식 짜장면' },
      { name: '짬뽕', price: '7,500원', popular: true, desc: '얼큰하고 깊은 불향 해물 짬뽕' },
      { name: '탕수육 (중)', price: '18,500원', popular: true, desc: '쫀득한 찹쌀 반죽의 바삭한 탕수육' },
      { name: '군만두', price: '6,000원', popular: false, desc: '바삭하게 구워낸 수제 군만두' },
    ],
    reviews: [
      { author: '홍대직장인', date: '2일 전', rating: 4.5, text: '점심에 빠르게 먹기 좋아요. 회전율이 빨라서 웨이팅 금방 빠집니다.' },
      { author: '면사랑', date: '1주 전', rating: 4.0, text: '탕수육이랑 짬뽕 조합은 실패가 없네요.' },
    ],
  },
  {
    id: 'sanwang',
    name: '산왕반점',
    category: '중식당',
    area: '홍대',
    subArea: '연남동',
    rating: 4.49,
    visitorReviews: 1180,
    blogReviews: 530,
    distanceText: '홍대입구역 3번 출구에서 510m',
    walkMinutes: 7,
    address: '서울 마포구 동교로 244 1층',
    phone: '02-332-4412',
    hours: '화-일 11:30 - 21:30 (브레이크타임 15:00 - 17:00)',
    lastOrder: '20:45 라스트오더',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'thu_19_full',
    maxPartySize: 6,
    seatTypes: ['홀 테이블'],
    priceRange: '1~2만원대',
    tags: ['어향가지', '꿔바로우', '연남동 중식', '화교 중식'],
    facilities: ['예약', '포장', '남/녀 화장실 구분'],
    description: '연남동에서 오랜 사랑을 받아온 화교 정통 중식당입니다. 향긋한 어향가지와 바삭한 꿔바로우가 유명하며 저녁 피크타임은 조기 마감되는 경우가 많습니다.',
    color: '#B85D19',
    accent: '#FDF2E9',
    emoji: '🍆',
    mapPos: { x: 262, y: 108 },
    menus: [
      { name: '어향가지', price: '18,000원', popular: true, desc: '겉은 바삭하고 속은 촉촉한 산왕반점 대표 메뉴' },
      { name: '꿔바로우', price: '21,000원', popular: true, desc: '새콤달콤한 소스의 쫀득한 북경식 탕수육' },
      { name: '마파두부', price: '16,000원', popular: false, desc: '얼얼한 산초 향이 살아있는 정통 마파두부' },
      { name: '삼선간짜장', price: '10,000원', popular: false, desc: '주문 즉시 볶아내는 신선한 삼선 간짜장' },
    ],
    reviews: [
      { author: '가지러버', date: '4일 전', rating: 4.5, text: '어향가지가 진짜 맛있어요! 다만 목요일·금요일 7시대는 예약이 금방 차니 서두르셔야 해요.' },
      { author: '연남산책', date: '2주 전', rating: 4.5, text: '꿔바로우가 느끼하지 않고 바삭해서 좋았습니다.' },
    ],
  },
  {
    id: 'mokran',
    name: '목란 연남',
    category: '중식당',
    area: '홍대',
    subArea: '연남동',
    rating: 4.65,
    visitorReviews: 1832,
    blogReviews: 745,
    distanceText: '홍대입구역 3번 출구에서 580m',
    walkMinutes: 8,
    address: '서울 마포구 연희로1길 21 2층',
    phone: '02-325-8821',
    hours: '매일 11:30 - 22:00 (브레이크타임 15:00 - 17:00)',
    lastOrder: '21:00 라스트오더',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 10,
    seatTypes: ['홀 테이블', '단체 룸 (4~10인)'],
    priceRange: '2~5만원대',
    tags: ['동파육', '멘보샤', '코스요리', '모임 추천'],
    facilities: ['예약', '단체 이용 가능', '주차', '발렛파킹', '프라이빗 룸'],
    description: '깊은 풍미의 동파육과 정갈한 중식 코스요리를 선보이는 연남동 프리미엄 중식당입니다. 4인 이상 가족·직장 모임을 위한 쾌적한 룸과 넓은 홀을 갖추고 있습니다.',
    color: '#9C2B2B',
    accent: '#FBEAEA',
    emoji: '🍖',
    mapPos: { x: 298, y: 122 },
    menus: [
      { name: '동파육 (소)', price: '42,000원', popular: true, desc: '오랜 시간 부드럽게 조려낸 정통 항저우식 동파육' },
      { name: '목란 멘보샤', price: '21,000원', popular: true, desc: '두툼한 새우 살이 가득한 시그니처 애피타이저' },
      { name: '디너 모임 코스 (1인)', price: '45,000원', popular: true, desc: '냉채, 게살스프, 멘보샤, 칠리새우, 식사, 후식' },
      { name: '유린기', price: '26,000원', popular: false, desc: '아삭한 양상추와 상큼한 간장 소스의 닭고기 튀김' },
    ],
    reviews: [
      { author: '회식담당자', date: '1일 전', rating: 5, text: '4인 저녁 모임으로 예약했는데 룸이 깔끔하고 동파육이 입에서 녹아요!' },
      { author: '홍대미식', date: '5일 전', rating: 4.5, text: '네이버 예약으로 간편하게 예약 확정됐고 직원분들이 매우 친절합니다.' },
      { author: '소영kim', date: '1주 전', rating: 4.5, text: '코스 구성이 알차고 음식 나오는 속도가 딱 좋았어요.' },
    ],
  },
  {
    id: 'junghwa',
    name: '중화복춘 골드',
    category: '중식당',
    area: '홍대',
    subArea: '연남동',
    rating: 4.62,
    visitorReviews: 1340,
    blogReviews: 618,
    distanceText: '홍대입구역 3번 출구에서 380m',
    walkMinutes: 5,
    address: '서울 마포구 동교로 220-7 1층',
    phone: '02-322-9104',
    hours: '매일 12:00 - 22:00 (브레이크타임 15:00 - 17:00)',
    lastOrder: '21:15 라스트오더',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'party4_19_full',
    maxPartySize: 6,
    seatTypes: ['홀 테이블', '바 테이블'],
    priceRange: '2~3만원대',
    tags: ['목화솜 크림새우', '트러플 짜장', '데이트', '분위기'],
    facilities: ['예약', '무선 인터넷', '콜키지 가능', '와인 페어링'],
    description: '모던한 분위기에서 즐기는 홍대 트렌디 중식 다이닝입니다. 2인 테이블 위주로 운영되어 4인 이상 피크타임(18:30~19:30) 예약은 조기 마감될 수 있습니다.',
    color: '#A67C2E',
    accent: '#FBF6E9',
    emoji: '🍤',
    mapPos: { x: 245, y: 142 },
    menus: [
      { name: '목화솜 크림새우', price: '27,000원', popular: true, desc: '폭신한 튀김옷과 달콤한 레몬 크림 소스의 중새우' },
      { name: '트러플 짜장면', price: '14,000원', popular: true, desc: '은은한 트러플 오일 향을 더한 시그니처 짜장' },
      { name: '마라 유린기', price: '25,000원', popular: false, desc: '알싸한 마라 소스를 곁들인 바삭한 유린기' },
      { name: '게살 볶음밥', price: '13,000원', popular: false, desc: '고소한 계란과 게살을 듬뿍 올린 볶음밥' },
    ],
    reviews: [
      { author: '연남데이트', date: '2일 전', rating: 4.5, text: '분위기가 너무 좋고 크림새우가 맛있어요. 2인석은 여유 있는데 4인석은 저녁 7시 예약이 어렵네요.' },
      { author: '현우lee', date: '1주 전', rating: 4.5, text: '트러플 짜장이랑 와인 조합이 의외로 잘 어울립니다.' },
    ],
  },
  {
    id: 'hwapung',
    name: '홍대 화풍 중식당',
    category: '중식당',
    area: '홍대',
    subArea: '서교동',
    rating: 4.54,
    visitorReviews: 964,
    blogReviews: 380,
    distanceText: '홍대입구역 9번 출구에서 350m',
    walkMinutes: 5,
    address: '서울 마포구 어울마당로 112 2층',
    phone: '02-3141-5520',
    hours: '매일 11:30 - 22:30 (브레이크타임 15:30 - 17:00)',
    lastOrder: '21:40 라스트오더',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 12,
    seatTypes: ['홀 테이블', '창가석', '반프라이빗 룸'],
    priceRange: '1~3만원대',
    tags: ['수제 딤섬', '마라샹궈', '유린기', '홍대 모임'],
    facilities: ['예약', '단체 이용 가능', '무선 인터넷', '남/녀 화장실 구분'],
    description: '홍대 중심가에 위치한 넓고 쾌적한 중식 레스토랑입니다. 매일 빚는 수제 딤섬과 불향 가득한 마라샹궈, 유린기가 인기이며 4~12인 단체 모임 예약이 편리합니다.',
    color: '#C2410C',
    accent: '#FFF1EB',
    emoji: '🥢',
    mapPos: { x: 168, y: 205 },
    menus: [
      { name: '모둠 수제 딤섬 (8pcs)', price: '17,000원', popular: true, desc: '하가우, 쇼마이, 샤오롱바오, 부추교자 4종 구성' },
      { name: '화풍 마라샹궈 (중)', price: '26,000원', popular: true, desc: '신선한 야채와 소고기, 분모자가 어우러진 마라샹궈' },
      { name: '바삭 유린기', price: '23,000원', popular: true, desc: '고추와 마늘 향이 깔끔한 매콤새콤 유린기' },
      { name: '해물 누룽지탕', price: '29,000원', popular: false, desc: '바삭한 누룽지에 진한 해물 소스를 부어낸 요리' },
    ],
    reviews: [
      { author: '홍대모임러', date: '3일 전', rating: 4.5, text: '홍대입구역에서 가까워서 친구 4명이 모이기 정말 편했어요. 딤섬이랑 유린기 강추!' },
      { author: '주영choi', date: '6일 전', rating: 4.5, text: '매장이 넓고 쾌적해서 대화하기 좋습니다. 창가석 예약 성공해서 만족했어요.' },
    ],
  },
  {
    id: 'yeongyo',
    name: '연교 홍대점',
    category: '중식당',
    area: '홍대',
    subArea: '연남동',
    rating: 4.58,
    visitorReviews: 2015,
    blogReviews: 910,
    distanceText: '홍대입구역 3번 출구에서 630m',
    walkMinutes: 9,
    address: '서울 마포구 연희로1길 65 1층',
    phone: '02-322-1190',
    hours: '수-일 11:30 - 21:00 (월·화 휴무)',
    lastOrder: '20:15 라스트오더',
    isOpen: true,
    reservationSupported: false,
    reservationRule: 'none',
    maxPartySize: 0,
    seatTypes: [],
    priceRange: '1만원대',
    tags: ['성젠바오', '샤오롱바오', '만두 맛집', '현장 웨이팅'],
    facilities: ['포장', '현장 대기'],
    description: '육즙 가득한 상하이식 군만두 성젠바오와 샤오롱바오로 유명한 연남동 만두 전문 중식당입니다. 온라인 예약은 지원하지 않으며 현장 웨이팅으로 입장합니다.',
    color: '#D97706',
    accent: '#FEF6E7',
    emoji: '🥟',
    mapPos: { x: 318, y: 92 },
    menus: [
      { name: '성젠바오 (4pcs)', price: '8,500원', popular: true, desc: '바닥은 바삭하고 속은 육즙 가득한 상하이 군만두' },
      { name: '샤오롱바오 (6pcs)', price: '9,000원', popular: true, desc: '얇은 피 속에 진한 고기 육즙이 가득한 소롱포' },
      { name: '우육면', price: '11,500원', popular: false, desc: '진한 소고기 육수와 부드러운 사태가 올라간 대만식 우육면' },
    ],
    reviews: [
      { author: '만두덕후', date: '5일 전', rating: 5, text: '성젠바오 육즙이 미쳤어요. 예약이 안 돼서 조금 기다렸지만 기다릴 가치가 있습니다.' },
    ],
  },
  {
    id: 'laoshanghai',
    name: '라오상하이 연남',
    category: '중식당',
    area: '홍대',
    subArea: '연남동',
    rating: 4.61,
    visitorReviews: 742,
    blogReviews: 295,
    distanceText: '홍대입구역 3번 출구에서 490m',
    walkMinutes: 7,
    address: '서울 마포구 성미산로 167 2층',
    phone: '02-336-7714',
    hours: '매일 11:30 - 22:00 (브레이크타임 15:00 - 17:00)',
    lastOrder: '21:10 라스트오더',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 8,
    seatTypes: ['홀 테이블', '프라이빗 룸 (4~8인)'],
    priceRange: '2~4만원대',
    tags: ['상하이 요리', '동파육', '프라이빗 룸', '콜키지 가능'],
    facilities: ['예약', '단체 이용 가능', '프라이빗 룸', '콜키지 가능', '무선 인터넷'],
    description: '고급스러운 상하이 스타일 인테리어와 프라이빗 룸을 갖춘 연남동 중식 다이닝입니다. 4인 이상 저녁 모임에 최적화된 좌석과 깔끔한 요리 구성을 제공합니다.',
    color: '#7C2D12',
    accent: '#F9EFEA',
    emoji: '🏮',
    mapPos: { x: 222, y: 84 },
    menus: [
      { name: '상하이 동파육', price: '38,000원', popular: true, desc: '청경채와 함께 즐기는 진하고 부드러운 동파육' },
      { name: '칠리 중새우', price: '29,000원', popular: true, desc: '탱글한 중새우에 매콤달콤한 칠리 소스' },
      { name: '흑후추 안심 볶음', price: '34,000원', popular: false, desc: '부드러운 소안심과 통후추 향이 일품인 상하이 요리' },
      { name: '게살 샥스핀 스프', price: '18,000원', popular: false, desc: '담백하고 깊은 맛의 식전 스프' },
    ],
    reviews: [
      { author: '연남다이닝', date: '4일 전', rating: 4.5, text: '분위기가 차분하고 룸이 잘 되어 있어서 4명 모임으로 최고였어요.' },
      { author: '상하이여행', date: '2주 전', rating: 4.5, text: '칠리새우와 동파육 모두 간이 딱 맞고 고급스러운 맛입니다.' },
    ],
  },
  // Distractors (different category or different region) so search filtering is authentic
  {
    id: 'hongdae-sushi',
    name: '오마카세 하루 홍대점',
    category: '일식당',
    area: '홍대',
    subArea: '서교동',
    rating: 4.71,
    visitorReviews: 615,
    blogReviews: 240,
    distanceText: '홍대입구역 8번 출구에서 280m',
    walkMinutes: 4,
    address: '서울 마포구 와우산로29길 14',
    phone: '02-324-1122',
    hours: '화-일 12:00 - 22:00',
    lastOrder: '20:30 라스트오더',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 4,
    seatTypes: ['다찌석'],
    priceRange: '5만원대',
    tags: ['스시', '오마카세', '일식'],
    facilities: ['예약', '무선 인터넷'],
    description: '제철 생선으로 선보이는 홍대 캐주얼 스시 오마카세입니다.',
    color: '#1D4ED8',
    accent: '#EFF6FF',
    emoji: '🍣',
    mapPos: { x: 185, y: 158 },
    menus: [
      { name: '디너 오마카세', price: '55,000원', popular: true, desc: '계절 사시미와 스시 14피스 구성' },
    ],
    reviews: [
      { author: '스시매니아', date: '1주 전', rating: 5, text: '가성비 좋은 홍대 오마카세입니다.' },
    ],
  },
  {
    id: 'gangnam-china',
    name: '도원 스타일 강남점',
    category: '중식당',
    area: '강남',
    subArea: '역삼동',
    rating: 4.68,
    visitorReviews: 1290,
    blogReviews: 450,
    distanceText: '강남역 11번 출구에서 320m',
    walkMinutes: 5,
    address: '서울 강남구 테헤란로 128 3층',
    phone: '02-555-8282',
    hours: '매일 11:30 - 22:00',
    lastOrder: '21:00 라스트오더',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 10,
    seatTypes: ['홀 테이블', '프라이빗 룸'],
    priceRange: '3~6만원대',
    tags: ['강남 중식당', '북경오리', '코스요리'],
    facilities: ['예약', '단체 이용 가능', '주차'],
    description: '강남역 인근 고급 중식 다이닝 레스토랑입니다.',
    color: '#991B1B',
    accent: '#FEF2F2',
    emoji: '🦆',
    mapPos: { x: 340, y: 240 },
    menus: [
      { name: '북경오리 (한 마리)', price: '89,000원', popular: true, desc: '바삭한 껍질의 정통 베이징덕' },
    ],
    reviews: [
      { author: '강남미식', date: '3일 전', rating: 4.5, text: '강남에서 접대하기 좋은 중식당입니다.' },
    ],
  },
];

// Date helpers (local browser timezone)
export function formatDateISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateISO(isoStr) {
  const [y, m, d] = isoStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];

export function formatDateKorean(isoStr) {
  const dt = parseDateISO(isoStr);
  const y = dt.getFullYear();
  const m = dt.getMonth() + 1;
  const d = dt.getDate();
  const w = WEEKDAYS_KO[dt.getDay()];
  return `${y}년 ${m}월 ${d}일 (${w})`;
}

export function formatShortDateKorean(isoStr) {
  const dt = parseDateISO(isoStr);
  const m = dt.getMonth() + 1;
  const d = dt.getDate();
  const w = WEEKDAYS_KO[dt.getDay()];
  return `${m}월 ${d}일(${w})`;
}

export function getTimeLabel(timeStr) {
  const slot = TIME_SLOTS.find((s) => s.time === timeStr);
  return slot ? slot.label : timeStr;
}

export function getTodayISO() {
  return formatDateISO(new Date());
}

/**
 * Determine slot availability dynamically for any date & partySize.
 * Returns { available: boolean, reason?: string }
 */
export function checkSlotAvailability(restaurant, dateISO, partySize, timeStr, existingBookings = []) {
  if (!restaurant || !restaurant.reservationSupported) {
    return { available: false, reason: '온라인 예약을 지원하지 않는 매장입니다.' };
  }

  if (partySize > restaurant.maxPartySize) {
    return { available: false, reason: `최대 ${restaurant.maxPartySize}명까지 온라인 예약 가능합니다.` };
  }

  const now = new Date();
  const todayISO = formatDateISO(now);
  if (dateISO < todayISO) {
    return { available: false, reason: '지난 날짜는 예약할 수 없습니다.' };
  }

  // If today, disable already passed time slots
  if (dateISO === todayISO) {
    const [hh, mm] = timeStr.split(':').map(Number);
    const slotMinutes = hh * 60 + mm;
    const nowMinutes = now.getHours() * 60 + now.getMinutes() + 30;
    if (slotMinutes <= nowMinutes) {
      return { available: false, reason: '마감' };
    }
  }

  // Check if user already booked this exact slot
  const duplicate = existingBookings.find(
    (b) =>
      b.status === '확정' &&
      b.restaurantId === restaurant.id &&
      b.dateISO === dateISO &&
      b.time === timeStr
  );
  if (duplicate) {
    return { available: false, reason: '이미 예약된 시간입니다.' };
  }

  const dt = parseDateISO(dateISO);
  const dayOfWeek = dt.getDay(); // 0=Sun, 4=Thu, 5=Fri

  if (restaurant.reservationRule === 'thu_19_full') {
    // Sanwang: Thursday/Friday 19:00 and 19:30 are sold out for all party sizes
    if ((dayOfWeek === 4 || dayOfWeek === 5) && (timeStr === '19:00' || timeStr === '19:30')) {
      return { available: false, reason: '해당 시간대는 예약이 마감되었습니다.' };
    }
    if (timeStr === '12:30') {
      return { available: false, reason: '마감' };
    }
  }

  if (restaurant.reservationRule === 'party4_19_full') {
    // Junghwa Gold: 4+ people cannot book 18:30, 19:00, 19:30
    if (partySize >= 4 && (timeStr === '18:30' || timeStr === '19:00' || timeStr === '19:30')) {
      return { available: false, reason: '4인 이상 예약은 18:30~19:30 시간대가 마감되었습니다.' };
    }
  }

  if (restaurant.reservationRule === 'available_all') {
    // Realistic partial sellouts on other non-target slots, while 19:00 is always available
    if (restaurant.id === 'jinjin' && (timeStr === '12:00' || timeStr === '18:30')) {
      return { available: false, reason: '마감' };
    }
    if (restaurant.id === 'mokran' && timeStr === '18:00') {
      return { available: false, reason: '마감' };
    }
    if (restaurant.id === 'hwapung' && timeStr === '19:30') {
      return { available: false, reason: '마감' };
    }
    if (restaurant.id === 'laoshanghai' && timeStr === '12:30') {
      return { available: false, reason: '마감' };
    }
  }

  return { available: true };
}

/**
 * Smart Korean search matching for Hongdae / Chinese restaurant queries
 */
export function searchRestaurants(query, filters = {}) {
  const raw = (query || '').trim().toLowerCase();

  let list = [...RESTAURANTS];

  if (raw) {
    const areaAliases = {
      홍대: ['홍대', '홍대입구', '홍대입구역', '연남', '연남동', '서교', '서교동', '동교동', '마포', '합정', '상수'],
      강남: ['강남', '강남역', '역삼', '역삼동', '서초'],
    };
    const categoryAliases = {
      중식당: ['중식', '중식당', '중국집', '중화요리', '중화', '짜장', '짜장면', '짬뽕', '탕수육', '멘보샤', '딤섬', '동파육', '마라', '어향가지'],
      일식당: ['일식', '일식당', '스시', '오마카세', '초밥'],
    };

    const stopWords = new Set(['근처', '주변', '인근', '맛집', '추천', '식당', '음식점', '예약', '가능', '가능한', '모임', '저녁']);

    const tokens = raw
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter((t) => t && !stopWords.has(t));

    let wantedArea = null;
    let wantedCategory = null;
    const leftoverTokens = [];

    for (const token of tokens) {
      let matched = false;
      for (const [area, aliases] of Object.entries(areaAliases)) {
        if (aliases.some((a) => token.includes(a) || a.includes(token))) {
          wantedArea = area;
          matched = true;
          break;
        }
      }
      if (matched) continue;

      for (const [cat, aliases] of Object.entries(categoryAliases)) {
        if (aliases.some((a) => token.includes(a) || a.includes(token))) {
          wantedCategory = cat;
          matched = true;
          break;
        }
      }
      if (matched) continue;

      leftoverTokens.push(token);
    }

    list = list.filter((r) => {
      if (wantedArea && r.area !== wantedArea) return false;
      if (wantedCategory && r.category !== wantedCategory) return false;
      if (leftoverTokens.length > 0) {
        const haystack = [
          r.name,
          r.category,
          r.area,
          r.subArea,
          r.address,
          ...r.tags,
          ...r.menus.map((m) => m.name),
        ]
          .join(' ')
          .toLowerCase();
        return leftoverTokens.every((t) => haystack.includes(t));
      }
      return true;
    });
  }

  if (filters.reservationOnly) {
    list = list.filter((r) => r.reservationSupported);
  }
  if (filters.openOnly) {
    list = list.filter((r) => r.isOpen);
  }
  if (filters.sort === 'rating') {
    list.sort((a, b) => b.rating - a.rating);
  } else if (filters.sort === 'reviews') {
    list.sort((a, b) => b.visitorReviews - a.visitorReviews);
  }

  return list;
}

export function getRestaurantById(id) {
  return RESTAURANTS.find((r) => r.id === id) || null;
}
