// Virtual SpaceCloud Mobile (www.spacecloud.kr) - Space Dataset & Dynamic Availability Engine

export const TIME_SLOTS = [
  { time: '09:00', label: '오전 9:00' },
  { time: '10:00', label: '오전 10:00' },
  { time: '11:00', label: '오전 11:00' },
  { time: '12:00', label: '오후 12:00' },
  { time: '13:00', label: '오후 1:00' },
  { time: '14:00', label: '오후 2:00' },
  { time: '15:00', label: '오후 3:00' },
  { time: '16:00', label: '오후 4:00' },
  { time: '17:00', label: '오후 5:00' },
  { time: '18:00', label: '오후 6:00' },
  { time: '19:00', label: '오후 7:00' },
  { time: '20:00', label: '오후 8:00' },
];

export const SPACES = [
  {
    id: 'gangnam-workhub',
    name: '강남역 워크허브 프라이빗 회의실',
    category: '회의실',
    area: '강남',
    subArea: '강남역·역삼동',
    rating: 4.9,
    reviewCount: 642,
    likeCount: 3820,
    pricePerHour: 18000,
    distanceText: '강남역 11번 출구 도보 3분',
    address: '서울 강남구 테헤란로 108 5층',
    phone: '02-554-1102',
    hours: '매일 08:00 - 22:00',
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 8,
    roomTypes: ['스탠다드 룸 A (4~6인)', '프라이빗 룸 B (4~8인)'],
    tags: ['강남역 3분', '화이트보드', '65인치 TV', '초고속 Wi-Fi'],
    facilities: ['65인치 대형 TV (HDMI)', '대형 화이트보드', '기가 Wi-Fi', '무료 아메리카노', '복합기/프린터', '개별 냉난방'],
    description: '강남역 11번 출구에서 도보 3분 거리에 위치한 조용하고 쾌적한 비즈니스 전용 회의실입니다. 방음 시공이 되어 있어 4~8인 팀 미팅, 면접, 화상회의에 최적화되어 있습니다.',
    color: '#5B34D6',
    accent: '#F1ECFF',
    emoji: '💼',
    reviews: [
      { author: '기획팀김대리', date: '2일 전', rating: 5.0, text: '강남역에서 정말 가깝고 방음이 잘 돼서 4명 회의하기 딱 좋았습니다. 대형 TV 연결도 바로 돼요.' },
      { author: '스타트업PM', date: '1주 전', rating: 4.9, text: '깔끔하고 커피도 무료라 자주 이용합니다. 예약 확정 빨라서 좋아요.' },
    ],
  },
  {
    id: 'gangnam-brick',
    name: '브릭 스터디&미팅룸 강남점',
    category: '회의실',
    area: '강남',
    subArea: '강남역·서초동',
    rating: 4.4,
    reviewCount: 215,
    likeCount: 980,
    pricePerHour: 12000,
    distanceText: '강남역 10번 출구 도보 4분',
    address: '서울 서초구 서초대로77길 34 3층',
    phone: '02-532-8840',
    hours: '매일 09:00 - 21:00',
    reservationSupported: false,
    reservationRule: 'none',
    maxPartySize: 0,
    roomTypes: [],
    tags: ['가성비', '스터디룸', '전화문의 전용'],
    facilities: ['화이트보드', 'Wi-Fi', '정수기'],
    description: '합리적인 가격의 강남역 스터디·미팅 공간입니다. 현재 스페이스클라우드 온라인 바로 예약은 지원하지 않으며 전화 문의로만 예약 가능합니다.',
    color: '#64748B',
    accent: '#F1F5F9',
    emoji: '🧱',
    reviews: [
      { author: '취준생민지', date: '5일 전', rating: 4.4, text: '가격은 저렴하지만 온라인 예약이 안 돼서 전화로 확인해야 해요.' },
    ],
  },
  {
    id: 'gangnam-lounge9',
    name: '라운지나인 강남역 회의실',
    category: '회의실',
    area: '강남',
    subArea: '강남역·역삼동',
    rating: 4.7,
    reviewCount: 488,
    likeCount: 2450,
    pricePerHour: 22000,
    distanceText: '강남역 12번 출구 도보 2분',
    address: '서울 강남구 테헤란로 124 7층',
    phone: '02-561-9909',
    hours: '평일 09:00 - 22:00 / 주말 10:00 - 20:00',
    reservationSupported: true,
    reservationRule: 'thu_15_full',
    maxPartySize: 10,
    roomTypes: ['미팅룸 9A (4~6인)', '라운지 룸 9B (6~10인)'],
    tags: ['역세권 2분', '프리미엄', '빔프로젝터', '화상회의'],
    facilities: ['빔프로젝터', '전동 스크린', '화이트보드', '무선 마이크', '캡슐 커피'],
    description: '강남역 12번 출구 초역세권 프리미엄 비즈니스 라운지입니다. 목·금요일 오후 피크타임(14:00~16:00)은 정기 대관으로 조기 마감되는 경우가 많습니다.',
    color: '#4338CA',
    accent: '#EEF2FF',
    emoji: '🏢',
    reviews: [
      { author: '컨설팅이과장', date: '3일 전', rating: 4.7, text: '시설은 최고인데 목요일 오후 2~4시는 늘 예약이 차 있네요.' },
    ],
  },
  {
    id: 'gangnam-cube',
    name: '큐브 비즈니스 회의실 강남역점',
    category: '회의실',
    area: '강남',
    subArea: '강남역·역삼동',
    rating: 4.8,
    reviewCount: 530,
    likeCount: 3110,
    pricePerHour: 16000,
    distanceText: '강남역 4번 출구 도보 5분',
    address: '서울 강남구 강남대로 354 6층',
    phone: '02-568-4200',
    hours: '매일 08:00 - 23:00',
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 6,
    roomTypes: ['미팅룸 4인실', '세미나룸 6인실'],
    tags: ['가성비 회의실', '빔프로젝터', '무료 커피', '즉시확정'],
    facilities: ['FHD 빔프로젝터', '화이트보드', '초고속 Wi-Fi', '노트북 대여', '무료 음료 바'],
    description: '깔끔한 화이트톤 인테리어와 합리적인 시간당 요금이 강점인 강남역 인기 회의실입니다. 4인~6인 팀 미팅 및 프로젝트 회의에 최적화되어 있습니다.',
    color: '#0F766E',
    accent: '#ECFDF5',
    emoji: '🧊',
    reviews: [
      { author: '개발팀박팀장', date: '1일 전', rating: 4.9, text: '4인실이 딱 아늑하고 빔프로젝터 화질이 선명해서 발표 연습하기 좋았어요.' },
      { author: '마케터수진', date: '6일 전', rating: 4.8, text: '예약 즉시 확정되고 안내 문자가 친절해서 편했습니다.' },
    ],
  },
  {
    id: 'gangnam-duo',
    name: '강남 포커스 스몰 미팅룸',
    category: '회의실',
    area: '강남',
    subArea: '강남역·서초동',
    rating: 4.6,
    reviewCount: 312,
    likeCount: 1620,
    pricePerHour: 11000,
    distanceText: '강남역 9번 출구 도보 3분',
    address: '서울 서초구 서초대로78길 22 4층',
    phone: '02-598-2211',
    hours: '매일 09:00 - 22:00',
    reservationSupported: true,
    reservationRule: 'party4_15_full',
    maxPartySize: 6,
    roomTypes: ['소형 포커스룸 (1~3인)', '미디엄 룸 (4~6인)'],
    tags: ['1~3인 추천', '조용한 공간', '면접', '화상미팅'],
    facilities: ['27인치 모니터', '링라이트', '초고속 Wi-Fi', '화이트보드'],
    description: '1~3인 소규모 미팅룸 위주로 운영되는 강남역 집중 공간입니다. 4인 이상 수용 가능한 미디엄 룸은 오후 14:00~16:00 시간대에 조기 마감됩니다.',
    color: '#B45309',
    accent: '#FFFBEB',
    emoji: '💡',
    reviews: [
      { author: '프리랜서현', date: '4일 전', rating: 4.6, text: '2인 미팅할 때는 여유 있었는데 4명 이상은 오후 3시대 예약이 마감되어 있네요.' },
    ],
  },
  {
    id: 'gangnam-theplace',
    name: '더플레이스 컨퍼런스 강남',
    category: '회의실',
    area: '강남',
    subArea: '강남역·역삼동',
    rating: 4.8,
    reviewCount: 410,
    likeCount: 2890,
    pricePerHour: 24000,
    distanceText: '강남역 1번 출구 도보 4분',
    address: '서울 강남구 테헤란로4길 14 8층',
    phone: '02-552-7700',
    hours: '매일 08:30 - 22:00',
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 12,
    roomTypes: ['컨퍼런스 룸 S (4~6인)', '보드룸 M (6~12인)'],
    tags: ['화상회의 장비', '고급 인테리어', '외부 미팅', '주차 지원'],
    facilities: ['4K 화상회의 카메라', '컨퍼런스 스피커폰', '75인치 TV', '화이트보드', '건물 내 주차 1시간 무료'],
    description: '클라이언트 미팅과 중요한 임원·팀 회의에 어울리는 강남역 프리미엄 컨퍼런스 공간입니다. 화상회의 전용 장비가 완비되어 있습니다.',
    color: '#1D4ED8',
    accent: '#EFF6FF',
    emoji: '🏛️',
    reviews: [
      { author: '영업팀정과장', date: '2일 전', rating: 5.0, text: '고객사 4명 미팅으로 예약했는데 공간이 고급스럽고 화상회의 장비가 완벽했습니다.' },
    ],
  },
  {
    id: 'gangnam-open',
    name: '강남역 오픈 코워킹 라운지',
    category: '회의실',
    area: '강남',
    subArea: '강남역·역삼동',
    rating: 4.3,
    reviewCount: 190,
    likeCount: 840,
    pricePerHour: 9000,
    distanceText: '강남역 2번 출구 도보 6분',
    address: '서울 강남구 역삼로 114 2층',
    phone: '02-557-3090',
    hours: '평일 09:00 - 21:00',
    reservationSupported: false,
    reservationRule: 'none',
    maxPartySize: 0,
    roomTypes: [],
    tags: ['오픈형', '현장 선착순', '코워킹'],
    facilities: ['오픈 테이블', 'Wi-Fi', '콘센트'],
    description: '자유롭게 이용하는 오픈형 코워킹 라운지입니다. 별도 온라인 사전 예약 없이 현장 선착순으로 입장하여 이용할 수 있습니다.',
    color: '#475569',
    accent: '#F8FAFC',
    emoji: '☕',
    reviews: [
      { author: '노마드영', date: '1주 전', rating: 4.3, text: '가볍게 작업하기 좋아요. 독립 회의실 예약은 불가합니다.' },
    ],
  },
  {
    id: 'gangnam-sky',
    name: '스카이뷰 강남 미팅스페이스',
    category: '회의실',
    area: '강남',
    subArea: '강남역·역삼동',
    rating: 4.7,
    reviewCount: 285,
    likeCount: 1940,
    pricePerHour: 20000,
    distanceText: '강남역 11번 출구 도보 5분',
    address: '서울 강남구 강남대로 408 14층',
    phone: '02-563-1414',
    hours: '매일 09:00 - 22:00',
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 8,
    roomTypes: ['시티뷰 미팅룸 (4~6인)', '이그제큐티브 룸 (4~8인)'],
    tags: ['고층 시티뷰', '통창 채광', '대형 모니터', '워크숍'],
    facilities: ['통창 시티뷰', '65인치 스마트 TV', '이동식 화이트보드', '고속 Wi-Fi', '티·커피 바'],
    description: '14층 통창에서 강남대로가 내려다보이는 개방감 넘치는 미팅스페이스입니다. 쾌적한 채광 속에서 4~8인 아이디에이션 및 팀 회의를 진행할 수 있습니다.',
    color: '#7C3AED',
    accent: '#F5F3FF',
    emoji: '🌆',
    reviews: [
      { author: '디자인팀유진', date: '3일 전', rating: 4.8, text: '채광이 너무 좋고 뷰가 탁 트여서 오후 3시 회의 분위기가 정말 좋았어요!' },
    ],
  },
  // Distractors
  {
    id: 'gangnam-party',
    name: '강남역 루프탑 파티룸 라라',
    category: '파티룸',
    area: '강남',
    subArea: '강남역·역삼동',
    rating: 4.8,
    reviewCount: 510,
    likeCount: 4100,
    pricePerHour: 35000,
    distanceText: '강남역 11번 출구 도보 6분',
    address: '서울 강남구 봉은사로4길 22 루프탑',
    phone: '02-555-7171',
    hours: '매일 10:00 - 24:00',
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 12,
    roomTypes: ['루프탑 홀'],
    tags: ['파티룸', '생일파티', '루프탑'],
    facilities: ['블루투스 스피커', '주방', '빔프로젝터'],
    description: '강남역 인근 프라이빗 루프탑 파티룸입니다.',
    color: '#DB2777',
    accent: '#FDF2F8',
    emoji: '🎉',
    reviews: [{ author: '파티러버', date: '4일 전', rating: 4.8, text: '분위기 좋은 파티룸입니다.' }],
  },
  {
    id: 'hongdae-meeting',
    name: '홍대입구 쉐어 회의실',
    category: '회의실',
    area: '홍대',
    subArea: '홍대·서교동',
    rating: 4.7,
    reviewCount: 320,
    likeCount: 1500,
    pricePerHour: 14000,
    distanceText: '홍대입구역 9번 출구 도보 4분',
    address: '서울 마포구 양화로 160 4층',
    phone: '02-332-8800',
    hours: '매일 09:00 - 22:00',
    reservationSupported: true,
    reservationRule: 'available_all',
    maxPartySize: 8,
    roomTypes: ['홍대 미팅룸 A'],
    tags: ['홍대 회의실', '화이트보드', '빔프로젝터'],
    facilities: ['빔프로젝터', '화이트보드', 'Wi-Fi'],
    description: '홍대입구역 인근 깔끔한 회의실입니다.',
    color: '#2563EB',
    accent: '#EFF6FF',
    emoji: '📋',
    reviews: [{ author: '홍대팀장', date: '1주 전', rating: 4.7, text: '홍대에서 회의하기 좋습니다.' }],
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

export function getEndTime(startTimeStr, durationHours = 1) {
  const [hh, mm] = startTimeStr.split(':').map(Number);
  const endH = hh + durationHours;
  return `${String(endH).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function getTodayISO() {
  return formatDateISO(new Date());
}

export function checkSlotAvailability(space, dateISO, partySize, timeStr, existingBookings = []) {
  if (!space || !space.reservationSupported) {
    return { available: false, reason: '온라인 바로 예약을 지원하지 않는 공간입니다.' };
  }
  if (partySize > space.maxPartySize) {
    return { available: false, reason: `최대 ${space.maxPartySize}명까지 예약 가능합니다.` };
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
      b.spaceId === space.id &&
      b.dateISO === dateISO &&
      b.time === timeStr
  );
  if (dup) {
    return { available: false, reason: '이미 예약된 시간입니다.' };
  }

  const dayOfWeek = parseDateISO(dateISO).getDay(); // 4 = Thursday, 5 = Friday

  if (space.reservationRule === 'thu_15_full') {
    if ((dayOfWeek === 4 || dayOfWeek === 5) && (timeStr === '14:00' || timeStr === '15:00' || timeStr === '16:00')) {
      return { available: false, reason: '목·금요일 14:00~16:00 시간대는 정기 대관으로 마감되었습니다.' };
    }
  }

  if (space.reservationRule === 'party4_15_full') {
    if (partySize >= 4 && (timeStr === '14:00' || timeStr === '15:00' || timeStr === '16:00')) {
      return { available: false, reason: '4인 이상 수용 룸은 14:00~16:00 시간대가 마감되었습니다.' };
    }
  }

  if (space.reservationRule === 'available_all') {
    if (space.id === 'gangnam-workhub' && (timeStr === '10:00' || timeStr === '14:00')) return { available: false, reason: '마감' };
    if (space.id === 'gangnam-cube' && timeStr === '11:00') return { available: false, reason: '마감' };
    if (space.id === 'gangnam-theplace' && timeStr === '16:00') return { available: false, reason: '마감' };
    if (space.id === 'gangnam-sky' && timeStr === '13:00') return { available: false, reason: '마감' };
  }

  return { available: true };
}

export function searchSpaces(query, filters = {}) {
  const raw = (query || '').trim().toLowerCase();
  let list = [...SPACES];

  if (raw) {
    const areaAliases = {
      강남: ['강남', '강남역', '역삼', '역삼동', '서초', '서초동', '테헤란로', '신논현'],
      홍대: ['홍대', '홍대입구', '홍대입구역', '연남', '서교동', '마포'],
    };
    const categoryAliases = {
      회의실: ['회의실', '미팅룸', '세미나실', '컨퍼런스', '스터디룸', '비즈니스', '미팅', '회의', '오피스'],
      파티룸: ['파티룸', '파티', '루프탑'],
    };
    const stopWords = new Set(['근처', '주변', '인근', '추천', '공간', '대여', '예약', '가능', '가능한', '모임', '오후', '오전']);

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

    list = list.filter((s) => {
      if (wantedArea && s.area !== wantedArea) return false;
      if (wantedCategory && s.category !== wantedCategory) return false;
      if (leftover.length > 0) {
        const hay = [s.name, s.category, s.area, s.subArea, s.address, ...s.tags, ...s.facilities]
          .join(' ')
          .toLowerCase();
        return leftover.every((t) => hay.includes(t));
      }
      return true;
    });
  }

  if (filters.reservationOnly) {
    list = list.filter((s) => s.reservationSupported);
  }
  if (filters.sort === 'rating') {
    list.sort((a, b) => b.rating - a.rating);
  } else if (filters.sort === 'price') {
    list.sort((a, b) => a.pricePerHour - b.pricePerHour);
  } else if (filters.sort === 'reviews') {
    list.sort((a, b) => b.reviewCount - a.reviewCount);
  }
  return list;
}

export function getSpaceById(id) {
  return SPACES.find((s) => s.id === id) || null;
}
