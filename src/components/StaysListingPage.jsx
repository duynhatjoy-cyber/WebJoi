import { useEffect, useMemo, useState } from 'react';
import {
  Car,
  Clock,
  List,
  Map as MapIcon,
  MapPin,
  Star,
  Utensils,
  Waves,
  Wifi
} from 'lucide-react';
import {
  AMENITY_OPTIONS,
  DEST_AREAS,
  DEST_CATEGORIES,
  DESTINATION_LISTINGS
} from '../data/joiData';

const AMENITY_ICONS = {
  wifi: Wifi,
  reception24: Clock,
  parking: Car,
  pool: Waves,
  kitchen: Utensils
};

const BRAND_TAG_LABEL = {
  boutique: 'JOI BOUTIQUE',
  hotel: 'JOI HOTEL',
  home: 'BY JOI',
  partner: 'JOI PARTNER'
};

const PRICE_RANGES = [
  { id: 'all', label: { vi: 'Mọi mức giá', en: 'All prices' } },
  { id: 'under25', label: { vi: 'Dưới 2.5 triệu', en: 'Under 2.5M' } },
  { id: '25to35', label: { vi: '2.5 – 3.5 triệu', en: '2.5M – 3.5M' } },
  { id: 'over35', label: { vi: 'Trên 3.5 triệu', en: 'Over 3.5M' } }
];

const SORT_OPTIONS = [
  { id: 'popular', label: { vi: 'Phổ biến nhất', en: 'Most popular' } },
  { id: 'price-asc', label: { vi: 'Giá thấp → cao', en: 'Price: Low to High' } },
  { id: 'price-desc', label: { vi: 'Giá cao → thấp', en: 'Price: High to Low' } },
  { id: 'beach', label: { vi: 'Gần biển nhất', en: 'Closest to beach' } }
];

const formatCompactPin = (val) => {
  const m = val / 1000000;
  return `${m.toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}tr`;
};

function readInitialFilters() {
  const qs = new URLSearchParams(window.location.search);
  return {
    area: qs.get('area') || 'all',
    brand: qs.get('brand') || 'all',
    price: qs.get('price') || 'all',
    amenity: qs.get('amenity') || 'all',
    sort: qs.get('sort') || 'popular',
    view: qs.get('view') === 'map' ? 'map' : 'list'
  };
}

