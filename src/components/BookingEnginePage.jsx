import { useMemo, useState } from 'react';
import {
  DEST_CATEGORIES,
  DESTINATION_LISTINGS,
  I18N
} from '../data/joiData';
import DateRangeCalendar from './DateRangeCalendar';

const formatDisplayDate = (iso) => {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

export default function BookingEnginePage({
  lang,
  initialSearch,
  onBackHome
}) {
  const t = I18N[lang];
  const [destination, setDestination] = useState(initialSearch.destination || 'all');
  const [checkin, setCheckin] = useState(initialSearch.checkin);
  const [checkout, setCheckout] = useState(initialSearch.checkout);
  const [rooms, setRooms] = useState(initialSearch.rooms || 1);
  const [totalGuests, setTotalGuests] = useState(initialSearch.totalGuests || 2);
  const [category, setCategory] = useState(initialSearch.category || 'all');
  const [calendarOpen, setCalendarOpen] = useState(false);

  const [selectedRoom, setSelectedRoom] = useState(null);
  const [guestForm, setGuestForm] = useState({ name: '', phone: '', email: '', note: '' });
  const [bookingCode, setBookingCode] = useState(null);

  const nights = useMemo(() => {
    const start = new Date(checkin);
    const end = new Date(checkout);
    return Math.max(1, Math.round((end - start) / 86400000));
  }, [checkin, checkout]);

  const filteredRooms = useMemo(() => {
    const guestsPerRoom = Math.ceil(totalGuests / Math.max(1, rooms));
    return DESTINATION_LISTINGS.filter((item) => {
      const matchDest =
        destination === 'all' ||
        item.area === destination ||
        item.city === destination;
      const matchCat = category === 'all' || item.category === category;
      const matchCap = item.maxGuests >= guestsPerRoom;
      return matchDest && matchCat && matchCap;
    });
  }, [destination, category, totalGuests, rooms]);

  const activeRoom = selectedRoom || filteredRooms[0] || null;
  const totalAmount = activeRoom ? activeRoom.priceValue * nights * rooms : 0;

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    const randomCode = `JOI-${Math.floor(100000 + Math.random() * 900000)}`;
    setBookingCode(randomCode);
  };

  return (
    <div className="be-page">
      {/* Top Booking Engine Header */}
      <div className="be-topbar">
        <div className="container be-topbar-inner">
          <button type="button" className="be-back-btn" onClick={onBackHome}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            <span>{lang === 'vi' ? 'Quay lại trang chủ' : 'Back to Home'}</span>
          </button>

          <div className="be-brand-badge">JOI BOOKING ENGINE</div>
        </div>
      </div>

      {/* Search Bar Strip */}
      <div className="be-search-strip">
        <div className="container">
          <div className="be-search-grid">
            <div className="be-search-item">
              <label htmlFor="beDest">{t.book_dest_label}</label>
              <select
                id="beDest"
                value={destination}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setSelectedRoom(null);
                }}
              >
                <option value="all">{t.dest_all}</option>
                <option value="bai-truoc">{t.dest_baitruoc}</option>
                <option value="trung-tam">{t.dest_trungtam}</option>
                <option value="bai-sau">{t.dest_baisau}</option>
                <option value="hcm">{t.dest_hcm}</option>
                <option value="da-lat">{t.dest_dalat}</option>
              </select>
            </div>

            <div className="be-search-item be-date-item">
              <label>{t.book_dates_label}</label>
              <button
                type="button"
                className="be-date-btn"
                onClick={() => setCalendarOpen((prev) => !prev)}
              >
                <span>{formatDisplayDate(checkin)} – {formatDisplayDate(checkout)}</span>
                <span className="be-night-pill">{nights} {t.cal_nights}</span>
              </button>
              {calendarOpen && (
                <DateRangeCalendar
                  lang={lang}
                  checkin={checkin}
                  checkout={checkout}
                  onSelectRange={(start, end) => {
                    setCheckin(start);
                    setCheckout(end);
                  }}
                  onClose={() => setCalendarOpen(false)}
                />
              )}
            </div>

            <div className="be-search-item">
              <label htmlFor="beGuests">{t.book_guests_label}</label>
              <div className="be-guest-controls">
                <select
                  id="beGuests"
                  value={totalGuests}
                  onChange={(e) => setTotalGuests(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {t.guest_word}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Rooms"
                  value={rooms}
                  onChange={(e) => setRooms(Number(e.target.value))}
                >
                  {[1, 2, 3, 4].map((r) => (
                    <option key={r} value={r}>
                      {r} {t.room_word}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Concept Filter Pills */}
          <div className="be-cat-pills">
            {DEST_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`be-cat-pill${category === cat.id ? ' active' : ''}`}
                onClick={() => {
                  setCategory(cat.id);
                  setSelectedRoom(null);
                }}
              >
                {cat.label[lang]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content: Room List + Checkout Summary */}
      <div className="container be-main-grid">
        <div className="be-rooms-col">
          <div className="be-results-count">
            {lang === 'vi'
              ? `Tìm thấy ${filteredRooms.length} hạng phòng phù hợp`
              : `${filteredRooms.length} matching suites found`}
          </div>

          {filteredRooms.length === 0 ? (
            <div className="dest-empty">{t.dest_empty}</div>
          ) : (
            <div className="be-room-list">
              {filteredRooms.map((item) => {
                const isChosen = activeRoom?.id === item.id;
                const itemTotal = (item.priceValue * nights * rooms).toLocaleString('vi-VN');
                return (
                  <article
                    className={`be-room-card${isChosen ? ' selected' : ''}`}
                    key={item.id}
                  >
                    <div className="be-room-media">
                      <img src={item.img} alt={item.name} />
                    </div>

                    <div className="be-room-info">
                      <span className="be-room-tier">{item.roomType[lang]}</span>
                      <h2 className="be-room-name">{item.name}</h2>
                      <p className="be-room-loc">{item.areaLabel[lang]} &bull; {lang === 'vi' ? `Tối đa ${item.maxGuests} khách/phòng` : `Max ${item.maxGuests} guests/room`}</p>
                      <p className="be-room-desc">{item.desc[lang]}</p>
                      <div className="be-amenities">
                        <span>Wi-Fi</span>
                        <span>Smart TV</span>
                        <span>{lang === 'vi' ? 'Đỗ xe miễn phí' : 'Free Parking'}</span>
                      </div>
                    </div>

                    <div className="be-room-pricing">
                      <div className="be-nightly">{item.price} / {lang === 'vi' ? 'đêm' : 'night'}</div>
                      <div className="be-total-price">{itemTotal}đ</div>
                      <div className="be-total-note">
                        {nights} {t.cal_nights} &bull; {rooms} {t.room_word}
                      </div>
                      <button
                        type="button"
                        className={`be-select-btn${isChosen ? ' active' : ''}`}
                        onClick={() => {
                          setSelectedRoom(item);
                          setBookingCode(null);
                        }}
                      >
                        {isChosen
                          ? (lang === 'vi' ? 'Đang chọn ✓' : 'Selected ✓')
                          : (lang === 'vi' ? 'Chọn phòng' : 'Select Room')}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Sticky Booking Summary & Guest Form */}
        <aside className="be-summary-col">
          <div className="be-summary-card">
            {bookingCode ? (
              <div className="be-confirmed">
                <div className="corp-success-icon">✓</div>
                <h3>{lang === 'vi' ? 'Đặt phòng thành công!' : 'Booking Confirmed!'}</h3>
                <p className="be-code">
                  {lang === 'vi' ? 'Mã đặt phòng:' : 'Reservation ID:'} <strong>{bookingCode}</strong>
                </p>
                <p className="be-confirm-note">
                  {activeRoom?.name} ({formatDisplayDate(checkin)} → {formatDisplayDate(checkout)})
                </p>
                <button type="button" className="be-confirm-btn" onClick={onBackHome}>
                  {lang === 'vi' ? 'Về trang chủ' : 'Back to Home'}
                </button>
              </div>
            ) : (
              <>
                <h3 className="be-summary-title">
                  {lang === 'vi' ? 'Chi tiết đặt phòng' : 'Booking Summary'}
                </h3>

                {activeRoom ? (
                  <>
                    <div className="be-summary-room">
                      <strong>{activeRoom.name}</strong>
                      <span>{activeRoom.roomType[lang]}</span>
                    </div>

                    <div className="be-summary-rows">
                      <div>
                        <span>{t.book_dates_label}</span>
                        <strong>{formatDisplayDate(checkin)} – {formatDisplayDate(checkout)}</strong>
                      </div>
                      <div>
                        <span>{t.book_guests_label}</span>
                        <strong>{totalGuests} {t.guest_word}, {rooms} {t.room_word}</strong>
                      </div>
                      <div className="be-summary-total">
                        <span>{lang === 'vi' ? 'Tổng thanh toán' : 'Total'}</span>
                        <strong>{totalAmount.toLocaleString('vi-VN')}đ</strong>
                      </div>
                    </div>

                    <form className="be-checkout-form" onSubmit={handleConfirmBooking}>
                      <input
                        type="text"
                        required
                        placeholder={lang === 'vi' ? 'Họ và tên khách *' : 'Full Name *'}
                        value={guestForm.name}
                        onChange={(e) => setGuestForm({ ...guestForm, name: e.target.value })}
                      />
                      <input
                        type="tel"
                        required
                        placeholder={lang === 'vi' ? 'Số điện thoại *' : 'Phone Number *'}
                        value={guestForm.phone}
                        onChange={(e) => setGuestForm({ ...guestForm, phone: e.target.value })}
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email *"
                        value={guestForm.email}
                        onChange={(e) => setGuestForm({ ...guestForm, email: e.target.value })}
                      />
                      <button type="submit" className="be-confirm-btn">
                        {lang === 'vi' ? 'XÁC NHẬN ĐẶT PHÒNG' : 'CONFIRM BOOKING'}
                      </button>
                    </form>
                  </>
                ) : (
                  <p className="be-confirm-note">{t.dest_empty}</p>
                )}
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
