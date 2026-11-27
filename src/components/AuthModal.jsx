import { useEffect, useState } from 'react';
import { I18N, MEMBER_TIERS } from '../data/joiData';

const USERS_KEY = 'joi_loyalty_users';

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export default function AuthModal({ open, lang, initialTab = 'login', onClose, onLoginSuccess }) {
  const t = I18N[lang];
  const [tab, setTab] = useState(initialTab);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setError('');
      setSuccessMsg('');
    }
  }, [open, initialTab]);

  if (!open) return null;

  const resetAndClose = () => {
    setError('');
    setSuccessMsg('');
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    const users = loadUsers();
    const normEmail = email.trim().toLowerCase();

    if (tab === 'signup') {
      if (users.some((u) => u.email.toLowerCase() === normEmail)) {
        setError(
          lang === 'vi'
            ? 'Email này đã được đăng ký. Vui lòng đăng nhập.'
            : 'This email is already registered. Please log in.'
        );
        return;
      }
      const newUser = {
        name: name.trim(),
        email: normEmail,
        phone: phone.trim(),
        password,
        nightsStayed: 0
      };
      saveUsers([...users, newUser]);
      setName('');
      setPhone('');
      setPassword('');
      setTab('login');
      setSuccessMsg(
        lang === 'vi'
          ? 'Đăng ký thành công! Vui lòng đăng nhập để tiếp tục.'
          : 'Sign up successful! Please log in to continue.'
      );
      return;
    }

    // Login
    const found = users.find(
      (u) => u.email.toLowerCase() === normEmail && u.password === password
    );
    if (!found) {
      setError(
        lang === 'vi'
          ? 'Email hoặc mật khẩu chưa đúng. Bạn có thể đăng ký mới hoặc dùng tài khoản mẫu.'
          : 'Invalid email or password. Try signing up or using the demo account.'
      );
      return;
    }
    onLoginSuccess(found);
    resetAndClose();
  };

  const handleDemoLogin = () => {
    const demoUser = {
      name: 'Nguyễn Duy Nhật',
      email: 'guest@joihospitality.vn',
      phone: '0763461843',
      password: 'demo',
      nightsStayed: 18
    };
    const users = loadUsers();
    const existing = users.find((u) => u.email === demoUser.email);
    if (!existing) {
      saveUsers([...users, demoUser]);
    }
    onLoginSuccess(existing || demoUser);
    resetAndClose();
  };

  return (
    <div
      className="modal-backdrop open"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="auth-modal" role="dialog" aria-modal="true">
        <button
          type="button"
          className="modal-close auth-close"
          onClick={resetAndClose}
          aria-label="Đóng"
        >
          ✕
        </button>

        <div className="auth-header">
          <span className="auth-eyebrow">JOI REWARDS</span>
          <div className="auth-tabs">
            <button
              type="button"
              className={tab === 'login' ? 'active' : ''}
              onClick={() => {
                setTab('login');
                setError('');
                setSuccessMsg('');
              }}
            >
              {t.auth_login}
            </button>
            <button
              type="button"
              className={tab === 'signup' ? 'active' : ''}
              onClick={() => {
                setTab('signup');
                setError('');
                setSuccessMsg('');
              }}
            >
              {t.auth_signup}
            </button>
          </div>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {tab === 'signup' && (
            <>
              <label className="auth-field">
                <span>{t.auth_name} *</span>
                <input
                  type="text"
                  required
                  placeholder={lang === 'vi' ? 'Ví dụ: Nguyễn Minh Anh' : 'e.g. Minh Anh Nguyen'}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>

              <label className="auth-field">
                <span>{t.auth_phone}</span>
                <input
                  type="tel"
                  placeholder="0xxx xxx xxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>
            </>
          )}

          <label className="auth-field">
            <span>{t.auth_email} *</span>
            <input
              type="email"
              required
              placeholder="you@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="auth-field">
            <span>{t.auth_password} *</span>
            <input
              type="password"
              required
              minLength={3}
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && <div className="auth-error">{error}</div>}
          {successMsg && <div className="auth-success">{successMsg}</div>}

          <button type="submit" className="auth-submit-btn">
            {tab === 'login' ? t.auth_login : t.auth_signup}
          </button>

          <button type="button" className="auth-demo-btn" onClick={handleDemoLogin}>
            {t.auth_demo_btn}
          </button>
        </form>

        <div className="auth-tiers-preview">
          <span className="tiers-label">
            {lang === 'vi' ? 'Hạng thành viên Joi (tích lũy theo số đêm ở):' : 'Joi Member Tiers (by nights stayed):'}
          </span>
          <div className="tiers-pills">
            {MEMBER_TIERS.map((tier) => (
              <span key={tier.id} className="tier-mini-pill">
                <i style={{ backgroundColor: tier.color }} />
                {tier.name} ({tier.minNights}+ {lang === 'vi' ? 'đêm' : 'nights'})
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
