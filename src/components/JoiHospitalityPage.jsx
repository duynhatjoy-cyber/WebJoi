import { useState } from 'react';
import { COLLECTIONS, DESTINATION_LISTINGS, PROPERTIES } from '../data/joiData';
import Reveal from './Reveal';

const BRAND_DESCRIPTIONS = {
  boutique: {
    vi: 'Là không gian nơi tinh thần và dấu ấn đặc trưng của Joi Hospitality được thể hiện rõ nét nhất. Đây không chỉ là một nơi lưu trú, mà là một trải nghiệm được thiết kế dành cho những ai tìm kiếm sự tinh tế, riêng biệt và cảm xúc trong từng khoảnh khắc nghỉ ngơi.',
    en: 'The space where the spirit and signature identity of Joi Hospitality shine brightest. More than a place to stay, it is an experience crafted for those seeking refinement, individuality, and emotion in every moment of rest.'
  },
  hotel: {
    vi: 'Là lựa chọn lưu trú dành cho những ai đề cao sự tiện nghi và thoải mái, mang đến trải nghiệm lưu trú dễ dàng và an tâm trong suốt kỳ nghỉ.',
    en: 'An accommodation choice for those who value convenience and comfort, delivering an effortless and reassuring stay throughout your journey.'
  },
  home: {
    vi: 'Được thiết kế với ngôn ngữ tinh tế và ấm áp hơn, Joi Home mang đến trải nghiệm sống nhẹ nhàng, riêng tư và gần gũi, phù hợp cho những kỳ nghỉ cần sự thoải mái và tự do.',
    en: 'Designed with a warmer, more refined aesthetic, Joi Home offers a gentle, private, and intimate living experience ideal for relaxing, unhurried stays.'
  },
  partner: {
    vi: 'Mạng lưới các cơ sở lưu trú được Joi Hospitality chọn lọc và hợp tác, cùng chia sẻ tiêu chuẩn vận hành, tinh thần phục vụ và định hướng trải nghiệm.',
    en: 'A network of accommodation properties carefully selected and partnered with Joi Hospitality, sharing the same operational standards, service spirit, and guest experience vision.'
  }
};

const BRAND_LINKS = {
  hotel: 'https://pelican-y08h2p.my.canva.site/joi-hotel',
  home: 'https://pelican-y08h2p.my.canva.site/joi-home',
  partner: 'https://pelican-y08h2p.my.canva.site/joi-partner'
};

const BRAND_IMAGES = {
  boutique: '/assets/images/brand-boutique.jpg',
  hotel: '/assets/images/brand-hotel.jpg',
  home: '/assets/images/brand-home.jpg',
  partner: '/assets/images/brand-partner.jpg'
};

function getBrandProperties(brandId) {
  const fromListings = DESTINATION_LISTINGS.filter((item) => item.category === brandId);
  const fromProps = PROPERTIES.filter((p) => p.collection === brandId).map((p, idx) => ({
    id: `${brandId}-prop-${idx}`,
    name: p.name,
    img: p.img
  }));

  const merged = [...fromListings];
  for (const extra of fromProps) {
    if (merged.length >= 3) break;
    if (!merged.some((m) => m.name === extra.name)) {
      merged.push(extra);
    }
  }
  return merged.slice(0, 3);
}

