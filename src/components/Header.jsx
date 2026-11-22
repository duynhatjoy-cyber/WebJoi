import { useEffect, useState } from 'react';
import { I18N } from '../data/joiData';

export default function Header({ lang, onChangeLang, onOpenDrawer }) {
  const [scrolled, setScrolled] = useState(false);
  const t = I18N[lang];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
      <div className="header-inner">
        {/* Logo Joi đặt góc ngoài cùng bên trái */}
        <a href="#banner" className="brand-logo" aria-label="Joi Hospitality Home">
          <img
            src="/assets/images/joi-logo.png"
            alt="Joi Hospitality"
            className="header-logo-img"
          />
        </a>

        {/* Bên phải: Nav text + Chuyển ngữ VN - ENG + 3 dấu gạch ngang */}
        <div className="header-right">
          <nav className="main-nav" aria-label="Primary Navigation">
            <a href="#booking-bar" className="nav-link">{t.nav_booking}</a>
            <a href="#experiences" className="nav-link">{t.nav_about}</a>
            <a href="#experiences" className="nav-link">{t.nav_joi}</a>
            <a href="#corporate" className="nav-link">{t.nav_corporate}</a>
            <a href="#experiences" className="nav-link">{t.nav_experience}</a>
          </nav>

          <div className="lang-switch" role="group" aria-label="Language switcher">
            <button
              type="button"
              className={`lang-btn${lang === 'vi' ? ' active' : ''}`}
              onClick={() => onChangeLang('vi')}
            >
              VN
            </button>
            <span className="lang-divider">|</span>
            <button
              type="button"
              className={`lang-btn${lang === 'en' ? ' active' : ''}`}
              onClick={() => onChangeLang('en')}
            >
              ENG
            </button>
          </div>

          <button
            type="button"
            className="menu-toggle"
            aria-label="Mở menu tất cả trang"
            onClick={onOpenDrawer}
          >
            <span className="hamburger-line" />
            <span className="hamburger-line" />
            <span className="hamburger-line" />
          </button>
        </div>
      </div>
    </header>
  );
}
