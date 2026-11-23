import { useEffect, useRef, useState } from 'react';
import { BANNER_SLIDES, I18N } from '../data/joiData';
import DateRangeCalendar, { toISO } from './DateRangeCalendar';

const formatDisplayDate = (iso) => {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

export default function HeroBanner({ lang, onSearch }) {
  const t = I18N[lang];
  const [currentSlide, setCurrentSlide] = useState(0);

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const defaultOut = new Date(today);
  defaultOut.setDate(today.getDate() + 3);

  const [destination, setDestination] = useState('all');
  const [checkin, setCheckin] = useState(toISO(tomorrow));
  const [checkout, setCheckout] = useState(toISO(defaultOut));
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [guestOpen, setGuestOpen] = useState(false);
  const [guests, setGuests] = useState({ adults: 2, children: 0, rooms: 1 });
  const [docked, setDocked] = useState(false);
  const guestRef = useRef(null);
  const dateRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      setDocked(window.scrollY > 540);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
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

  const updateGuest = (key, delta, min, max) => {
    setGuests((prev) => ({
      ...prev,
      [key]: Math.min(max, Math.max(min, prev[key] + delta))
    }));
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
      rooms: guests.rooms,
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

        <div className={`booking-bar-slot${docked ? ' is-docked' : ''}`}>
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
            </div>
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

        <div className="hero-pillars">
          <div className="pillar-item">
            <div className="pillar-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />
              </svg>
            </div>
            <div>
              <div className="pillar-title">{t.pillar1_title}</div>
              <div className="pillar-sub">{t.pillar1_sub}</div>
            </div>
          </div>
          <div className="pillar-item">
            <div className="pillar-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </div>
            <div>
              <div className="pillar-title">{t.pillar2_title}</div>
              <div className="pillar-sub">{t.pillar2_sub}</div>
            </div>
          </div>
          <div className="pillar-item">
            <div className="pillar-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M12 21s-7-4.35-9-9.5C1.5 7.5 4.5 4 8.2 4c2.1 0 3.3 1.1 3.8 2 .5-.9 1.7-2 3.8-2C19.5 4 22.5 7.5 21 11.5c-2 5.15-9 9.5-9 9.5z" />
              </svg>
            </div>
            <div>
              <div className="pillar-title">{t.pillar3_title}</div>
              <div className="pillar-sub">{t.pillar3_sub}</div>
            </div>
          </div>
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
    </section>
  );
}
