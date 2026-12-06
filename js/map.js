// Interactive stylized Hongdae Naver Map SVG renderer

export function renderHongdaeMap({ restaurants = [], selectedId = null, zoom = 1, compact = false }) {
  const scale = zoom;
  const pinsMarkup = restaurants
    .filter((r) => r.area === '홍대' || restaurants.length <= 2)
    .map((r) => {
      const isSelected = r.id === selectedId;
      const x = r.mapPos.x;
      const y = r.mapPos.y;
      return `
        <button
          type="button"
          class="map-pin ${isSelected ? 'is-selected' : ''} ${r.reservationSupported ? 'has-booking' : ''}"
          style="left: ${(x / 400) * 100}%; top: ${(y / 280) * 100}%;"
          data-action="select-pin"
          data-id="${r.id}"
          aria-label="${r.name} 지도 핀"
        >
          <span class="map-pin-bubble">
            ${r.reservationSupported ? '<span class="pin-book-dot" title="네이버 예약">예</span>' : ''}
            <span class="pin-name">${r.name.replace(' 홍대입구역점', '').replace(' 본점', '')}</span>
          </span>
          <span class="map-pin-tail"></span>
        </button>
      `;
    })
    .join('');

  return `
    <div class="map-canvas ${compact ? 'is-compact' : ''}" aria-label="홍대입구 주변 지도">
      <div class="map-viewport" style="transform: scale(${scale});">
        <svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMid slice" class="map-svg" aria-hidden="true">
          <!-- Base land -->
          <rect width="400" height="280" fill="#F2F1EA" />
          <!-- Park: Gyeongui Line Forest Park -->
          <path d="M 190 155 Q 250 110 345 42 L 360 54 Q 262 124 202 168 Z" fill="#CFEBC7" />
          <path d="M 65 245 Q 110 210 155 180 L 165 190 Q 120 220 75 255 Z" fill="#D5EED0" />
          <!-- Hongik Univ campus -->
          <rect x="265" y="210" width="95" height="60" rx="8" fill="#E6ECD8" />

          <!-- Secondary roads -->
          <g stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round">
            <path d="M 60 65 L 360 65" />
            <path d="M 90 110 L 350 110" />
            <path d="M 140 40 L 140 250" />
            <path d="M 240 40 L 240 260" />
            <path d="M 300 40 L 300 240" />
            <path d="M 110 210 L 290 210" />
          </g>

          <!-- Main arterial roads: Yanghwa-ro & Donggyo-ro -->
          <g stroke="#FDE293" stroke-width="10" fill="none" stroke-linecap="round">
            <path d="M 15 245 L 210 160 L 390 140" />
            <path d="M 185 15 L 210 160 L 245 275" />
          </g>
          <g stroke="#FFFDF5" stroke-width="2" stroke-dasharray="6 5" fill="none">
            <path d="M 15 245 L 210 160 L 390 140" />
          </g>

          <!-- Subway Line 2 -->
          <path d="M 15 245 L 210 160 L 390 140" stroke="#00A84D" stroke-width="2.5" stroke-opacity="0.45" fill="none" />

          <!-- District labels -->
          <text x="278" y="82" class="map-district">연남동</text>
          <text x="95" y="165" class="map-district">서교동</text>
          <text x="225" y="182" class="map-district">동교동</text>
          <text x="292" y="242" class="map-landmark">홍익대학교</text>
          <text x="258" y="96" class="map-park-label">경의선숲길</text>

          <!-- Hongdae Station Marker -->
          <g transform="translate(206, 158)">
            <circle r="10" fill="#00A84D" stroke="#FFFFFF" stroke-width="2.5" />
            <text y="3.5" text-anchor="middle" fill="#FFFFFF" font-size="9" font-weight="700">2</text>
            <rect x="-32" y="13" width="64" height="17" rx="8.5" fill="#FFFFFF" stroke="#00A84D" stroke-width="1.2" />
            <text y="24.5" text-anchor="middle" fill="#111827" font-size="9.5" font-weight="700">홍대입구역</text>
          </g>

          <!-- Current Location Blue Dot -->
          <g transform="translate(192, 168)">
            <circle r="11" fill="#1A73E8" fill-opacity="0.18" />
            <circle r="5" fill="#1A73E8" stroke="#FFFFFF" stroke-width="2" />
          </g>
        </svg>
        <div class="map-pins-layer">
          ${pinsMarkup}
        </div>
      </div>

      <!-- Map Controls -->
      <div class="map-controls">
        <button type="button" class="map-ctrl-btn" data-action="zoom-in" aria-label="지도 확대">+</button>
        <button type="button" class="map-ctrl-btn" data-action="zoom-out" aria-label="지도 축소">−</button>
        <button type="button" class="map-ctrl-btn map-gps-btn" data-action="reset-map" aria-label="현재 위치로 이동">◎</button>
      </div>
    </div>
  `;
}
