// Virtual CatchTable Mobile - Restaurant Dataset & Dynamic Availability Engine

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

export const EVENING_PREVIEW_SLOTS = ['18:00', '18:30', '19:00', '19:30', '20:00'];

export const RESTAURANTS = [
  {
    id: 'jinjin',
    name: '진진 본점',
    category: '중식',
    area: '홍대',
    subArea: '홍대·서교동',
    rating: 4.8,
    reviewCount: 2410,
    bookmarkCount: 18420,
    distanceText: '홍대입구역 2번 출구 도보 6분',
    address: '서울 마포구 월드컵북로1길 60 1층',
    phone: '02-322-7890',
    hours: '매일 11:30 - 22:00 (브레이크타임 15:00 - 17:00)',
    priceInfo: '점심 2만원대 · 저녁 3~4만원대',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 8,
    seatTypes: ['홀 테이블', '프라이빗 룸 (4~8인)'],
    tags: ['미쉐린 빕 구르망', '멘보샤', '대게살볶음', '룸 있음'],
    facilities: ['캐치테이블 예약', '단체석', '프라이빗 룸', '콜키지 가능'],
    description: '왕육성 셰프의 정통 중식을 합리적인 가격에 즐길 수 있는 홍대 대표 중식당입니다. 4인 이상 저녁 모임에 적합한 홀과 룸을 운영합니다.',
    color: '#D94E34',
    accent: '#FFF0EC',
    emoji: '🥟',
    menus: [
      { name: '멘보샤 (6pcs)', price: '19,000원', popular: true, desc: '바삭한 식빵 사이 통새우를 채워 튀긴 시그니처' },
      { name: '대게살볶음', price: '28,000원', popular: true, desc: '부드러운 대게살과 청경채를 곁들인 고급 요리' },
      { name: '칭찡우럭', price: '36,000원', popular: false, desc: '광동식 간장 소스로 쪄낸 신선한 우럭 요리' },
      { name: '어향가지', price: '22,000원', popular: false, desc: '겉바속촉 가지에 매콤달콤한 어향 소스' },
    ],
    reviews: [
      { author: '미식가민수', date: '3일 전', rating: 5.0, text: '4인 모임으로 캐치테이블 예약하고 다녀왔어요. 멘보샤와 대게살볶음이 정말 훌륭합니다.' },
      { author: '연남동러버', date: '1주 전', rating: 4.9, text: '홍대 중식당 중 예약 만족도 최고입니다. 프라이빗 룸도 쾌적해요.' },
    ],
  },
  {
    id: 'hongkong0410',
    name: '홍콩반점0410 홍대입구역점',
    category: '중식',
    area: '홍대',
    subArea: '홍대·동교동',
    rating: 4.3,
    reviewCount: 1520,
    bookmarkCount: 4210,
    distanceText: '홍대입구역 9번 출구 도보 2분',
    address: '서울 마포구 양화로 156 지하1층',
    phone: '02-333-0410',
    hours: '매일 11:00 - 22:30',
    priceInfo: '점심·저녁 1만원 미만',
    isOpen: true,
    reservationSupported: false,
    reservationRule: 'none',
    maxPartySize: 0,
    seatTypes: [],
    tags: ['짬뽕', '탕수육', '가성비', '현장방문'],
    facilities: ['현장 방문', '포장 가능'],
    description: '불향 가득한 짬뽕과 탕수육을 부담 없이 즐기는 캐주얼 중식당입니다. 온라인 사전 예약은 지원하지 않으며 현장 방문만 가능합니다.',
    color: '#C8372D',
    accent: '#FDECEC',
    emoji: '🍜',
    menus: [
      { name: '짜장면', price: '6,500원', popular: true, desc: '진한 춘장 소스의 클래식 짜장면' },
      { name: '짬뽕', price: '7,500원', popular: true, desc: '얼큰하고 깊은 불향 해물 짬뽕' },
      { name: '탕수육 (중)', price: '18,500원', popular: true, desc: '쫀득한 찹쌀 탕수육' },
    ],
    reviews: [
      { author: '홍대직장인', date: '2일 전', rating: 4.3, text: '빠르게 한 끼 먹기 좋습니다. 예약은 안 되지만 회전율이 빨라요.' },
    ],
  },
  {
    id: 'sanwang',
    name: '산왕반점',
    category: '중식',
    area: '홍대',
    subArea: '홍대·연남동',
    rating: 4.5,
    reviewCount: 1180,
    bookmarkCount: 9850,
    distanceText: '홍대입구역 3번 출구 도보 7분',
    address: '서울 마포구 동교로 244 1층',
    phone: '02-332-4412',
    hours: '화-일 11:30 - 21:30 (브레이크타임 15:00 - 17:00)',
    priceInfo: '점심·저녁 1~2만원대',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'thu_19_full',
    maxPartySize: 6,
    seatTypes: ['홀 테이블'],
    tags: ['어향가지', '꿔바로우', '연남동 중식', '화교 중식'],
    facilities: ['캐치테이블 예약', '포장'],
    description: '연남동 대표 화교 정통 중식당입니다. 어향가지와 꿔바로우가 인기이며 목·금요일 저녁 7시대 예약은 조기 마감되는 편입니다.',
    color: '#B85D19',
    accent: '#FDF2E9',
    emoji: '🍆',
    menus: [
      { name: '어향가지', price: '18,000원', popular: true, desc: '겉은 바삭하고 속은 촉촉한 산왕반점 대표 요리' },
      { name: '꿔바로우', price: '21,000원', popular: true, desc: '새콤달콤한 북경식 탕수육' },
      { name: '마파두부', price: '16,000원', popular: false, desc: '산초 향이 살아있는 정통 마파두부' },
    ],
    reviews: [
      { author: '가지러버', date: '4일 전', rating: 4.6, text: '어향가지 강추! 목요일 7시는 늘 마감이라 6시나 8시 반으로 예약합니다.' },
    ],
  },
  {
    id: 'mokran',
    name: '목란 연남',
    category: '중식',
    area: '홍대',
    subArea: '홍대·연남동',
    rating: 4.7,
    reviewCount: 1832,
    bookmarkCount: 15240,
    distanceText: '홍대입구역 3번 출구 도보 8분',
    address: '서울 마포구 연희로1길 21 2층',
    phone: '02-325-8821',
    hours: '매일 11:30 - 22:00 (브레이크타임 15:00 - 17:00)',
    priceInfo: '점심 2만원대 · 저녁 4~5만원대',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 10,
    seatTypes: ['홀 테이블', '단체 룸 (4~10인)'],
    tags: ['동파육', '멘보샤', '코스요리', '단체 룸'],
    facilities: ['캐치테이블 예약', '단체 룸', '발렛파킹', '콜키지 가능'],
    description: '깊은 풍미의 동파육과 정갈한 중식 코스요리를 선보이는 연남동 프리미엄 중식당입니다. 4~10인 모임을 위한 쾌적한 룸을 갖추고 있습니다.',
    color: '#9C2B2B',
    accent: '#FBEAEA',
    emoji: '🍖',
    menus: [
      { name: '동파육 (소)', price: '42,000원', popular: true, desc: '오랜 시간 부드럽게 조려낸 정통 항저우식 동파육' },
      { name: '목란 멘보샤', price: '21,000원', popular: true, desc: '두툼한 새우 살이 가득한 시그니처 메뉴' },
      { name: '디너 모임 코스 (1인)', price: '45,000원', popular: true, desc: '냉채, 게살스프, 멘보샤, 칠리새우, 식사, 후식' },
    ],
    reviews: [
      { author: '회식담당자', date: '1일 전', rating: 4.9, text: '4명 저녁 모임으로 예약했는데 룸 분위기가 아주 좋고 동파육이 입에서 녹습니다.' },
    ],
  },
  {
    id: 'junghwa',
    name: '중화복춘 골드',
    category: '중식',
    area: '홍대',
    subArea: '홍대·연남동',
    rating: 4.6,
    reviewCount: 1340,
    bookmarkCount: 12100,
    distanceText: '홍대입구역 3번 출구 도보 5분',
    address: '서울 마포구 동교로 220-7 1층',
    phone: '02-322-9104',
    hours: '매일 12:00 - 22:00 (브레이크타임 15:00 - 17:00)',
    priceInfo: '점심·저녁 2~3만원대',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'party4_19_full',
    maxPartySize: 6,
    seatTypes: ['홀 테이블', '바 테이블'],
    tags: ['목화솜 크림새우', '트러플 짜장', '데이트', '와인'],
    facilities: ['캐치테이블 예약', '와인 페어링', '콜키지 가능'],
    description: '모던한 분위기의 연남동 중식 다이닝입니다. 2인석 중심으로 운영되어 4인 이상 피크타임(18:30~19:30) 예약은 마감되는 경우가 많습니다.',
    color: '#A67C2E',
    accent: '#FBF6E9',
    emoji: '🍤',
    menus: [
      { name: '목화솜 크림새우', price: '27,000원', popular: true, desc: '폭신한 튀김옷과 레몬 크림 소스의 중새우' },
      { name: '트러플 짜장면', price: '14,000원', popular: true, desc: '트러플 오일 향을 더한 시그니처 짜장' },
      { name: '마라 유린기', price: '25,000원', popular: false, desc: '알싸한 마라 소스의 바삭한 유린기' },
    ],
    reviews: [
      { author: '연남데이트', date: '2일 전', rating: 4.6, text: '분위기 최고! 다만 4명 이상은 저녁 7시대 예약이 이미 마감이라 2인 방문을 추천해요.' },
    ],
  },
  {
    id: 'hwapung',
    name: '홍대 화풍 중식당',
    category: '중식',
    area: '홍대',
    subArea: '홍대·서교동',
    rating: 4.5,
    reviewCount: 964,
    bookmarkCount: 6430,
    distanceText: '홍대입구역 9번 출구 도보 5분',
    address: '서울 마포구 어울마당로 112 2층',
    phone: '02-3141-5520',
    hours: '매일 11:30 - 22:30 (브레이크타임 15:30 - 17:00)',
    priceInfo: '점심 1만원대 · 저녁 2~3만원대',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 12,
    seatTypes: ['홀 테이블', '창가석', '반프라이빗 룸'],
    tags: ['수제 딤섬', '마라샹궈', '유린기', '홍대 모임'],
    facilities: ['캐치테이블 예약', '단체석', '창가석'],
    description: '홍대 중심가에 위치한 넓고 쾌적한 중식 레스토랑입니다. 수제 딤섬과 마라샹궈, 유린기가 인기이며 4~12인 모임 예약이 편리합니다.',
    color: '#C2410C',
    accent: '#FFF1EB',
    emoji: '🥢',
    menus: [
      { name: '모둠 수제 딤섬 (8pcs)', price: '17,000원', popular: true, desc: '하가우, 쇼마이, 샤오롱바오, 부추교자 4종' },
      { name: '화풍 마라샹궈 (중)', price: '26,000원', popular: true, desc: '신선한 야채와 소고기, 분모자 마라샹궈' },
      { name: '바삭 유린기', price: '23,000원', popular: true, desc: '매콤새콤 깔끔한 간장 소스의 유린기' },
    ],
    reviews: [
      { author: '홍대모임러', date: '3일 전', rating: 4.6, text: '역에서 가깝고 매장이 넓어서 4명 모임 장소로 딱 좋습니다.' },
    ],
  },
  {
    id: 'yeongyo',
    name: '연교 홍대점',
    category: '중식',
    area: '홍대',
    subArea: '홍대·연남동',
    rating: 4.6,
    reviewCount: 2015,
    bookmarkCount: 14800,
    distanceText: '홍대입구역 3번 출구 도보 9분',
    address: '서울 마포구 연희로1길 65 1층',
    phone: '02-322-1190',
    hours: '수-일 11:30 - 21:00 (월·화 휴무)',
    priceInfo: '점심·저녁 1만원대',
    isOpen: true,
    reservationSupported: false,
    reservationRule: 'none',
    maxPartySize: 0,
    seatTypes: [],
    tags: ['성젠바오', '샤오롱바오', '만두 맛집', '현장 웨이팅'],
    facilities: ['현장 웨이팅', '포장'],
    description: '육즙 가득한 상하이식 군만두 성젠바오 전문점입니다. 사전 온라인 예약은 지원하지 않으며 현장 웨이팅으로 이용 가능합니다.',
    color: '#D97706',
    accent: '#FEF6E7',
    emoji: '🥟',
    menus: [
      { name: '성젠바오 (4pcs)', price: '8,500원', popular: true, desc: '육즙 가득한 상하이식 군만두' },
      { name: '샤오롱바오 (6pcs)', price: '9,000원', popular: true, desc: '얇은 피 속 진한 육즙 소롱포' },
    ],
    reviews: [
      { author: '만두덕후', date: '5일 전', rating: 4.8, text: '성젠바오가 정말 맛있어요. 예약은 안 되고 현장 대기해야 합니다.' },
    ],
  },
  {
    id: 'laoshanghai',
    name: '라오상하이 연남',
    category: '중식',
    area: '홍대',
    subArea: '홍대·연남동',
    rating: 4.6,
    reviewCount: 742,
    bookmarkCount: 5890,
    distanceText: '홍대입구역 3번 출구 도보 7분',
    address: '서울 마포구 성미산로 167 2층',
    phone: '02-336-7714',
    hours: '매일 11:30 - 22:00 (브레이크타임 15:00 - 17:00)',
    priceInfo: '점심 2만원대 · 저녁 3~4만원대',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 8,
    seatTypes: ['홀 테이블', '프라이빗 룸 (4~8인)'],
    tags: ['상하이 요리', '동파육', '프라이빗 룸', '콜키지 가능'],
    facilities: ['캐치테이블 예약', '프라이빗 룸', '콜키지 가능'],
    description: '차분한 상하이 스타일 인테리어와 프라이빗 룸을 갖춘 연남동 중식 다이닝입니다. 4인 이상 저녁 모임에 최적화되어 있습니다.',
    color: '#7C2D12',
    accent: '#F9EFEA',
    emoji: '🏮',
    menus: [
      { name: '상하이 동파육', price: '38,000원', popular: true, desc: '청경채와 함께 즐기는 진하고 부드러운 동파육' },
      { name: '칠리 중새우', price: '29,000원', popular: true, desc: '탱글한 중새우와 매콤달콤한 칠리 소스' },
      { name: '흑후추 안심 볶음', price: '34,000원', popular: false, desc: '부드러운 소안심과 통후추 향의 상하이 요리' },
    ],
    reviews: [
      { author: '연남다이닝', date: '4일 전', rating: 4.7, text: '프라이빗 룸이 조용하고 음식이 정갈해서 4명 모임으로 최고였어요.' },
    ],
  },
  // Distractors
  {
    id: 'hongdae-sushi',
    name: '오마카세 하루 홍대점',
    category: '일식',
    area: '홍대',
    subArea: '홍대·서교동',
    rating: 4.7,
    reviewCount: 615,
    bookmarkCount: 7200,
    distanceText: '홍대입구역 8번 출구 도보 4분',
    address: '서울 마포구 와우산로29길 14',
    phone: '02-324-1122',
    hours: '화-일 12:00 - 22:00',
    priceInfo: '점심 3.5만원 · 저녁 5.5만원',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 4,
    seatTypes: ['다찌석'],
    tags: ['스시', '오마카세', '일식'],
    facilities: ['캐치테이블 예약'],
    description: '제철 생선으로 선보이는 홍대 캐주얼 스시 오마카세입니다.',
    color: '#1D4ED8',
    accent: '#EFF6FF',
    emoji: '🍣',
    menus: [{ name: '디너 오마카세', price: '55,000원', popular: true, desc: '계절 사시미와 스시 14피스' }],
    reviews: [{ author: '스시매니아', date: '1주 전', rating: 4.8, text: '가성비 좋은 홍대 오마카세입니다.' }],
  },
  {
    id: 'gangnam-china',
    name: '도원 스타일 강남점',
    category: '중식',
    area: '강남',
    subArea: '강남·역삼동',
    rating: 4.7,
    reviewCount: 1290,
    bookmarkCount: 11200,
    distanceText: '강남역 11번 출구 도보 5분',
    address: '서울 강남구 테헤란로 128 3층',
    phone: '02-555-8282',
    hours: '매일 11:30 - 22:00',
    priceInfo: '점심 3만원대 · 저녁 5~6만원대',
    isOpen: true,
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 10,
    seatTypes: ['홀 테이블', '프라이빗 룸'],
    tags: ['강남 중식당', '북경오리', '코스요리'],
    facilities: ['캐치테이블 예약', '프라이빗 룸', '주차'],
    description: '강남역 인근 고급 중식 다이닝 레스토랑입니다.',
    color: '#991B1B',
    accent: '#FEF2F2',
    emoji: '🦆',
    menus: [{ name: '북경오리 (한 마리)', price: '89,000원', popular: true, desc: '정통 베이징덕' }],
    reviews: [{ author: '강남미식', date: '3일 전', rating: 4.7, text: '강남 모임하기 좋은 중식당입니다.' }],
  },
];

