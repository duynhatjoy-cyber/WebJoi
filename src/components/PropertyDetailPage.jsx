import { useMemo, useState } from 'react';
import {
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  MapPin,
  Star,
  Users,
  Utensils,
  Waves,
  Wifi,
  X
} from 'lucide-react';
import { AMENITY_OPTIONS, DESTINATION_LISTINGS } from '../data/joiData';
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
  const [checkin, setCheckin] = useState(savedSearch.checkin);
  const [checkout, setCheckout] = useState(savedSearch.checkout);
  const [guests, setGuests] = useState(savedSearch.adults || 2);
  const [promoCode, setPromoCode] = useState(savedSearch.promoCode || '');

  const bentoPhotos = [
    { src: property.img, tag: 'bedroom', label: property.name },
    { src: '/assets/images/brand-boutique.jpg', tag: 'bedroom', label: 'Phòng ngủ' },
    { src: '/assets/images/brand-hotel.jpg', tag: 'lobby', label: 'Sảnh đón tiếp' },
    { src: '/assets/images/brand-home.jpg', tag: 'amenities', label: 'Không gian xanh' },
    { src: '/assets/images/brand-partner.jpg', tag: 'amenities', label: 'Hồ bơi & Tiện ích' }
  ];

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

  return (
    <main className="prop-detail-page">
      {/* Top Breadcrumb + Bento Grid Gallery (1 large + 4 small) */}
      <section className="prop-gallery-section">
        <div className="container">
          <button type="button" className="prop-back-link" onClick={onBackToStays}>
            ← {lang === 'vi' ? 'Danh sách cơ sở Joi' : 'All Joi Stays'}
          </button>

          <div className="prop-bento-grid">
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

            <div className="prop-bento-subgrid">
              {bentoPhotos.slice(1, 5).map((photo, idx) => (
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
                  {idx === 3 && (
                    <span className="prop-bento-more">
                      {lang === 'vi' ? 'Xem tất cả ảnh' : 'View all photos'}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6-Tab Sticky Anchor Navigation */}
      <nav className="prop-anchor-tabs" aria-label="Điều hướng chi tiết cơ sở">
        <div className="container prop-anchor-track">
          {[
            ['prop-overview', lang === 'vi' ? 'Tổng quan' : 'Overview'],
            ['prop-rooms', lang === 'vi' ? 'Hạng phòng' : 'Rooms'],
            ['prop-amenities', lang === 'vi' ? 'Tiện ích' : 'Amenities'],
            ['prop-location', lang === 'vi' ? 'Vị trí' : 'Location'],
            ['prop-reviews', lang === 'vi' ? 'Đánh giá' : 'Reviews'],
            ['prop-policies', lang === 'vi' ? 'Chính sách' : 'Policies']
          ].map(([id, label]) => (
            <button key={id} type="button" onClick={() => scrollToSec(id)}>
              {label}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <div className="container prop-detail-body">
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
          <p className="prop-story">
            {property.desc[lang]}{' '}
            {lang === 'vi'
              ? 'Được vận hành theo tiêu chuẩn chỉn chu, tinh tế và mang đậm dấu ấn riêng của Joi Hospitality.'
              : 'Operated under Joi Hospitality’s meticulous, refined, and distinctive service standards.'}
          </p>
        </section>

        {/* Synced Search Bar + Rooms */}
        <section id="prop-rooms" className="prop-section">
          <h2>{lang === 'vi' ? 'Hạng phòng & Đặt phòng' : 'Room Types & Availability'}</h2>

          <div className="prop-inline-search">
            <label>
              <span><Calendar size={14} /> {lang === 'vi' ? 'Nhận phòng' : 'Check-in'}</span>
              <input
                type="date"
                value={checkin}
                onChange={(e) => {
                  setCheckin(e.target.value);
                  saveSearchState({ checkin: e.target.value });
                }}
              />
            </label>
            <label>
              <span><Calendar size={14} /> {lang === 'vi' ? 'Trả phòng' : 'Check-out'}</span>
              <input
                type="date"
                value={checkout}
                onChange={(e) => {
                  setCheckout(e.target.value);
                  saveSearchState({ checkout: e.target.value });
                }}
              />
            </label>
            <label>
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
            <label>
              <span>{lang === 'vi' ? 'Mã ưu đãi' : 'Promo code'}</span>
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
          </div>

          <div className="prop-rooms-list">
            {roomTiers.map((rt) => (
              <article className="prop-room-card" key={rt.id}>
                <img src={property.img} alt={rt.name} loading="lazy" />
                <div className="prop-room-info">
                  <h3>{rt.name}</h3>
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
                    onClick={() =>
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
                        category: property.category
                      })
                    }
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
              return (
                <div className="prop-amenity-card" key={amId}>
                  <Icon size={18} />
                  <span>{opt?.label[lang]}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Location */}
        <section id="prop-location" className="prop-section">
          <h2>{lang === 'vi' ? 'Vị trí & Điểm lân cận' : 'Location & Nearby Landmarks'}</h2>
          <div className="prop-location-grid">
            <iframe
              title={`Bản đồ ${property.name}`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(property.address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              className="prop-map-frame"
              loading="lazy"
            />
            <ul className="prop-nearby-list">
              <li><span>{property.distanceLabel[lang]}</span><strong>{property.areaLabel[lang]}</strong></li>
              <li><span>Bến tàu Cánh Ngầm</span><strong>0.6 km</strong></li>
              <li><span>Ngọn Hải Đăng Vũng Tàu</span><strong>0.8 km</strong></li>
              <li><span>Tượng Chúa Kitô Vua</span><strong>1.8 km</strong></li>
            </ul>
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
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
        >
          <div className="prop-lightbox-dialog" role="dialog" aria-modal="true">
            <div className="prop-lightbox-head">
              <h3>{property.name}</h3>
              <button type="button" onClick={() => setLightboxOpen(false)} aria-label="Đóng">
                <X size={20} />
              </button>
            </div>
            <div className="prop-lightbox-tags">
              {GALLERY_TAGS.map((tg) => (
                <button
                  key={tg.id}
                  type="button"
                  className={galleryTag === tg.id ? 'active' : ''}
                  onClick={() => setGalleryTag(tg.id)}
                >
                  {tg.label[lang]}
                </button>
              ))}
            </div>
            <div className="prop-lightbox-grid">
              {visibleGallery.map((p, idx) => (
                <figure key={idx}>
                  <img src={p.src} alt={p.label} />
                  <figcaption>{p.label}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
