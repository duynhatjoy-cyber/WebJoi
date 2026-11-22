import { I18N } from '../data/joiData';

export default function DiscoverSection({ lang }) {
  const t = I18N[lang];

  return (
    <section className="discover-section" id="discover">
      <div
        className="discover-bg"
        style={{ backgroundImage: "url('/assets/images/banner-3.jpg')" }}
      />
      <div className="discover-overlay" />

      <div className="container discover-content">
        <span className="discover-eyebrow">{t.disc_eyebrow}</span>
        <h2 className="discover-title">
          {t.disc_title_1}
          <br />
          <span className="serif-italic">{t.disc_title_2}</span>
        </h2>
        <p className="discover-sub">{t.disc_sub}</p>
        <a href="#booking-bar" className="discover-cta">
          {t.disc_cta}
        </a>
      </div>
    </section>
  );
}
