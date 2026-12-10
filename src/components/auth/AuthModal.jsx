import React, { useState, useEffect } from 'react';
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
  const [verificationSent, setVerificationSent] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialData.email) setEmail(initialData.email);
      if (initialData.fullName) setFullName(initialData.fullName);
      if (initialData.phone) setPhone(initialData.phone);
      setErrorMessage('');
      setVerificationSent(false);
    }
  }, [isOpen, initialData.email, initialData.fullName, initialData.phone]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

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
        if (res?.session) {
          if (onSuccess) onSuccess(res.user);
        } else {
          setVerificationSent(true);
        }
      }
    } catch (err) {
      console.error('[AuthModal] Authentication error:', err);
      setErrorMessage(getFriendlyAuthErrorMessage(err, lang));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop-overlay" onClick={onClose}>
      <div className="auth-card" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="auth-card-close-btn"
          aria-label="Close"
        >
          <i className="fas fa-times" />
        </button>

        <div className="auth-card-header">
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

        {verificationSent ? (
          <div style={{ textAlign: 'center', padding: '12px 0' }}>
            <div style={{ fontSize: '2rem', color: '#38A169', marginBottom: 10 }}>
              <i className="fas fa-envelope-open-text" />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#1A202C', marginBottom: 8 }}>
              {t('auth.resetSuccessTitle')}
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#4A5568', lineHeight: 1.5, marginBottom: 18 }}>
              {t('auth.emailVerificationNotice')}
            </p>
            <button
              type="button"
              className="btn-auth-submit"
              onClick={() => { setVerificationSent(false); setMode('signin'); }}
            >
              <span>{t('auth.signInBtn')}</span>
            </button>
          </div>
        ) : (
        <>
        <div className="auth-modal-tabs">
          <button
            type="button"
            className={`auth-modal-tab-btn ${mode === 'signin' ? 'active' : ''}`}
            onClick={() => { setMode('signin'); setErrorMessage(''); }}
          >
            {t('auth.signInBtn')}
          </button>
          <button
            type="button"
            className={`auth-modal-tab-btn ${mode === 'signup' ? 'active' : ''}`}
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
        </>
        )}
      </div>
    </div>
  );
}
