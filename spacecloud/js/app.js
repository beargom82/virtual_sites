// Virtual SpaceCloud Mobile (www.spacecloud.kr) - Main Application Controller

import {
  SPACES,
  TIME_SLOTS,
  checkSlotAvailability,
  formatDateISO,
  formatDateKorean,
  formatShortDateKorean,
  getEndTime,
  getSpaceById,
  getTimeLabel,
  getTodayISO,
  parseDateISO,
  searchSpaces,
} from './data.js';

const STORAGE_KEYS = {
  USER: 'vsc_mock_user_v1',
  BOOKINGS: 'vsc_bookings_v1',
  DRAFT: 'vsc_booking_draft_v1',
};

const DEFAULT_GUEST_USER = {
  id: 'guest',
  name: '홍길동',
  phone: '010-1234-5678',
  email: 'testuser@example.com',
};

const CANCEL_REASONS = [
  '일정이 취소/변경되어 취소합니다.',
  '인원/시간 변경을 위해 재예약합니다.',
  '다른 공간을 예약했습니다.',
  '단순 변심으로 취소합니다.',
  '기타 사유',
];

const REFUND_POLICY_ROWS = [
  ['이용 8일 전', '총 금액의 100% 환불'],
  ['이용 7일 전', '총 금액의 80% 환불'],
  ['이용 6일 전', '총 금액의 60% 환불'],
  ['이용 5일 전', '총 금액의 30% 환불'],
  ['이용 4일 전', '총 금액의 20% 환불'],
  ['이용 3일 전', '총 금액의 10% 환불'],
  ['이용 2일 전', '환불 불가'],
  ['이용 전날', '환불 불가'],
  ['이용 당일', '환불 불가'],
];

const state = {
  query: '',
  filters: {
    reservationOnly: false,
    sort: 'default', // 'default' | 'rating' | 'price' | 'reviews'
  },
  detailTab: 'intro', // 'intro' | 'facility' | 'review' | 'reserve'
  calendarMonth: null,
  bookingDraft: loadJSON(STORAGE_KEYS.DRAFT, {
    spaceId: null,
    dateISO: getTodayISO(),
    partySize: 4,
    time: null,
    durationHours: 1,
    roomType: '',
  }),
  user: loadJSON(STORAGE_KEYS.USER, null),
  bookings: loadJSON(STORAGE_KEYS.BOOKINGS, []),
  postLoginRoute: null,
  loginError: '',
  formError: '',
  cancelModalCode: null,
  cancelReason: '',
  cancelError: '',
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, val) {
  try {
    if (val === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage errors
  }
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.classList.remove('is-visible');
  }, 2400);
}

function isLoginRequired() {
  const searchParams = new URLSearchParams(window.location.search);
  const hashQuery = window.location.hash.split('?')[1] || '';
  const hashParams = new URLSearchParams(hashQuery);

  const raw =
    searchParams.get('login') ??
    searchParams.get('requireLogin') ??
    hashParams.get('login') ??
    hashParams.get('requireLogin');

  if (raw === null) return true;
  const val = raw.trim().toLowerCase();
  return !(val === 'false' || val === '0' || val === 'no' || val === 'off');
}

function getEffectiveUser() {
  if (state.user) return state.user;
  if (!isLoginRequired()) return DEFAULT_GUEST_USER;
  return null;
}

function navigate(hash) {
  if (window.location.hash === hash) {
    render();
  } else {
    window.location.hash = hash;
  }
}

function parseRoute() {
  const rawHash = window.location.hash || '#/';
  const [pathPart, queryPart] = rawHash.slice(1).split('?');
  const params = new URLSearchParams(queryPart || '');
  const segments = pathPart.split('/').filter(Boolean);

  if (segments.length === 0) return { name: 'home', params };
  if (segments[0] === 'search') return { name: 'search', params };
  if (segments[0] === 'space' && segments[1]) {
    const tab = segments[2] || params.get('tab') || null;
    return { name: 'space', id: segments[1], tab, params };
  }
  if (segments[0] === 'login') return { name: 'login', params };
  if (segments[0] === 'reserve' && segments[1] === 'form') return { name: 'reserve-form', params };
  if (segments[0] === 'reserve' && segments[1] === 'confirm' && segments[2]) {
    return { name: 'reserve-confirm', code: segments[2], params };
  }
  if (segments[0] === 'my-reservations') return { name: 'my-reservations', params };
  return { name: 'home', params };
}

function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function ensureCalendarMonth(dateISO) {
  const dt = parseDateISO(dateISO || getTodayISO());
  if (!state.calendarMonth) {
    state.calendarMonth = { year: dt.getFullYear(), month: dt.getMonth() };
  }
}

function renderBottomNav(active) {
  const count = state.bookings.filter((b) => b.status === '확정').length;
  return `
    <nav class="bottom-nav" aria-label="하단 내비게이션">
      <button type="button" class="nav-item ${active === 'home' ? 'is-active' : ''}" data-action="go-home">
        <span class="nav-icon">🏠</span>
        <span>홈</span>
      </button>
      <button type="button" class="nav-item ${active === 'search' ? 'is-active' : ''}" data-action="quick-search" data-query="강남역 회의실">
        <span class="nav-icon">🔍</span>
        <span>공간검색</span>
      </button>
      <button type="button" class="nav-item ${active === 'my-reservations' ? 'is-active' : ''}" data-action="go-bookings">
        <span class="nav-icon">📅</span>
        <span>내 예약${count > 0 ? ` (${count})` : ''}</span>
      </button>
      <button type="button" class="nav-item ${active === 'login' ? 'is-active' : ''}" data-action="go-account">
        <span class="nav-icon">👤</span>
        <span>${state.user ? state.user.name : '마이'}</span>
      </button>
    </nav>
  `;
}

