import { useEffect, useState } from 'react';
import { DESTINATION_LISTINGS, I18N } from '../data/joiData';

const BRAND_LABELS = {
  boutique: 'JOI BOUTIQUE',
  hotel: 'JOI HOTEL',
  home: 'JOI HOME',
  partner: 'JOI PARTNER'
};

export default function ExperiencesSection({ lang, onOpenCollection }) {
  const t = I18N[lang];
  const hotels = DESTINATION_LISTINGS;
  // Clone first 3 cards at the end for seamless infinite forward sliding
  const extendedHotels = [...hotels, ...hotels.slice(0, 3)];

  const [activeIndex, setActiveIndex] = useState(0);
  const [noTransition, setNoTransition] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setNoTransition(false);
      setActiveIndex((prev) => prev + 1);
    }, 3600);
    return () => clearInterval(timer);
  }, [paused]);

  const handleTransitionEnd = () => {
    if (activeIndex >= hotels.length) {
      setNoTransition(true);
      setActiveIndex(0);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setNoTransition(false);
        });
      });
    }
  };

  const handlePrev = () => {
    if (activeIndex <= 0) {
      setNoTransition(true);
      setActiveIndex(hotels.length);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setNoTransition(false);
          setActiveIndex(hotels.length - 1);
        });
      });
    } else {
      setNoTransition(false);
      setActiveIndex((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    setNoTransition(false);
    setActiveIndex((prev) => prev + 1);
  };

  const dotIndex = activeIndex % hotels.length;

  return (
    <section className="experiences-section" id="experiences">
      <div className="container">
        <div className="section-heading">
          <h2 className="section-title uppercase-heading">
            {t.sec2_title_1}
            <br />
            {t.sec2_title_2}
          </h2>
          <p className="section-subtitle">{t.sec2_subtitle}</p>
        </div>

        <div
          className="exp-carousel-wrap"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <button
            type="button"
            className="exp-nav-btn prev"
            onClick={handlePrev}
            aria-label="Slide trước"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <div className="exp-viewport">
            <div
              className={`cards-slider-track${noTransition ? ' no-transition' : ''}`}
              style={{ '--slide-index': activeIndex }}
              onTransitionEnd={handleTransitionEnd}
            >
              {extendedHotels.map((hotel, idx) => (
                <article className="exp-card" key={`${hotel.id}-${idx}`}>
                  <div className="exp-media">
                    <img src={hotel.img} alt={hotel.name} />
                  </div>
                  <div className="exp-body">
                    <span className="exp-eyebrow">
                      {BRAND_LABELS[hotel.category] || 'JOI HOSPITALITY'} &bull; {hotel.areaLabel[lang]}
                    </span>
                    <h3 className="exp-title">{hotel.name}</h3>
                    <p className="exp-desc">{hotel.desc[lang]}</p>
                    <button
                      type="button"
                      className="exp-link"
                      onClick={() => onOpenCollection(hotel.category)}
                    >
                      <span>{t.explore_more}</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="exp-nav-btn next"
            onClick={handleNext}
            aria-label="Slide tiếp theo"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>

        <div className="exp-dots" role="tablist" aria-label="Chọn slide khách sạn">
          {hotels.map((hotel, idx) => (
            <button
              key={hotel.id}
              type="button"
              className={`exp-dot${dotIndex === idx ? ' active' : ''}`}
              onClick={() => {
                setNoTransition(false);
                setActiveIndex(idx);
              }}
              aria-label={hotel.name}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