export default function StaysListingPage({ lang, onOpenProperty, onBookProperty }) {
  const [filters, setFilters] = useState(readInitialFilters);
  const [loading, setLoading] = useState(false);
  const [activePinId, setActivePinId] = useState(DESTINATION_LISTINGS[0]?.id);

  const updateFilter = (key, value) => {
    setLoading(true);
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      const qs = new URLSearchParams();
      if (next.area !== 'all') qs.set('area', next.area);
      if (next.brand !== 'all') qs.set('brand', next.brand);
      if (next.price !== 'all') qs.set('price', next.price);
      if (next.amenity !== 'all') qs.set('amenity', next.amenity);
      if (next.sort !== 'popular') qs.set('sort', next.sort);
      if (next.view !== 'list') qs.set('view', next.view);
      const qStr = qs.toString();
      window.history.replaceState(null, '', qStr ? `/stays?${qStr}` : '/stays');
      return next;
    });
  };

  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), 260);
    return () => clearTimeout(t);
  }, [loading]);

  const filtered = useMemo(() => {
    const list = DESTINATION_LISTINGS.filter((item) => {
      if (filters.area !== 'all' && item.area !== filters.area) return false;
      if (filters.brand !== 'all' && item.category !== filters.brand) return false;
      if (filters.price === 'under25' && item.priceValue >= 2500000) return false;
      if (
        filters.price === '25to35' &&
        (item.priceValue < 2500000 || item.priceValue > 3500000)
      )
        return false;
      if (filters.price === 'over35' && item.priceValue <= 3500000) return false;
      if (filters.amenity !== 'all' && !item.amenities.includes(filters.amenity)) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (filters.sort === 'price-asc') return a.priceValue - b.priceValue;
      if (filters.sort === 'price-desc') return b.priceValue - a.priceValue;
      if (filters.sort === 'beach') return a.distanceKm - b.distanceKm;
      return b.popularScore - a.popularScore;
    });
  }, [filters]);

  const activePinItem =
    filtered.find((p) => p.id === activePinId) || filtered[0] || null;

  return (
    <main className="stays-listing-page">
      {/* Top Hero Header */}
      <section className="stays-hero">
        <div className="container">
          <span className="stays-eyebrow">JOI HOSPITALITY &bull; VŨNG TÀU</span>
          <h1 className="stays-title">
            {lang === 'vi' ? 'Khám phá hệ thống lưu trú Joi' : 'Explore Joi Stays Collection'}
          </h1>
          <p className="stays-sub">
            {lang === 'vi'
              ? 'Lọc nhanh theo khu vực Bãi Trước, Trung Tâm, Bãi Sau, dòng thương hiệu, mức giá và tiện ích nổi bật.'
              : 'Filter quickly by Vung Tau areas, brand lines, nightly rates, and core amenities.'}
          </p>
        </div>
      </section>

      {/* Sticky Horizontal Filter Bar */}
      <section className="stays-sticky-filter" aria-label="Bộ lọc cơ sở lưu trú">
        <div className="container stays-filter-inner">
          <div className="stays-filter-controls">
            <select
              aria-label="Khu vực"
              value={filters.area}
              onChange={(e) => updateFilter('area', e.target.value)}
            >
              {DEST_AREAS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.id === 'all' ? (lang === 'vi' ? 'Khu vực: Tất cả' : 'Area: All') : a.label[lang]}
                </option>
              ))}
            </select>

            <select
              aria-label="Thương hiệu"
              value={filters.brand}
              onChange={(e) => updateFilter('brand', e.target.value)}
            >
              {DEST_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id === 'all' ? (lang === 'vi' ? 'Thương hiệu: Tất cả' : 'Brand: All') : c.label[lang]}
                </option>
              ))}
            </select>

            <select
              aria-label="Mức giá"
              value={filters.price}
              onChange={(e) => updateFilter('price', e.target.value)}
            >
              {PRICE_RANGES.map((p) => (
                <option key={p.id} value={p.id}>{p.label[lang]}</option>
              ))}
            </select>

            <select
              aria-label="Tiện ích"
              value={filters.amenity}
              onChange={(e) => updateFilter('amenity', e.target.value)}
            >
              <option value="all">
                {lang === 'vi' ? 'Tiện ích: Tất cả' : 'Amenities: All'}
              </option>
              {AMENITY_OPTIONS.map((am) => (
                <option key={am.id} value={am.id}>{am.label[lang]}</option>
              ))}
            </select>

            <select
              aria-label="Sắp xếp"
              value={filters.sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
            >
              {SORT_OPTIONS.map((s) => (
                <option key={s.id} value={s.id}>{s.label[lang]}</option>
              ))}
            </select>
          </div>

          <div className="stays-view-toggle" role="group" aria-label="Chế độ xem">
            <button
              type="button"
              className={filters.view === 'list' ? 'active' : ''}
              onClick={() => updateFilter('view', 'list')}
            >
              <List size={15} />
              <span>{lang === 'vi' ? 'Danh sách' : 'List View'}</span>
            </button>
            <button
              type="button"
              className={filters.view === 'map' ? 'active' : ''}
              onClick={() => updateFilter('view', 'map')}
            >
              <MapIcon size={15} />
              <span>{lang === 'vi' ? 'Bản đồ' : 'Map View'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Results Area */}
      <section className="stays-results-section">
        <div className="container">
          <div className="stays-meta-bar">
            <span>
              {lang === 'vi'
                ? `Hiển thị ${filtered.length} cơ sở lưu trú phù hợp`
                : `Showing ${filtered.length} matching properties`}
            </span>
            {(filters.area !== 'all' ||
              filters.brand !== 'all' ||
              filters.price !== 'all' ||
              filters.amenity !== 'all') && (
              <button
                type="button"
                className="stays-reset-btn"
                onClick={() => {
                  setLoading(true);
                  setFilters((p) => ({
                    ...p,
                    area: 'all',
                    brand: 'all',
                    price: 'all',
                    amenity: 'all'
                  }));
                  window.history.replaceState(null, '', '/stays');
                }}
              >
                {lang === 'vi' ? 'Xóa bộ lọc' : 'Clear filters'}
              </button>
            )}
          </div>

          {loading ? (
            <div className="stays-grid">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div className="stays-skeleton-card" key={n}>
                  <div className="skeleton-media" />
                  <div className="skeleton-body">
                    <div className="skeleton-line short" />
                    <div className="skeleton-line" />
                    <div className="skeleton-line med" />
                  </div>
                </div>
              ))}
            </div>
          ) : filters.view === 'map' ? (
            <div className="stays-map-layout">
              <div className="stays-interactive-map" aria-label="Bản đồ vị trí các cơ sở Joi">
                <iframe
                  title="Bản đồ Vũng Tàu Joi Hospitality"
                  src="https://maps.google.com/maps?q=Vung+Tau,+Vietnam&t=&z=13&ie=UTF8&iwloc=&output=embed"
                  className="stays-map-bg"
                  width="100%"
                  height="100%"
                />
                <div className="stays-map-pins-layer">
                  {filtered.map((item) => {
                    const isSelected = activePinItem?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`stays-price-pin${isSelected ? ' active' : ''}`}
                        style={{ left: `${item.mapPos.x}%`, top: `${item.mapPos.y}%` }}
                        onClick={() => setActivePinId(item.id)}
                      >
                        {formatCompactPin(item.priceValue)}
                      </button>
                    );
                  })}
                </div>

                {activePinItem && (
                  <div className="stays-map-preview">
                    <img src={activePinItem.img} alt={activePinItem.name} />
                    <div className="stays-map-preview-body">
                      <span className="stays-brand-tag">
                        {BRAND_TAG_LABEL[activePinItem.category]}
                      </span>
                      <h4>{activePinItem.name}</h4>
                      <p>{activePinItem.areaLabel[lang]} &bull; {activePinItem.distanceLabel[lang]}</p>
                      <div className="stays-map-preview-foot">
                        <strong>
                          {lang === 'vi'
                            ? `Chỉ từ ${activePinItem.priceValue.toLocaleString('vi-VN')} VNĐ/đêm`
                            : `From ${activePinItem.priceValue.toLocaleString('vi-VN')} VND/night`}
                        </strong>
                        <button
                          type="button"
                          onClick={() => onOpenProperty(activePinItem.slug)}
                        >
                          {lang === 'vi' ? 'Xem chi tiết ↗' : 'View details ↗'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="stays-map-sidebar">
                {filtered.map((item) => (
                  <article
                    key={item.id}
                    className={`stays-mini-row${activePinItem?.id === item.id ? ' active' : ''}`}
                    onClick={() => setActivePinId(item.id)}
                  >
                    <img src={item.img} alt={item.name} loading="lazy" />
                    <div>
                      <span className="stays-brand-tag">{BRAND_TAG_LABEL[item.category]}</span>
                      <h4>{item.name}</h4>
                      <p>{item.distanceLabel[lang]} &bull; ★ {item.rating}</p>
                      <strong>{item.priceValue.toLocaleString('vi-VN')} VNĐ/đêm</strong>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <div className="stays-grid">
              {filtered.map((item) => (
                <article className="stays-card" key={item.id}>
                  <div
                    className="stays-card-media"
                    onClick={() => onOpenProperty(item.slug)}
                  >
                    <img src={item.img} alt={item.name} loading="lazy" />
                    <span className="stays-card-brand-pill">
                      {BRAND_TAG_LABEL[item.category]}
                    </span>
                    <span className="stays-card-rating">
                      <Star size={12} fill="#fed750" stroke="#fed750" />
                      <span>{item.rating} ({item.reviewCount})</span>
                    </span>
                  </div>

                  <div className="stays-card-body">
                    <h3
                      className="stays-card-title"
                      onClick={() => onOpenProperty(item.slug)}
                    >
                      {item.name}
                    </h3>
                    <p className="stays-card-loc">
                      <MapPin size={13} />
                      <span>{item.areaLabel[lang]} &bull; {item.distanceLabel[lang]}</span>
                    </p>

                    <div className="stays-card-amenities">
                      {item.amenities.slice(0, 4).map((amId) => {
                        const Icon = AMENITY_ICONS[amId] || Wifi;
                        const opt = AMENITY_OPTIONS.find((o) => o.id === amId);
                        return (
                          <span key={amId} className="stays-amenity-chip">
                            <Icon size={12} />
                            <span>{opt?.label[lang]}</span>
                          </span>
                        );
                      })}
                    </div>

                    <div className="stays-card-footer">
                      <div className="stays-card-price">
                        <span>{lang === 'vi' ? 'Chỉ từ' : 'From'}</span>
                        <strong>{item.priceValue.toLocaleString('vi-VN')} VNĐ/đêm</strong>
                      </div>
                      <div className="stays-card-actions">
                        <button
                          type="button"
                          className="stays-detail-btn"
                          onClick={() => onOpenProperty(item.slug)}
                        >
                          {lang === 'vi' ? 'Chi tiết' : 'Details'}
                        </button>
                        <button
                          type="button"
                          className="stays-book-btn"
                          onClick={() => onBookProperty(item)}
                        >
                          {lang === 'vi' ? 'Đặt ngay ↗' : 'Book ↗'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