// Date helpers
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
  return `${dt.getFullYear()}년 ${dt.getMonth() + 1}월 ${dt.getDate()}일 (${WEEKDAYS_KO[dt.getDay()]})`;
}

export function formatShortDateKorean(isoStr) {
  const dt = parseDateISO(isoStr);
  return `${dt.getMonth() + 1}.${dt.getDate()}(${WEEKDAYS_KO[dt.getDay()]})`;
}

export function getTimeLabel(timeStr) {
  const slot = TIME_SLOTS.find((s) => s.time === timeStr);
  return slot ? slot.label : timeStr;
}

export function getTodayISO() {
  return formatDateISO(new Date());
}

export function checkSlotAvailability(restaurant, dateISO, partySize, timeStr, existingBookings = []) {
  if (!restaurant || !restaurant.reservationSupported) {
    return { available: false, reason: '온라인 예약을 지원하지 않는 매장입니다.' };
  }
  if (partySize > restaurant.maxPartySize) {
    return { available: false, reason: `최대 ${restaurant.maxPartySize}명까지 예약 가능합니다.` };
  }

  const now = new Date();
  const todayISO = formatDateISO(now);
  if (dateISO < todayISO) {
    return { available: false, reason: '지난 날짜는 예약할 수 없습니다.' };
  }

  if (dateISO === todayISO) {
    const [hh, mm] = timeStr.split(':').map(Number);
    if (hh * 60 + mm <= now.getHours() * 60 + now.getMinutes() + 30) {
      return { available: false, reason: '마감' };
    }
  }

  const dup = existingBookings.find(
    (b) =>
      b.status === '확정' &&
      b.restaurantId === restaurant.id &&
      b.dateISO === dateISO &&
      b.time === timeStr
  );
  if (dup) {
    return { available: false, reason: '이미 예약된 시간입니다.' };
  }

  const dayOfWeek = parseDateISO(dateISO).getDay();

  if (restaurant.reservationRule === 'thu_19_full') {
    if ((dayOfWeek === 4 || dayOfWeek === 5) && (timeStr === '19:00' || timeStr === '19:30')) {
      return { available: false, reason: '해당 시간대는 예약이 마감되었습니다.' };
    }
    if (timeStr === '12:30') return { available: false, reason: '마감' };
  }

  if (restaurant.reservationRule === 'party4_19_full') {
    if (partySize >= 4 && (timeStr === '18:30' || timeStr === '19:00' || timeStr === '19:30')) {
      return { available: false, reason: '4인 이상 예약은 18:30~19:30 시간대가 마감되었습니다.' };
    }
  }

  if (restaurant.reservationRule === 'available_all') {
    if (restaurant.id === 'jinjin' && (timeStr === '12:00' || timeStr === '18:30')) return { available: false, reason: '마감' };
    if (restaurant.id === 'mokran' && timeStr === '18:00') return { available: false, reason: '마감' };
    if (restaurant.id === 'hwapung' && timeStr === '19:30') return { available: false, reason: '마감' };
    if (restaurant.id === 'laoshanghai' && timeStr === '12:30') return { available: false, reason: '마감' };
  }

  return { available: true };
}

