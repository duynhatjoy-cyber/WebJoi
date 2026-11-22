import { useRef } from 'react';
import { COLLECTIONS, I18N } from '../data/joiData';

export default function ExperiencesSection({ lang, onOpenCollection }) {
  const t = I18N[lang];
  const trackRef = useRef(null);

  const scrollTrack = (direction) => {
    if (!trackRef.current) return;
    const cardWidth = trackRef.current.firstElementChild?.offsetWidth || 300;
    trackRef.current.scrollBy({
      left: direction * (cardWidth + 24),
      behavior: 'smooth'
    });
  };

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

        <div className="exp-carousel-wrap">
          <button
            type="button"
            className="exp-nav-btn prev"
            onClick={() => scrollTrack(-1)}
            aria-label="Lướt sang trái"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <div className="cards-track" ref={trackRef}>
            {COLLECTIONS.map((col) => (
              <article className="exp-card" key={col.id}>
                <div className="exp-media portrait">
                  <img src={col.image} alt={col.title} loading="lazy" />
                </div>
                <div className="exp-body">
                  <h3 className="exp-title">{col.title}</h3>
                  <p className="exp-desc">{col.desc[lang]}</p>
                  <button
                    type="button"
                    className="exp-link"
                    onClick={() => onOpenCollection(col.id)}
                  >
                    <span>{t.explore_more}</span>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </button>
                </div>
              </article>
            ))}
          </div>

          <button
            type="button"
            className="exp-nav-btn next"
            onClick={() => scrollTrack(1)}
            aria-label="Lướt sang phải"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
