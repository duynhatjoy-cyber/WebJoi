import { useEffect, useState } from 'react';
import { COLLECTIONS, I18N } from '../data/joiData';

export default function ExperiencesSection({ lang, onOpenCollection }) {
  const t = I18N[lang];
  const collections = COLLECTIONS;
  // Clone first 3 cards at the end for seamless infinite forward sliding
  const extendedCollections = [...collections, ...collections.slice(0, 3)];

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
    if (activeIndex >= collections.length) {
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
      setActiveIndex(collections.length);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setNoTransition(false);
          setActiveIndex(collections.length - 1);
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

  const dotIndex = activeIndex % collections.length;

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
              {extendedCollections.map((col, idx) => (
                <article className="exp-card" key={`${col.id}-${idx}`}>
                  <div className="exp-media">
                    <img src={col.image} alt={col.title} />
                  </div>
                  <div className="exp-body">
                    <span className="exp-eyebrow">{col.tag[lang]}</span>
                    <h3 className="exp-title">{col.title}</h3>
                    <p className="exp-desc">{col.desc[lang]}</p>
                    <button
                      type="button"
                      className="exp-link"
                      onClick={() => onOpenCollection(col.id)}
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

        <div className="exp-dots" role="tablist" aria-label="Chọn dòng thương hiệu">
          {collections.map((col, idx) => (
            <button
              key={col.id}
              type="button"
              className={`exp-dot${dotIndex === idx ? ' active' : ''}`}
              onClick={() => {
                setNoTransition(false);
                setActiveIndex(idx);
              }}
              aria-label={col.title}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
