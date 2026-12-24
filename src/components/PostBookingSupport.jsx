import React, { useState } from 'react';
import {
  Search, X, Mail, Phone, MapPin, ShieldCheck, CheckCircle, AlertCircle,
  MessageCircle, Calendar, CreditCard, Globe
} from 'lucide-react';

const BOOKINGS_STORE_KEY = 'joi_bookings_store';

const SEED_BOOKING = {
  code: 'JOI888666',
  status: 'confirmed',
  paymentStatus: 'paid',
  paymentLabel: 'VNPay QR / Ví điện tử',
  cancellable: true,
  cancelPolicy: 'Miễn phí hủy trước 24h',
  guestName: 'Nguyễn Minh Anh',
  guestEmail: 'demo@joihospitality.vn',
  guestPhone: '0763461843',
  hotelName: 'Joi Boutique — Bãi Trước',
  areaLabel: 'Bãi Trước, TP. Vũng Tàu',
  roomSummary: '1× Phòng Deluxe Hướng Biển (Giá Linh Hoạt)',
  checkinText: '23 Thg 12, 2026',
  checkoutText: '25 Thg 12, 2026',
  nights: 2,
  total: '5.200.000',
  addons: ['Đưa đón sân bay / Xe Limousine (1 lượt)']
};

function readBookingsStore() {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const hasSeed = list.some((b) => b.code === SEED_BOOKING.code);
    return hasSeed ? list : [SEED_BOOKING, ...list];
  } catch {
    return [SEED_BOOKING];
  }
}

export function saveBookingRecord(record) {
  try {
    const list = readBookingsStore().filter((b) => b.code !== record.code);
    localStorage.setItem(BOOKINGS_STORE_KEY, JSON.stringify([record, ...list]));
  } catch {
    // Ignore storage errors
  }
}

export function findBookingRecord(bookingCode, contact) {
  const normCode = String(bookingCode || '').trim().toUpperCase();
  const normEmail = String(contact || '').trim().toLowerCase();
  const normPhone = String(contact || '').replace(/[\s.-]/g, '');
  if (!normCode || !normEmail) return null;
  const list = readBookingsStore();
  return (
    list.find((b) => {
      const bCode = String(b.code || '').trim().toUpperCase();
      const bEmail = String(b.guestEmail || '').trim().toLowerCase();
      const bPhone = String(b.guestPhone || '').replace(/[\s.-]/g, '');
      return (
        bCode === normCode &&
        (bEmail === normEmail ||
          (normPhone && bPhone && (bPhone.endsWith(normPhone) || normPhone.endsWith(bPhone))))
      );
    }) || null
  );
}

export function cancelBookingRecord(bookingCode) {
  try {
    const list = readBookingsStore().map((b) =>
      b.code === bookingCode ? { ...b, status: 'cancelled' } : b
    );
    localStorage.setItem(BOOKINGS_STORE_KEY, JSON.stringify(list));
    return list.find((b) => b.code === bookingCode) || null;
  } catch {
    return null;
  }
}

