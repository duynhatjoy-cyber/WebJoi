import { useState } from 'react';
import { I18N } from '../data/joiData';

export default function CorporateSection({ lang }) {
  const t = I18N[lang];
  const [modalOpen, setModalOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    support: t.corp_support_opts[0]
  });

  const handleOpen = () => {
    setSubmitted(false);
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <>
      <section className="corporate-section" id="corporate">
        <div
          className="corporate-bg"
          style={{ backgroundImage: "url('/assets/images/banner-2.jpg')" }}
        />
        <div className="corporate-overlay" />

        <div className="container corporate-content">
          <h2 className="corporate-title">{t.corp_title}</h2>
          <p className="corporate-desc">{t.corp_desc}</p>
          <button type="button" className="corporate-cta" onClick={handleOpen}>
            {t.corp_cta}
          </button>
        </div>
      </section>

      {modalOpen && (
        <div
          className="modal-backdrop open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="corp-modal" role="dialog" aria-modal="true">
            <button
              type="button"
              className="corp-modal-close"
              onClick={() => setModalOpen(false)}
              aria-label="Đóng"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>

            <div className="corp-modal-left">
              <div className="corp-dots-decor" aria-hidden="true">
                {Array.from({ length: 9 }).map((_, i) => (
                  <span key={i} />
                ))}
              </div>

              <h3 className="corp-modal-heading">
                <span className="corp-heading-white">{t.corp_modal_line1}</span>
                <span className="corp-heading-gold">{t.corp_modal_line2}</span>
              </h3>

              <p className="corp-modal-intro">
                {t.corp_modal_intro_1}
                <strong>{t.corp_modal_intro_b1}</strong>
                {t.corp_modal_intro_2}
                <strong>{t.corp_modal_intro_b2}</strong>
                {t.corp_modal_intro_3}
              </p>

              <div className="corp-contact-pills">
                <a href="tel:+84369529943" className="corp-pill">
                  +84 369 529 943
                </a>
                <a href="mailto:salesagent@joihospitality.vn" className="corp-pill">
                  salesagent@joihospitality.vn
                </a>
              </div>
            </div>

            <div className="corp-modal-right">
              {submitted ? (
                <div className="corp-success">
                  <div className="corp-success-icon">✓</div>
                  <h4>{t.corp_success_title}</h4>
                  <p>{t.corp_success_desc}</p>
                  <button
                    type="button"
                    className="corp-submit-btn"
                    onClick={() => setModalOpen(false)}
                  >
                    {t.cal_done}
                  </button>
                </div>
              ) : (
                <form className="corp-form" onSubmit={handleSubmit}>
                  <h4 className="corp-form-title">{t.corp_form_title}</h4>

                  <label className="corp-field">
                    <span>{t.corp_name} *</span>
                    <input
                      type="text"
                      required
                      placeholder={t.corp_name_ph}
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </label>

                  <label className="corp-field">
                    <span>{t.corp_email} *</span>
                    <input
                      type="email"
                      required
                      placeholder={t.corp_email_ph}
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </label>

                  <label className="corp-field">
                    <span>{t.corp_phone}</span>
                    <input
                      type="tel"
                      placeholder={t.corp_phone_ph}
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </label>

                  <label className="corp-field">
                    <span>{t.corp_support_label}</span>
                    <select
                      value={form.support}
                      onChange={(e) => setForm({ ...form, support: e.target.value })}
                    >
                      {t.corp_support_opts.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </label>

                  <button type="submit" className="corp-submit-text-btn">
                    {t.corp_submit}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
