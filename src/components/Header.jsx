import { useEffect, useRef, useState } from 'react';
import { getMemberTier, I18N } from '../data/joiData';

export default function Header({
  lang,
  onChangeLang,
  onOpenDrawer,
  activePage,
  onNavigate,
  user,
  onOpenAuth,
  onLogout
}) {
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const t = I18N[lang];

  const handleNav = (e, page, sectionId) => {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(page, sectionId);
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('click', handleOutside);
    return () => document.removeEventListener('click', handleOutside);
  }, []);

  const tierInfo = user ? getMemberTier(user.nightsStayed || 0) : null;
  const nights = user?.nightsStayed || 0;
  const progressPct = tierInfo?.next
    ? Math.min(
        100,
        Math.round(
          ((nights - tierInfo.current.minNights) /
            (tierInfo.next.minNights - tierInfo.current.minNights)) *
            100
        )
      )
    : 100;

  return (
    <header
      className={`site-header${scrolled || activePage === 'property-detail' ? ' scrolled' : ''}${
        activePage === 'property-detail' ? ' solid-header' : ''
      }`}
    >
      <div className="header-inner">
        <a
          href="/"
          className="brand-logo"
          aria-label="Joi Hospitality Home"
          onClick={(e) => handleNav(e, 'home')}
        >
          <img
            src="/assets/images/joi-logo.png"
            alt="Joi Hospitality"
            className="header-logo-img"
          />
        </a>

        <nav className="main-nav" aria-label="Primary Navigation">
          <a href="/#booking-bar" className="nav-link" onClick={(e) => handleNav(e, 'home', 'booking-bar')}>{t.nav_booking}</a>
          <a href="/ve-chung-toi" className={`nav-link${activePage === 'about' ? ' active' : ''}`} onClick={(e) => handleNav(e, 'about')}>{t.nav_about}</a>
          <a href="/joi-hospitality" className={`nav-link${activePage === 'hospitality' || activePage === 'brand-detail' ? ' active' : ''}`} onClick={(e) => handleNav(e, 'hospitality')}>{t.nav_joi}</a>
          <a href="/#corporate" className="nav-link" onClick={(e) => handleNav(e, 'home', 'corporate')}>{t.nav_corporate}</a>
          <a href="/#gallery" className="nav-link" onClick={(e) => handleNav(e, 'home', 'gallery')}>{t.nav_experience}</a>
        </nav>

        <div className="header-right">
          {user ? (
            <div className="user-menu-wrap" ref={userMenuRef}>
              <button
                type="button"
                className="user-trigger"
                aria-expanded={userMenuOpen}
                onClick={() => setUserMenuOpen((p) => !p)}
              >
                <span className="user-avatar">{user.name.charAt(0).toUpperCase()}</span>
                <span className="user-name-text">{user.name}</span>
                <span
                  className="user-tier-badge"
                  style={{ backgroundColor: tierInfo.current.color }}
                >
                  {tierInfo.current.name}
                </span>
              </button>

              {userMenuOpen && (
                <div className="user-popover">
                  <div className="user-pop-head">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>

                  <div className="user-tier-box">
                    <div className="user-tier-row">
                      <span
                        className="user-tier-pill"
                        style={{ backgroundColor: tierInfo.current.color }}
                      >
                        {tierInfo.current.name}
                      </span>
                      <span className="user-nights">
                        {nights} {t.auth_nights_stayed}
                      </span>
                    </div>

                    <div className="tier-progress-track">
                      <div
                        className="tier-progress-fill"
                        style={{
                          width: `${progressPct}%`,
                          backgroundColor: tierInfo.current.color
                        }}
                      />
                    </div>

                    <p className="user-tier-hint">
                      {tierInfo.next
                        ? t.auth_next_tier
                            .replace('{n}', tierInfo.next.minNights - nights)
                            .replace('{tier}', tierInfo.next.name)
                        : t.auth_max_tier}
                    </p>
                    <p className="user-tier-perk">✦ {tierInfo.current.perk[lang]}</p>
                  </div>

                  <button
                    type="button"
                    className="user-logout-btn"
                    onClick={() => {
                      setUserMenuOpen(false);
                      onLogout();
                    }}
                  >
                    {t.auth_logout}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="header-auth-group">
              <button
                type="button"
                className="header-login-btn"
                onClick={() => onOpenAuth('login')}
              >
                {t.auth_login}
              </button>
              <button
                type="button"
                className="header-signup-btn"
                onClick={() => onOpenAuth('signup')}
              >
                {t.auth_signup}
              </button>
            </div>
          )}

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
