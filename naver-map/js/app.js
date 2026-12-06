// Virtual Naver Map Mobile - Main Application Controller

import {
  RESTAURANTS,
  TIME_SLOTS,
  checkSlotAvailability,
  formatDateISO,
  formatDateKorean,
  formatShortDateKorean,
  getRestaurantById,
  getTimeLabel,
  getTodayISO,
  parseDateISO,
  searchRestaurants,
} from './data.js';
import { renderHongdaeMap } from './map.js';

const STORAGE_KEYS = {
  USER: 'vnm_mock_user_v1',
  BOOKINGS: 'vnm_bookings_v1',
  DRAFT: 'vnm_booking_draft_v1',
};

const state = {
  query: '',
  filters: {
    reservationOnly: false,
    openOnly: false,
    sort: 'default', // 'default' | 'rating' | 'reviews'
  },
  selectedPinId: null,
  mapZoom: 1,
  detailTab: 'home', // 'home' | 'menu' | 'review' | 'booking'
  calendarMonth: null, // { year, month (0-11) }
  bookingDraft: loadJSON(STORAGE_KEYS.DRAFT, {
    restaurantId: null,
    dateISO: getTodayISO(),
    partySize: 2,
    time: null,
    seatType: '홀 테이블',
  }),
  user: loadJSON(STORAGE_KEYS.USER, null),
  bookings: loadJSON(STORAGE_KEYS.BOOKINGS, []),
  postLoginRoute: null,
  loginError: '',
  formError: '',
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
  if (segments[0] === 'place' && segments[1]) {
    const tab = segments[2] || params.get('tab') || null;
    return { name: 'place', id: segments[1], tab, params };
  }
  if (segments[0] === 'login') return { name: 'login', params };
  if (segments[0] === 'booking' && segments[1] === 'form') return { name: 'booking-form', params };
  if (segments[0] === 'booking' && segments[1] === 'confirm' && segments[2]) {
    return { name: 'booking-confirm', code: segments[2], params };
  }
  if (segments[0] === 'my-bookings') return { name: 'my-bookings', params };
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
  const bookingCount = state.bookings.filter((b) => b.status === '확정').length;
  return `
    <nav class="bottom-nav" aria-label="하단 내비게이션">
      <button type="button" class="nav-item ${active === 'home' ? 'is-active' : ''}" data-action="go-home">
        <span class="nav-icon">🗺️</span>
        <span>주변</span>
      </button>
      <button type="button" class="nav-item ${active === 'search' ? 'is-active' : ''}" data-action="quick-search" data-query="홍대 중식당">
        <span class="nav-icon">🔍</span>
        <span>맛집탐색</span>
      </button>
      <button type="button" class="nav-item ${active === 'my-bookings' ? 'is-active' : ''}" data-action="go-bookings">
        <span class="nav-icon">📅</span>
        <span>내 예약${bookingCount > 0 ? ` (${bookingCount})` : ''}</span>
      </button>
      <button type="button" class="nav-item ${active === 'login' ? 'is-active' : ''}" data-action="go-account">
        <span class="nav-icon">👤</span>
        <span>${state.user ? state.user.name : '로그인'}</span>
      </button>
    </nav>
  `;
}