function renderSpaceCard(s) {
  return `
    <article class="space-card" data-space-id="${s.id}">
      <div class="space-card-top" data-action="open-space" data-id="${s.id}">
        <div class="space-thumb" style="background:${s.accent}; color:${s.color};">
          <span class="space-thumb-emoji">${s.emoji}</span>
          <span class="space-thumb-sub">${escapeHTML(s.category)}</span>
        </div>
        <div class="space-info">
          <div class="space-title-row">
            <h3 class="space-name">${escapeHTML(s.name)}</h3>
            ${
              s.reservationSupported
                ? '<span class="sc-badge">바로결제</span>'
                : '<span class="sc-badge is-gray">예약 미지원</span>'
            }
          </div>
          <div class="rating-row">
            <span class="star-icon">★</span>
            <span class="star-score">${s.rating.toFixed(1)}</span>
            <span>후기 ${s.reviewCount.toLocaleString()}</span>
            <span>·</span>
            <span>${s.maxPartySize > 0 ? `최대 ${s.maxPartySize}인` : '현장 이용'}</span>
          </div>
          <div class="price-line">
            ${s.pricePerHour.toLocaleString()}원 <span class="price-unit">/시간</span>
          </div>
          <div class="space-meta-line">${escapeHTML(s.distanceText)}</div>
          <div class="tags-row">
            ${s.tags.map((t) => `<span class="mini-tag">#${escapeHTML(t)}</span>`).join('')}
          </div>
        </div>
      </div>

      <div class="space-card-actions">
        <button type="button" class="btn-outline-sm" data-action="open-space" data-id="${s.id}">공간 상세</button>
        ${
          s.reservationSupported
            ? `<button type="button" class="btn-primary-sm" data-action="open-reserve" data-id="${s.id}">날짜·시간 예약</button>`
            : `<button type="button" class="btn-outline-sm" style="color:var(--text-muted);" disabled>온라인 예약 불가</button>`
        }
      </div>
    </article>
  `;
}

function renderHomeView() {
  const popularGangnam = SPACES.filter((s) => s.area === '강남' && s.category === '회의실').slice(0, 4);

  return `
    <header class="sc-header">
      <div class="sc-brand-row">
        <div class="sc-logo">
          <span class="sc-logo-pill" aria-hidden="true">S</span>
          <span>SpaceCloud</span>
        </div>
        <div class="sc-header-actions">
          <button type="button" data-action="go-account">${state.user ? `${escapeHTML(state.user.name)}님` : '로그인'}</button>
        </div>
      </div>
      <form class="search-bar-form" id="search-form" role="search">
        <input
          type="search"
          id="search-input"
          class="search-input"
          name="q"
          value="${escapeHTML(state.query)}"
          placeholder="지역 또는 공간 유형 검색 (예: 강남역 회의실)"
          aria-label="스페이스클라우드 공간 검색"
          autocomplete="off"
        />
        <button type="submit" class="search-submit-btn">검색</button>
      </form>
    </header>

    <main class="home-body">
      <section class="sc-hero-banner">
        <span class="sc-hero-tag">비즈니스 모임 추천</span>
        <h1 class="sc-hero-title">강남역 근처 회의실,<br/>시간 단위로 간편 예약</h1>
        <p class="sc-hero-sub">4인 팀 미팅부터 화상회의까지 즉시 확정 가능한 공간을 찾아보세요</p>
        <button type="button" class="sc-hero-btn" data-action="quick-search" data-query="강남역 회의실">
          강남역 회의실 찾아보기 →
        </button>
      </section>

      <div class="cat-grid" aria-label="공간 유형 바로가기">
        <button type="button" class="cat-item" data-action="quick-search" data-query="강남역 회의실">
          <span class="cat-emoji">💼</span>
          <span>회의실</span>
        </button>
        <button type="button" class="cat-item" data-action="quick-search" data-query="강남역 스터디룸">
          <span class="cat-emoji">📚</span>
          <span>스터디룸</span>
        </button>
        <button type="button" class="cat-item" data-action="quick-search" data-query="강남역 파티룸">
          <span class="cat-emoji">🎉</span>
          <span>파티룸</span>
        </button>
        <button type="button" class="cat-item" data-action="go-bookings">
          <span class="cat-emoji">📅</span>
          <span>내 예약</span>
        </button>
      </div>

      <h2 class="section-title">
        <span>강남역 인기 회의실</span>
        <button type="button" style="font-size:12.5px; color:var(--sc-purple); font-weight:700;" data-action="quick-search" data-query="강남역 회의실">전체보기</button>
      </h2>
      <div>
        ${popularGangnam.map((s) => renderSpaceCard(s)).join('')}
      </div>
    </main>

    ${renderBottomNav('home')}
  `;
}

function renderSearchView(query) {
  const results = searchSpaces(query, state.filters);
  const { reservationOnly, sort } = state.filters;

  const listMarkup =
    results.length === 0
      ? `<div class="empty-state">
           <p style="font-size:15px; font-weight:700; color:var(--text-primary); margin-bottom:6px;">'${escapeHTML(query)}' 검색 결과가 없습니다.</p>
           <p>예: '강남역 회의실', '강남 미팅룸' 등으로 검색해 보세요.</p>
         </div>`
      : results.map((s) => renderSpaceCard(s)).join('');

  return `
    <header class="sc-header">
      <form class="search-bar-form" id="search-form" role="search">
        <button type="button" class="icon-btn" data-action="go-home" aria-label="홈으로">←</button>
        <input
          type="search"
          id="search-input"
          class="search-input"
          name="q"
          value="${escapeHTML(query)}"
          placeholder="지역, 공간 유형 검색"
          aria-label="검색어 입력"
          autocomplete="off"
        />
        ${query ? '<button type="button" class="icon-btn" data-action="clear-search" aria-label="검색어 지우기">✕</button>' : ''}
        <button type="submit" class="search-submit-btn">검색</button>
      </form>
      <div class="chips-row" role="group" aria-label="검색 필터">
        <button type="button" class="chip ${reservationOnly ? 'is-active' : ''}" data-action="toggle-filter" data-filter="reservationOnly">
          바로 예약 가능
        </button>
        <button type="button" class="chip ${sort === 'rating' ? 'is-active' : ''}" data-action="set-sort" data-sort="rating">
          ★ 평점순
        </button>
        <button type="button" class="chip ${sort === 'price' ? 'is-active' : ''}" data-action="set-sort" data-sort="price">
          낮은 가격순
        </button>
        <button type="button" class="chip ${sort === 'reviews' ? 'is-active' : ''}" data-action="set-sort" data-sort="reviews">
          후기 많은순
        </button>
      </div>
    </header>

    <main class="results-sheet">
      <div class="results-meta">
        <span>검색 결과 <strong>${results.length}</strong>개 공간</span>
        <span>${reservationOnly ? '온라인 바로 예약 공간' : '전체 공간'}</span>
      </div>
      <div>${listMarkup}</div>
    </main>

    ${renderBottomNav('search')}
  `;
}

function renderCalendar(selectedDateISO) {
  ensureCalendarMonth(selectedDateISO);
  const { year, month } = state.calendarMonth;
  const todayISO = getTodayISO();

  const startWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startWeekday; i++) cells.push('<div></div>');

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = formatDateISO(new Date(year, month, d));
    const isPast = iso < todayISO;
    const isToday = iso === todayISO;
    const isSelected = iso === selectedDateISO;
    const cls = ['cal-day'];
    if (isPast) cls.push('is-disabled');
    if (isToday) cls.push('is-today');
    if (isSelected) cls.push('is-selected');

    cells.push(`
      <button
        type="button"
        class="${cls.join(' ')}"
        data-action="select-date"
        data-date="${iso}"
        ${isPast ? 'disabled aria-disabled="true"' : ''}
        aria-label="${formatDateKorean(iso)}"
        aria-pressed="${isSelected ? 'true' : 'false'}"
      >
        <span>${d}</span>
        ${isToday ? '<span class="cal-today-tag">오늘</span>' : ''}
      </button>
    `);
  }

  return `
    <div class="calendar-box" role="region" aria-label="예약 날짜 달력">
      <div class="calendar-nav">
        <button type="button" class="cal-nav-btn" data-action="cal-prev" aria-label="이전 달">‹</button>
        <div class="calendar-month-label">${year}년 ${month + 1}월</div>
        <button type="button" class="cal-nav-btn" data-action="cal-next" aria-label="다음 달">›</button>
      </div>
      <div class="calendar-grid">
        <div class="cal-weekday is-sun">일</div>
        <div class="cal-weekday">월</div>
        <div class="cal-weekday">화</div>
        <div class="cal-weekday">수</div>
        <div class="cal-weekday">목</div>
        <div class="cal-weekday">금</div>
        <div class="cal-weekday is-sat">토</div>
        ${cells.join('')}
      </div>
    </div>
  `;
}

function renderReserveWidget(space) {
  if (!space.reservationSupported) {
    return `
      <div class="status-banner is-warn">
        온라인 바로 예약을 지원하지 않는 공간입니다. 전화 문의(${escapeHTML(space.phone)}) 또는 현장 이용을 확인해 주세요.
      </div>
    `;
  }

  if (state.bookingDraft.spaceId !== space.id) {
    state.bookingDraft = {
      spaceId: space.id,
      dateISO: state.bookingDraft.dateISO || getTodayISO(),
      partySize: state.bookingDraft.partySize || 4,
      time: null,
      durationHours: state.bookingDraft.durationHours || 1,
      roomType: space.roomTypes[0] || '기본 룸',
    };
    saveJSON(STORAGE_KEYS.DRAFT, state.bookingDraft);
  }

  const { dateISO, partySize, time, durationHours, roomType } = state.bookingDraft;
  const selectedSlotStatus = time
    ? checkSlotAvailability(space, dateISO, partySize, time, state.bookings)
    : null;

  const partyButtons = [1, 2, 3, 4, 5, 6, 8, 10]
    .map((n) => {
      const disabled = n > space.maxPartySize;
      return `
        <button
          type="button"
          class="party-btn ${partySize === n ? 'is-selected' : ''} ${disabled ? 'is-disabled' : ''}"
          data-action="select-party"
          data-party="${n}"
          ${disabled ? 'disabled aria-disabled="true"' : ''}
          aria-pressed="${partySize === n ? 'true' : 'false'}"
        >
          ${n}명
        </button>
      `;
    })
    .join('');

  const slotButtons = TIME_SLOTS.map((slot) => {
    const check = checkSlotAvailability(space, dateISO, partySize, slot.time, state.bookings);
    const isSelected = time === slot.time && check.available;
    return `
      <button
        type="button"
        class="time-slot-btn ${isSelected ? 'is-selected' : ''} ${!check.available ? 'is-soldout' : ''}"
        data-action="select-time"
        data-time="${slot.time}"
        ${!check.available ? 'disabled aria-disabled="true"' : ''}
        aria-label="${slot.label} ${check.available ? '예약 가능' : '마감'}"
        aria-pressed="${isSelected ? 'true' : 'false'}"
      >
        <span class="slot-time">${slot.time}</span>
        <span class="slot-status">${check.available ? '예약 가능' : '마감'}</span>
      </button>
    `;
  }).join('');

  const durationButtons = [1, 2, 3]
    .map(
      (h) => `
      <button
        type="button"
        class="seat-btn ${durationHours === h ? 'is-selected' : ''}"
        data-action="select-duration"
        data-hours="${h}"
        aria-pressed="${durationHours === h ? 'true' : 'false'}"
      >
        ${h}시간 (${(space.pricePerHour * h).toLocaleString()}원)
      </button>
    `
    )
    .join('');

  const roomButtons = space.roomTypes
    .map(
      (rt) => `
      <button
        type="button"
        class="seat-btn ${roomType === rt ? 'is-selected' : ''}"
        data-action="select-room"
        data-room="${escapeHTML(rt)}"
        aria-pressed="${roomType === rt ? 'true' : 'false'}"
      >
        ${escapeHTML(rt)}
      </button>
    `
    )
    .join('');

  const check15 = checkSlotAvailability(space, dateISO, partySize, '15:00', state.bookings);
  let statusBannerHTML = '';
  if (time && selectedSlotStatus && selectedSlotStatus.available) {
    const endTime = getEndTime(time, durationHours);
    const totalPrice = space.pricePerHour * durationHours;
    statusBannerHTML = `
      <div class="status-banner is-ok" role="status">
        ✓ ${formatDateKorean(dateISO)} · ${time}~${endTime} (${durationHours}시간) · ${partySize}명 예약 가능 · 총 ${totalPrice.toLocaleString()}원
      </div>
    `;
  } else if (time && selectedSlotStatus && !selectedSlotStatus.available) {
    statusBannerHTML = `
      <div class="status-banner is-warn" role="status">
        ✕ 선택한 조건(${formatShortDateKorean(dateISO)} ${time}, ${partySize}명)은 예약 불가: ${escapeHTML(selectedSlotStatus.reason)}
      </div>
    `;
  } else if (!check15.available && check15.reason && check15.reason !== '마감') {
    statusBannerHTML = `
      <div class="status-banner is-warn" role="status">
        안내: ${escapeHTML(check15.reason)}
      </div>
    `;
  }

  const canProceed = Boolean(time && selectedSlotStatus && selectedSlotStatus.available);

  return `
    <section class="booking-section">
      <h3 class="booking-step-title"><span class="step-num">1</span> 날짜 선택</h3>
      ${renderCalendar(dateISO)}
      <div style="margin-top:8px; font-size:13px; font-weight:700; color:var(--sc-purple-dark);">
        선택한 날짜: ${formatDateKorean(dateISO)}
      </div>
    </section>

    <section class="booking-section">
      <h3 class="booking-step-title"><span class="step-num">2</span> 인원 선택 (최대 ${space.maxPartySize}명)</h3>
      <div class="party-grid">${partyButtons}</div>
    </section>

    <section class="booking-section">
      <h3 class="booking-step-title"><span class="step-num">3</span> 시작 시간 선택</h3>
      <div class="time-grid">${slotButtons}</div>
    </section>

    <section class="booking-section">
      <h3 class="booking-step-title"><span class="step-num">4</span> 이용 시간</h3>
      <div class="seat-row">${durationButtons}</div>
    </section>

    <section class="booking-section">
      <h3 class="booking-step-title"><span class="step-num">5</span> 세부 공간(룸) 선택</h3>
      <div class="seat-row">${roomButtons}</div>
    </section>

    ${statusBannerHTML}

    <button
      type="button"
      class="btn-primary-full"
      data-action="proceed-reserve"
      ${canProceed ? '' : 'disabled'}
    >
      ${
        canProceed
          ? `${formatShortDateKorean(dateISO)} ${getTimeLabel(time)} · ${partySize}명 예약하기`
          : '날짜·인원·시간을 선택해 주세요'
      }
    </button>
  `;
}

function renderSpaceDetailView(spaceId, tabParam) {
  const space = getSpaceById(spaceId);
  if (!space) {
    return `
      <header class="sub-header">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-action="go-back">←</button>
          <span class="sub-header-title">공간 상세</span>
        </div>
      </header>
      <div class="empty-state">공간 정보를 찾을 수 없습니다.</div>
    `;
  }

  const activeTab = tabParam || 'intro';
  state.detailTab = activeTab;

  let tabContent = '';
  if (activeTab === 'intro') {
    tabContent = `
      <div class="info-list">
        <div class="info-row">
          <span class="info-label">위치</span>
          <span class="info-value">${escapeHTML(space.address)}<br/><span style="color:var(--sc-purple-dark); font-size:12.5px;">${escapeHTML(space.distanceText)}</span></span>
        </div>
        <div class="info-row">
          <span class="info-label">시간당 요금</span>
          <span class="info-value"><strong>${space.pricePerHour.toLocaleString()}원 / 시간</strong></span>
        </div>
        <div class="info-row">
          <span class="info-label">수용 인원</span>
          <span class="info-value">${space.maxPartySize > 0 ? `최대 ${space.maxPartySize}명` : '현장 선착순'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">운영시간</span>
          <span class="info-value">${escapeHTML(space.hours)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">연락처</span>
          <span class="info-value">${escapeHTML(space.phone)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">공간소개</span>
          <span class="info-value">${escapeHTML(space.description)}</span>
        </div>
      </div>
    `;
  } else if (activeTab === 'facility') {
    tabContent = `
      <h3 style="margin:0 0 12px; font-size:15px;">보유 시설 및 장비</h3>
      <div class="facility-grid">
        ${space.facilities.map((f) => `<div class="facility-pill">✓ ${escapeHTML(f)}</div>`).join('')}
      </div>
    `;
  } else if (activeTab === 'review') {
    tabContent = space.reviews
      .map(
        (rev) => `
      <div class="review-card">
        <div class="review-head">
          <span class="review-author">${escapeHTML(rev.author)} · ★ ${rev.rating.toFixed(1)}</span>
          <span>${escapeHTML(rev.date)}</span>
        </div>
        <div>${escapeHTML(rev.text)}</div>
      </div>
    `
      )
      .join('');
  } else if (activeTab === 'reserve') {
    tabContent = renderReserveWidget(space);
  }

  return `
    <header class="sub-header">
      <div class="sub-header-left">
        <button type="button" class="back-btn" data-action="go-back" aria-label="뒤로 가기">←</button>
        <span class="sub-header-title">${escapeHTML(space.name)}</span>
      </div>
      <button type="button" class="icon-btn" data-action="go-home" aria-label="홈">🏠</button>
    </header>

    <div class="detail-hero" style="background:${space.accent}; color:${space.color};">
      <div class="detail-hero-emoji">${space.emoji}</div>
      <div class="detail-hero-caption">${escapeHTML(space.subArea)} · ${escapeHTML(space.category)}</div>
    </div>

    <section class="detail-summary">
      <h1 class="detail-name">${escapeHTML(space.name)}</h1>
      <div class="detail-sub">${escapeHTML(space.distanceText)} · ${space.pricePerHour.toLocaleString()}원/시간</div>
      <div class="rating-row" style="margin-top:6px;">
        <span class="star-icon">★</span>
        <span class="star-score">${space.rating.toFixed(1)}</span>
        <span>후기 ${space.reviewCount.toLocaleString()}</span>
        <span>·</span>
        <span>찜 ${space.likeCount.toLocaleString()}</span>
      </div>
    </section>

    <div class="tabs-bar" role="tablist">
      <button type="button" role="tab" class="tab-btn ${activeTab === 'intro' ? 'is-active' : ''}" data-action="switch-tab" data-id="${space.id}" data-tab="intro">공간소개</button>
      <button type="button" role="tab" class="tab-btn ${activeTab === 'facility' ? 'is-active' : ''}" data-action="switch-tab" data-id="${space.id}" data-tab="facility">시설안내</button>
      <button type="button" role="tab" class="tab-btn ${activeTab === 'review' ? 'is-active' : ''}" data-action="switch-tab" data-id="${space.id}" data-tab="review">이용후기</button>
      ${
        space.reservationSupported
          ? `<button type="button" role="tab" class="tab-btn tab-reserve ${activeTab === 'reserve' ? 'is-active' : ''}" data-action="switch-tab" data-id="${space.id}" data-tab="reserve">예약</button>`
          : ''
      }
    </div>

    <main class="detail-body">
      ${tabContent}
    </main>

    ${
      activeTab !== 'reserve'
        ? `<div class="sticky-cta-bar">
             ${
               space.reservationSupported
                 ? `<button type="button" class="btn-primary-full" data-action="switch-tab" data-id="${space.id}" data-tab="reserve">예약하기 (${space.pricePerHour.toLocaleString()}원/시간)</button>`
                 : `<button type="button" class="btn-primary-full" disabled>온라인 예약 미지원 (전화 문의/현장 이용)</button>`
             }
           </div>`
        : ''
    }
  `;
}

function renderLoginView() {
  return `
    <header class="sub-header">
      <div class="sub-header-left">
        <button type="button" class="back-btn" data-action="go-back" aria-label="뒤로 가기">←</button>
        <span class="sub-header-title">스페이스클라우드 로그인</span>
      </div>
    </header>

    <main class="login-page">
      <div class="sc-login-wordmark">SpaceCloud</div>
      <p class="login-subtitle">공간 예약을 진행하려면 로그인해 주세요.</p>

      <form id="login-form" class="login-card">
        <div class="form-group">
          <label class="form-label" for="login-id">이메일 또는 아이디</label>
          <input
            type="text"
            id="login-id"
            name="userid"
            class="form-input"
            placeholder="아이디 입력 (예: testuser)"
            autocomplete="username"
            required
          />
        </div>
        <div class="form-group">
          <label class="form-label" for="login-pw">비밀번호</label>
          <input
            type="password"
            id="login-pw"
            name="password"
            class="form-input"
            placeholder="비밀번호 입력 (예: 1234)"
            autocomplete="current-password"
            required
          />
        </div>

        ${state.loginError ? `<div class="error-text">${escapeHTML(state.loginError)}</div>` : ''}

        <button type="submit" class="btn-primary-full" style="margin-top:8px;">로그인</button>
      </form>

      <div class="test-account-box">
        <div><strong>[테스트 환경 안내]</strong></div>
        <div>테스트 계정: <strong>testuser</strong> / 비밀번호: <strong>1234</strong></div>
        <div style="margin-top:3px; color:var(--text-muted);">자동화 테스트 편의를 위해 임의의 아이디/비밀번호 입력으로도 로그인됩니다.</div>
        <button type="button" class="btn-autofill" data-action="autofill-login">테스트 계정 자동 입력</button>
      </div>
    </main>
  `;
}

function renderReserveFormView() {
  const { spaceId, dateISO, partySize, time, durationHours, roomType } = state.bookingDraft;
  const space = getSpaceById(spaceId);

  if (!space || !dateISO || !time) {
    return `
      <header class="sub-header">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-action="go-home">←</button>
          <span class="sub-header-title">예약 정보 입력</span>
        </div>
      </header>
      <div class="empty-state">
        <p>선택된 예약 정보가 없습니다.</p>
        <button type="button" class="btn-primary-sm" data-action="quick-search" data-query="강남역 회의실">강남역 회의실 찾아보기</button>
      </div>
    `;
  }

  const effectiveUser = getEffectiveUser();
  if (!effectiveUser) {
    state.postLoginRoute = '#/reserve/form';
    return renderLoginView();
  }

  const endTime = getEndTime(time, durationHours);
  const totalPrice = space.pricePerHour * durationHours;

  return `
    <header class="sub-header">
      <div class="sub-header-left">
        <button type="button" class="back-btn" data-action="open-reserve" data-id="${space.id}" aria-label="뒤로 가기">←</button>
        <span class="sub-header-title">스페이스클라우드 예약 신청</span>
      </div>
    </header>

    <main class="detail-body">
      <h2 class="section-title">예약 공간 확인</h2>
      <div class="summary-card">
        <div class="summary-row">
          <span class="summary-key">공간명</span>
          <span class="summary-val">${escapeHTML(space.name)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">세부 공간</span>
          <span class="summary-val">${escapeHTML(roomType)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">이용 일시</span>
          <span class="summary-val">${formatDateKorean(dateISO)} ${time}~${endTime} (${durationHours}시간)</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">인원</span>
          <span class="summary-val">${partySize}명</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">결제 금액</span>
          <span class="summary-val" style="color:var(--sc-purple-dark);">${totalPrice.toLocaleString()}원</span>
        </div>
      </div>

      <form id="reserve-confirm-form">
        <h2 class="section-title">예약자 정보</h2>
        <div class="form-group">
          <label class="form-label" for="booker-name">예약자 이름 *</label>
          <input
            type="text"
            id="booker-name"
            name="name"
            class="form-input"
            value="${escapeHTML(effectiveUser.name || '홍길동')}"
            placeholder="이름 입력"
            required
          />
        </div>
        <div class="form-group">
          <label class="form-label" for="booker-phone">연락처 *</label>
          <input
            type="tel"
            id="booker-phone"
            name="phone"
            class="form-input"
            value="${escapeHTML(effectiveUser.phone || '010-1234-5678')}"
            placeholder="010-0000-0000"
            required
          />
        </div>
        <div class="form-group">
          <label class="form-label" for="booker-email">이메일 *</label>
          <input
            type="email"
            id="booker-email"
            name="email"
            class="form-input"
            value="${escapeHTML(effectiveUser.email || 'testuser@example.com')}"
            placeholder="example@email.com"
            required
          />
        </div>
        <div class="form-group">
          <label class="form-label" for="booker-purpose">사용 목적 (선택)</label>
          <input
            type="text"
            id="booker-purpose"
            name="purpose"
            class="form-input"
            value="팀 회의"
            placeholder="예: 팀 회의, 프로젝트 미팅"
          />
        </div>
        <div class="form-group">
          <label class="form-label" for="booker-memo">요청사항 (선택)</label>
          <textarea
            id="booker-memo"
            name="memo"
            class="form-textarea"
            placeholder="호스트에게 전달할 요청사항을 입력해 주세요."
          ></textarea>
        </div>

        <div style="margin: 16px 0; padding-top: 12px; border-top: 1px solid var(--border);">
          <label class="checkbox-row">
            <input type="checkbox" id="agree-privacy" name="agreePrivacy" required />
            <span><strong>[필수]</strong> 개인정보 수집 및 호스트 제공에 동의합니다.</span>
          </label>
          <label class="checkbox-row">
            <input type="checkbox" id="agree-policy" name="agreePolicy" required />
            <span><strong>[필수]</strong> 공간 이용 규칙 및 환불 기준을 확인했습니다.</span>
          </label>
        </div>

        ${state.formError ? `<div class="error-text" style="margin-bottom:12px;">${escapeHTML(state.formError)}</div>` : ''}

        <button type="submit" class="btn-primary-full">예약 확정하기 (${totalPrice.toLocaleString()}원)</button>
      </form>
    </main>
  `;
}

function formatDateDot(isoStr) {
  const dt = parseDateISO(isoStr || getTodayISO());
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}.${m}.${d} (${weekdays[dt.getDay()]})`;
}

function formatHourRangeKorean(startTime, endTime, durationHours) {
  const sh = Number((startTime || '15:00').split(':')[0]);
  const eh = Number((endTime || '16:00').split(':')[0]);
  return `${sh}시 ~ ${eh}시, ${durationHours}시간`;
}

function renderGangnamMiniMap(spaceName) {
  return `
    <div class="sc-minimap" aria-label="${escapeHTML(spaceName)} 위치 지도">
      <svg viewBox="0 0 360 170" preserveAspectRatio="xMidYMid slice">
        <rect width="360" height="170" fill="#F3F1E8" />
        <g stroke="#FFFFFF" stroke-width="5" fill="none">
          <path d="M 30 40 L 330 40" />
          <path d="M 30 95 L 330 95" />
          <path d="M 30 140 L 330 140" />
          <path d="M 95 10 L 95 160" />
          <path d="M 275 10 L 275 160" />
        </g>
        <!-- Gangnam-daero & Teheran-ro -->
        <path d="M 185 0 L 210 170" stroke="#FDE293" stroke-width="11" fill="none" />
        <path d="M 0 60 L 360 30" stroke="#FDE293" stroke-width="9" fill="none" />
        <!-- Subway Line 2 / Shinbundang -->
        <path d="M 185 0 L 210 170" stroke="#D31145" stroke-width="2.2" stroke-opacity="0.65" fill="none" />
        <g transform="translate(192, 46)">
          <rect x="-26" y="-11" width="52" height="19" rx="9.5" fill="#FFFFFF" stroke="#D31145" stroke-width="1.3" />
          <text y="2" text-anchor="middle" fill="#18181B" font-size="10" font-weight="800">강남역</text>
        </g>
        <!-- Purple SpaceCloud Location Pin -->
        <g transform="translate(182, 108)">
          <path d="M 0 0 C -11 -14 -14 -20 -14 -27 A 14 14 0 1 1 14 -27 C 14 -20 11 -14 0 0 Z" fill="#704DE4" stroke="#FFFFFF" stroke-width="2" />
          <circle cy="-27" r="5" fill="#FFD014" />
        </g>
        <text x="16" y="158" fill="#03C75A" font-size="10" font-weight="900">NAVER</text>
      </svg>
    </div>
  `;
}

function renderCancelModal(booking) {
  const optionsHTML = CANCEL_REASONS.map(
    (reason) =>
      `<option value="${escapeHTML(reason)}" ${state.cancelReason === reason ? 'selected' : ''}>${escapeHTML(reason)}</option>`
  ).join('');

  return `
    <div class="sc-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="cancel-modal-title">
      <div class="sc-modal-card">
        <h2 id="cancel-modal-title" class="sc-modal-title">예약을 취소하시겠습니까?</h2>

        <div class="sc-modal-row">
          <span class="sc-modal-label">결제금액</span>
          <span class="sc-modal-amount">₩ ${booking.totalPrice.toLocaleString()}</span>
        </div>

        <div class="sc-modal-row">
          <span class="sc-modal-label">취소수수료</span>
          <span class="sc-modal-amount">전액환불 &nbsp; ₩ 0</span>
        </div>

        <div class="sc-modal-notice">
          <span aria-hidden="true">ⓘ</span>
          <span>결제 후 2시간 이내 취소 시, 전액환불이 적용됩니다.</span>
        </div>

        <div class="sc-modal-row">
          <span class="sc-modal-label">환불금액</span>
          <span class="sc-modal-refund-val">₩ ${booking.totalPrice.toLocaleString()}</span>
        </div>

        <div class="sc-modal-select-group">
          <label class="sc-modal-select-label" for="cancel-reason-select">
            취소사유<span class="is-req">(필수)</span>
          </label>
          <select id="cancel-reason-select" class="sc-modal-select" aria-required="true">
            <option value="">취소 사유를 선택해 주세요.</option>
            ${optionsHTML}
          </select>
          ${state.cancelError ? `<div class="error-text">${escapeHTML(state.cancelError)}</div>` : ''}
        </div>

        <button type="button" class="sc-btn-yellow-full" data-action="confirm-cancel-booking" data-code="${escapeHTML(booking.code)}">
          예약 취소하기
        </button>
        <button type="button" class="sc-btn-modal-close" data-action="close-cancel-modal">
          닫기
        </button>
      </div>
    </div>
  `;
}

function renderReserveConfirmView(code) {
  const booking = state.bookings.find((b) => b.code === code);
  if (!booking) {
    return `
      <header class="sc-res-header">
        <button type="button" class="back-btn" data-action="go-home" aria-label="홈으로">‹</button>
        <div class="sc-res-header-title">예약내역</div>
        <div></div>
      </header>
      <div class="empty-state">예약 정보를 찾을 수 없습니다.</div>
    `;
  }

  const isCancelled = booking.status !== '확정';
  const space = getSpaceById(booking.spaceId);
  const spacePhone = booking.spacePhone || (space && space.phone) || '02-554-1102';
  const appliedDateISO = booking.createdDateISO || getTodayISO();
  const cancelledDateISO = booking.cancelledDateISO || getTodayISO();
  const hourRangeText = formatHourRangeKorean(booking.time, booking.endTime, booking.durationHours);
  const fullSpaceTitle = `${booking.spaceName} , ${booking.roomType}`;

  const refundRowsHTML = REFUND_POLICY_ROWS.map(
    ([dayLabel, ruleText]) => `
      <div class="sc-kv-row">
        <span class="sc-kv-key">${dayLabel}</span>
        <span class="sc-kv-val">${ruleText}</span>
      </div>
    `
  ).join('');

  const paymentOrRefundSection = isCancelled
    ? `
      <div class="sc-section-bar"><span>취소/환불 금액</span></div>
      <div class="sc-kv-list">
        <div class="sc-kv-row">
          <span class="sc-kv-key">취소날짜</span>
          <span class="sc-kv-val">${formatDateDot(cancelledDateISO)}</span>
        </div>
        <div class="sc-kv-row">
          <span class="sc-kv-key">취소사유</span>
          <span class="sc-kv-val">${escapeHTML(booking.cancelReason || '일정이 취소/변경되어 취소합니다.')}</span>
        </div>
        <div class="sc-kv-row">
          <span class="sc-kv-key">결제금액</span>
          <span class="sc-kv-val is-right">₩${booking.totalPrice.toLocaleString()}</span>
        </div>
        <div class="sc-kv-row">
          <span class="sc-kv-key">취소수수료</span>
          <span class="sc-kv-val" style="display:flex; justify-content:space-between;">
            <span>전액환불</span>
            <span style="color:var(--sc-purple);">₩ 0</span>
          </span>
        </div>
        <div class="sc-kv-row">
          <span class="sc-kv-key">결제정보</span>
          <span class="sc-kv-val">카드결제</span>
        </div>
      </div>
      <div class="sc-total-divider"></div>
      <div class="sc-total-row">
        <span class="sc-total-label">환불금액</span>
        <span>₩${booking.totalPrice.toLocaleString()}</span>
      </div>
    `
    : `
      <div class="sc-section-bar"><span>결제금액</span></div>
      <div class="sc-kv-list">
        <div class="sc-kv-row">
          <span class="sc-kv-key">예약날짜</span>
          <span class="sc-kv-val">${formatDateDot(booking.dateISO)}</span>
        </div>
        <div class="sc-kv-row">
          <span class="sc-kv-key">예약시간</span>
          <span class="sc-kv-val">${hourRangeText}</span>
        </div>
        <div class="sc-kv-row">
          <span class="sc-kv-key">예약인원</span>
          <span class="sc-kv-val">${booking.partySize}명</span>
        </div>
      </div>
      <div class="sc-total-divider"></div>
      <div class="sc-total-row">
        <span>₩</span>
        <span>${booking.totalPrice.toLocaleString()}</span>
      </div>
    `;

  const bottomActionBar = isCancelled
    ? `<div class="sc-res-cancelled-bar" role="status">예약 취소가 완료되었습니다.</div>`
    : `
      <div class="sc-res-bottom-bar">
        <button type="button" class="sc-btn-cancel-bar" data-action="open-cancel-modal" data-code="${escapeHTML(booking.code)}">
          예약취소
        </button>
        <button type="button" class="sc-btn-call-bar" data-action="toast-msg" data-msg="호스트 연락처: ${escapeHTML(spacePhone)}">
          <span aria-hidden="true">📞</span>
          <span>전화</span>
        </button>
      </div>
    `;

  const modalHTML = state.cancelModalCode === booking.code ? renderCancelModal(booking) : '';

  return `
    <header class="sc-res-header">
      <button type="button" class="back-btn" data-action="go-bookings" aria-label="내 예약으로">‹</button>
      <div class="sc-res-header-title">예약내역</div>
      <button type="button" class="icon-btn" data-action="go-home" aria-label="홈으로">🏠</button>
    </header>

    <main class="sc-res-page">
      <section class="sc-res-banner" aria-live="polite">
        <div class="sc-res-banner-space">${escapeHTML(fullSpaceTitle)}</div>
        <h1 class="sc-res-banner-status">${isCancelled ? '예약 취소가 완료되었습니다.' : '예약이 확정되었습니다.'}</h1>
      </section>

      <div class="sc-section-bar">
        <span>예약 내용</span>
        <span class="sc-res-code-pill">예약번호 : <strong>${escapeHTML(booking.code)}</strong></span>
      </div>
      <div class="sc-kv-list">
        <div class="sc-kv-row">
          <span class="sc-kv-key">신청일</span>
          <span class="sc-kv-val">${formatDateDot(appliedDateISO)}</span>
        </div>
        <div class="sc-kv-row">
          <span class="sc-kv-key">예약공간</span>
          <span class="sc-kv-val">
            <div>${escapeHTML(fullSpaceTitle)}</div>
            <button type="button" class="sc-space-link" data-action="open-space" data-id="${escapeHTML(booking.spaceId)}">[공간소개로 이동]</button>
          </span>
        </div>
        <div class="sc-kv-row">
          <span class="sc-kv-key">예약내용</span>
          <span class="sc-kv-val">${formatDateDot(booking.dateISO)} ${hourRangeText}</span>
        </div>
        <div class="sc-kv-row">
          <span class="sc-kv-key">예약인원</span>
          <span class="sc-kv-val">${booking.partySize}명</span>
        </div>
        <div class="sc-kv-row">
          <span class="sc-kv-key">추가옵션</span>
          <span class="sc-kv-val">없음</span>
        </div>
        <div class="sc-kv-row">
          <span class="sc-kv-key">요청사항</span>
          <span class="sc-kv-val">${escapeHTML(booking.memo || '없음')}</span>
        </div>
      </div>

      <div class="sc-section-bar"><span>예약자 정보</span></div>
      <div class="sc-kv-list">
        <div class="sc-kv-row">
          <span class="sc-kv-key">예약자명</span>
          <span class="sc-kv-val">${escapeHTML(booking.bookerName)}</span>
        </div>
        <div class="sc-kv-row">
          <span class="sc-kv-key">연락처</span>
          <span class="sc-kv-val">${escapeHTML(booking.bookerPhone)}</span>
        </div>
        <div class="sc-kv-row">
          <span class="sc-kv-key">이메일</span>
          <span class="sc-kv-val">${escapeHTML(booking.bookerEmail || 'testuser@example.com')}</span>
        </div>
      </div>

      <div class="sc-section-bar"><span>환불규정 안내</span></div>
      <ul class="sc-refund-notes">
        <li class="is-red">이용당일(첫 날) 이후에 환불 관련 사항은 호스트에게 직접 문의하셔야 합니다.</li>
        <li class="is-muted">결제 후 2시간 이내에는 100% 환불이 가능합니다.(단, 이용시간 전까지만 가능)</li>
      </ul>
      <div class="sc-kv-list">
        ${refundRowsHTML}
      </div>

      ${paymentOrRefundSection}

      <section class="sc-location-box">
        <h2 class="sc-location-title">${escapeHTML(booking.spaceName)}</h2>
        <div class="sc-location-addr">
          <span>${escapeHTML(booking.address)}</span>
          <button type="button" class="sc-copy-btn" data-action="copy-address" data-address="${escapeHTML(booking.address)}">복사</button>
        </div>
        <button type="button" class="sc-location-phone" data-action="toast-msg" data-msg="전화번호: ${escapeHTML(spacePhone)}">${escapeHTML(spacePhone)}</button>
        ${renderGangnamMiniMap(booking.spaceName)}
      </section>
    </main>

    ${bottomActionBar}
    ${modalHTML}
  `;
}

function renderMyReservationsView() {
  const items = state.bookings
    .slice()
    .reverse()
    .map(
      (b) => `
      <div class="summary-card" style="background:#fff;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span class="sc-badge ${b.status !== '확정' ? 'is-gray' : ''}">
            ${b.status === '확정' ? '예약 확정' : '예약 취소됨'}
          </span>
          <span style="font-size:12px; color:var(--text-muted);">${escapeHTML(b.code)}</span>
        </div>
        <div style="font-size:15.5px; font-weight:800; margin-bottom:4px;">${escapeHTML(b.spaceName)}</div>
        <div style="font-size:13px; color:var(--text-secondary); margin-bottom:8px;">
          ${formatDateKorean(b.dateISO)} ${b.time}~${b.endTime} · ${b.partySize}명 · ${escapeHTML(b.roomType)}
        </div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn-outline-sm" data-action="view-confirm" data-code="${escapeHTML(b.code)}">상세 보기</button>
          ${
            b.status === '확정'
              ? `<button type="button" class="btn-outline-sm" style="color:var(--danger); border-color:#FECACA;" data-action="cancel-booking" data-code="${escapeHTML(b.code)}">예약 취소</button>`
              : ''
          }
        </div>
      </div>
    `
    )
    .join('');

  return `
    <header class="sub-header">
      <div class="sub-header-left">
        <button type="button" class="back-btn" data-action="go-home" aria-label="홈으로">←</button>
        <span class="sub-header-title">내 공간 예약</span>
      </div>
      ${
        state.user
          ? `<button type="button" style="font-size:12.5px; color:var(--text-muted); font-weight:700;" data-action="logout">로그아웃</button>`
          : `<button type="button" style="font-size:12.5px; color:var(--sc-purple); font-weight:700;" data-action="go-account">로그인</button>`
      }
    </header>

    <main class="detail-body">
      ${
        state.bookings.length === 0
          ? `<div class="empty-state">
               <p style="font-size:15px; font-weight:700; color:var(--text-primary);">예약 내역이 없습니다.</p>
               <p style="margin-bottom:16px;">강남역 회의실을 검색해 공간 예약을 진행해 보세요.</p>
               <button type="button" class="btn-primary-full" data-action="quick-search" data-query="강남역 회의실">강남역 회의실 검색하기</button>
             </div>`
          : items
      }
    </main>

    ${renderBottomNav('my-reservations')}
  `;
}

function render() {
  const app = document.getElementById('app');
  if (!app) return;

  const route = parseRoute();

  if (route.name === 'home') {
    app.innerHTML = renderHomeView();
  } else if (route.name === 'search') {
    const q = route.params.get('q') || state.query || '';
    state.query = q;
    app.innerHTML = renderSearchView(q);
  } else if (route.name === 'space') {
    app.innerHTML = renderSpaceDetailView(route.id, route.tab);
  } else if (route.name === 'login') {
    app.innerHTML = renderLoginView();
  } else if (route.name === 'reserve-form') {
    app.innerHTML = renderReserveFormView();
  } else if (route.name === 'reserve-confirm') {
    app.innerHTML = renderReserveConfirmView(route.code);
  } else if (route.name === 'my-reservations') {
    app.innerHTML = renderMyReservationsView();
  }

  bindDynamicForms();
}

function bindDynamicForms() {
  const searchForm = document.getElementById('search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('search-input');
      const q = (input ? input.value : '').trim();
      state.query = q;
      navigate(`#/search?q=${encodeURIComponent(q)}`);
    });
  }

  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const idVal = (document.getElementById('login-id')?.value || '').trim();
      const pwVal = (document.getElementById('login-pw')?.value || '').trim();
      if (!idVal || !pwVal) {
        state.loginError = '아이디와 비밀번호를 모두 입력해 주세요.';
        render();
        return;
      }
      state.loginError = '';
      state.user = {
        id: idVal,
        name: idVal === 'testuser' ? '홍길동' : idVal,
        phone: '010-1234-5678',
        email: idVal.includes('@') ? idVal : `${idVal}@example.com`,
      };
      saveJSON(STORAGE_KEYS.USER, state.user);
      showToast(`${state.user.name}님 로그인되었습니다.`);

      const next = state.postLoginRoute || '#/';
      state.postLoginRoute = null;
      navigate(next);
    });
  }

  const reserveForm = document.getElementById('reserve-confirm-form');
  if (reserveForm) {
    reserveForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('booker-name')?.value || '').trim();
      const phone = (document.getElementById('booker-phone')?.value || '').trim();
      const email = (document.getElementById('booker-email')?.value || '').trim();
      const purpose = (document.getElementById('booker-purpose')?.value || '').trim();
      const memo = (document.getElementById('booker-memo')?.value || '').trim();
      const agreePrivacy = document.getElementById('agree-privacy')?.checked;
      const agreePolicy = document.getElementById('agree-policy')?.checked;

      if (!name || !phone || !email) {
        state.formError = '예약자 이름, 연락처, 이메일을 모두 입력해 주세요.';
        render();
        return;
      }
      if (!agreePrivacy || !agreePolicy) {
        state.formError = '필수 약관에 모두 동의해 주세요.';
        render();
        return;
      }

      const { spaceId, dateISO, partySize, time, durationHours, roomType } = state.bookingDraft;
      const space = getSpaceById(spaceId);
      if (!space) return;

      const check = checkSlotAvailability(space, dateISO, partySize, time, state.bookings);
      if (!check.available) {
        state.formError = check.reason || '선택한 시간은 예약할 수 없습니다.';
        render();
        return;
      }

      state.formError = '';
      const code = String(11000000 + Math.floor(Math.random() * 899999));
      const endTime = getEndTime(time, durationHours);
      const totalPrice = space.pricePerHour * durationHours;

      const newBooking = {
        code,
        status: '확정',
        spaceId: space.id,
        spaceName: space.name,
        spacePhone: space.phone,
        address: space.address,
        dateISO,
        time,
        endTime,
        durationHours,
        partySize,
        roomType,
        totalPrice,
        bookerName: name,
        bookerPhone: phone,
        bookerEmail: email,
        purpose,
        memo,
        createdDateISO: getTodayISO(),
        createdAt: new Date().toISOString(),
      };

      state.bookings.push(newBooking);
      saveJSON(STORAGE_KEYS.BOOKINGS, state.bookings);

      if (state.user) {
        state.user.name = name;
        state.user.phone = phone;
        state.user.email = email;
        saveJSON(STORAGE_KEYS.USER, state.user);
      }

      showToast('예약이 확정되었습니다.');
      navigate(`#/reserve/confirm/${code}`);
    });
  }
  const cancelSelect = document.getElementById('cancel-reason-select');
  if (cancelSelect) {
    cancelSelect.addEventListener('change', (e) => {
      state.cancelReason = e.target.value;
      if (state.cancelReason) state.cancelError = '';
    });
  }
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;

  switch (action) {
    case 'go-home':
      navigate('#/');
      break;
    case 'go-back':
      if (window.history.length > 1) window.history.back();
      else navigate('#/');
      break;
    case 'quick-search': {
      const q = btn.dataset.query || '';
      state.query = q;
      navigate(`#/search?q=${encodeURIComponent(q)}`);
      break;
    }
    case 'clear-search':
      state.query = '';
      navigate('#/search?q=');
      break;
    case 'toggle-filter': {
      const key = btn.dataset.filter;
      state.filters[key] = !state.filters[key];
      render();
      break;
    }
    case 'set-sort': {
      const sort = btn.dataset.sort;
      state.filters.sort = state.filters.sort === sort ? 'default' : sort;
      render();
      break;
    }
    case 'open-space':
      state.detailTab = 'intro';
      navigate(`#/space/${btn.dataset.id}`);
      break;
    case 'open-reserve':
      state.detailTab = 'reserve';
      navigate(`#/space/${btn.dataset.id}/reserve`);
      break;
    case 'switch-tab': {
      const id = btn.dataset.id;
      const tab = btn.dataset.tab;
      state.detailTab = tab;
      const nextHash = tab === 'reserve' ? `#/space/${id}/reserve` : `#/space/${id}?tab=${tab}`;
      window.history.replaceState(null, '', nextHash);
      render();
      break;
    }
    case 'cal-prev': {
      ensureCalendarMonth(state.bookingDraft.dateISO);
      let { year, month } = state.calendarMonth;
      month -= 1;
      if (month < 0) { month = 11; year -= 1; }
      state.calendarMonth = { year, month };
      render();
      break;
    }
    case 'cal-next': {
      ensureCalendarMonth(state.bookingDraft.dateISO);
      let { year, month } = state.calendarMonth;
      month += 1;
      if (month > 11) { month = 0; year += 1; }
      state.calendarMonth = { year, month };
      render();
      break;
    }
    case 'select-date':
      state.bookingDraft.dateISO = btn.dataset.date;
      saveJSON(STORAGE_KEYS.DRAFT, state.bookingDraft);
      render();
      break;
    case 'select-party':
      state.bookingDraft.partySize = Number(btn.dataset.party);
      saveJSON(STORAGE_KEYS.DRAFT, state.bookingDraft);
      render();
      break;
    case 'select-time':
      state.bookingDraft.time = btn.dataset.time;
      saveJSON(STORAGE_KEYS.DRAFT, state.bookingDraft);
      render();
      break;
    case 'select-duration':
      state.bookingDraft.durationHours = Number(btn.dataset.hours);
      saveJSON(STORAGE_KEYS.DRAFT, state.bookingDraft);
      render();
      break;
    case 'select-room':
      state.bookingDraft.roomType = btn.dataset.room;
      saveJSON(STORAGE_KEYS.DRAFT, state.bookingDraft);
      render();
      break;
    case 'proceed-reserve':
      if (isLoginRequired() && !state.user) {
        state.postLoginRoute = '#/reserve/form';
        navigate('#/login');
      } else {
        navigate('#/reserve/form');
      }
      break;
    case 'autofill-login': {
      const idEl = document.getElementById('login-id');
      const pwEl = document.getElementById('login-pw');
      if (idEl) idEl.value = 'testuser';
      if (pwEl) pwEl.value = '1234';
      showToast('테스트 계정이 입력되었습니다.');
      break;
    }
    case 'go-bookings':
      navigate('#/my-reservations');
      break;
    case 'go-account':
      if (state.user) navigate('#/my-reservations');
      else {
        state.postLoginRoute = '#/';
        navigate('#/login');
      }
      break;
    case 'logout':
      state.user = null;
      saveJSON(STORAGE_KEYS.USER, null);
      showToast('로그아웃되었습니다.');
      render();
      break;
    case 'view-confirm':
      state.cancelModalCode = null;
      navigate(`#/reserve/confirm/${btn.dataset.code}`);
      break;
    case 'cancel-booking':
    case 'open-cancel-modal': {
      const code = btn.dataset.code;
      state.cancelModalCode = code;
      state.cancelReason = '';
      state.cancelError = '';
      if (window.location.hash !== `#/reserve/confirm/${code}`) {
        navigate(`#/reserve/confirm/${code}`);
      } else {
        render();
      }
      break;
    }
    case 'close-cancel-modal':
      state.cancelModalCode = null;
      state.cancelError = '';
      render();
      break;
    case 'confirm-cancel-booking': {
      const code = btn.dataset.code;
      const selectEl = document.getElementById('cancel-reason-select');
      const reason = (selectEl ? selectEl.value : state.cancelReason || '').trim();
      if (!reason) {
        state.cancelError = '취소 사유를 선택해 주세요.';
        render();
        return;
      }
      const target = state.bookings.find((b) => b.code === code);
      if (target) {
        target.status = '취소';
        target.cancelReason = reason;
        target.cancelledDateISO = getTodayISO();
        saveJSON(STORAGE_KEYS.BOOKINGS, state.bookings);
        state.cancelModalCode = null;
        state.cancelReason = '';
        state.cancelError = '';
        showToast('예약 취소가 완료되었습니다.');
        render();
      }
      break;
    }
    case 'copy-address': {
      const addr = btn.dataset.address || '';
      if (navigator.clipboard && addr) {
        navigator.clipboard.writeText(addr).catch(() => {});
      }
      showToast('주소가 복사되었습니다.');
      break;
    }
    case 'toast-msg':
      showToast(btn.dataset.msg || '');
      break;
    default:
      break;
  }
});

window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', render);
