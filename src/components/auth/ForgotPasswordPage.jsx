import React, { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getFriendlyAuthErrorMessage } from '../../auth/authService';
import AuthLayout from './AuthLayout';
import './Auth.css';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const { lang, t } = useLanguage();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSent, setIsSent] = useState(false);

  const handleNavigate = (path, e) => {
    if (e) e.preventDefault();
    window.history.pushState({}, '', path);
    window.dispatchEvent(new Event('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setErrorMessage(t('auth.fillRequiredFields'));
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      await resetPassword(email.trim());
      setIsSent(true);
    } catch (err) {
      console.error('[ForgotPasswordPage] Reset password error:', err);
      setErrorMessage(getFriendlyAuthErrorMessage(err, lang));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-surface-header">
        <span className="auth-surface-eyebrow">
          {lang === 'ta' ? 'கடவுச்சொல் மீட்பு' : 'ACCOUNT RECOVERY'}
        </span>
        <h1 className="auth-surface-title">{t('auth.forgotPasswordTitle')}</h1>
        <p className="auth-surface-sub">{t('auth.forgotPasswordSub')}</p>
      </div>

      {isSent ? (
        <div style={{ textAlign: 'center', padding: '16px 0' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'rgba(56, 161, 105, 0.12)',
            color: '#38A169',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.8rem',
            margin: '0 auto 16px'
          }}>
            <i className="fas fa-paper-plane" />
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#1A202C', marginBottom: '8px' }}>
            {t('auth.resetSuccessTitle')}
          </h2>
          <p style={{ fontSize: '0.94rem', color: '#4A5568', lineHeight: 1.6, marginBottom: '24px' }}>
            {t('auth.resetSuccessDesc')}
          </p>
          <button
            type="button"
            className="btn-auth-submit"
            onClick={(e) => handleNavigate('/login', e)}
          >
            <i className="fas fa-arrow-left" style={{ marginRight: 6 }} />
            <span>{t('auth.backToSignIn')}</span>
          </button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          {errorMessage && (
            <div className="auth-alert-box error" style={{ marginBottom: '16px' }}>
              <i className="fas fa-exclamation-circle" />
              <div>{errorMessage}</div>
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="reset-email">{t('auth.email')} *</label>
            <div className="auth-input-container">
              <i className="fas fa-envelope field-icon" />
              <input
                id="reset-email"
                type="email"
                required
                autoComplete="email"
                className="auth-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn-auth-submit" disabled={loading}>
            {loading ? (
              <>
                <div className="spinner-small" />
                <span>{t('auth.sendingResetLink')}</span>
              </>
            ) : (
              <>
                <span>{t('auth.sendResetLink')}</span>
                <i className="fas fa-arrow-right" style={{ fontSize: '0.85rem' }} />
              </>
            )}
          </button>

          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <a
              href="/login"
              className="forgot-link"
              onClick={(e) => handleNavigate('/login', e)}
            >
              <i className="fas fa-arrow-left" style={{ marginRight: '6px' }} />
              {t('auth.backToSignIn')}
            </a>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}