function renderHomeView() {
  const hongdaePlaces = RESTAURANTS.filter((r) => r.area === '홍대');
  return `
    <header class="top-floating-bar">
      <form class="search-bar-form" id="search-form" role="search">
        <span class="naver-badge-n" aria-hidden="true">N</span>
        <input
          type="search"
          id="search-input"
          class="search-input"
          name="q"
          value="${escapeHTML(state.query)}"
          placeholder="장소, 버스, 지하철, 주소 검색"
          aria-label="네이버 지도 검색"
          autocomplete="off"
        />
        <button type="submit" class="search-submit-btn">검색</button>
      </form>
      <div class="chips-row" aria-label="추천 카테고리">
        <button type="button" class="chip" data-action="quick-search" data-query="홍대 중식당">🥟 홍대 중식당</button>
        <button type="button" class="chip" data-action="quick-search" data-query="홍대 맛집">🍽️ 홍대 맛집</button>
        <button type="button" class="chip" data-action="quick-search" data-query="연남동 중식">🏮 연남동 중식</button>
        <button type="button" class="chip" data-action="quick-search" data-query="홍대 일식">🍣 홍대 일식</button>
      </div>
    </header>

    ${renderHongdaeMap({ restaurants: hongdaePlaces, selectedId: state.selectedPinId, zoom: state.mapZoom, compact: false })}

    <main class="home-sheet">
      <div class="sheet-handle" aria-hidden="true"></div>
      <h2 class="section-title">
        <span>홍대입구 주변 인기 검색</span>
        <span style="font-size:12px; color:var(--text-muted); font-weight:600;">현재 위치: 홍대입구역</span>
      </h2>
      <div class="quick-search-grid">
        <button type="button" class="quick-search-card" data-action="quick-search" data-query="홍대 중식당">
          <span class="quick-search-emoji">🥟</span>
          <div>
            <div class="quick-search-label">홍대 중식당</div>
            <div class="quick-search-sub">예약 가능 맛집 포함</div>
          </div>
        </button>
        <button type="button" class="quick-search-card" data-action="quick-search" data-query="연남동 중식당">
          <span class="quick-search-emoji">🍜</span>
          <div>
            <div class="quick-search-label">연남동 중식당</div>
            <div class="quick-search-sub">홍대입구역 3번 출구</div>
          </div>
        </button>
        <button type="button" class="quick-search-card" data-action="go-bookings">
          <span class="quick-search-emoji">📅</span>
          <div>
            <div class="quick-search-label">내 네이버 예약</div>
            <div class="quick-search-sub">예약 확정 내역 확인</div>
          </div>
        </button>
        <button type="button" class="quick-search-card" data-action="go-account">
          <span class="quick-search-emoji">👤</span>
          <div>
            <div class="quick-search-label">${state.user ? `${state.user.name}님` : '네이버 로그인'}</div>
            <div class="quick-search-sub">${state.user ? '로그인됨' : '예약 시 로그인 필요'}</div>
          </div>
        </button>
      </div>
    </main>

    ${renderBottomNav('home')}
  `;
}

