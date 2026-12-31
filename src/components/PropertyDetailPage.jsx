import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bath,
  BedDouble,
  Briefcase,
  Building2,
  Calendar,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Home,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  Sun,
  Tag,
  Tv,
  Users,
  Utensils,
  Waves,
  Wifi,
  X
} from 'lucide-react';
import { AMENITY_OPTIONS, DESTINATION_LISTINGS } from '../data/joiData';
import DateRangeCalendar from './DateRangeCalendar';
import { loadSearchState, saveSearchState } from '../utils/searchState';

const GALLERY_TAGS = [
  { id: 'all', label: { vi: 'Tất cả', en: 'All' } },
  { id: 'bedroom', label: { vi: 'Phòng ngủ', en: 'Bedrooms' } },
  { id: 'lobby', label: { vi: 'Sảnh', en: 'Lobby & Lounge' } },
  { id: 'amenities', label: { vi: 'Tiện ích', en: 'Amenities' } }
];

const AMENITY_ICONS = {
  wifi: Wifi,
  reception24: Clock,
  parking: Car,
  pool: Waves,
  kitchen: Utensils
};

const USP_ICONS = {
  sun: Sun,
  building: Building2,
  bath: Bath,
  tv: Tv,
  waves: Waves,
  map: MapPin,
  clock: Clock,
  car: Car,
  bed: BedDouble,
  wifi: Wifi,
  briefcase: Briefcase,
  home: Home,
  utensils: Utensils,
  shield: ShieldCheck,
  users: Users
};

const SAMPLE_REVIEWS = [
  {
    author: 'Minh Anh Nguyễn',
    date: '12/2026',
    rating: 5,
    stayType: { vi: 'Cặp đôi • 2 đêm', en: 'Couple • 2 nights' },
    comment: {
      vi: 'Không gian thiết kế rất tinh tế, sạch sẽ đúng chuẩn Joi. Vị trí đi bộ ra biển chỉ vài phút, nhân viên hỗ trợ cực kỳ nhiệt tình.',
      en: 'Refined design and spotless cleanliness. Just a few minutes’ walk to the beach and very attentive staff.'
    }
  },
  {
    author: 'Trần Quốc Bảo',
    date: '11/2026',
    rating: 5,
    stayType: { vi: 'Công tác • 3 đêm', en: 'Business • 3 nights' },
    comment: {
      vi: 'Wifi mạnh, check-in nhanh, có chỗ đỗ xe riêng rất tiện. Sẽ quay lại hệ thống Joi trong các chuyến đi Vũng Tàu tiếp theo.',
      en: 'Fast Wi-Fi, smooth check-in, convenient private parking. Will definitely stay with Joi again.'
    }
  },
  {
    author: 'Lê Thảo Vy',
    date: '11/2026',
    rating: 4.8,
    stayType: { vi: 'Gia đình • 2 đêm', en: 'Family • 2 nights' },
    comment: {
      vi: 'Phòng rộng thoáng, ánh sáng ấm áp, mọi thứ đều chỉn chu từ mùi hương đến nội thất.',
      en: 'Spacious, bright room with warm lighting and thoughtful details throughout.'
    }
  }
];