export function searchRestaurants(query, filters = {}) {
  const raw = (query || '').trim().toLowerCase();
  let list = [...RESTAURANTS];

  if (raw) {
    const areaAliases = {
      홍대: ['홍대', '홍대입구', '홍대입구역', '연남', '연남동', '서교', '서교동', '동교동', '마포', '합정', '상수'],
      강남: ['강남', '강남역', '역삼', '역삼동', '서초'],
    };
    const categoryAliases = {
      중식: ['중식', '중식당', '중국집', '중화요리', '중화', '짜장', '짜장면', '짬뽕', '탕수육', '멘보샤', '딤섬', '동파육', '마라', '어향가지'],
      일식: ['일식', '일식당', '스시', '오마카세', '초밥'],
    };
    const stopWords = new Set(['근처', '주변', '인근', '맛집', '추천', '식당', '음식점', '예약', '가능', '가능한', '모임', '저녁']);

    const tokens = raw
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter((t) => t && !stopWords.has(t));

    let wantedArea = null;
    let wantedCategory = null;
    const leftover = [];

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
      leftover.push(token);
    }

    list = list.filter((r) => {
      if (wantedArea && r.area !== wantedArea) return false;
      if (wantedCategory && r.category !== wantedCategory) return false;
      if (leftover.length > 0) {
        const hay = [r.name, r.category, r.area, r.subArea, r.address, ...r.tags, ...r.menus.map((m) => m.name)]
          .join(' ')
          .toLowerCase();
        return leftover.every((t) => hay.includes(t));
      }
      return true;
    });
  }

  if (filters.reservationOnly) {
    list = list.filter((r) => r.reservationSupported);
  }
  if (filters.sort === 'rating') {
    list.sort((a, b) => b.rating - a.rating);
  } else if (filters.sort === 'reviews') {
    list.sort((a, b) => b.reviewCount - a.reviewCount);
  }
  return list;
}

export function getRestaurantById(id) {
  return RESTAURANTS.find((r) => r.id === id) || null;
}
