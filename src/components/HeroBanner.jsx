import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BANNER_SLIDES, I18N } from '../data/joiData';
import DateRangeCalendar, { getNightlyPrice, toISO } from './DateRangeCalendar';
import { loadSearchState, saveSearchState, syncChildAges } from '../utils/searchState';

const formatCompactPrice = (amount) => {
  const millions = amount / 1000000;
  return `${millions.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}tr`;
};

const formatDisplayDate = (iso) => {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

const formatShortDate = (iso) => {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
};

const parseLocalISO = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const formatReadableDate = (iso, lang) => {
  const dt = parseLocalISO(iso);
  if (lang === 'vi') {
    const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    return `${days[dt.getDay()]}, ${dt.getDate()} Thg ${dt.getMonth() + 1}`;
  }
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

function buildMonthGrid(year, month, today) {
  const firstDay = new Date(year, month, 1);
  const totalDays = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) {
    const dateObj = new Date(year, month, d);
    cells.push({
      day: d,
      iso: toISO(dateObj),
      dateObj,
      isPast: dateObj < today,
      price: getNightlyPrice(dateObj)
    });
  }
  return cells;
}

export default function HeroBanner({ lang, onSearch }) {
  const t = I18N[lang];
  const [currentSlide, setCurrentSlide] = useState(0);

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const defaultOut = new Date(today);
  defaultOut.setDate(today.getDate() + 3);

  const [savedSearch] = useState(() => loadSearchState());
  const [destination, setDestination] = useState(savedSearch.destination || 'all');
  const [checkin, setCheckin] = useState(savedSearch.checkin || toISO(tomorrow));
  const [checkout, setCheckout] = useState(savedSearch.checkout || toISO(defaultOut));
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [guestOpen, setGuestOpen] = useState(false);
  const [guests, setGuests] = useState({
    adults: savedSearch.adults || 2,
    children: savedSearch.children || 0,
    rooms: savedSearch.rooms || 1
  });
  const [childAges, setChildAges] = useState(savedSearch.childAges || []);
  const [promoCode, setPromoCode] = useState(savedSearch.promoCode || '');
  const [docked, setDocked] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [mobileCalOpen, setMobileCalOpen] = useState(false);
  const [mobilePickingEnd, setMobilePickingEnd] = useState(false);
  const [mobileGuestOpen, setMobileGuestOpen] = useState(false);
  const guestRef = useRef(null);
  const dateRef = useRef(null);
  const slotRef = useRef(null);

  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const mobileMonths = [0, 1, 2].map((offset) => {
    const d = new Date(today.getFullYear(), today.getMonth() + offset, 1);
    return {
      year: d.getFullYear(),
      month: d.getMonth(),
      label:
        lang === 'vi'
          ? `Tháng ${d.getMonth() + 1} ${d.getFullYear()}`
          : d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      cells: buildMonthGrid(d.getFullYear(), d.getMonth(), todayStart)
    };
  });
  const mobileNights = Math.max(
    1,
    Math.round((parseLocalISO(checkout) - parseLocalISO(checkin)) / 86400000)
  );

  const destLabels = {
    all: t.dest_all,
    'bai-truoc': t.dest_baitruoc,
    'trung-tam': t.dest_trungtam,
    'bai-sau': t.dest_baisau,
    hcm: t.dest_hcm,
    'da-lat': t.dest_dalat
  };

  useEffect(() => {
    const onScroll = () => {
      if (window.innerWidth < 960 && slotRef.current) {
        setDocked(slotRef.current.getBoundingClientRect().top <= 14);
      } else {
        setDocked(window.scrollY > 540);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (guestRef.current && !guestRef.current.contains(e.target)) {
        setGuestOpen(false);
      }
      if (dateRef.current && !dateRef.current.contains(e.target)) {
        setCalendarOpen(false);
      }
    };
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, []);

  useEffect(() => {
    saveSearchState({
      destination,
      checkin,
      checkout,
      adults: guests.adults,
      children: guests.children,
      childAges,
      rooms: guests.rooms,
      promoCode
    });
  }, [destination, checkin, checkout, guests, childAges, promoCode]);

  const updateGuest = (key, delta, min = key === 'children' ? 0 : 1, max = key === 'rooms' ? 5 : 10) => {
    setGuests((prev) => {
      const nextVal = Math.min(max, Math.max(min, prev[key] + delta));
      if (key === 'children') {
        setChildAges((ages) => syncChildAges(ages, nextVal));
      }
      return { ...prev, [key]: nextVal };
    });
  };

  const totalGuests = guests.adults + guests.children;
  const guestSummary = `${totalGuests} ${t.guest_word}, ${guests.rooms} ${t.room_word}`;
  const [titleLine1, titleLine2] = BANNER_SLIDES[currentSlide].title[lang];

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({
      destination,
      checkin,
      checkout,
      totalGuests,
      adults: guests.adults,
      children: guests.children,
      childAges,
      rooms: guests.rooms,
      promoCode: promoCode.trim().toUpperCase(),
      guestSummary
    });
  };

  return (
    <section className="hero-banner" id="banner" aria-label="Joi Hospitality Banner">
      <div className="hero-slides">
        {BANNER_SLIDES.map((slide, index) => (
          <div
            key={slide.image}
            className={`hero-slide${index === currentSlide ? ' active' : ''}`}
            style={{ backgroundImage: `url('${slide.image}')` }}
          />
        ))}
      </div>
      <div className="hero-overlay" />

      <button
        type="button"
        className="hero-arrow prev"
        onClick={() => setCurrentSlide((prev) => (prev - 1 + BANNER_SLIDES.length) % BANNER_SLIDES.length)}
        aria-label="Slide trước"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button
        type="button"
        className="hero-arrow next"
        onClick={() => setCurrentSlide((prev) => (prev + 1) % BANNER_SLIDES.length)}
        aria-label="Slide tiếp theo"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      <div className="hero-center">
        <div className="hero-copy">
          <span className="hero-eyebrow">{t.hero_eyebrow}</span>
          <h1 className="hero-title">
            <span className="serif-italic">{titleLine1}</span> <span>{titleLine2}</span>
          </h1>
        </div>

        <div ref={slotRef} className={`booking-bar-slot${docked ? ' is-docked' : ''}`}>
          <button
            type="button"
            className="mobile-booking-pill"
            onClick={() => {
              setMobileSheetOpen(true);
              setMobileCalOpen(false);
            }}
          >
            <span className="mobile-pill-left">
              <svg className="field-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span className="mobile-pill-text">
                <strong>{destLabels[destination] || t.dest_all}</strong>
                <span>{formatShortDate(checkin)} – {formatShortDate(checkout)}</span>
              </span>
            </span>
            <span className="mobile-pill-cta">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <span>{t.book_cta}</span>
            </span>
          </button>

          <form className="booking-bar" id="booking-bar" onSubmit={handleSubmit} autoComplete="off">
          <div className="booking-field">
            <label htmlFor="destinationSelect" className="field-label">{t.book_dest_label}</label>
            <div className="field-input-wrap">
              <svg className="field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <select
                id="destinationSelect"
                className="field-control"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              >
                <option value="all">{t.dest_all}</option>
                <option value="bai-truoc">{t.dest_baitruoc}</option>
                <option value="trung-tam">{t.dest_trungtam}</option>
                <option value="bai-sau">{t.dest_baisau}</option>
                <option value="hcm">{t.dest_hcm}</option>
                <option value="da-lat">{t.dest_dalat}</option>
              </select>
            </div>
          </div>

          <div className="booking-divider" />

          <div className="booking-field booking-dates" ref={dateRef}>
            <span className="field-label">{t.book_dates_label}</span>
            <button
              type="button"
              className="date-trigger"
              aria-expanded={calendarOpen}
              onClick={() => {
                setCalendarOpen((prev) => !prev);
                setGuestOpen(false);
              }}
            >
              <svg className="field-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              <span>{formatDisplayDate(checkin)}</span>
              <span className="date-sep">–</span>
              <span>{formatDisplayDate(checkout)}</span>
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

          <div className="booking-divider" />

          <div className="booking-field booking-guests" ref={guestRef}>
            <span className="field-label">{t.book_guests_label}</span>
            <button
              type="button"
              className="guest-trigger"
              aria-expanded={guestOpen}
              onClick={() => {
                setGuestOpen((prev) => !prev);
                setCalendarOpen(false);
              }}
            >
              <svg className="field-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <span>{guestSummary}</span>
              <svg className="chevron-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            <div className={`guest-popover${guestOpen ? ' open' : ''}`}>
              <div className="guest-row">
                <div>
                  <div className="guest-type">{t.guest_adults}</div>
                  <div className="guest-hint">{t.guest_adults_hint}</div>
                </div>
                <div className="stepper">
                  <button type="button" className="step-btn" onClick={() => updateGuest('adults', -1, 1, 10)}>−</button>
                  <span>{guests.adults}</span>
                  <button type="button" className="step-btn" onClick={() => updateGuest('adults', 1, 1, 10)}>+</button>
                </div>
              </div>
              <div className="guest-row">
                <div>
                  <div className="guest-type">{t.guest_children}</div>
                  <div className="guest-hint">{t.guest_children_hint}</div>
                </div>
                <div className="stepper">
                  <button type="button" className="step-btn" onClick={() => updateGuest('children', -1, 0, 6)}>−</button>
                  <span>{guests.children}</span>
                  <button type="button" className="step-btn" onClick={() => updateGuest('children', 1, 0, 6)}>+</button>
                </div>
              </div>
              <div className="guest-row">
                <div>
                  <div className="guest-type">{t.guest_rooms}</div>
                  <div className="guest-hint">{t.guest_rooms_hint}</div>
                </div>
                <div className="stepper">
                  <button type="button" className="step-btn" onClick={() => updateGuest('rooms', -1, 1, 5)}>−</button>
                  <span>{guests.rooms}</span>
                  <button type="button" className="step-btn" onClick={() => updateGuest('rooms', 1, 1, 5)}>+</button>
                </div>
              </div>
              {guests.children > 0 && (
                <div className="child-ages-box">
                  <div className="child-ages-title">
                    {lang === 'vi' ? 'Độ tuổi trẻ em (tính phụ thu chính xác)' : 'Children ages (for accurate surcharge)'}
                  </div>
                  <div className="child-ages-grid">
                    {childAges.map((age, idx) => (
                      <label key={idx} className="child-age-item">
                        <span>{lang === 'vi' ? `Bé ${idx + 1}` : `Child ${idx + 1}`}</span>
                        <select
                          value={age}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setChildAges((prev) => prev.map((a, i) => (i === idx ? val : a)));
                          }}
                        >
                          {Array.from({ length: 18 }).map((_, a) => (
                            <option key={a} value={a}>
                              {a} {lang === 'vi' ? 'tuổi' : 'yrs'}
                            </option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="booking-divider" />

          <div className="booking-field booking-promo">
            <label htmlFor="promoInput" className="field-label">
              {lang === 'vi' ? 'MÃ ƯU ĐÃI' : 'PROMO CODE'}
            </label>
            <input
              id="promoInput"
              type="text"
              className="promo-inline-input"
              placeholder={lang === 'vi' ? 'Mã (VD: JOI10)' : 'Code (e.g. JOI10)'}
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
            />
          </div>

          <button type="submit" className="booking-submit">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <span>{t.book_cta}</span>
          </button>
        </form>
        </div>
      </div>

      <div className="hero-dots" role="tablist" aria-label="Chọn ảnh banner">
        {BANNER_SLIDES.map((_, idx) => (
          <button
            key={idx}
            type="button"
            className={`hero-dot${idx === currentSlide ? ' active' : ''}`}
            onClick={() => setCurrentSlide(idx)}
            aria-label={`Slide ${idx + 1}`}
          />
        ))}
      </div>

      {docked && createPortal(
        <button
          type="button"
          className="mobile-booking-pill mobile-booking-pill-docked"
          onClick={() => {
            setMobileSheetOpen(true);
            setMobileCalOpen(false);
          }}
        >
          <span className="mobile-pill-left">
            <svg className="field-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span className="mobile-pill-text">
              <strong>{destLabels[destination] || t.dest_all}</strong>
              <span>{formatShortDate(checkin)} – {formatShortDate(checkout)}</span>
            </span>
          </span>
          <span className="mobile-pill-cta">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <span>{t.book_cta}</span>
          </span>
        </button>,
        document.body
      )}

      {mobileSheetOpen && !mobileCalOpen && createPortal(
        <div
          className="mobile-sheet-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileSheetOpen(false);
          }}
        >
          <div className="mobile-find-sheet" role="dialog" aria-modal="true" aria-label={t.book_cta}>
            <div className="mobile-sheet-handle" aria-hidden="true" />
            <div className="mobile-sheet-header">
              <h3>{t.book_cta}</h3>
              <button
                type="button"
                className="mobile-sheet-close"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Đóng"
              >
                ✕
              </button>
            </div>

            <div className="mobile-sheet-body">
              <label className="mobile-sheet-field">
                <span className="mobile-sheet-label">{t.book_dest_label}</span>
                <select
                  className="mobile-sheet-select"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                >
                  <option value="all">{t.dest_all}</option>
                  <option value="bai-truoc">{t.dest_baitruoc}</option>
                  <option value="trung-tam">{t.dest_trungtam}</option>
                  <option value="bai-sau">{t.dest_baisau}</option>
                  <option value="hcm">{t.dest_hcm}</option>
                  <option value="da-lat">{t.dest_dalat}</option>
                </select>
              </label>

              <div className="mobile-sheet-field">
                <span className="mobile-sheet-label">{t.book_dates_label}</span>
                <button
                  type="button"
                  className="mobile-sheet-date-btn"
                  onClick={() => {
                    setMobileCalOpen(true);
                    setMobilePickingEnd(false);
                  }}
                >
                  <span>{formatReadableDate(checkin, lang)} – {formatReadableDate(checkout, lang)}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <path d="M16 2v4M8 2v4M3 10h18" />
                  </svg>
                </button>
              </div>

              <div className="mobile-sheet-field">
                <span className="mobile-sheet-label">{t.book_guests_label}</span>
                <button
                  type="button"
                  className="mobile-sheet-date-btn"
                  onClick={() => setMobileGuestOpen((p) => !p)}
                >
                  <span>{guestSummary}</span>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {mobileGuestOpen && (
                  <div className="mobile-guest-controls">
                    <div className="guest-row">
                      <div>
                        <div className="guest-type">{t.guest_adults}</div>
                        <div className="guest-hint">{t.guest_adults_hint}</div>
                      </div>
                      <div className="guest-stepper">
                        <button type="button" onClick={() => updateGuest('adults', -1)}>-</button>
                        <span>{guests.adults}</span>
                        <button type="button" onClick={() => updateGuest('adults', 1)}>+</button>
                      </div>
                    </div>
                    <div className="guest-row">
                      <div>
                        <div className="guest-type">{t.guest_children}</div>
                        <div className="guest-hint">{t.guest_children_hint}</div>
                      </div>
                      <div className="guest-stepper">
                        <button type="button" onClick={() => updateGuest('children', -1)}>-</button>
                        <span>{guests.children}</span>
                        <button type="button" onClick={() => updateGuest('children', 1)}>+</button>
                      </div>
                    </div>
                    <div className="guest-row">
                      <div>
                        <div className="guest-type">{t.guest_rooms}</div>
                        <div className="guest-hint">{t.guest_rooms_hint}</div>
                      </div>
                      <div className="guest-stepper">
                        <button type="button" onClick={() => updateGuest('rooms', -1, 1, 5)}>-</button>
                        <span>{guests.rooms}</span>
                        <button type="button" onClick={() => updateGuest('rooms', 1, 1, 5)}>+</button>
                      </div>
                    </div>
                    {guests.children > 0 && (
                      <div className="child-ages-box">
                        <div className="child-ages-title">
                          {lang === 'vi' ? 'Độ tuổi trẻ em' : 'Children ages'}
                        </div>
                        <div className="child-ages-grid">
                          {childAges.map((age, idx) => (
                            <label key={idx} className="child-age-item">
                              <span>{lang === 'vi' ? `Bé ${idx + 1}` : `Child ${idx + 1}`}</span>
                              <select
                                value={age}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setChildAges((prev) => prev.map((a, i) => (i === idx ? val : a)));
                                }}
                              >
                                {Array.from({ length: 18 }).map((_, a) => (
                                  <option key={a} value={a}>
                                    {a} {lang === 'vi' ? 'tuổi' : 'yrs'}
                                  </option>
                                ))}
                              </select>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <label className="mobile-sheet-field">
                <span className="mobile-sheet-label">
                  {lang === 'vi' ? 'MÃ ƯU ĐÃI / PROMO CODE' : 'PROMO CODE'}
                </span>
                <input
                  type="text"
                  className="mobile-sheet-promo-input"
                  placeholder={lang === 'vi' ? 'Nhập mã ưu đãi (thử JOI10)' : 'Enter promo code (try JOI10)'}
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                />
              </label>

              <div className="mobile-sheet-callout">
                <strong>
                  {lang === 'vi' ? 'Cần đặt nhiều phòng?' : 'Need to book multiple rooms?'}
                </strong>
                <span>
                  {lang === 'vi' ? 'Gọi ' : 'Call '}
                  <a href="tel:0763461843">076 346 1843</a>
                  {lang === 'vi' ? ' hoặc ' : ' or '}
                  <a href="mailto:Info.joihospitality@gmail.com">Email</a>
                  {lang === 'vi' ? ' để được hỗ trợ.' : ' us! We’ve got you covered.'}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="mobile-sheet-submit"
              onClick={() => {
                setMobileSheetOpen(false);
                setMobileCalOpen(false);
                onSearch({
                  destination,
                  checkin,
                  checkout,
                  totalGuests: guests.adults + guests.children,
                  adults: guests.adults,
                  children: guests.children,
                  childAges,
                  rooms: guests.rooms,
                  promoCode: promoCode.trim().toUpperCase()
                });
              }}
            >
              {lang === 'vi' ? 'Kiểm tra phòng trống' : 'Check availability'}
            </button>
          </div>
        </div>,
        document.body
      )}

      {mobileCalOpen && createPortal(
        <div
          className="mobile-date-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileCalOpen(false);
          }}
        >
          <div className="mobile-date-modal" role="dialog" aria-modal="true" aria-label={lang === 'vi' ? 'Chọn ngày' : 'Select Date'}>
            <div className="mobile-date-topbar">
              <div className="mobile-date-header">
                <span className="mobile-date-spacer" />
                <h3>{lang === 'vi' ? 'Chọn ngày' : 'Select Date'}</h3>
                <button
                  type="button"
                  className="mobile-date-close"
                  onClick={() => setMobileCalOpen(false)}
                  aria-label="Đóng"
                >
                  ✕
                </button>
              </div>
              <div className="mobile-date-weekdays">
                {(lang === 'vi'
                  ? ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
                  : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
                ).map((wd) => (
                  <span key={wd}>{wd}</span>
                ))}
              </div>
            </div>

            <div className="mobile-date-scroll">
              {mobileMonths.map((m) => (
                <div className="mobile-date-month" key={m.label}>
                  <h4>{m.label}</h4>
                  <div className="mobile-date-grid">
                    {m.cells.map((cell, idx) => {
                      if (!cell) return <span key={`empty-${idx}`} className="mobile-day-empty" />;
                      const isStart = cell.iso === checkin;
                      const isEnd = cell.iso === checkout;
                      const inRange = cell.iso > checkin && cell.iso < checkout;
                      return (
                        <button
                          key={cell.iso}
                          type="button"
                          disabled={cell.isPast}
                          className={`mobile-day-btn${cell.isPast ? ' past' : ''}${isStart || isEnd ? ' selected' : ''}${inRange ? ' in-range' : ''}`}
                          onClick={() => {
                            if (!mobilePickingEnd || cell.iso <= checkin) {
                              const nextDay = new Date(cell.dateObj);
                              nextDay.setDate(nextDay.getDate() + 1);
                              setCheckin(cell.iso);
                              setCheckout(toISO(nextDay));
                              setMobilePickingEnd(true);
                            } else {
                              setCheckout(cell.iso);
                              setMobilePickingEnd(false);
                            }
                          }}
                        >
                          <span className="mobile-day-num">{cell.day}</span>
                          {!cell.isPast && (
                            <span className="mobile-day-price">{formatCompactPrice(cell.price)}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mobile-date-footer">
              <div className="mobile-date-summary">
                <div>
                  <span className="mobile-sum-label">{lang === 'vi' ? 'Nhận phòng' : 'Check-in'}</span>
                  <strong className="mobile-sum-val active">{formatReadableDate(checkin, lang)}</strong>
                </div>
                <span className="mobile-sum-dash">–</span>
                <div className="right">
                  <span className="mobile-sum-label">{lang === 'vi' ? 'Trả phòng' : 'Check-out'}</span>
                  <strong className="mobile-sum-val">{formatReadableDate(checkout, lang)}</strong>
                </div>
              </div>
              <button
                type="button"
                className="mobile-date-confirm-btn"
                onClick={() => setMobileCalOpen(false)}
              >
                {lang === 'vi'
                  ? `Xác nhận (${mobileNights} đêm)`
                  : `Confirm (${mobileNights} ${mobileNights === 1 ? 'night' : 'nights'})`}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