export default function PropertyDetailPage({
  propertySlug,
  lang,
  onBackToStays,
  onBookRoom
}) {
  const property = useMemo(
    () =>
      DESTINATION_LISTINGS.find((p) => p.slug === propertySlug) ||
      DESTINATION_LISTINGS[0],
    [propertySlug]
  );

  const [savedSearch] = useState(() => loadSearchState());
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [galleryTag, setGalleryTag] = useState('all');
  const [activePhotoIdx, setActivePhotoIdx] = useState(null);
  const [activeTab, setActiveTab] = useState('prop-overview');
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const trackRef = useRef(null);
  const tabRefs = useRef({});
  const searchWrapRef = useRef(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [checkin, setCheckin] = useState(savedSearch.checkin);
  const [checkout, setCheckout] = useState(savedSearch.checkout);
  const [guests, setGuests] = useState(savedSearch.adults || 2);
  const [promoCode, setPromoCode] = useState(savedSearch.promoCode || '');

  const formatDisplayDate = (iso) => {
    if (!iso || !iso.includes('-')) return iso;
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  };

  useEffect(() => {
    if (!calendarOpen) return;
    const handleOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [calendarOpen]);

  useEffect(() => {
    const updateIndicator = () => {
      const btn = tabRefs.current[activeTab];
      const track = trackRef.current;
      if (btn && track) {
        setIndicatorStyle({
          left: btn.offsetLeft,
          width: btn.offsetWidth
        });
        if (track.scrollWidth > track.clientWidth) {
          const targetScroll = btn.offsetLeft - track.clientWidth / 2 + btn.offsetWidth / 2;
          track.scrollTo({ left: Math.max(0, targetScroll), behavior: 'smooth' });
        }
      }
    };
    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    const handleBook = () => {
    onBookRoom({
      destination: property.area,
      checkin,
      checkout,
      totalGuests: guests + (savedSearch.children || 0),
      adults: guests,
      children: savedSearch.children || 0,
      childAges: savedSearch.childAges || [],
      rooms: savedSearch.rooms || 1,
      promoCode: promoCode.trim().toUpperCase(),
      category: property.category,
      bookingUrl: property.bookingUrl
    });
  };

  return () => window.removeEventListener('resize', updateIndicator);
  }, [activeTab, lang]);

  useEffect(() => {
    const handleScroll = () => {
      const ids =
        window.innerWidth <= 960
          ? ['prop-overview', 'prop-rooms', 'prop-amenities', 'prop-reviews', 'prop-policies', 'prop-location']
          : ['prop-overview', 'prop-rooms', 'prop-amenities', 'prop-reviews', 'prop-policies'];
      const offset = 180;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.getBoundingClientRect().top;
          if (top <= offset) {
            current = id;
          }
        }
      }
      setActiveTab(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [propertySlug]);

  const bentoPhotos =
    Array.isArray(property.gallery) && property.gallery.length > 0
      ? property.gallery
      : [{ src: property.img, tag: 'bedroom', label: property.name }];

  const visibleGallery =
    galleryTag === 'all'
      ? bentoPhotos
      : bentoPhotos.filter((p) => p.tag === galleryTag);

  const roomTiers = [
    {
      id: 'std',
      name: property.roomType[lang],
      size: '30 m²',
      cap: property.maxGuests,
      price: property.priceValue
    },
    {
      id: 'dlx',
      name: lang === 'vi' ? `${property.name} — Hạng Deluxe` : `${property.name} — Deluxe`,
      size: '38 m²',
      cap: property.maxGuests + 1,
      price: property.priceValue + 450000
    }
  ];

  const scrollToSec = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBook = () => {
    onBookRoom({
      destination: property.area,
      checkin,
      checkout,
      totalGuests: guests + (savedSearch.children || 0),
      adults: guests,
      children: savedSearch.children || 0,
      childAges: savedSearch.childAges || [],
      rooms: savedSearch.rooms || 1,
      promoCode: promoCode.trim().toUpperCase(),
      category: property.category,
      bookingUrl: property.bookingUrl
    });
  };

  return (
    <main className="prop-detail-page">
      {/* Bento Grid Gallery */}
      <section className="prop-gallery-section">
        <div className="container">
          <div className={`prop-bento-grid${bentoPhotos.length <= 1 ? ' single' : ''}`}>
            <button
              type="button"
              className="prop-bento-main"
              onClick={() => {
                setGalleryTag('all');
                setLightboxOpen(true);
              }}
            >
              <img src={bentoPhotos[0].src} alt={property.name} />
            </button>

            {bentoPhotos.length > 1 && (
              <div className={`prop-bento-subgrid count-${Math.min(bentoPhotos.length - 1, 4)}`}>
                {bentoPhotos.slice(1, 5).map((photo, idx, arr) => (
                  <button
                    key={idx}
                    type="button"
                    className="prop-bento-thumb"
                    onClick={() => {
                      setGalleryTag(photo.tag);
                      setLightboxOpen(true);
                    }}
                  >
                    <img src={photo.src} alt={photo.label} loading="lazy" />
                    {idx === arr.length - 1 && (
                      <span className="prop-bento-more">
                        {lang === 'vi' ? 'Xem tất cả ảnh' : 'View all photos'}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6-Tab Sticky Anchor Navigation */}
      <nav className="prop-anchor-tabs" aria-label="Điều hướng chi tiết cơ sở">
        <div className="container prop-anchor-track" ref={trackRef}>
          {[
            ['prop-overview', lang === 'vi' ? 'Tổng quan' : 'Overview'],
            ['prop-rooms', lang === 'vi' ? 'Hạng phòng' : 'Rooms'],
            ['prop-amenities', lang === 'vi' ? 'Tiện ích' : 'Amenities'],
            ['prop-location', lang === 'vi' ? 'Vị trí' : 'Location'],
            ['prop-reviews', lang === 'vi' ? 'Đánh giá' : 'Reviews'],
            ['prop-policies', lang === 'vi' ? 'Chính sách' : 'Policies']
          ].map(([id, label]) => (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[id] = el;
              }}
              type="button"
              className={activeTab === id ? 'active' : ''}
              onClick={() => {
                setActiveTab(id);
                scrollToSec(id);
              }}
            >
              {label}
            </button>
          ))}
          <span
            className="prop-anchor-indicator"
            style={{
              transform: `translateX(${indicatorStyle.left}px)`,
              width: `${indicatorStyle.width}px`
            }}
          />
        </div>
      </nav>

      {/* Main Content */}
      <div className="container prop-detail-body">
        <div className="prop-detail-layout">
          <div className="prop-detail-main">
            {/* Overview */}
            <section id="prop-overview" className="prop-section">
          <div className="prop-head-row">
            <div>
              <span className="prop-brand-eyebrow">{property.category.toUpperCase()}</span>
              <h1>{property.name}</h1>
              <p className="prop-address">
                <MapPin size={15} />
                <span>{property.address} &bull; {property.distanceLabel[lang]}</span>
              </p>
            </div>
            <div className="prop-rating-box">
              <Star size={16} fill="#fed750" stroke="#fed750" />
              <strong>{property.rating}</strong>
              <span>({property.reviewCount} {lang === 'vi' ? 'đánh giá' : 'reviews'})</span>
            </div>
          </div>
          {Array.isArray(property.usp) && property.usp.length > 0 && (
            <ul
              className="prop-usp-list"
              aria-label={lang === 'vi' ? 'Điểm nổi bật của chi nhánh' : 'Branch highlights'}
            >
              {property.usp.map((item) => {
                const Icon = USP_ICONS[item.icon] || CheckCircle2;
                const label = item[lang] || item.vi;
                const handleBook = () => {
    onBookRoom({
      destination: property.area,
      checkin,
      checkout,
      totalGuests: guests + (savedSearch.children || 0),
      adults: guests,
      children: savedSearch.children || 0,
      childAges: savedSearch.childAges || [],
      rooms: savedSearch.rooms || 1,
      promoCode: promoCode.trim().toUpperCase(),
      category: property.category,
      bookingUrl: property.bookingUrl
    });
  };

  return (
                  <li key={label} className="prop-usp-item">
                    <Icon size={18} />
                    <span>{label}</span>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="prop-story">
            {property.desc[lang]}{' '}
            {lang === 'vi'
              ? 'Được vận hành theo tiêu chuẩn chỉn chu, tinh tế và mang đậm dấu ấn riêng của Joi Hospitality.'
              : 'Operated under Joi Hospitality’s meticulous, refined, and distinctive service standards.'}
          </p>
        </section>

        {/* Synced Search Bar + Rooms */}
        <section id="prop-rooms" className="prop-section">
          <h2>{lang === 'vi' ? 'Lựa phòng & Chọn phòng' : 'Room Types & Availability'}</h2>

          <div className="prop-inline-search-wrap" ref={searchWrapRef}>
            <div className="prop-inline-search">
              <button
                type="button"
                className={`prop-search-cell prop-date-btn${calendarOpen ? ' is-open' : ''}`}
                onClick={() => setCalendarOpen((v) => !v)}
              >
                <span><Calendar size={14} /> {lang === 'vi' ? 'Nhận phòng' : 'Check-in'}</span>
                <strong>{formatDisplayDate(checkin)}</strong>
              </button>
              <button
                type="button"
                className={`prop-search-cell prop-date-btn${calendarOpen ? ' is-open' : ''}`}
                onClick={() => setCalendarOpen((v) => !v)}
              >
                <span><Calendar size={14} /> {lang === 'vi' ? 'Trả phòng' : 'Check-out'}</span>
                <strong>{formatDisplayDate(checkout)}</strong>
              </button>
              <label className="prop-search-cell">
                <span><Users size={14} /> {lang === 'vi' ? 'Số khách' : 'Guests'}</span>
                <select
                  value={guests}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setGuests(val);
                    saveSearchState({ adults: val });
                  }}
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>{n} {lang === 'vi' ? 'khách' : 'guests'}</option>
                  ))}
                </select>
              </label>
              <label className="prop-search-cell">
                <span><Tag size={14} /> {lang === 'vi' ? 'Mã ưu đãi' : 'Promo code'}</span>
                <input
                  type="text"
                  placeholder="JOI10"
                  value={promoCode}
                  onChange={(e) => {
                    setPromoCode(e.target.value);
                    saveSearchState({ promoCode: e.target.value });
                  }}
                />
              </label>
              <button
                type="button"
                className="prop-search-submit"
                onClick={handleBook}
              >
                <Search size={15} />
                <span>{lang === 'vi' ? 'Tìm phòng' : 'Check'}</span>
              </button>
            </div>

            {calendarOpen && (
              <DateRangeCalendar
                lang={lang}
                checkin={checkin}
                checkout={checkout}
                onSelectRange={(start, end) => {
                  setCheckin(start);
                  setCheckout(end);
                  saveSearchState({ checkin: start, checkout: end });
                }}
                onClose={() => setCalendarOpen(false)}
              />
            )}
          </div>

          <div className="prop-rooms-list">
            {roomTiers.map((rt) => (
              <article className="prop-room-card" key={rt.id}>
                <button
                  type="button"
                  className="prop-room-img-btn"
                  onClick={() => {
                    setGalleryTag('all');
                    setActivePhotoIdx(0);
                    setLightboxOpen(true);
                  }}
                  aria-label={lang === 'vi' ? `Xem chi tiết ảnh ${rt.name}` : `View photo of ${rt.name}`}
                >
                  <img src={property.img} alt={rt.name} loading="lazy" />
                </button>
                <div className="prop-room-info">
                  <h3>
                    <button
                      type="button"
                      className="prop-room-title-btn"
                      onClick={handleBook}
                    >
                      {rt.name}
                    </button>
                  </h3>
                  <p>{rt.size} &bull; {lang === 'vi' ? `Tối đa ${rt.cap} khách` : `Up to ${rt.cap} guests`}</p>
                  <span className="prop-room-perk">
                    <CheckCircle2 size={14} />
                    <span>{lang === 'vi' ? 'Miễn phí hủy linh hoạt & Wifi tốc độ cao' : 'Flexible cancellation & high-speed Wifi'}</span>
                  </span>
                </div>
                <div className="prop-room-cta">
                  <strong>{rt.price.toLocaleString('vi-VN')} VNĐ<span>/{lang === 'vi' ? 'đêm' : 'night'}</span></strong>
                  <button
                    type="button"
                    onClick={handleBook}
                  >
                    {lang === 'vi' ? 'Chọn phòng' : 'Select Room'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Amenities */}
        <section id="prop-amenities" className="prop-section">
          <h2>{lang === 'vi' ? 'Tiện ích nổi bật' : 'Featured Amenities'}</h2>
          <div className="prop-amenities-grid">
            {property.amenities.map((amId) => {
              const Icon = AMENITY_ICONS[amId] || Wifi;
              const opt = AMENITY_OPTIONS.find((o) => o.id === amId);
              const handleBook = () => {
    onBookRoom({
      destination: property.area,
      checkin,
      checkout,
      totalGuests: guests + (savedSearch.children || 0),
      adults: guests,
      children: savedSearch.children || 0,
      childAges: savedSearch.childAges || [],
      rooms: savedSearch.rooms || 1,
      promoCode: promoCode.trim().toUpperCase(),
      category: property.category,
      bookingUrl: property.bookingUrl
    });
  };

  return (
                <div className="prop-amenity-card" key={amId}>
                  <Icon size={22} strokeWidth={1.6} />
                  <span>{opt?.label[lang]}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Reviews */}
        <section id="prop-reviews" className="prop-section">
          <div className="prop-reviews-head">
            <h2>{lang === 'vi' ? 'Đánh giá từ khách lưu trú' : 'Verified Guest Reviews'}</h2>
            <div className="prop-reviews-score">
              <strong>{property.rating}</strong> / 5.0 ({property.reviewCount} {lang === 'vi' ? 'đánh giá' : 'reviews'})
            </div>
          </div>
          <div className="prop-reviews-grid">
            {SAMPLE_REVIEWS.map((rv) => (
              <article className="prop-review-card" key={rv.author}>
                <div className="prop-review-top">
                  <div>
                    <strong>{rv.author}</strong>
                    <span>{rv.stayType[lang]} &bull; {rv.date}</span>
                  </div>
                  <span className="prop-review-badge">★ {rv.rating}</span>
                </div>
                <p>{rv.comment[lang]}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Policies Table */}
        <section id="prop-policies" className="prop-section">
          <h2>{lang === 'vi' ? 'Quy định & Chính sách lưu trú' : 'Stay Rules & Policies'}</h2>
          <div className="prop-policy-table">
            <div className="prop-policy-row">
              <strong>{lang === 'vi' ? 'Nhận phòng / Trả phòng' : 'Check-in / Check-out'}</strong>
              <span>14:00 – 12:00 ({lang === 'vi' ? 'Hỗ trợ nhận phòng sớm nếu còn phòng trống' : 'Early check-in subject to availability'})</span>
            </div>
            <div className="prop-policy-row">
              <strong>{lang === 'vi' ? 'Chính sách trẻ em & phụ thu' : 'Children & Extra Guests'}</strong>
              <span>{lang === 'vi' ? 'Miễn phí trẻ em dưới 6 tuổi ngủ chung giường. Phụ thu khách thêm từ 250.000đ/đêm.' : 'Children under 6 stay free using existing bedding. Extra guest from 250,000 VND/night.'}</span>
            </div>
            <div className="prop-policy-row">
              <strong>{lang === 'vi' ? 'Chính sách hủy & đổi ngày' : 'Cancellation & Rescheduling'}</strong>
              <span>{lang === 'vi' ? 'Miễn phí đổi ngày trước 48 giờ so với giờ nhận phòng.' : 'Free date changes up to 48 hours prior to check-in.'}</span>
            </div>
          </div>
        </section>
          </div>

          {/* Right Sidebar: Location & Map immediately visible */}
          <aside id="prop-location" className="prop-detail-sidebar">
            <div className="prop-sidebar-map-card">
              <div className="prop-sidebar-map-head">
                <h2>{lang === 'vi' ? 'Vị trí & Điểm lân cận' : 'Location & Nearby Landmarks'}</h2>
                <p className="prop-sidebar-addr">
                  <MapPin size={14} />
                  <span>{property.address}</span>
                </p>
              </div>
              <iframe
                title={`Bản đồ ${property.name}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(property.coords || `${property.address}, Bà Rịa - Vũng Tàu`)}&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                className="prop-map-frame"
                loading="lazy"
              />
              <ul className="prop-nearby-list">
                <li><span>{property.distanceLabel[lang]}</span><strong>{property.areaLabel[lang]}</strong></li>
                <li><span>Bến tàu Cánh Ngầm</span><strong>0.6 km</strong></li>
                <li><span>Ngọn Hải Đăng Vũng Tàu</span><strong>0.8 km</strong></li>
                <li><span>Tượng Chúa Kitô Vua</span><strong>1.8 km</strong></li>
              </ul>
              <a
                className="prop-map-external-btn"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.coords || `${property.name}, ${property.address}, Bà Rịa - Vũng Tàu`)}`}
                target="_blank"
                rel="noreferrer"
              >
                {lang === 'vi' ? 'Mở trên Google Maps' : 'Open in Google Maps'}
              </a>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="prop-mobile-sticky-bar">
        <div>
          <span>{lang === 'vi' ? 'Chỉ từ' : 'From'}</span>
          <strong>{property.priceValue.toLocaleString('vi-VN')} VNĐ/đêm</strong>
        </div>
        <button type="button" onClick={() => scrollToSec('prop-rooms')}>
          {lang === 'vi' ? 'Chọn phòng' : 'Check Availability'}
        </button>
      </div>

      {/* Lightbox Modal by Tag */}
      {lightboxOpen && (
        <div
          className="modal-backdrop open"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActivePhotoIdx(null);
              setLightboxOpen(false);
            }
          }}
        >
          <div className="prop-lightbox-dialog" role="dialog" aria-modal="true">
            <div className="prop-lightbox-head">
              <div>
                <h3>{property.name}</h3>
                <span>{bentoPhotos.length} {lang === 'vi' ? 'hình ảnh thực tế' : 'photos'}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActivePhotoIdx(null);
                  setLightboxOpen(false);
                }}
                aria-label="Đóng"
              >
                <X size={20} />
              </button>
            </div>

            {activePhotoIdx !== null && visibleGallery[activePhotoIdx] ? (
              <div className="prop-lightbox-viewer">
                <div className="prop-lightbox-viewer-bar">
                  <button
                    type="button"
                    className="prop-viewer-back"
                    onClick={() => setActivePhotoIdx(null)}
                  >
                    <ChevronLeft size={16} />
                    <span>{lang === 'vi' ? 'Xem tất cả ảnh' : 'All photos'}</span>
                  </button>
                  <span className="prop-viewer-counter">
                    {activePhotoIdx + 1} / {visibleGallery.length}
                  </span>
                </div>
                <div className="prop-lightbox-stage">
                  {visibleGallery.length > 1 && (
                    <button
                      type="button"
                      className="prop-viewer-nav prev"
                      aria-label="Ảnh trước"
                      onClick={() =>
                        setActivePhotoIdx((activePhotoIdx - 1 + visibleGallery.length) % visibleGallery.length)
                      }
                    >
                      <ChevronLeft size={22} />
                    </button>
                  )}
                  <img
                    src={visibleGallery[activePhotoIdx].src}
                    alt={visibleGallery[activePhotoIdx].label}
                  />
                  {visibleGallery.length > 1 && (
                    <button
                      type="button"
                      className="prop-viewer-nav next"
                      aria-label="Ảnh tiếp theo"
                      onClick={() =>
                        setActivePhotoIdx((activePhotoIdx + 1) % visibleGallery.length)
                      }
                    >
                      <ChevronRight size={22} />
                    </button>
                  )}
                </div>
                <p className="prop-viewer-caption">{visibleGallery[activePhotoIdx].label}</p>
              </div>
            ) : (
              <>
                <div className="prop-lightbox-tags">
                  {GALLERY_TAGS.map((tg) => {
                    const items =
                      tg.id === 'all'
                        ? bentoPhotos
                        : bentoPhotos.filter((p) => p.tag === tg.id);
                    if (items.length === 0) return null;
                    const handleBook = () => {
    onBookRoom({
      destination: property.area,
      checkin,
      checkout,
      totalGuests: guests + (savedSearch.children || 0),
      adults: guests,
      children: savedSearch.children || 0,
      childAges: savedSearch.childAges || [],
      rooms: savedSearch.rooms || 1,
      promoCode: promoCode.trim().toUpperCase(),
      category: property.category,
      bookingUrl: property.bookingUrl
    });
  };

  return (
                      <button
                        key={tg.id}
                        type="button"
                        className={`prop-thumb-tab${galleryTag === tg.id ? ' active' : ''}`}
                        onClick={() => {
                          setGalleryTag(tg.id);
                          setActivePhotoIdx(null);
                        }}
                      >
                        <img src={items[0].src} alt={tg.label[lang]} />
                        <span>
                          {tg.label[lang]} ({items.length})
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="prop-lightbox-masonry">
                  {visibleGallery.map((p, idx) => (
                    <figure
                      key={`${p.src}-${idx}`}
                      className="prop-masonry-item"
                      onClick={() => setActivePhotoIdx(idx)}
                    >
                      <img src={p.src} alt={p.label} loading="lazy" />
                      <figcaption>{p.label}</figcaption>
                    </figure>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