export default function JoiHospitalityPage({ lang, onOpenBooking, onExploreBrand }) {
  const [selectedBrand, setSelectedBrand] = useState('all');

  const visibleBrands =
    selectedBrand === 'all'
      ? COLLECTIONS
      : COLLECTIONS.filter((col) => col.id === selectedBrand);

  return (
    <main className="joi-hospitality-page">
      {/* Hero Banner using looping video clip */}
      <section className="hero-banner joi-brands-hero" id="joi-brands-banner" aria-label="Joi Hospitality Banner">
        <video
          className="hero-video-bg"
          autoPlay
          muted
          loop
          playsInline
          poster="/assets/images/banner-1.jpg"
        >
          <source src="/assets/videos/joi-hospitality-clip.mp4" type="video/mp4" />
        </video>
        <div className="hero-overlay joi-brands-overlay" />

        <div className="hero-center joi-brands-hero-center">
          <div className="joi-brands-hero-copy">
            <span className="hero-eyebrow">JOI HOSPITALITY &bull; BRAND COLLECTIVE</span>
            <h1 className="joi-brands-hero-title">
              {lang === 'vi'
                ? 'Một tinh thần – nhiều cách tận hưởng'
                : 'One Spirit – Many Ways to Enjoy'}
            </h1>
            <p className="joi-brands-hero-sub">
              {lang === 'vi'
                ? 'Dù lựa chọn hình thức nào, khách hàng của Joi luôn được trải nghiệm cùng một tiêu chuẩn: chỉn chu, tinh tế và mang đậm dấu ấn riêng.'
                : 'Whichever stay you choose, Joi guests always experience the same standard: meticulous, refined, and rich with distinctive character.'}
            </p>
          </div>
        </div>
      </section>

      {/* Horizontal Brand Filter Bar */}
      <section className="brands-filter-bar" aria-label="Thương hiệu Joi Hospitality">
        <div className="container">
          <div className="brands-filter-track" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={selectedBrand === 'all'}
              className={`brand-filter-tab${selectedBrand === 'all' ? ' active' : ''}`}
              onClick={() => setSelectedBrand('all')}
            >
              <span className="brand-tab-main">
                {lang === 'vi' ? 'Tất cả thương hiệu' : 'All Brands'}
              </span>
            </button>

            {COLLECTIONS.map((col) => (
              <button
                key={col.id}
                type="button"
                role="tab"
                aria-selected={selectedBrand === col.id}
                className={`brand-filter-tab${selectedBrand === col.id ? ' active' : ''}`}
                onClick={() => setSelectedBrand(col.id)}
              >
                <span className="brand-tab-wordmark">{col.title}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Brand Showcase Blocks (Split Hero Card + 3 Property Cards) */}
      <section className="brands-showcase-section">
        <div className="container">
          <div className="brands-showcase-list">
            {visibleBrands.map((col) => {
              const brandProps = getBrandProperties(col.id);
              const descText = BRAND_DESCRIPTIONS[col.id]?.[lang] || col.desc[lang];
              const isReversed = col.id === 'hotel' || col.id === 'partner';

              return (
                <Reveal key={col.id}>
                  <div className="brand-block">
                    <article className={`brand-hero-split${isReversed ? ' reversed' : ''}`}>
                      <div className="brand-hero-media">
                        <img
                          src={BRAND_IMAGES[col.id] || col.image}
                          alt={col.title}
                          loading="lazy"
                          style={col.id === 'home' ? { objectPosition: 'center 30%' } : undefined}
                        />
                      </div>

                      <div className="brand-hero-content">
                        <h2 className="brand-hero-title">{col.title.toUpperCase()}</h2>
                        <p className="brand-hero-desc">{descText}</p>
                        <button
                          type="button"
                          className="brand-explore-link"
                          onClick={() => (onExploreBrand ? onExploreBrand(col.id) : onOpenBooking(col.id))}
                        >
                          <span>
                            {lang === 'vi' ? `Khám phá ${col.title}` : `Explore ${col.title}`}
                          </span>
                          <span aria-hidden="true">↗</span>
                        </button>
                      </div>
                    </article>

                    <div className="brand-properties-grid">
                      {brandProps.map((prop) => (
                        <button
                          key={prop.id}
                          type="button"
                          className="brand-prop-card"
                          onClick={() => onOpenBooking(col.id)}
                        >
                          <img src={prop.img} alt={prop.name} loading="lazy" />
                          <div className="brand-prop-overlay" />
                          <div className="brand-prop-footer">
                            <span className="brand-prop-name">{prop.name}</span>
                            <span className="brand-prop-arrow" aria-hidden="true">↗</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Joi Standard Banner */}
      <Reveal>
        <section
          className="brands-standard-banner"
          style={{ backgroundImage: "url('/assets/images/about-mission-banner.jpg')" }}
          aria-label="Joi Standard Banner"
        >
          <div className="brands-standard-banner-overlay" />
          <div className="container brands-standard-banner-inner">
            <span className="brands-standard-banner-eyebrow">JOI STANDARD</span>
            <h2 className="brands-standard-banner-title">
              {lang === 'vi'
                ? 'Một tiêu chuẩn đồng nhất trên mọi điểm đến'
                : 'One Consistent Standard Across Every Stay'}
            </h2>
            <p className="brands-standard-banner-sub">
              {lang === 'vi'
                ? 'Chỉn chu trong từng chi tiết • Tinh tế trong không gian sống • Mang đậm dấu ấn riêng của Joi Hospitality.'
                : 'Meticulous in every detail • Refined in every space • Unmistakably Joi Hospitality.'}
            </p>
            <button
              type="button"
              className="brands-standard-banner-cta"
              onClick={() => onOpenBooking('all')}
            >
              {lang === 'vi' ? 'Đặt phòng ngay' : 'Book Your Stay'}
            </button>
          </div>
        </section>
      </Reveal>
    </main>
  );
}
