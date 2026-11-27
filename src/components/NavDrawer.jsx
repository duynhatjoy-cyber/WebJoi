import { getMemberTier, I18N } from '../data/joiData';

export default function NavDrawer({
  open,
  lang,
  onChangeLang,
  onClose,
  onOpenCollection,
  onNavigate,
  user,
  onOpenAuth,
  onLogout
}) {
  const t = I18N[lang];
  const tierInfo = user ? getMemberTier(user.nightsStayed || 0) : null;

  const handleLinkClick = (collectionId, page = 'home', sectionId) => {
    onClose();
    if (onNavigate && (page === 'about' || sectionId)) {
      onNavigate(page, sectionId);
    }
    if (collectionId) {
      onOpenCollection(collectionId);
    }
  };

  return (
    <>
      <div
        className={`drawer-backdrop${open ? ' open' : ''}`}
        onClick={onClose}
        aria-hidden={!open}
      />
      <aside className={`nav-drawer${open ? ' open' : ''}`} aria-hidden={!open}>
        <div className="drawer-header">
          <img
            src="/assets/images/joi-logo.png"
            alt="Joi Hospitality"
            className="drawer-logo-img"
          />
          <button type="button" className="drawer-close" onClick={onClose} aria-label="Đóng menu">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="drawer-body">
          <p className="drawer-label">{t.drawer_all_pages}</p>
          <ul className="drawer-links">
            <li><a href="/#booking-bar" className="drawer-link" onClick={(e) => { e.preventDefault(); handleLinkClick(null, 'home', 'booking-bar'); }}>{t.nav_booking}</a></li>
            <li><a href="/ve-chung-toi" className="drawer-link" onClick={(e) => { e.preventDefault(); handleLinkClick(null, 'about'); }}>{t.nav_about}</a></li>
            <li><a href="/joi-hospitality" className="drawer-link" onClick={(e) => { e.preventDefault(); handleLinkClick(null, 'hospitality'); }}>{t.nav_joi}</a></li>
            <li><a href="/#corporate" className="drawer-link" onClick={(e) => { e.preventDefault(); handleLinkClick(null, 'home', 'corporate'); }}>{t.nav_corporate}</a></li>
            <li><a href="/#gallery" className="drawer-link" onClick={(e) => { e.preventDefault(); handleLinkClick(null, 'home', 'gallery'); }}>{t.nav_experience}</a></li>
          </ul>

          <div className="drawer-divider" />

          <p className="drawer-label">{t.drawer_more_pages}</p>
          <ul className="drawer-links secondary">
            <li>
              <a href="/joi-boutique" className="drawer-link" onClick={(e) => { e.preventDefault(); onClose(); onNavigate?.('brand-detail', null, 'boutique'); }}>
                JOI BOUTIQUE
              </a>
            </li>
            <li>
              <a href="/joi-hotel" className="drawer-link" onClick={(e) => { e.preventDefault(); onClose(); onNavigate?.('brand-detail', null, 'hotel'); }}>
                JOI HOTEL
              </a>
            </li>
            <li>
              <a href="/joi-home" className="drawer-link" onClick={(e) => { e.preventDefault(); onClose(); onNavigate?.('brand-detail', null, 'home'); }}>
                JOI HOME
              </a>
            </li>
            <li>
              <a href="/joi-partner" className="drawer-link" onClick={(e) => { e.preventDefault(); onClose(); onNavigate?.('brand-detail', null, 'partner'); }}>
                JOI PARTNER
              </a>
            </li>
            <li><a href="#experiences" className="drawer-link" onClick={() => handleLinkClick()}>{t.drawer_offers}</a></li>
            <li><a href="#experiences" className="drawer-link" onClick={() => handleLinkClick()}>{t.drawer_destinations}</a></li>
            <li><a href="#contact" className="drawer-link" onClick={() => handleLinkClick()}>{t.drawer_contact}</a></li>
          </ul>
        </div>

        <div className="drawer-footer">
          {user ? (
            <div className="drawer-user-row">
              <div>
                <strong>{user.name}</strong>
                <span className="drawer-user-tier">
                  {tierInfo.current.name} &bull; {user.nightsStayed || 0} {t.auth_nights_stayed}
                </span>
              </div>
              <button
                type="button"
                className="drawer-logout-btn"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
              >
                {t.auth_logout}
              </button>
            </div>
          ) : (
            <div className="drawer-auth-group">
              <button
                type="button"
                className="drawer-login-btn"
                onClick={() => {
                  onClose();
                  onOpenAuth('login');
                }}
              >
                {t.auth_login}
              </button>
              <button
                type="button"
                className="drawer-auth-btn"
                onClick={() => {
                  onClose();
                  onOpenAuth('signup');
                }}
              >
                {t.auth_signup}
              </button>
            </div>
          )}
          <div className="drawer-lang">
            <span>{t.drawer_language}</span>
            <div className="lang-switch dark">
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
          </div>
          <p className="drawer-hotline">Hotline: 1900 6868 &bull; hello@joihospitality.vn</p>
        </div>
      </aside>
    </>
  );
}
