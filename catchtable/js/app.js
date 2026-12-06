// Virtual CatchTable Mobile - Main Application Controller

import {
  EVENING_PREVIEW_SLOTS,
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

const STORAGE_KEYS = {
  USER: 'vct_mock_user_v1',
  BOOKINGS: 'vct_bookings_v1',
  DRAFT: 'vct_booking_draft_v1',
};

const state = {
  query: '',
  filters: {
    reservationOnly: false,
    sort: 'default',
  },
  detailTab: 'home',
  calendarMonth: null,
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
  if (segments[0] === 'shop' && segments[1]) {
    const tab = segments[2] || params.get('tab') || null;
    return { name: 'shop', id: segments[1], tab, params };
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
      <button type="button" class="nav-item ${active === 'search' ? 'is-active' : ''}" data-action="quick-search" data-query="홍대 중식당">
        <span class="nav-icon">🔍</span>
        <span>검색</span>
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

function renderShopCard(r, showInlineSlots = true) {
  const { dateISO, partySize } = state.bookingDraft;

  let inlineSlotsHTML = '';
  if (showInlineSlots) {
    if (!r.reservationSupported) {
      inlineSlotsHTML = `
        <div class="inline-slots-row">
          <span class="ct-badge is-gray">온라인 예약 미지원 · 현장 방문/웨이팅</span>
        </div>
      `;
    } else {
      const slotPills = EVENING_PREVIEW_SLOTS.map((t) => {
        const check = checkSlotAvailability(r, dateISO, partySize, t, state.bookings);
        return `
          <button
            type="button"
            class="inline-slot-btn ${!check.available ? 'is-soldout' : ''}"
            data-action="quick-pick-slot"
            data-id="${r.id}"
            data-time="${t}"
            ${!check.available ? 'disabled aria-disabled="true"' : ''}
          >
            ${t}${!check.available ? ' 마감' : ''}
          </button>
        `;
      }).join('');
      inlineSlotsHTML = `<div class="inline-slots-row" aria-label="빠른 시간 선택">${slotPills}</div>`;
    }
  }

  return `
    <article class="shop-card" data-shop-id="${r.id}">
      <div class="shop-card-top" data-action="open-shop" data-id="${r.id}">
        <div class="shop-thumb" style="background:${r.accent}; color:${r.color};">
          <span class="shop-thumb-emoji">${r.emoji}</span>
          <span class="shop-thumb-sub">${escapeHTML(r.category)}</span>
        </div>
        <div class="shop-info">
          <div class="shop-title-row">
            <h3 class="shop-name">${escapeHTML(r.name)}</h3>
            ${
              r.reservationSupported
                ? '<span class="ct-badge">예약 가능</span>'
                : '<span class="ct-badge is-gray">예약 미지원</span>'
            }
          </div>
          <div class="rating-row">
            <span class="star-icon">★</span>
            <span class="star-score">${r.rating.toFixed(1)}</span>
            <span>(${r.reviewCount.toLocaleString()})</span>
            <span>·</span>
            <span>${escapeHTML(r.subArea)}</span>
          </div>
          <div class="shop-meta-line">${escapeHTML(r.priceInfo)}</div>
          <div class="shop-meta-line">${escapeHTML(r.distanceText)}</div>
        </div>
      </div>

      ${inlineSlotsHTML}

      <div class="shop-card-actions">
        <button type="button" class="btn-outline-sm" data-action="open-shop" data-id="${r.id}">매장 상세</button>
        ${
          r.reservationSupported
            ? `<button type="button" class="btn-primary-sm" data-action="open-reserve" data-id="${r.id}">날짜·시간 예약</button>`
            : `<button type="button" class="btn-outline-sm" style="color:var(--text-muted);" disabled>온라인 예약 불가</button>`
        }
      </div>
    </article>
  `;
}

function renderHomeView() {
  const popularHongdae = RESTAURANTS.filter((r) => r.area === '홍대' && r.category === '중식').slice(0, 4);

  return `
    <header class="ct-header">
      <div class="ct-brand-row">
        <div class="ct-logo">
          <span class="ct-logo-dot" aria-hidden="true"></span>
          <span>CATCH TABLE</span>
        </div>
        <div class="ct-header-actions">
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
          placeholder="지역, 음식, 매장명 검색 (예: 홍대 중식당)"
          aria-label="캐치테이블 매장 검색"
          autocomplete="off"
        />
        <button type="submit" class="search-submit-btn">검색</button>
      </form>
    </header>

    <main class="home-body">
      <section class="ct-hero-banner">
        <span class="ct-hero-tag">홍대·연남 모임 추천</span>
        <h1 class="ct-hero-title">홍대 중식당,<br/>원하는 시간에 바로 예약하세요</h1>
        <p class="ct-hero-sub">미쉐린 빕 구르망부터 프라이빗 룸 다이닝까지 실시간 예약</p>
        <button type="button" class="ct-hero-btn" data-action="quick-search" data-query="홍대 중식당">
          홍대 중식당 찾아보기 →
        </button>
      </section>

      <div class="cat-grid" aria-label="빠른 카테고리">
        <button type="button" class="cat-item" data-action="quick-search" data-query="홍대 중식당">
          <span class="cat-emoji">🥟</span>
          <span>홍대 중식</span>
        </button>
        <button type="button" class="cat-item" data-action="quick-search" data-query="연남동 중식">
          <span class="cat-emoji">🏮</span>
          <span>연남동</span>
        </button>
        <button type="button" class="cat-item" data-action="quick-search" data-query="홍대 일식">
          <span class="cat-emoji">🍣</span>
          <span>오마카세</span>
        </button>
        <button type="button" class="cat-item" data-action="go-bookings">
          <span class="cat-emoji">📅</span>
          <span>내 예약</span>
        </button>
      </div>

      <h2 class="section-title">
        <span>홍대·연남 인기 중식당</span>
        <button type="button" style="font-size:12.5px; color:var(--ct-primary); font-weight:700;" data-action="quick-search" data-query="홍대 중식당">전체보기</button>
      </h2>
      <div>
        ${popularHongdae.map((r) => renderShopCard(r, false)).join('')}
      </div>
    </main>

    ${renderBottomNav('home')}
  `;
}

function renderSearchView(query) {
  const results = searchRestaurants(query, state.filters);
  const { reservationOnly, sort } = state.filters;
  const { dateISO, partySize } = state.bookingDraft;

  const listMarkup =
    results.length === 0
      ? `<div class="empty-state">
           <p style="font-size:15px; font-weight:700; color:var(--text-primary); margin-bottom:6px;">'${escapeHTML(query)}' 검색 결과가 없습니다.</p>
           <p>예: '홍대 중식당', '연남동 중식' 등으로 검색해 보세요.</p>
         </div>`
      : results.map((r) => renderShopCard(r, true)).join('');

  return `
    <header class="ct-header">
      <form class="search-bar-form" id="search-form" role="search">
        <button type="button" class="icon-btn" data-action="go-home" aria-label="홈으로">←</button>
        <input
          type="search"
          id="search-input"
          class="search-input"
          name="q"
          value="${escapeHTML(query)}"
          placeholder="지역, 음식, 매장명 검색"
          aria-label="검색어 입력"
          autocomplete="off"
        />
        ${query ? '<button type="button" class="icon-btn" data-action="clear-search" aria-label="검색어 지우기">✕</button>' : ''}
        <button type="submit" class="search-submit-btn">검색</button>
      </form>
      <div class="chips-row" role="group" aria-label="검색 필터">
        <button type="button" class="chip ${reservationOnly ? 'is-active' : ''}" data-action="toggle-filter" data-filter="reservationOnly">
          예약 가능만
        </button>
        <button type="button" class="chip ${sort === 'rating' ? 'is-active' : ''}" data-action="set-sort" data-sort="rating">
          ★ 평점순
        </button>
        <button type="button" class="chip ${sort === 'reviews' ? 'is-active' : ''}" data-action="set-sort" data-sort="reviews">
          리뷰 많은순
        </button>
      </div>
    </header>

    <div class="condition-bar">
      <span class="condition-pill">📅 ${formatShortDateKorean(dateISO)}</span>
      <span class="condition-pill">👥 ${partySize}명</span>
      <span style="color:var(--text-muted); margin-left:auto;">매장별 예약에서 변경 가능</span>
    </div>

    <main class="results-sheet">
      <div class="results-meta">
        <span>검색 결과 <strong>${results.length}</strong>곳</span>
        <span>${reservationOnly ? '캐치테이블 예약 가능 매장' : '전체 매장'}</span>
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

function renderReserveWidget(shop) {
  if (!shop.reservationSupported) {
    return `
      <div class="status-banner is-warn">
        온라인 예약을 지원하지 않는 매장입니다. (현장 방문/웨이팅 이용)
      </div>
    `;
  }

  if (state.bookingDraft.restaurantId !== shop.id) {
    state.bookingDraft = {
      restaurantId: shop.id,
      dateISO: state.bookingDraft.dateISO || getTodayISO(),
      partySize: state.bookingDraft.partySize || 2,
      time: null,
      seatType: shop.seatTypes[0] || '홀 테이블',
    };
    saveJSON(STORAGE_KEYS.DRAFT, state.bookingDraft);
  }

  const { dateISO, partySize, time, seatType } = state.bookingDraft;
  const selectedSlotStatus = time
    ? checkSlotAvailability(shop, dateISO, partySize, time, state.bookings)
    : null;

  const partyButtons = [1, 2, 3, 4, 5, 6, 7, 8]
    .map((n) => {
      const disabled = n > shop.maxPartySize;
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
    const check = checkSlotAvailability(shop, dateISO, partySize, slot.time, state.bookings);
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

  const check19 = checkSlotAvailability(shop, dateISO, partySize, '19:00', state.bookings);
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

  const seatButtons = shop.seatTypes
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
      <div style="margin-top:8px; font-size:13px; font-weight:700; color:var(--ct-primary-dark);">
        선택한 날짜: ${formatDateKorean(dateISO)}
      </div>
    </section>

    <section class="booking-section">
      <h3 class="booking-step-title"><span class="step-num">2</span> 인원 선택 (최대 ${shop.maxPartySize}명)</h3>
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
      data-action="proceed-reserve"
      ${canProceed ? '' : 'disabled'}
    >
      ${canProceed ? `${formatShortDateKorean(dateISO)} ${getTimeLabel(time)} · ${partySize}명 예약하기` : '날짜·인원·시간을 선택해 주세요'}
    </button>
  `;
}

function renderShopDetailView(shopId, tabParam) {
  const shop = getRestaurantById(shopId);
  if (!shop) {
    return `
      <header class="sub-header">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-action="go-back">←</button>
          <span class="sub-header-title">매장 정보</span>
        </div>
      </header>
      <div class="empty-state">매장 정보를 찾을 수 없습니다.</div>
    `;
  }

  const activeTab = tabParam || 'home';
  state.detailTab = activeTab;

  let tabContent = '';
  if (activeTab === 'home') {
    tabContent = `
      <div class="info-list">
        <div class="info-row">
          <span class="info-label">위치</span>
          <span class="info-value">${escapeHTML(shop.address)}<br/><span style="color:var(--ct-primary-dark); font-size:12.5px;">${escapeHTML(shop.distanceText)}</span></span>
        </div>
        <div class="info-row">
          <span class="info-label">가격대</span>
          <span class="info-value">${escapeHTML(shop.priceInfo)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">영업시간</span>
          <span class="info-value">${escapeHTML(shop.hours)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">전화번호</span>
          <span class="info-value">${escapeHTML(shop.phone)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">편의시설</span>
          <span class="info-value">${shop.facilities.join(' · ')}</span>
        </div>
        <div class="info-row">
          <span class="info-label">매장소개</span>
          <span class="info-value">${escapeHTML(shop.description)}</span>
        </div>
      </div>
    `;
  } else if (activeTab === 'menu') {
    tabContent = shop.menus
      .map(
        (m) => `
      <div class="menu-item">
        <div>
          <div class="menu-name">${escapeHTML(m.name)}${m.popular ? '<span class="menu-popular">인기</span>' : ''}</div>
          <div class="menu-desc">${escapeHTML(m.desc)}</div>
        </div>
        <div class="menu-price">${escapeHTML(m.price)}</div>
      </div>
    `
      )
      .join('');
  } else if (activeTab === 'review') {
    tabContent = shop.reviews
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
    tabContent = renderReserveWidget(shop);
  }

  return `
    <header class="sub-header">
      <div class="sub-header-left">
        <button type="button" class="back-btn" data-action="go-back" aria-label="뒤로 가기">←</button>
        <span class="sub-header-title">${escapeHTML(shop.name)}</span>
      </div>
      <button type="button" class="icon-btn" data-action="go-home" aria-label="홈">🏠</button>
    </header>

    <div class="detail-hero" style="background:${shop.accent}; color:${shop.color};">
      <div class="detail-hero-emoji">${shop.emoji}</div>
      <div class="detail-hero-caption">${escapeHTML(shop.subArea)} · ${escapeHTML(shop.category)}</div>
    </div>

    <section class="detail-summary">
      <h1 class="detail-name">${escapeHTML(shop.name)}</h1>
      <div class="detail-sub">${escapeHTML(shop.subArea)} · ${escapeHTML(shop.category)} · ${escapeHTML(shop.priceInfo)}</div>
      <div class="rating-row" style="margin-top:6px;">
        <span class="star-icon">★</span>
        <span class="star-score">${shop.rating.toFixed(1)}</span>
        <span>리뷰 ${shop.reviewCount.toLocaleString()}</span>
        <span>·</span>
        <span>저장 ${shop.bookmarkCount.toLocaleString()}</span>
      </div>
    </section>

    <div class="tabs-bar" role="tablist">
      <button type="button" role="tab" class="tab-btn ${activeTab === 'home' ? 'is-active' : ''}" data-action="switch-tab" data-id="${shop.id}" data-tab="home">홈</button>
      <button type="button" role="tab" class="tab-btn ${activeTab === 'menu' ? 'is-active' : ''}" data-action="switch-tab" data-id="${shop.id}" data-tab="menu">메뉴</button>
      <button type="button" role="tab" class="tab-btn ${activeTab === 'review' ? 'is-active' : ''}" data-action="switch-tab" data-id="${shop.id}" data-tab="review">리뷰</button>
      ${
        shop.reservationSupported
          ? `<button type="button" role="tab" class="tab-btn tab-reserve ${activeTab === 'reserve' ? 'is-active' : ''}" data-action="switch-tab" data-id="${shop.id}" data-tab="reserve">예약</button>`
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
               shop.reservationSupported
                 ? `<button type="button" class="btn-primary-full" data-action="switch-tab" data-id="${shop.id}" data-tab="reserve">예약하기</button>`
                 : `<button type="button" class="btn-primary-full" disabled>온라인 예약 미지원 (현장 방문/웨이팅)</button>`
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
        <span class="sub-header-title">캐치테이블 로그인</span>
      </div>
    </header>

    <main class="login-page">
      <div class="ct-login-wordmark">CATCH TABLE</div>
      <p class="login-subtitle">레스토랑 예약을 완료하려면 로그인해 주세요.</p>

      <form id="login-form" class="login-card">
        <div class="form-group">
          <label class="form-label" for="login-id">아이디 또는 휴대폰 번호</label>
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

function renderReserveFormView() {
  const { restaurantId, dateISO, partySize, time, seatType } = state.bookingDraft;
  const shop = getRestaurantById(restaurantId);

  if (!shop || !dateISO || !time) {
    return `
      <header class="sub-header">
        <div class="sub-header-left">
          <button type="button" class="back-btn" data-action="go-home">←</button>
          <span class="sub-header-title">예약 정보 입력</span>
        </div>
      </header>
      <div class="empty-state">
        <p>선택된 예약 정보가 없습니다.</p>
        <button type="button" class="btn-primary-sm" data-action="quick-search" data-query="홍대 중식당">홍대 중식당 찾아보기</button>
      </div>
    `;
  }

  const effectiveUser = getEffectiveUser();
  if (!effectiveUser) {
    state.postLoginRoute = '#/reserve/form';
    return renderLoginView();
  }

  return `
    <header class="sub-header">
      <div class="sub-header-left">
        <button type="button" class="back-btn" data-action="open-reserve" data-id="${shop.id}" aria-label="뒤로 가기">←</button>
        <span class="sub-header-title">캐치테이블 예약 신청</span>
      </div>
    </header>

    <main class="detail-body">
      <h2 class="section-title">예약 정보 확인</h2>
      <div class="summary-card">
        <div class="summary-row">
          <span class="summary-key">매장명</span>
          <span class="summary-val">${escapeHTML(shop.name)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">방문 일시</span>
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

      <form id="reserve-confirm-form">
        <h2 class="section-title">방문자 정보</h2>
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
          <label class="form-label" for="booker-phone">휴대폰 번호 *</label>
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
          <label class="form-label" for="booker-memo">매장 요청사항 (선택)</label>
          <textarea
            id="booker-memo"
            name="memo"
            class="form-textarea"
            placeholder="매장에 전달할 요청사항을 입력해 주세요."
          ></textarea>
        </div>

        <div style="margin: 16px 0; padding-top: 12px; border-top: 1px solid var(--border);">
          <label class="checkbox-row">
            <input type="checkbox" id="agree-privacy" name="agreePrivacy" required />
            <span><strong>[필수]</strong> 개인정보 수집 및 매장 제공에 동의합니다.</span>
          </label>
          <label class="checkbox-row">
            <input type="checkbox" id="agree-policy" name="agreePolicy" required />
            <span><strong>[필수]</strong> 노쇼 방지 및 예약 취소 규정을 확인했습니다.</span>
          </label>
        </div>

        ${state.formError ? `<div class="error-text" style="margin-bottom:12px;">${escapeHTML(state.formError)}</div>` : ''}

        <button type="submit" class="btn-primary-full">예약 확정하기</button>
      </form>
    </main>
  `;
}

function renderReserveConfirmView(code) {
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
          <span class="summary-val" style="color:var(--ct-primary-dark);">확정 완료</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">매장명</span>
          <span class="summary-val">${escapeHTML(booking.restaurantName)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">주소</span>
          <span class="summary-val">${escapeHTML(booking.address)}</span>
        </div>
        <div class="summary-row">
          <span class="summary-key">방문 일시</span>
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
        <button type="button" class="btn-secondary-full" data-action="go-home">캐치테이블 홈으로</button>
      </div>
    </main>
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
          <span class="ct-badge ${b.status !== '확정' ? 'is-gray' : ''}">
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
        <span class="sub-header-title">내 예약</span>
      </div>
      ${
        state.user
          ? `<button type="button" style="font-size:12.5px; color:var(--text-muted); font-weight:700;" data-action="logout">로그아웃</button>`
          : `<button type="button" style="font-size:12.5px; color:var(--ct-primary); font-weight:700;" data-action="go-account">로그인</button>`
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
  } else if (route.name === 'shop') {
    app.innerHTML = renderShopDetailView(route.id, route.tab);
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
      const memo = (document.getElementById('booker-memo')?.value || '').trim();
      const agreePrivacy = document.getElementById('agree-privacy')?.checked;
      const agreePolicy = document.getElementById('agree-policy')?.checked;

      if (!name || !phone) {
        state.formError = '예약자 이름과 휴대폰 번호를 입력해 주세요.';
        render();
        return;
      }
      if (!agreePrivacy || !agreePolicy) {
        state.formError = '필수 약관에 모두 동의해 주세요.';
        render();
        return;
      }

      const { restaurantId, dateISO, partySize, time, seatType } = state.bookingDraft;
      const shop = getRestaurantById(restaurantId);
      if (!shop) return;

      const check = checkSlotAvailability(shop, dateISO, partySize, time, state.bookings);
      if (!check.available) {
        state.formError = check.reason || '선택한 시간은 예약할 수 없습니다.';
        render();
        return;
      }

      state.formError = '';
      const rand = Math.floor(1000 + Math.random() * 9000);
      const code = `CT-${dateISO.replace(/-/g, '')}-${rand}`;

      const newBooking = {
        code,
        status: '확정',
        restaurantId: shop.id,
        restaurantName: shop.name,
        address: shop.address,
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

      if (state.user) {
        state.user.name = name;
        state.user.phone = phone;
        saveJSON(STORAGE_KEYS.USER, state.user);
      }

      showToast('예약이 확정되었습니다!');
      navigate(`#/reserve/confirm/${code}`);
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
    case 'open-shop':
      state.detailTab = 'home';
      navigate(`#/shop/${btn.dataset.id}`);
      break;
    case 'open-reserve':
      state.detailTab = 'reserve';
      navigate(`#/shop/${btn.dataset.id}/reserve`);
      break;
    case 'quick-pick-slot': {
      const id = btn.dataset.id;
      const time = btn.dataset.time;
      const shop = getRestaurantById(id);
      if (!shop) break;
      state.bookingDraft = {
        ...state.bookingDraft,
        restaurantId: id,
        time,
        seatType: shop.seatTypes[0] || '홀 테이블',
      };
      saveJSON(STORAGE_KEYS.DRAFT, state.bookingDraft);
      state.detailTab = 'reserve';
      navigate(`#/shop/${id}/reserve`);
      break;
    }
    case 'switch-tab': {
      const id = btn.dataset.id;
      const tab = btn.dataset.tab;
      state.detailTab = tab;
      const nextHash = tab === 'reserve' ? `#/shop/${id}/reserve` : `#/shop/${id}?tab=${tab}`;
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
    case 'select-seat':
      state.bookingDraft.seatType = btn.dataset.seat;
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
      navigate(`#/reserve/confirm/${btn.dataset.code}`);
      break;
    case 'cancel-booking': {
      const target = state.bookings.find((b) => b.code === btn.dataset.code);
      if (target) {
        target.status = '취소';
        saveJSON(STORAGE_KEYS.BOOKINGS, state.bookings);
        showToast('예약이 취소되었습니다.');
        render();
      }
      break;
    }
    default:
      break;
  }
});

window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', render);
