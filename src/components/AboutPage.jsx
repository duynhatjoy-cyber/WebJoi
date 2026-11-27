import { useEffect, useState } from 'react';
import { BANNER_SLIDES } from '../data/joiData';
import Reveal from './Reveal';

const PILLARS = [
  {
    id: 'relax',
    img: '/assets/images/brand-boutique.jpg',
    title: { vi: 'Thư giãn trọn vẹn', en: 'Relax comfortably' },
    sub: {
      vi: 'trong những không gian được thiết kế chỉn chu.',
      en: 'thoughtfully designed spaces.'
    }
  },
  {
    id: 'belong',
    img: '/assets/images/brand-home.jpg',
    title: { vi: 'Sống trọn & gắn kết', en: 'Feel alive & belong' },
    sub: {
      vi: 'trong môi trường ấm áp, gần gũi và kết nối.',
      en: 'a nurturing & connected environment.'
    }
  },
  {
    id: 'care',
    img: '/assets/images/brand-hotel.jpg',
    title: { vi: 'Cảm nhận sự tận tâm', en: 'Experience genuine care' },
    sub: {
      vi: 'từ đội ngũ Joi, thân thuộc như đang ở nhà.',
      en: 'from our people, feel truly welcome like a homie.'
    }
  },
  {
    id: 'wonder',
    img: '/assets/images/brand-partner.jpg',
    title: { vi: 'Tận hưởng khoảnh khắc bất ngờ', en: 'Enjoy surprising moments of wonder' },
    sub: {
      vi: 'để mỗi chuyến đi trở thành kỷ niệm đáng nhớ.',
      en: 'that become lasting memories.'
    }
  }
];

export default function AboutPage({ lang, onGoHome, onOpenBooking }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const [titleLine1, titleLine2] = BANNER_SLIDES[currentSlide].title[lang];

  return (
    <main className="about-page">
      {/* Hero Banner matching homepage slide & overlay */}
      <section className="hero-banner about-hero-banner" id="about-banner" aria-label="About Joi Banner">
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
            <span className="hero-eyebrow">ABOUT JOI &bull; JOI HOSPITALITY</span>
            <h1 className="hero-title">
              <span className="serif-italic">{titleLine1}</span> <span>{titleLine2}</span>
            </h1>
          </div>

          <div className="hero-dots" role="tablist" aria-label="Chọn slide">
            {BANNER_SLIDES.map((slide, idx) => (
              <button
                key={slide.image}
                type="button"
                className={`hero-dot${idx === currentSlide ? ' active' : ''}`}
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* About Joi Story Section */}
      <Reveal>
        <section className="about-story-section">
          <div className="container">
            <div className="about-story-header">
              <span className="about-eyebrow">ABOUT JOI</span>
              <h2 className="about-story-title">
                {lang === 'vi'
                  ? '“Joi” không chỉ là tên gọi – đó là cách chúng tôi làm hospitality'
                  : '“Joi” is more than a name – it is how we craft hospitality'}
              </h2>
              <div className="about-story-copy">
                <p>
                  {lang === 'vi'
                    ? 'Tại Joi, chúng tôi tin rằng trải nghiệm lưu trú tốt bắt đầu từ cảm xúc. Một không gian được thiết kế chỉn chu, một cách tiếp đón thân thiện, một chi tiết nhỏ được chuẩn bị riêng cho bạn – tất cả đều góp phần tạo nên “Joi”, theo cách rất riêng của mỗi người.'
                    : 'At Joi, we believe a great stay begins with emotion. A thoughtfully designed space, a warm welcome, a small detail prepared just for you – all come together to create “Joi” in each guest’s own personal way.'}
                </p>
                <p>
                  {lang === 'vi'
                    ? 'Joi không tìm cách phục vụ tất cả mọi người giống nhau. Thay vào đó, chúng tôi thiết kế nhiều hình thức lưu trú khác nhau, để mỗi vị khách có thể lựa chọn cách tận hưởng phù hợp nhất: từ riêng tư đến kết nối, từ tự do đến được lắng nghe và thấu hiểu.'
                    : 'Joi does not try to serve everyone the same way. Instead, we design diverse stay experiences so every guest can choose what feels right: from privacy to connection, from freedom to being genuinely heard and understood.'}
                </p>
              </div>
            </div>

            {/* 4 Pillar Cards matching sample */}
            <div className="about-pillars-grid">
              {PILLARS.map((pillar) => (
                <article className="about-pillar-card" key={pillar.id}>
                  <img src={pillar.img} alt={pillar.title[lang]} loading="lazy" />
                  <div className="about-pillar-overlay" />
                  <div className="about-pillar-content">
                    <h3 className="about-pillar-title">{pillar.title[lang]}</h3>
                    <p className="about-pillar-sub">{pillar.sub[lang]}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      {/* Full-width Mission Banner */}
      <Reveal>
        <section
          className="about-mission-banner"
          style={{ backgroundImage: "url('/assets/images/about-mission-banner.jpg')" }}
          aria-label="Joi Hospitality Mission"
        >
          <div className="about-mission-banner-overlay" />
          <div className="container about-mission-banner-inner">
            <div className="about-mission-banner-copy">
              <p className="about-mission-lead">
                {lang === 'vi'
                  ? 'Với sứ mệnh nâng tầm trải nghiệm du lịch tại Vũng Tàu,'
                  : 'With a mission to elevate travel experiences in Vung Tau,'}
              </p>
              <h2 className="about-mission-heading">
                {lang === 'vi' ? (
                  <>
                    Joi Hospitality, <strong>nơi mỗi kỳ nghỉ bắt đầu bằng sự thoải mái, và kết thúc bằng niềm vui.</strong>
                  </>
                ) : (
                  <>
                    Joi Hospitality, <strong>where every getaway begins with comfort, and ends with joy.</strong>
                  </>
                )}
              </h2>
              <p className="about-mission-desc">
                {lang === 'vi'
                  ? 'Joi Hospitality không ngừng học hỏi, hoàn thiện và khám phá những tiềm năng mới. Chúng tôi hướng đến việc trở thành đơn vị vận hành và quản lý dịch vụ lưu trú uy tín, chuyên nghiệp và giàu bản sắc, đồng hành cùng sự phát triển của du lịch địa phương.'
                  : 'Joi Hospitality continuously learns, refines, and explores new possibilities. We strive to be a trusted, professional, and distinctive hospitality operator and manager, growing alongside local tourism.'}
              </p>
              <button type="button" className="about-banner-cta" onClick={onOpenBooking}>
                {lang === 'vi' ? 'Khám phá phòng nghỉ Joi ↗' : 'Explore Joi Stays ↗'}
              </button>
            </div>
          </div>
        </section>
      </Reveal>
    </main>
  );
}
