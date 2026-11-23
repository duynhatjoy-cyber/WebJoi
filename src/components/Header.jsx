import { useEffect, useState } from 'react';
import { I18N } from '../data/joiData';

export default function Header({ lang, onChangeLang, onOpenDrawer, activePage, onNavigate }) {
  const [scrolled, setScrolled] = useState(false);
  const t = I18N[lang];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNav = (e, page, sectionId) => {
    if (!onNavigate) return;
    if (page === 'about' || activePage === 'about') {
      e.preventDefault();
      onNavigate(page, sectionId);
    }
  };

  return (
    <header className={`site-header${scrolled ? ' scrolled' : ''}`}>
      <div className="header-inner">
        <a
          href="#banner"
          className="brand-logo"
          aria-label="Joi Hospitality Home"
          onClick={(e) => handleNav(e, 'home', 'banner')}
        >
          <img
            src="/assets/images/joi-logo.png"
            alt="Joi Hospitality"
            className="header-logo-img"
          />
        </a>

        <nav className="main-nav" aria-label="Primary Navigation">
          <a href="#booking-bar" className="nav-link" onClick={(e) => handleNav(e, 'home', 'booking-bar')}>{t.nav_booking}</a>
          <a
            href="#about-joi"
            className={`nav-link${activePage === 'about' ? ' active' : ''}`}
            onClick={(e) => handleNav(e, 'about')}
          >
            {t.nav_about}
          </a>
          <a href="#experiences" className="nav-link" onClick={(e) => handleNav(e, 'home', 'experiences')}>{t.nav_joi}</a>
          <a href="#corporate" className="nav-link" onClick={(e) => handleNav(e, 'home', 'corporate')}>{t.nav_corporate}</a>
          <a href="#experiences" className="nav-link" onClick={(e) => handleNav(e, 'home', 'experiences')}>{t.nav_experience}</a>
        </nav>

        <div className="header-right">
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
