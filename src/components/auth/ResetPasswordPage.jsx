import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getFriendlyAuthErrorMessage } from '../../auth/authService';
import AuthLayout from './AuthLayout';
import './Auth.css';

export default function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const { lang, t } = useLanguage();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const handleNavigate = (path, e) => {
    if (e) e.preventDefault();
    window.history.pushState({}, '', path);
    window.dispatchEvent(new Event('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (newPassword !== confirmPassword) {
      setErrorMessage(t('auth.passwordsDoNotMatch'));
      return;
    }
    if (newPassword.length < 6) {
      setErrorMessage(t('auth.passwordTooShort'));
      return;
    }

    setLoading(true);

    try {
      await updatePassword(newPassword);
      setSuccessMessage(t('auth.passwordUpdated'));
      redirectTimerRef.current = setTimeout(() => {
        handleNavigate('/login');
      }, 2200);
    } catch (err) {
      console.error('[ResetPasswordPage] Update password error:', err);
      setErrorMessage(getFriendlyAuthErrorMessage(err, lang));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="auth-surface-header">
        <span className="auth-surface-eyebrow">
          {lang === 'ta' ? 'பாதுகாப்பு' : 'SECURITY'}
        </span>
        <h1 className="auth-surface-title">{t('auth.setNewPasswordTitle')}</h1>
        <p className="auth-surface-sub">{t('auth.setNewPasswordSub')}</p>
      </div>

      {successMessage ? (
        <div className="auth-alert-box success" style={{ marginBottom: '18px' }}>
          <i className="fas fa-check-circle" />
          <div>{successMessage}</div>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          {errorMessage && (
            <div className="auth-alert-box error" style={{ marginBottom: '16px' }}>
              <i className="fas fa-exclamation-circle" />
              <div>{errorMessage}</div>
            </div>
          )}

          {/* New Password */}
          <div className="auth-field">
            <label htmlFor="new-pass">{t('auth.newPassword')} *</label>
            <div className="auth-input-container">
              <i className="fas fa-lock field-icon" />
              <input
                id="new-pass"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                className="auth-input"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="auth-field">
            <label htmlFor="confirm-pass">{t('auth.confirmPassword')} *</label>
            <div className="auth-input-container">
              <i className="fas fa-check-double field-icon" />
              <input
                id="confirm-pass"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                className="auth-input"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn-auth-submit" disabled={loading}>
            {loading ? (
              <>
                <div className="spinner-small" />
                <span>{t('auth.updatingPassword')}</span>
              </>
            ) : (
              <>
                <span>{t('auth.updatePasswordBtn')}</span>
                <i className="fas fa-shield-alt" style={{ fontSize: '0.85rem' }} />
              </>
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
