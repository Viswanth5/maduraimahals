import React, { useState } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getFriendlyAuthErrorMessage, fetchUserProfile } from '../../auth/authService';
import AuthLayout from './AuthLayout';
import './Auth.css';

export default function LoginPage() {
  const { signIn } = useAuth();
  const { lang, t } = useLanguage();

  const [selectedRole, setSelectedRole] = useState('customer'); // 'customer' | 'mahal_owner'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const searchParams = new URLSearchParams(window.location.search);
  const rawRedirect = searchParams.get('redirect');
  const redirectUrl = (() => {
    if (!rawRedirect) return null;
    try {
      const decoded = decodeURIComponent(rawRedirect);
      return decoded.startsWith('/') && !decoded.startsWith('//') && !decoded.startsWith('/\\') ? decoded : null;
    } catch {
      return null;
    }
  })();

  const handleNavigate = (path, e) => {
    if (e) e.preventDefault();
    window.history.pushState({}, '', path);
    window.dispatchEvent(new Event('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage(t('auth.fillRequiredFields'));
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      const data = await signIn({ email: email.trim(), password });
      
      // Fetch the authenticated user's true database profile role
      let trueRole = data?.user?.user_metadata?.role || selectedRole || 'customer';
      if (data?.user?.id) {
        const dbProfile = await fetchUserProfile(data.user.id);
        if (dbProfile?.role) {
          trueRole = dbProfile.role;
        }
      }

      if (redirectUrl) {
        handleNavigate(redirectUrl);
      } else if (trueRole === 'mahal_owner') {
        handleNavigate('/owner/dashboard');
      } else if (trueRole === 'admin') {
        handleNavigate('/admin');
      } else {
        handleNavigate('/customer');
      }
    } catch (err) {
      console.error('[LoginPage] Sign in error:', err);
      setErrorMessage(getFriendlyAuthErrorMessage(err, lang));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout activeRole={selectedRole}>
      <div className="auth-surface-header">
        <span className="auth-surface-eyebrow">
          {lang === 'ta' ? 'உள்நுழைவு' : 'AUTHENTICATION'}
        </span>
        <h1 className="auth-surface-title">{t('auth.signInTitle')}</h1>
        <p className="auth-surface-sub">
          {lang === 'ta'
            ? 'உங்கள் திருமண நிகழ்வுத் திட்டமிடலைத் தொடர உள்நுழையவும்.'
            : 'Sign in to continue planning your sacred celebration.'}
        </p>
      </div>

      {/* ── Compact Segmented Account-Type Selector ── */}
      <div className="auth-account-toggle-wrapper">
        <span className="auth-account-toggle-label">{t('auth.iAmSigningInAs')}</span>
        <div className="auth-account-toggle-pill">
          <button
            type="button"
            className={`auth-toggle-btn ${selectedRole === 'customer' ? 'active' : ''}`}
            onClick={() => {
              setSelectedRole('customer');
              setErrorMessage('');
            }}
          >
            <i className="fas fa-user" />
            <span>{t('auth.roleCustomer')}</span>
          </button>

          <button
            type="button"
            className={`auth-toggle-btn ${selectedRole === 'mahal_owner' ? 'active' : ''}`}
            onClick={() => {
              setSelectedRole('mahal_owner');
              setErrorMessage('');
            }}
          >
            <i className="fas fa-hotel" />
            <span>{t('auth.roleOwner')}</span>
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="auth-alert-box error" style={{ marginBottom: '18px' }}>
          <i className="fas fa-exclamation-circle" />
          <div>{errorMessage}</div>
        </div>
      )}

      {/* Sign In Form */}
      <form className="auth-form" onSubmit={handleSubmit}>
        {/* Email Field */}
        <div className="auth-field">
          <label htmlFor="login-email">{t('auth.email')} *</label>
          <div className="auth-input-container">
            <i className="fas fa-envelope field-icon" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              className="auth-input"
              placeholder={selectedRole === 'mahal_owner' ? 'owner@mahal.com' : 'name@example.com'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="auth-field">
          <label htmlFor="login-password">{t('auth.password')} *</label>
          <div className="auth-input-container">
            <i className="fas fa-lock field-icon" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              className="auth-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

        {/* Remember me & Forgot Password */}
        <div className="auth-extras-row">
          <label className="remember-label">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>{t('auth.rememberMe')}</span>
          </label>

          <a
            href="/forgot-password"
            className="forgot-link"
            onClick={(e) => handleNavigate('/forgot-password', e)}
          >
            {t('auth.forgotPassword')}
          </a>
        </div>

        {/* Submit Button */}
        <button type="submit" className="btn-auth-submit" disabled={loading}>
          {loading ? (
            <>
              <div className="spinner-small" />
              <span>{t('auth.signingIn')}</span>
            </>
          ) : (
            <>
              <span>{t('auth.signInBtn')}</span>
              <i className="fas fa-arrow-right" style={{ fontSize: '0.85rem' }} />
            </>
          )}
        </button>
      </form>

      {/* Footer */}
      <div className="auth-surface-footer">
        <span>{t('auth.noAccount')}</span>
        <a
          href={redirectUrl ? `/signup?role=${selectedRole}&redirect=${encodeURIComponent(redirectUrl)}` : `/signup?role=${selectedRole}`}
          onClick={(e) => handleNavigate(redirectUrl ? `/signup?role=${selectedRole}&redirect=${encodeURIComponent(redirectUrl)}` : `/signup?role=${selectedRole}`, e)}
        >
          {t('auth.createAccountBtn')}
        </a>
      </div>
    </AuthLayout>
  );
}
