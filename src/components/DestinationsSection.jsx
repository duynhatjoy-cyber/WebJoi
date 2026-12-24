import { useState } from 'react';
import {
  DEST_AREAS,
  DEST_CATEGORIES,
  DEST_CITIES,
  DESTINATION_LISTINGS,
  I18N
} from '../data/joiData';

export default function DestinationsSection({ lang, onBookProperty, onOpenStays, onOpenProperty }) {
  const t = I18N[lang];
  const [activeCity, setActiveCity] = useState('all');
  const [activeArea, setActiveArea] = useState('all');
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredListings = DESTINATION_LISTINGS.filter((item) => {
    const matchCat = activeCategory === 'all' || item.category === activeCategory;
    const matchCity = activeCity === 'all' || item.city === activeCity;
    const matchArea = activeArea === 'all' || item.area === activeArea;
    return matchCat && matchCity && matchArea;
  });

  const countStr = String(filteredListings.length).padStart(2, '0');

  return (
    <section className="destinations-section" id="destinations">
      <div className="container">
        <div className="dest-top-bar">
          <h2 className="dest-title">{t.dest_sec_title}</h2>
          <div className="dest-city-pills" role="tablist" aria-label="Thành phố">
            {DEST_CITIES.map((city) => (
              <button
                key={city.id}
                type="button"
                role="tab"
                aria-selected={activeCity === city.id}
                className={`dest-pill-btn${activeCity === city.id ? ' active' : ''}`}
                onClick={() => setActiveCity(city.id)}
              >
                {city.label[lang]}
              </button>
            ))}
          </div>
        </div>

        <div className="dest-area-underline-tabs">
          {DEST_AREAS.map((area) => (
            <button
              key={`tab-${area.id}`}
              type="button"
              className={`dest-underline-tab${activeArea === area.id ? ' active' : ''}`}
              onClick={() => setActiveArea(area.id)}
            >
              {area.label[lang]}
            </button>
          ))}
        </div>

        <div className="dest-layout">
          <aside className="dest-sidebar" aria-label="Loại hình lưu trú">
            {DEST_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`dest-cat-btn${activeCategory === cat.id ? ' active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label[lang]}
              </button>
            ))}
          </aside>

          <div className="dest-content-col">
            <div className="dest-meta-row">
              <span className="dest-count">
                {countStr} {t.dest_spaces_word}
              </span>
              {onOpenStays ? (
                <button type="button" className="dest-explore-all-btn" onClick={onOpenStays}>
                  {lang === 'vi' ? 'Xem tất cả & Bản đồ ↗' : 'View All & Map ↗'}
                </button>
              ) : (
                <span className="dest-hint">{t.dest_pick_hint}</span>
              )}
            </div>

            <div className="dest-grid">
              {filteredListings.length === 0 ? (
                <div className="dest-empty">{t.dest_empty}</div>
              ) : (
                filteredListings.map((item) => (
                  <article className="dest-card" key={item.id}>
                    <div
                      className="dest-card-media"
                      style={{ cursor: onOpenProperty ? 'pointer' : undefined }}
                      onClick={() => onOpenProperty?.(item.slug)}
                    >
                      <img src={item.img} alt={item.name} loading="lazy" />
                    </div>
                    <div className="dest-card-body">
                      <h3
                        className="dest-card-title"
                        style={{ cursor: onOpenProperty ? 'pointer' : undefined }}
                        onClick={() => onOpenProperty?.(item.slug)}
                      >
                        {item.name}
                      </h3>
                      <p className="dest-card-address">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        <span>{item.areaLabel[lang]} &bull; {item.price}</span>
                      </p>
                      <button
                        type="button"
                        className="dest-book-link"
                        onClick={() => onBookProperty(item)}
                      >
                        {t.dest_book_btn}
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
