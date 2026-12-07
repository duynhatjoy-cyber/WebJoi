import { useState } from 'react';

export default function Footer({ lang }) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [contactOpen, setContactOpen] = useState(false);

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    setFeedbackSent(true);
  };

  return (
    <>
      <footer className="site-footer" id="contact">
        <div className="container">
          {/* Top 3-Column Area */}
          <div className="footer-top">
            {/* Col 1: Official Joi Logo */}
            <div className="footer-logo-col">
              <a href="#banner" className="footer-script-logo" aria-label="Joi Hospitality">
                <img
                  src="/assets/images/joi-logo.png"
                  alt="Joi Hospitality"
                  className="footer-logo-img"
                />
                <span className="footer-logo-sub">HOSPITALITY</span>
              </a>
            </div>

            {/* Col 2: Share your thoughts */}
            <div className="footer-feedback-col">
              <h3 className="footer-feedback-title">
                Your experience at JOI HOSPITALITY is important to us.
              </h3>
              <p className="footer-feedback-sub">
                Share your thoughts so we can create a better experience for you next time.
              </p>
              <button
                type="button"
                className="footer-feedback-btn"
                onClick={() => {
                  setFeedbackSent(false);
                  setFeedbackText('');
                  setFeedbackOpen(true);
                }}
              >
                Share your thoughts
              </button>
            </div>

            {/* Col 3: Follow us on + Hotline & Emails */}
            <div className="footer-contact-col">
              <div className="footer-follow-title">Follow us on</div>
              <div className="footer-socials">
                <a href="#contact" aria-label="Facebook" className="social-circle">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                  </svg>
                </a>
                <a href="#contact" aria-label="Instagram" className="social-circle">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
                <a href="#contact" aria-label="TikTok" className="social-circle">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z" />
                  </svg>
                </a>
                <a href="mailto:Info.joihospitality@gmail.com" aria-label="Email" className="social-circle">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="M22 6l-10 7L2 6" />
                  </svg>
                </a>
                <a href="tel:0763461843" aria-label="Phone" className="social-circle">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </a>
              </div>

              <div className="footer-contact-list">
                <a href="tel:0763461843" className="footer-contact-row">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <div>
                    <span className="fc-label">Hotline</span>
                    <strong className="fc-value">076 346 1843</strong>
                  </div>
                </a>

                <a href="mailto:Info.joihospitality@gmail.com" className="footer-contact-row">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="M22 6l-10 7L2 6" />
                  </svg>
                  <div>
                    <span className="fc-label">Email</span>
                    <strong className="fc-value">Info.joihospitality@gmail.com</strong>
                  </div>
                </a>

                <a href="mailto:salesb2b.joihospitality@gmail.com" className="footer-contact-row">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  <div>
                    <span className="fc-label">Email for partner</span>
                    <strong className="fc-value">salesb2b.joihospitality@gmail.com</strong>
                  </div>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom 4-Column Sitemap */}
          <div className="footer-sitemap">
            <div className="footer-col">
              <h4 className="footer-col-heading">Joi Hospitality</h4>
              <ul className="footer-link-list">
                <li><a href="#experiences"><span>›</span> Joi Boutique</a></li>
                <li><a href="#experiences"><span>›</span> Joi Hotel</a></li>
                <li><a href="#experiences"><span>›</span> Joi Home</a></li>
                <li><a href="#experiences"><span>›</span> Joi Partner</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-col-heading">My Hotel</h4>
              <ul className="footer-link-list">
                <li><a href="#destinations"><span>›</span> Joi Boutique Bãi Trước</a></li>
                <li><a href="#destinations"><span>›</span> Joi Boutique Bãi Sau</a></li>
                <li><a href="#destinations"><span>›</span> Joi Hotel Hoàng Anh</a></li>
                <li><a href="#destinations"><span>›</span> Joi Hotel Anthony</a></li>
                <li><a href="#destinations"><span>›</span> Joi Home The Hidden Villa</a></li>
                <li><a href="#destinations"><span>›</span> Joi Home Beachfront</a></li>
                <li><a href="#destinations"><span>›</span> Joi Hotel Central</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-col-heading">My Partners</h4>
              <ul className="footer-link-list">
                <li><a href="#destinations"><span>›</span> Kim Minh Boutique</a></li>
                <li><a href="#destinations"><span>›</span> Kim Minh Apartment</a></li>
              </ul>

              <h4 className="footer-col-heading footer-col-sub">Booking</h4>
              <ul className="footer-link-list">
                <li><a href="#booking-bar"><span>›</span> Đặt phòng cá nhân</a></li>
                <li><a href="#corporate"><span>›</span> Dành cho doanh nghiệp</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-col-heading">Chính sách lưu trú</h4>
              <ul className="footer-link-list">
                <li><a href="#blog"><span>›</span> Chính sách hủy phòng, thay đổi đặt phòng, bảo lưu</a></li>
                <li><a href="#blog"><span>›</span> Chính sách nhận &amp; trả phòng</a></li>
                <li><a href="#blog"><span>›</span> Chính sách lưu trú &amp; sử dụng phòng</a></li>
                <li><a href="#blog"><span>›</span> Chính sách bảo mật thông tin</a></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Collapsible Floating Contact Icon -> Expands Messenger, Zalo, Call + Back to Top */}
        <div className="footer-floating-actions">
          {contactOpen && (
            <div className="contact-stack open" aria-label="Kênh liên hệ nhanh">
              <a
                href="https://m.me/joihospitality"
                target="_blank"
                rel="noopener noreferrer"
                className="fab-contact mess"
                aria-label="Messenger"
                title="Messenger"
              >
                <span className="fab-circle">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.14 2 11.25c0 2.91 1.45 5.5 3.72 7.2V22l3.4-1.87c.91.25 1.88.39 2.88.39 5.52 0 10-4.14 10-9.25S17.52 2 12 2zm1 12.43l-2.55-2.72-4.97 2.72 5.47-5.8 2.61 2.72 4.91-2.72-5.47 5.8z" />
                  </svg>
                </span>
              </a>

              <a
                href="https://zalo.me/0763461843"
                target="_blank"
                rel="noopener noreferrer"
                className="fab-contact zalo"
                aria-label="Zalo"
                title="Zalo"
              >
                <span className="fab-circle fab-zalo-text">Zalo</span>
              </a>

              <a
                href="tel:0763461843"
                className="fab-contact call"
                aria-label="Call 076 346 1843"
                title="076 346 1843"
              >
                <span className="fab-circle">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </span>
              </a>
            </div>
          )}

          <button
            type="button"
            className={`fab-contact-toggle${contactOpen ? ' open' : ''}`}
            aria-expanded={contactOpen}
            aria-label={lang === 'vi' ? 'Liên hệ nhanh' : 'Quick Contact'}
            title={lang === 'vi' ? 'Liên hệ nhanh' : 'Quick Contact'}
            onClick={() => setContactOpen((prev) => !prev)}
          >
            {contactOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            )}
          </button>

          <a href="#banner" className="scroll-top-btn" aria-label="Lên đầu trang">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M18 15l-6-6-6 6" />
            </svg>
          </a>
        </div>
      </footer>

      {/* Share Your Thoughts Modal */}
      {feedbackOpen && (
        <div
          className="modal-backdrop open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFeedbackOpen(false);
          }}
        >
          <div className="feedback-modal" role="dialog" aria-modal="true">
            <button
              type="button"
              className="modal-close feedback-close"
              onClick={() => setFeedbackOpen(false)}
              aria-label="Đóng"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
            {feedbackSent ? (
              <div className="corp-success">
                <div className="corp-success-icon">✓</div>
                <h4>{lang === 'vi' ? 'Cảm ơn chia sẻ của bạn!' : 'Thank you for your feedback!'}</h4>
                <p>
                  {lang === 'vi'
                    ? 'Joi Hospitality luôn trân trọng mọi góp ý để hoàn thiện trải nghiệm.'
                    : 'Joi Hospitality truly values your thoughts to serve you better.'}
                </p>
              </div>
            ) : (
              <form className="corp-form" onSubmit={handleFeedbackSubmit}>
                <h3 className="corp-form-title">Share your thoughts</h3>
                <label className="corp-field">
                  <span>{lang === 'vi' ? 'Trải nghiệm của bạn tại Joi Hospitality' : 'Your experience at Joi Hospitality'} *</span>
                  <textarea
                    rows="4"
                    required
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder={lang === 'vi' ? 'Chia sẻ cảm nhận của bạn...' : 'Write your thoughts here...'}
                  />
                </label>
                <button type="submit" className="corp-submit-btn">
                  {lang === 'vi' ? 'Gửi góp ý' : 'Send Feedback'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
