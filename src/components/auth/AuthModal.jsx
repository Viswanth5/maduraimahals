import React, { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getFriendlyAuthErrorMessage } from '../../auth/authService';
import './Auth.css';

export default function AuthModal({ isOpen, onClose, onSuccess, initialData = {} }) {
  const { signIn, signUpCustomer } = useAuth();
  const { lang, t } = useLanguage();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState(initialData.email || '');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState(initialData.fullName || '');
  const [phone, setPhone] = useState(initialData.phone || '');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      if (mode === 'signin') {
        const res = await signIn({ email: email.trim(), password });
        if (onSuccess) onSuccess(res?.user);
      } else {
        if (!fullName || !phone) {
          setErrorMessage(t('auth.fillRequiredFields'));
          setLoading(false);
          return;
        }
        const res = await signUpCustomer({
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          phone: phone.trim(),
          language: lang,
        });
        if (onSuccess) onSuccess(res?.user);
      }
    } catch (err) {
      console.error('[AuthModal] Authentication error:', err);
      setErrorMessage(getFriendlyAuthErrorMessage(err, lang));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop-overlay" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.65)',
      backdropFilter: 'blur(6px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '20px'
    }}>
      <div className="auth-card" style={{ maxWidth: 480, margin: 0, position: 'relative' }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 18,
            right: 18,
            background: 'none',
            border: 'none',
            fontSize: '1.2rem',
            color: '#718096',
            cursor: 'pointer'
          }}
          aria-label="Close"
        >
          <i className="fas fa-times" />
        </button>

        <div className="auth-card-header" style={{ marginBottom: 20 }}>
          <div className="auth-brand-logo">Madurai<span>Mahals</span></div>
          <h2 className="auth-header-title">
            {mode === 'signin' ? 'Sign In to Submit Booking' : 'Create Account to Book'}
          </h2>
          <p className="auth-header-sub">
            {mode === 'signin'
              ? 'Connect your account to track venue availability and receive owner quotes.'
              : 'Save your booking details and manage inquiries in one secure place.'}
          </p>
        </div>

        {errorMessage && (
          <div className="auth-alert-box error" style={{ marginBottom: 16 }}>
            <i className="fas fa-exclamation-circle" />
            <div>{errorMessage}</div>
          </div>
        )}

        <div style={{ display: 'flex', borderBottom: '1px solid #EAE4D9', marginBottom: 20 }}>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '10px',
              background: 'none',
              border: 'none',
              borderBottom: mode === 'signin' ? '2px solid #D4AF37' : 'none',
              fontWeight: 700,
              color: mode === 'signin' ? '#B38E26' : '#718096',
              cursor: 'pointer'
            }}
            onClick={() => { setMode('signin'); setErrorMessage(''); }}
          >
            {t('auth.signInBtn')}
          </button>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '10px',
              background: 'none',
              border: 'none',
              borderBottom: mode === 'signup' ? '2px solid #D4AF37' : 'none',
              fontWeight: 700,
              color: mode === 'signup' ? '#B38E26' : '#718096',
              cursor: 'pointer'
            }}
            onClick={() => { setMode('signup'); setErrorMessage(''); }}
          >
            {t('auth.createAccountBtn')}
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <>
              <div className="auth-field">
                <label>{t('auth.fullName')} *</label>
                <div className="auth-input-container">
                  <i className="fas fa-user field-icon" />
                  <input
                    type="text"
                    required
                    className="auth-input"
                    placeholder="e.g. Sundararam"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              </div>

              <div className="auth-field">
                <label>{t('auth.phone')} *</label>
                <div className="auth-input-container">
                  <i className="fas fa-phone field-icon" />
                  <input
                    type="tel"
                    required
                    className="auth-input"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
            </>
          )}

          <div className="auth-field">
            <label>{t('auth.email')} *</label>
            <div className="auth-input-container">
              <i className="fas fa-envelope field-icon" />
              <input
                type="email"
                required
                className="auth-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="auth-field">
            <label>{t('auth.password')} *</label>
            <div className="auth-input-container">
              <i className="fas fa-lock field-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                className="auth-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
              </button>
            </div>
          </div>

          <button type="submit" className="btn-auth-submit" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? (
              <>
                <div className="spinner-small" />
                <span>{mode === 'signin' ? t('auth.signingIn') : t('auth.creatingAccount')}</span>
              </>
            ) : (
              <>
                <i className={`fas ${mode === 'signin' ? 'fa-sign-in-alt' : 'fa-check'}`} />
                <span>{mode === 'signin' ? 'Sign In & Submit Booking' : 'Register & Submit Booking'}</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