export function EmailTemplateModal({ booking, close, defaultLang = 'vi' }) {
  const [lang, setLang] = useState(defaultLang === 'en' ? 'en' : 'vi');
  const isVi = lang === 'vi';
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${booking.hotelName} ${booking.areaLabel} Vung Tau`
  )}`;

  return (
    <div className="beSupportOverlay" onClick={close}>
      <div className="beSupportModal emailPreviewModal" onClick={(e) => e.stopPropagation()}>
        <div className="beSupportModalHead">
          <div>
            <span className="eyebrow">EMAIL TRANSACTIONAL PREVIEW</span>
            <h3>{isVi ? 'Email xác nhận đặt phòng' : 'Booking Confirmation Email'}</h3>
          </div>
          <div className="emailLangSwitch">
            <Globe />
            <button type="button" className={lang === 'vi' ? 'on' : ''} onClick={() => setLang('vi')}>
              VI
            </button>
            <button type="button" className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>
              EN
            </button>
            <button type="button" className="beCloseBtn" onClick={close} aria-label="Đóng">
              <X />
            </button>
          </div>
        </div>

        <div className="emailSheet">
          <div className="emailBanner">
            <img src="/assets/images/joi-logo.png" alt="Joi Hospitality" />
            <span>{isVi ? 'XÁC NHẬN ĐẶT PHÒNG' : 'BOOKING CONFIRMATION'}</span>
          </div>

          <div className="emailBody">
            <p className="emailGreeting">
              {isVi ? `Xin chào ${booking.guestName},` : `Dear ${booking.guestName},`}
            </p>
            <p>
              {isVi
                ? 'Cảm ơn bạn đã lựa chọn Joi Hospitality. Đặt phòng của bạn đã được hệ thống PMS xác nhận với thông tin chi tiết dưới đây:'
                : 'Thank you for choosing Joi Hospitality. Your reservation has been confirmed by our PMS with the details below:'}
            </p>

            <div className="emailRefBox">
              <span>{isVi ? 'MÃ ĐẶT PHÒNG' : 'BOOKING REFERENCE'}</span>
              <strong>{booking.code}</strong>
              <em>
                {booking.status === 'cancelled'
                  ? isVi ? 'Đã hủy' : 'Cancelled'
                  : booking.status === 'pending'
                    ? 'Booking Pending Confirmation'
                    : isVi ? 'Đã xác nhận (Confirmed)' : 'Confirmed'}
              </em>
            </div>

            <div className="emailGrid">
              <div>
                <small>{isVi ? 'Cơ sở lưu trú' : 'Property'}</small>
                <b>{booking.hotelName}</b>
                <span>{booking.areaLabel}</span>
              </div>
              <div>
                <small>{isVi ? 'Nhận / Trả phòng' : 'Check-in / Check-out'}</small>
                <b>{booking.checkinText} → {booking.checkoutText}</b>
                <span>{booking.nights} {isVi ? 'đêm' : 'nights'}</span>
              </div>
              <div>
                <small>{isVi ? 'Chi tiết phòng' : 'Room & Rate'}</small>
                <b>{booking.roomSummary}</b>
                <span>
                  {isVi
                    ? booking.cancelPolicy
                    : booking.cancellable
                      ? 'Flexible cancellation up to 24h before check-in'
                      : 'Non-refundable rate'}
                </span>
              </div>
              <div>
                <small>{isVi ? 'Tổng thanh toán' : 'Total Amount'}</small>
                <b>{booking.total} VNĐ</b>
                <span>
                  {isVi
                    ? booking.paymentLabel
                    : booking.paymentStatus === 'pay_at_property'
                      ? 'Pay at Property'
                      : 'Paid Online'}
                </span>
              </div>
            </div>

            <div className="emailRules">
              <strong>{isVi ? 'Hướng dẫn trước ngày đến:' : 'Pre-arrival Instructions:'}</strong>
              <ul>
                <li>
                  {isVi
                    ? 'Giờ nhận phòng tiêu chuẩn: từ 14:00 · Trả phòng: trước 12:00.'
                    : 'Standard check-in: from 14:00 · Check-out: before 12:00.'}
                </li>
                <li>
                  {isVi
                    ? 'Vui lòng mang theo CCCD/Hộ chiếu bản gốc khi làm thủ tục nhận phòng.'
                    : 'Please present a valid ID or Passport upon check-in.'}
                </li>
              </ul>
            </div>

            <div className="emailCtaRow">
              <a href={mapsUrl} target="_blank" rel="noreferrer" className="emailBtn primary">
                <MapPin /> {isVi ? 'Mở Google Maps' : 'Open Google Maps'}
              </a>
              <a href="https://zalo.me/0763461843" target="_blank" rel="noreferrer" className="emailBtn">
                <MessageCircle /> Zalo OA 24/7
              </a>
              <a href="tel:0763461843" className="emailBtn">
                <Phone /> Hotline 076 346 1843
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ManageBookingModal({ close, initialCode = '' }) {
  const [codeInput, setCodeInput] = useState(initialCode);
  const [contactInput, setContactInput] = useState('');
  const [found, setFound] = useState(null);
  const [searched, setSearched] = useState(false);
  const [emailPreview, setEmailPreview] = useState(false);

  const handleLookup = (e) => {
    e.preventDefault();
    setSearched(true);
    setFound(findBookingRecord(codeInput, contactInput));
  };

  const fillDemo = () => {
    setCodeInput(SEED_BOOKING.code);
    setContactInput(SEED_BOOKING.guestEmail);
    setSearched(true);
    setFound(findBookingRecord(SEED_BOOKING.code, SEED_BOOKING.guestEmail));
  };

  const handleCancelBooking = () => {
    if (!found || !found.cancellable || found.status === 'cancelled') return;
    const updated = cancelBookingRecord(found.code);
    if (updated) setFound(updated);
  };

  return (
    <>
      <div className="beSupportOverlay" onClick={close}>
        <div className="beSupportModal manageBookingModal" onClick={(e) => e.stopPropagation()}>
          <div className="beSupportModalHead">
            <div>
              <span className="eyebrow">MANAGE BOOKING · PMS REAL-TIME</span>
              <h3>Tra cứu &amp; Quản lý đặt phòng</h3>
            </div>
            <button type="button" className="beCloseBtn" onClick={close} aria-label="Đóng">
              <X />
            </button>
          </div>

          <form className="manageLookupForm" onSubmit={handleLookup}>
            <input
              type="text"
              required
              placeholder="Mã đặt phòng (VD: JOI888666)"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
            />
            <input
              type="text"
              required
              placeholder="Email hoặc SĐT đã đặt"
              value={contactInput}
              onChange={(e) => setContactInput(e.target.value)}
            />
            <button type="submit" className="lookupSubmitBtn">
              <Search /> Tra cứu
            </button>
          </form>

          <div className="lookupDemoRow">
            <span>Chưa có mã?</span>
            <button type="button" onClick={fillDemo}>
              Thử tra cứu mã mẫu ({SEED_BOOKING.code})
            </button>
          </div>

          {searched && !found && (
            <div className="lookupEmpty">
              <AlertCircle />
              <span>Không tìm thấy đặt phòng khớp với mã và Email/SĐT vừa nhập.</span>
            </div>
          )}

          {found && (
            <div className="lookupResultCard">
              <div className="lookupResultTop">
                <div>
                  <small>MÃ ĐẶT PHÒNG</small>
                  <strong>{found.code}</strong>
                </div>
                <span
                  className={`lookupStatus ${
                    found.status === 'cancelled'
                      ? 'cancelled'
                      : found.status === 'pending'
                        ? 'pending'
                        : 'confirmed'
                  }`}
                >
                  <CheckCircle />
                  {found.status === 'cancelled'
                    ? 'Đã hủy'
                    : found.status === 'pending'
                      ? 'Pending Confirmation'
                      : 'Confirmed'}
                </span>
              </div>

              <div className="lookupDetails">
                <div>
                  <Calendar />
                  <span>
                    <b>{found.hotelName}</b> · {found.checkinText} → {found.checkoutText} ({found.nights} đêm)
                  </span>
                </div>
                <div>
                  <CreditCard />
                  <span>
                    {found.roomSummary} · <b>{found.total} VNĐ</b> ({found.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Thanh toán tại cơ sở'} · {found.paymentLabel})
                  </span>
                </div>
                <div>
                  <ShieldCheck />
                  <span>Điều kiện hoàn hủy: <b>{found.cancelPolicy}</b></span>
                </div>
              </div>

              <div className="lookupActions">
                <button type="button" className="lookupSecBtn" onClick={() => setEmailPreview(true)}>
                  <Mail /> Xem Email xác nhận (VI/EN)
                </button>
                <a
                  className="lookupSecBtn"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${found.hotelName} ${found.areaLabel} Vung Tau`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MapPin /> Chỉ đường Maps
                </a>
                {found.status !== 'cancelled' && (
                  <button
                    type="button"
                    className={`lookupCancelBtn${!found.cancellable ? ' disabled' : ''}`}
                    disabled={!found.cancellable}
                    onClick={handleCancelBooking}
                    title={found.cancellable ? 'Hủy đặt phòng' : 'Gói không hoàn hủy'}
                  >
                    {found.cancellable ? 'Hủy đặt phòng' : 'Không hỗ trợ hủy'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      {emailPreview && found && (
        <EmailTemplateModal booking={found} close={() => setEmailPreview(false)} />
      )}
    </>
  );
}

export function FloatingSupportWidget() {
  const [open, setOpen] = useState(false);
  return (
    <div className="beFloatingSupport">
      {open && (
        <div className="beSupportPopover">
          <a href="https://zalo.me/0763461843" target="_blank" rel="noreferrer" className="beSupLink zalo">
            <MessageCircle />
            <div>
              <strong>Zalo OA JOI 24/7</strong>
              <small>Phản hồi trong 2 phút</small>
            </div>
          </a>
          <a href="tel:0763461843" className="beSupLink hotline">
            <Phone />
            <div>
              <strong>Hotline 076 346 1843</strong>
              <small>Hỗ trợ nhận phòng 24/7</small>
            </div>
          </a>
        </div>
      )}
      <button
        type="button"
        className={`beSupportFab${open ? ' open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-label="Hỗ trợ CSKH 24/7"
      >
        {open ? <X /> : <MessageCircle />}
        <span>CSKH 24/7</span>
      </button>
    </div>
  );
}