function renderSearchView(query) {
  const results = searchRestaurants(query, state.filters);
  const { reservationOnly, sort } = state.filters;

  const listMarkup =
    results.length === 0
      ? `<div class="empty-state">
           <p style="font-size:15px; font-weight:700; color:var(--text-primary); margin-bottom:6px;">'${escapeHTML(query)}' 검색 결과가 없습니다.</p>
           <p>예: '홍대 중식당', '연남동 중식' 등으로 검색해 보세요.</p>
         </div>`
      : results
          .map((r) => {
            const isHighlighted = state.selectedPinId === r.id;
            return `
              <article class="place-card ${isHighlighted ? 'is-highlighted' : ''}" data-place-id="${r.id}">
                <div class="place-card-top" data-action="open-place" data-id="${r.id}">
                  <div class="place-thumb" style="background:${r.accent}; color:${r.color};">
                    <span class="place-thumb-emoji">${r.emoji}</span>
                    <span class="place-thumb-sub">${r.subArea}</span>
                  </div>
                  <div class="place-info">
                    <div class="place-title-row">
                      <h3 class="place-name">${escapeHTML(r.name)}</h3>
                      <span class="place-cat">${escapeHTML(r.category)}</span>
                      ${
                        r.reservationSupported
                          ? '<span class="booking-badge">네이버 예약</span>'
                          : '<span class="no-booking-badge">예약 미지원</span>'
                      }
                    </div>
                    <div class="place-rating-row">
                      <span class="star-icon">★</span>
                      <span class="star-score">${r.rating.toFixed(2)}</span>
                      <span>방문자 리뷰 ${r.visitorReviews.toLocaleString()}</span>
                      <span>·</span>
                      <span>블로그 ${r.blogReviews.toLocaleString()}</span>
                    </div>
                    <div class="place-sub-line">${escapeHTML(r.distanceText)} · ${escapeHTML(r.lastOrder)}</div>
                    <div class="place-tags">
                      ${r.tags.map((t) => `<span class="mini-tag">#${escapeHTML(t)}</span>`).join('')}
                    </div>
                  </div>
                </div>
                <div class="place-card-actions">
                  <button type="button" class="btn-outline-sm" data-action="open-place" data-id="${r.id}">상세정보</button>
                  ${
                    r.reservationSupported
                      ? `<button type="button" class="btn-green-sm" data-action="open-booking" data-id="${r.id}">예약하기</button>`
                      : `<button type="button" class="btn-outline-sm" style="color:var(--text-muted);" disabled>온라인 예약 불가</button>`
                  }
                </div>
              </article>
            `;
          })
          .join('');

  return `
    <header class="top-floating-bar">
      <form class="search-bar-form" id="search-form" role="search">
        <button type="button" class="icon-btn" data-action="go-home" aria-label="홈으로">←</button>
        <input
          type="search"
          id="search-input"
          class="search-input"
          name="q"
          value="${escapeHTML(query)}"
          placeholder="장소, 음식점 검색"
          aria-label="검색어 입력"
          autocomplete="off"
        />
        ${query ? '<button type="button" class="icon-btn" data-action="clear-search" aria-label="검색어 지우기">✕</button>' : ''}
        <button type="submit" class="search-submit-btn">검색</button>
      </form>
      <div class="chips-row" role="group" aria-label="검색 필터">
        <button type="button" class="chip ${reservationOnly ? 'is-active' : ''}" data-action="toggle-filter" data-filter="reservationOnly">
          📅 예약 가능
        </button>
        <button type="button" class="chip ${sort === 'rating' ? 'is-active' : ''}" data-action="set-sort" data-sort="rating">
          ★ 평점순
        </button>
        <button type="button" class="chip ${sort === 'reviews' ? 'is-active' : ''}" data-action="set-sort" data-sort="reviews">
          💬 리뷰 많은순
        </button>
      </div>
    </header>

    ${renderHongdaeMap({ restaurants: results, selectedId: state.selectedPinId, zoom: state.mapZoom, compact: true })}

    <main class="results-sheet">
      <div class="results-meta">
        <span>검색 결과 <strong>${results.length}</strong>곳</span>
        <span>${reservationOnly ? '온라인 예약 가능 매장만 표시' : '전체 매장'}</span>
      </div>
      <div class="place-list">
        ${listMarkup}
      </div>
    </main>

    ${renderBottomNav('search')}
  `;
}

function renderCalendar(selectedDateISO) {
  ensureCalendarMonth(selectedDateISO);
  const { year, month } = state.calendarMonth;
  const todayISO = getTodayISO();

  const firstDay = new Date(year, month, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startWeekday; i++) {
    cells.push('<div></div>');
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = formatDateISO(new Date(year, month, d));
    const isPast = iso < todayISO;
    const isToday = iso === todayISO;
    const isSelected = iso === selectedDateISO;
    const classes = ['cal-day'];
    if (isPast) classes.push('is-disabled');
    if (isToday) classes.push('is-today');
    if (isSelected) classes.push('is-selected');

    cells.push(`
      <button
        type="button"
        class="${classes.join(' ')}"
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

function renderBookingWidget(place) {
  if (!place.reservationSupported) {
    return `
      <div class="detail-no-booking-box">
        <strong>온라인 예약 미지원 매장입니다.</strong><br/>
        방문 전 매장으로 직접 전화 문의(${escapeHTML(place.phone)})해 주세요.
      </div>
    `;
  }

  // Ensure draft targets this restaurant
  if (state.bookingDraft.restaurantId !== place.id) {
    state.bookingDraft = {
      restaurantId: place.id,
      dateISO: state.bookingDraft.dateISO || getTodayISO(),
      partySize: state.bookingDraft.partySize || 2,
      time: null,
      seatType: place.seatTypes[0] || '홀 테이블',
    };
    saveJSON(STORAGE_KEYS.DRAFT, state.bookingDraft);
  }

  const { dateISO, partySize, time, seatType } = state.bookingDraft;

  // Validate currently selected time against current date & partySize
  let selectedSlotStatus = null;
  if (time) {
    selectedSlotStatus = checkSlotAvailability(place, dateISO, partySize, time, state.bookings);
  }

  const partyButtons = [1, 2, 3, 4, 5, 6, 7, 8]
    .map((n) => {
      const disabled = n > place.maxPartySize;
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
    const check = checkSlotAvailability(place, dateISO, partySize, slot.time, state.bookings);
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

  // Helpful notice for party/time constraints
  const check19 = checkSlotAvailability(place, dateISO, partySize, '19:00', state.bookings);
  let statusBannerHTML = '';
  if (time && selectedSlotStatus && selectedSlotStatus.available) {
    statusBannerHTML = `
      <div class="status-banner is-ok" role="status">
        ✓ ${formatDateKorean(dateISO)} · ${getTimeLabel(time)} · ${partySize}명 예약 가능합니다.
      </div>
    `;
  } else if (time && selectedSlotStatus && !selectedSlotStatus.available) {
    statusBannerHTML = `
      <div class="status-banner is-warn" role="status">
        ✕ 선택한 조건(${formatShortDateKorean(dateISO)} ${time}, ${partySize}명)은 예약 불가: ${escapeHTML(selectedSlotStatus.reason)}
      </div>
    `;
  } else if (!check19.available && check19.reason && check19.reason !== '마감') {
    statusBannerHTML = `
      <div class="status-banner is-warn" role="status">
        안내: ${escapeHTML(check19.reason)}
      </div>
    `;
  }

  const seatButtons = place.seatTypes
    .map(
      (st) => `
      <button
        type="button"
        class="seat-btn ${seatType === st ? 'is-selected' : ''}"
        data-action="select-seat"
        data-seat="${escapeHTML(st)}"
        aria-pressed="${seatType === st ? 'true' : 'false'}"
      >
        ${escapeHTML(st)}
      </button>
    `
    )
    .join('');

  const canProceed = Boolean(time && selectedSlotStatus && selectedSlotStatus.available);

  return `
    <section class="booking-section">
      <h3 class="booking-step-title"><span class="step-num">1</span> 날짜 선택</h3>
      ${renderCalendar(dateISO)}
      <div style="margin-top:8px; font-size:13px; font-weight:700; color:var(--naver-green-dark);">
        선택한 날짜: ${formatDateKorean(dateISO)}
      </div>
    </section>

    <section class="booking-section">
      <h3 class="booking-step-title"><span class="step-num">2</span> 인원 선택 (최대 ${place.maxPartySize}명)</h3>
      <div class="party-grid">${partyButtons}</div>
    </section>

    <section class="booking-section">
      <h3 class="booking-step-title"><span class="step-num">3</span> 시간 선택</h3>
      <div class="time-grid">${slotButtons}</div>
    </section>

    <section class="booking-section">
      <h3 class="booking-step-title"><span class="step-num">4</span> 좌석 유형</h3>
      <div class="seat-row">${seatButtons}</div>
    </section>

    ${statusBannerHTML}

    <button
      type="button"
      class="btn-primary-full"
      data-action="proceed-booking"
      ${canProceed ? '' : 'disabled'}
    >
      ${canProceed ? `${formatShortDateKorean(dateISO)} ${getTimeLabel(time)} · ${partySize}명 예약하기` : '날짜·인원·시간을 선택해 주세요'}
    </button>
  `;
}

function renderPlaceDetailView(placeId, tabParam) {
  const place = getRestaurantById(placeId);
  if (!place) {
    return `
      <header class="sub-header">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-action="go-back">←</button>
          <span class="sub-header-title">장소 정보</span>
        </div>
      </header>
      <div class="empty-state">식당 정보를 찾을 수 없습니다.</div>
    `;
  }

  const activeTab = tabParam || 'home';
  state.detailTab = activeTab;

  let tabContent = '';
  if (activeTab === 'home') {
    tabContent = `
      <div class="info-list">
        <div class="info-row">
          <span class="info-label">주소</span>
          <span class="info-value">${escapeHTML(place.address)}<br/><span style="color:var(--naver-green-dark); font-size:12.5px;">${escapeHTML(place.distanceText)}</span></span>
        </div>
        <div class="info-row">
          <span class="info-label">영업시간</span>
          <span class="info-value"><strong>영업 중</strong> · ${escapeHTML(place.hours)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">전화번호</span>
          <span class="info-value">${escapeHTML(place.phone)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">가격대</span>
          <span class="info-value">${escapeHTML(place.priceRange)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">편의시설</span>
          <span class="info-value">${place.facilities.join(' · ')}</span>
        </div>
        <div class="info-row">
          <span class="info-label">매장소개</span>
          <span class="info-value">${escapeHTML(place.description)}</span>
        </div>
      </div>
    `;
  } else if (activeTab === 'menu') {
    tabContent = place.menus
      .map(
        (m) => `
      <div class="menu-item">
        <div>
          <div class="menu-name">${escapeHTML(m.name)}${m.popular ? '<span class="menu-popular">대표</span>' : ''}</div>
          <div class="menu-desc">${escapeHTML(m.desc)}</div>
        </div>
        <div class="menu-price">${escapeHTML(m.price)}</div>
      </div>
    `
      )
      .join('');
  } else if (activeTab === 'review') {
    tabContent = place.reviews
      .map(
        (rev) => `
      <div class="review-card">
        <div class="review-head">
          <span class="review-author">${escapeHTML(rev.author)} · ★ ${rev.rating}</span>
          <span>${escapeHTML(rev.date)}</span>
        </div>
        <div>${escapeHTML(rev.text)}</div>
      </div>
    `
      )
      .join('');
  } else if (activeTab === 'booking') {
    tabContent = renderBookingWidget(place);
  }

  return `
    <header class="sub-header">
      <div class="sub-header-left">
        <button type="button" class="back-btn" data-action="go-back" aria-label="뒤로 가기">←</button>
        <span class="sub-header-title">${escapeHTML(place.name)}</span>
      </div>
      <button type="button" class="icon-btn" data-action="go-home" aria-label="지도 홈">🏠</button>
    </header>

    <div class="detail-hero" style="background:${place.accent}; color:${place.color};">
      <div class="detail-hero-emoji">${place.emoji}</div>
      <div class="detail-hero-caption">${escapeHTML(place.subArea)} · ${escapeHTML(place.category)}</div>
    </div>

    <section class="detail-summary">
      <div class="detail-name-row">
        <h1 class="detail-name">${escapeHTML(place.name)}</h1>
        <span class="detail-cat">${escapeHTML(place.category)}</span>
      </div>
      <div class="place-rating-row" style="margin-top:6px;">
        <span class="star-icon">★</span>
        <span class="star-score">${place.rating.toFixed(2)}</span>
        <span>방문자 리뷰 ${place.visitorReviews.toLocaleString()}</span>
        <span>·</span>
        <span>블로그 리뷰 ${place.blogReviews.toLocaleString()}</span>
      </div>

      <div class="detail-action-row">
        <button type="button" class="detail-action-btn" data-action="toast-msg" data-msg="전화번호: ${escapeHTML(place.phone)}">
          <span class="detail-action-icon">📞</span>
          <span>전화</span>
        </button>
        <button type="button" class="detail-action-btn" data-action="toast-msg" data-msg="저장 목록에 추가되었습니다.">
          <span class="detail-action-icon">⭐</span>
          <span>저장</span>
        </button>
        <button type="button" class="detail-action-btn" data-action="toast-msg" data-msg="${escapeHTML(place.distanceText)}">
          <span class="detail-action-icon">🧭</span>
          <span>길찾기</span>
        </button>
        ${
          place.reservationSupported
            ? `<button type="button" class="detail-action-btn is-primary" data-action="switch-tab" data-id="${place.id}" data-tab="booking">
                 <span class="detail-action-icon">📅</span>
                 <span>예약</span>
               </button>`
            : `<button type="button" class="detail-action-btn is-disabled" disabled>
                 <span class="detail-action-icon">📅</span>
                 <span>예약불가</span>
               </button>`
        }
      </div>

      ${
        place.reservationSupported && activeTab !== 'booking'
          ? `<button type="button" class="detail-primary-cta" data-action="switch-tab" data-id="${place.id}" data-tab="booking">네이버 예약 바로가기</button>`
          : !place.reservationSupported
          ? `<div class="detail-no-booking-box">온라인 예약을 지원하지 않는 매장입니다 (현장 방문/전화 문의)</div>`
          : ''
      }
    </section>

    <div class="tabs-bar" role="tablist">
      <button type="button" role="tab" class="tab-btn ${activeTab === 'home' ? 'is-active' : ''}" data-action="switch-tab" data-id="${place.id}" data-tab="home">홈</button>
      <button type="button" role="tab" class="tab-btn ${activeTab === 'menu' ? 'is-active' : ''}" data-action="switch-tab" data-id="${place.id}" data-tab="menu">메뉴</button>
      <button type="button" role="tab" class="tab-btn ${activeTab === 'review' ? 'is-active' : ''}" data-action="switch-tab" data-id="${place.id}" data-tab="review">리뷰</button>
      ${
        place.reservationSupported
          ? `<button type="button" role="tab" class="tab-btn tab-booking ${activeTab === 'booking' ? 'is-active' : ''}" data-action="switch-tab" data-id="${place.id}" data-tab="booking">예약</button>`
          : ''
      }
    </div>

    <main class="detail-body">
      ${tabContent}
    </main>
  `;
}

function renderLoginView() {
  return `
    <header class="sub-header">
      <div class="sub-header-left">
        <button type="button" class="back-btn" data-action="go-back" aria-label="뒤로 가기">←</button>
        <span class="sub-header-title">네이버 로그인</span>
      </div>
    </header>

    <main class="login-page">
      <div class="naver-wordmark">NAVER</div>
      <p class="login-subtitle">네이버 예약을 진행하려면 로그인이 필요합니다.</p>

      <form id="login-form" class="login-card">
        <div class="form-group">
          <label class="form-label" for="login-id">아이디</label>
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

        <label class="checkbox-row">
          <input type="checkbox" checked />
          <span>로그인 상태 유지</span>
        </label>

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

const DEFAULT_GUEST_USER = {
  id: 'guest',
  name: '홍길동',
  phone: '010-1234-5678',
};

/**
 * Determine whether the login screen should be shown based on URL parameter:
 *   ?login=false (or ?login=0, ?requireLogin=false) -> skip login screen
 *   ?login=true  (default)                          -> require mock login screen
 */
function isLoginRequired() {
  const searchParams = new URLSearchParams(window.location.search);
  const hashQuery = (window.location.hash.split('?')[1] || '');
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

function renderBookingFormView() {
  const { restaurantId, dateISO, partySize, time, seatType } = state.bookingDraft;
  const place = getRestaurantById(restaurantId);

  if (!place || !dateISO || !time) {
    return `
      <header class="sub-header">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-action="go-home">←</button>
          <span class="sub-header-title">예약자 정보 입력</span>
        </div>
      </header>
      <div class="empty-state">
        <p>선택된 예약 정보가 없습니다.</p>
        <button type="button" class="btn-green-sm" data-action="quick-search" data-query="홍대 중식당">홍대 중식당 찾아보기</button>
      </div>
    `;
  }

  const effectiveUser = getEffectiveUser();
  if (!effectiveUser) {
    state.postLoginRoute = '#/booking/form';
    return renderLoginView();
  }

  return `
    <header class="sub-header">
      <div class="sub-header-left">
        <button type="button" class="back-btn" data-action="open-booking" data-id="${place.id}" aria-label="뒤로 가기">←</button>
        <span class="sub-header-title">네이버 예약 신청</span>
      </div>
    </header>

    <main class="detail-body">
      <h2 class="section-title">예약 내역 확인</h2>
      <div class="summary-card">
        <div class="summary-row">
          <span class="summary-key">식당명</span>
          <span class="summary-val">${escapeHTML(place.name)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">예약 일시</span>
          <span class="summary-val">${formatDateKorean(dateISO)} ${getTimeLabel(time)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">인원</span>
          <span class="summary-val">${partySize}명</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">좌석 유형</span>
          <span class="summary-val">${escapeHTML(seatType)}</span>
        </div>
      </div>

      <form id="booking-confirm-form">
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
          <label class="form-label" for="booker-memo">요청사항 (선택)</label>
          <textarea
            id="booker-memo"
            name="memo"
            class="form-textarea"
            placeholder="매장에 전달할 요청사항을 입력해 주세요. (예: 조용한 자리 부탁드립니다)"
          ></textarea>
        </div>

        <div style="margin: 16px 0; padding-top: 12px; border-top: 1px solid var(--border);">
          <label class="checkbox-row">
            <input type="checkbox" id="agree-privacy" name="agreePrivacy" required />
            <span><strong>[필수]</strong> 개인정보 수집 및 이용, 매장 제공에 동의합니다.</span>
          </label>
          <label class="checkbox-row">
            <input type="checkbox" id="agree-cancel" name="agreeCancel" required />
            <span><strong>[필수]</strong> 예약 시간 15분 초과 시 자동 취소될 수 있음을 확인했습니다.</span>
          </label>
        </div>

        ${state.formError ? `<div class="error-text" style="margin-bottom:12px;">${escapeHTML(state.formError)}</div>` : ''}

        <button type="submit" class="btn-primary-full">예약 확정하기</button>
      </form>
    </main>
  `;
}

function renderBookingConfirmView(code) {
  const booking = state.bookings.find((b) => b.code === code);
  if (!booking) {
    return `
      <header class="sub-header">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-action="go-home">←</button>
          <span class="sub-header-title">예약 확인</span>
        </div>
      </header>
      <div class="empty-state">예약 정보를 찾을 수 없습니다.</div>
    `;
  }

  return `
    <header class="sub-header">
      <div class="sub-header-left">
        <button type="button" class="back-btn" data-action="go-home" aria-label="홈으로">✕</button>
        <span class="sub-header-title">예약 확정</span>
      </div>
    </header>

    <main class="detail-body">
      <section class="confirm-hero" aria-live="polite">
        <div class="confirm-check" aria-hidden="true">✓</div>
        <div><span class="confirm-status-pill">예약 확정</span></div>
        <h1 class="confirm-title">예약이 확정되었습니다</h1>
        <div class="confirm-code">예약번호: <strong>${escapeHTML(booking.code)}</strong></div>
      </section>

      <div class="summary-card">
        <div class="summary-row">
          <span class="summary-key">예약 상태</span>
          <span class="summary-val" style="color:var(--naver-green-dark);">확정 완료</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">식당명</span>
          <span class="summary-val">${escapeHTML(booking.restaurantName)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">주소</span>
          <span class="summary-val">${escapeHTML(booking.address)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">예약 일시</span>
          <span class="summary-val">${formatDateKorean(booking.dateISO)} ${getTimeLabel(booking.time)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">인원</span>
          <span class="summary-val">${booking.partySize}명</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">좌석 유형</span>
          <span class="summary-val">${escapeHTML(booking.seatType)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">예약자</span>
          <span class="summary-val">${escapeHTML(booking.bookerName)} (${escapeHTML(booking.bookerPhone)})</span>
        </div>
        ${
          booking.memo
            ? `<div class="summary-row">
                 <span class="summary-key">요청사항</span>
                 <span class="summary-val">${escapeHTML(booking.memo)}</span>
               </div>`
            : ''
        }
      </div>

      <div style="display:flex; flex-direction:column; gap:10px;">
        <button type="button" class="btn-primary-full" data-action="go-bookings">내 예약 내역 보기</button>
        <button type="button" class="btn-secondary-full" data-action="go-home">네이버 지도 홈으로</button>
      </div>
    </main>
  `;
}

function renderMyBookingsView() {
  const items = state.bookings
    .slice()
    .reverse()
    .map(
      (b) => `
      <div class="summary-card" style="background:var(--bg-surface);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span class="booking-badge" style="${b.status !== '확정' ? 'background:#F2F4F6; color:var(--text-muted);' : ''}">
            ${b.status === '확정' ? '예약 확정' : '예약 취소됨'}
          </span>
          <span style="font-size:12px; color:var(--text-muted);">${escapeHTML(b.code)}</span>
        </div>
        <div style="font-size:16px; font-weight:800; margin-bottom:4px;">${escapeHTML(b.restaurantName)}</div>
        <div style="font-size:13.5px; color:var(--text-secondary); margin-bottom:8px;">
          ${formatDateKorean(b.dateISO)} ${getTimeLabel(b.time)} · ${b.partySize}명 · ${escapeHTML(b.seatType)}
        </div>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn-outline-sm" data-action="view-confirm" data-code="${escapeHTML(b.code)}">상세 보기</button>
          ${
            b.status === '확정'
              ? `<button type="button" class="btn-outline-sm" style="color:var(--danger); border-color:#FFCDD2;" data-action="cancel-booking" data-code="${escapeHTML(b.code)}">예약 취소</button>`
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
        <span class="sub-header-title">내 네이버 예약</span>
      </div>
      ${
        state.user
          ? `<button type="button" style="font-size:12.5px; color:var(--text-muted); font-weight:700;" data-action="logout">로그아웃</button>`
          : `<button type="button" style="font-size:12.5px; color:var(--naver-green-dark); font-weight:700;" data-action="go-account">로그인</button>`
      }
    </header>

    <main class="detail-body">
      ${
        state.bookings.length === 0
          ? `<div class="empty-state">
               <p style="font-size:15px; font-weight:700; color:var(--text-primary);">예약 내역이 없습니다.</p>
               <p style="margin-bottom:16px;">홍대 중식당을 검색해 온라인 예약을 진행해 보세요.</p>
               <button type="button" class="btn-primary-full" data-action="quick-search" data-query="홍대 중식당">홍대 중식당 검색하기</button>
             </div>`
          : items
      }
    </main>

    ${renderBottomNav('my-bookings')}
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
  } else if (route.name === 'place') {
    app.innerHTML = renderPlaceDetailView(route.id, route.tab);
  } else if (route.name === 'login') {
    app.innerHTML = renderLoginView();
  } else if (route.name === 'booking-form') {
    app.innerHTML = renderBookingFormView();
  } else if (route.name === 'booking-confirm') {
    app.innerHTML = renderBookingConfirmView(route.code);
  } else if (route.name === 'my-bookings') {
    app.innerHTML = renderMyBookingsView();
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
      state.selectedPinId = null;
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
      };
      saveJSON(STORAGE_KEYS.USER, state.user);
      showToast(`${state.user.name}님 로그인되었습니다.`);

      const next = state.postLoginRoute || '#/';
      state.postLoginRoute = null;
      navigate(next);
    });
  }

  const bookingForm = document.getElementById('booking-confirm-form');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('booker-name')?.value || '').trim();
      const phone = (document.getElementById('booker-phone')?.value || '').trim();
      const memo = (document.getElementById('booker-memo')?.value || '').trim();
      const agreePrivacy = document.getElementById('agree-privacy')?.checked;
      const agreeCancel = document.getElementById('agree-cancel')?.checked;

      if (!name || !phone) {
        state.formError = '예약자 이름과 연락처를 입력해 주세요.';
        render();
        return;
      }
      if (!agreePrivacy || !agreeCancel) {
        state.formError = '필수 약관에 모두 동의해 주세요.';
        render();
        return;
      }

      const { restaurantId, dateISO, partySize, time, seatType } = state.bookingDraft;
      const place = getRestaurantById(restaurantId);
      if (!place) return;

      const check = checkSlotAvailability(place, dateISO, partySize, time, state.bookings);
      if (!check.available) {
        state.formError = check.reason || '선택한 시간은 예약할 수 없습니다.';
        render();
        return;
      }

      state.formError = '';
      const rand = Math.floor(1000 + Math.random() * 9000);
      const code = `NV-${dateISO.replace(/-/g, '')}-${rand}`;

      const newBooking = {
        code,
        status: '확정',
        restaurantId: place.id,
        restaurantName: place.name,
        address: place.address,
        dateISO,
        time,
        partySize,
        seatType,
        bookerName: name,
        bookerPhone: phone,
        memo,
        createdAt: new Date().toISOString(),
      };

      state.bookings.push(newBooking);
      saveJSON(STORAGE_KEYS.BOOKINGS, state.bookings);

      // Update saved user info
      if (state.user) {
        state.user.name = name;
        state.user.phone = phone;
        saveJSON(STORAGE_KEYS.USER, state.user);
      }

      showToast('예약이 확정되었습니다!');
      navigate(`#/booking/confirm/${code}`);
    });
  }
}

// Global click delegation
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const action = btn.dataset.action;

  switch (action) {
    case 'go-home':
      state.selectedPinId = null;
      navigate('#/');
      break;

    case 'go-back':
      if (window.history.length > 1) window.history.back();
      else navigate('#/');
      break;

    case 'quick-search': {
      const q = btn.dataset.query || '';
      state.query = q;
      state.selectedPinId = null;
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

    case 'select-pin': {
      const id = btn.dataset.id;
      state.selectedPinId = id;
      const route = parseRoute();
      if (route.name === 'home') {
        navigate(`#/place/${id}`);
      } else {
        render();
        const card = document.querySelector(`[data-place-id="${id}"]`);
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      break;
    }

    case 'zoom-in':
      state.mapZoom = Math.min(1.45, Number((state.mapZoom + 0.15).toFixed(2)));
      render();
      break;

    case 'zoom-out':
      state.mapZoom = Math.max(0.85, Number((state.mapZoom - 0.15).toFixed(2)));
      render();
      break;

    case 'reset-map':
      state.mapZoom = 1;
      state.selectedPinId = null;
      render();
      showToast('홍대입구역 중심으로 이동했습니다.');
      break;

    case 'open-place':
      state.detailTab = 'home';
      navigate(`#/place/${btn.dataset.id}`);
      break;

    case 'open-booking':
      state.detailTab = 'booking';
      navigate(`#/place/${btn.dataset.id}/booking`);
      break;

    case 'switch-tab': {
      const id = btn.dataset.id;
      const tab = btn.dataset.tab;
      state.detailTab = tab;
      const nextHash = tab === 'booking' ? `#/place/${id}/booking` : `#/place/${id}?tab=${tab}`;
      window.history.replaceState(null, '', nextHash);
      render();
      break;
    }

    case 'cal-prev': {
      ensureCalendarMonth(state.bookingDraft.dateISO);
      let { year, month } = state.calendarMonth;
      month -= 1;
      if (month < 0) {
        month = 11;
        year -= 1;
      }
      state.calendarMonth = { year, month };
      render();
      break;
    }

    case 'cal-next': {
      ensureCalendarMonth(state.bookingDraft.dateISO);
      let { year, month } = state.calendarMonth;
      month += 1;
      if (month > 11) {
        month = 0;
        year += 1;
      }
      state.calendarMonth = { year, month };
      render();
      break;
    }

    case 'select-date': {
      const iso = btn.dataset.date;
      state.bookingDraft.dateISO = iso;
      saveJSON(STORAGE_KEYS.DRAFT, state.bookingDraft);
      render();
      break;
    }

    case 'select-party': {
      const party = Number(btn.dataset.party);
      state.bookingDraft.partySize = party;
      saveJSON(STORAGE_KEYS.DRAFT, state.bookingDraft);
      render();
      break;
    }

    case 'select-time': {
      const time = btn.dataset.time;
      state.bookingDraft.time = time;
      saveJSON(STORAGE_KEYS.DRAFT, state.bookingDraft);
      render();
      break;
    }

    case 'select-seat': {
      state.bookingDraft.seatType = btn.dataset.seat;
      saveJSON(STORAGE_KEYS.DRAFT, state.bookingDraft);
      render();
      break;
    }

    case 'proceed-booking': {
      if (isLoginRequired() && !state.user) {
        state.postLoginRoute = '#/booking/form';
        navigate('#/login');
      } else {
        navigate('#/booking/form');
      }
      break;
    }

    case 'autofill-login': {
      const idEl = document.getElementById('login-id');
      const pwEl = document.getElementById('login-pw');
      if (idEl) idEl.value = 'testuser';
      if (pwEl) pwEl.value = '1234';
      showToast('테스트 계정이 입력되었습니다.');
      break;
    }

    case 'go-bookings':
      navigate('#/my-bookings');
      break;

    case 'go-account':
      if (state.user) {
        navigate('#/my-bookings');
      } else {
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
      navigate(`#/booking/confirm/${btn.dataset.code}`);
      break;

    case 'cancel-booking': {
      const code = btn.dataset.code;
      const target = state.bookings.find((b) => b.code === code);
      if (target) {
        target.status = '취소';
        saveJSON(STORAGE_KEYS.BOOKINGS, state.bookings);
        showToast('예약이 취소되었습니다.');
        render();
      }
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
