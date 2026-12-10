import React, { useState, useEffect } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getFriendlyAuthErrorMessage } from '../../auth/authService';
import AuthLayout from './AuthLayout';
import './Auth.css';

export default function SignupPage() {
  const { signUpCustomer, signUpOwner } = useAuth();
  const { lang, setLang, t } = useLanguage();

  const searchParams = new URLSearchParams(window.location.search);
  const initialRole = searchParams.get('role') || 'customer';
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

  // Role: 'customer' | 'mahal_owner'
  const [selectedRole, setSelectedRole] = useState(initialRole === 'mahal_owner' ? 'mahal_owner' : 'customer');

  // Owner Multi-Step (1: Account info, 2: Venue info)
  const [ownerStep, setOwnerStep] = useState(1);

  // Customer Form state
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerPassword, setCustomerPassword] = useState('');
  const [customerConfirmPassword, setCustomerConfirmPassword] = useState('');
  const [customerLang, setCustomerLang] = useState(lang || 'en');

  // Mahal Owner Form state
  const [ownerName, setOwnerName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [ownerArea, setOwnerArea] = useState('');
  const [ownerCity, setOwnerCity] = useState('Madurai');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [ownerConfirmPassword, setOwnerConfirmPassword] = useState('');
  const [ownerLang, setOwnerLang] = useState(lang || 'en');

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [verificationRequired, setVerificationRequired] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roleParam = params.get('role');
    if (roleParam === 'mahal_owner' || roleParam === 'customer') {
      setSelectedRole(roleParam);
    }
  }, []);

  const handleNavigate = (path, e) => {
    if (e) e.preventDefault();
    window.history.pushState({}, '', path);
    window.dispatchEvent(new Event('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCustomerSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (customerPassword !== customerConfirmPassword) {
      setErrorMessage(t('auth.passwordsDoNotMatch'));
      return;
    }
    if (customerPassword.length < 6) {
      setErrorMessage(t('auth.passwordTooShort'));
      return;
    }

    setLoading(true);

    try {
      const data = await signUpCustomer({
        email: customerEmail.trim(),
        password: customerPassword,
        fullName: customerName.trim(),
        phone: customerPhone.trim(),
        language: customerLang,
      });

      if (customerLang !== lang) {
        setLang(customerLang);
      }

      if (data?.session) {
        if (redirectUrl) {
          handleNavigate(redirectUrl);
        } else {
          handleNavigate('/customer');
        }
      } else {
        setVerificationRequired(true);
      }
    } catch (err) {
      console.error('[SignupPage] Customer sign up error:', err);
      setErrorMessage(getFriendlyAuthErrorMessage(err, lang));
    } finally {
      setLoading(false);
    }
  };

  const handleOwnerStep1Next = (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!ownerName || !ownerEmail || !ownerPhone || !ownerPassword || !ownerConfirmPassword) {
      setErrorMessage(t('auth.fillRequiredFields'));
      return;
    }
    if (ownerPassword !== ownerConfirmPassword) {
      setErrorMessage(t('auth.passwordsDoNotMatch'));
      return;
    }
    if (ownerPassword.length < 6) {
      setErrorMessage(t('auth.passwordTooShort'));
      return;
    }
    setOwnerStep(2);
  };

  const handleOwnerSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!businessName) {
      setErrorMessage(t('auth.fillRequiredFields'));
      return;
    }

    setLoading(true);

    try {
      const data = await signUpOwner({
        email: ownerEmail.trim(),
        password: ownerPassword,
        ownerName: ownerName.trim(),
        businessName: businessName.trim(),
        phone: ownerPhone.trim(),
        city: ownerCity.trim() || 'Madurai',
        area: ownerArea.trim() || 'Madurai',
        language: ownerLang,
      });

      if (ownerLang !== lang) {
        setLang(ownerLang);
      }

      if (data?.session) {
        handleNavigate('/owner/dashboard');
      } else {
        setVerificationRequired(true);
      }
    } catch (err) {
      console.error('[SignupPage] Owner sign up error:', err);
      setErrorMessage(getFriendlyAuthErrorMessage(err, lang));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout activeRole={selectedRole}>
      <div className="auth-surface-header">
        <span className="auth-surface-eyebrow">
          {selectedRole === 'mahal_owner'
            ? lang === 'ta' ? 'மஹால் உரிமையாளர் பதிவு' : 'VENUE PARTNER'
            : lang === 'ta' ? 'புதிய கணக்கு' : 'REGISTER'}
        </span>
        <h1 className="auth-surface-title">
          {selectedRole === 'mahal_owner'
            ? lang === 'ta' ? 'உங்கள் மஹாலைப் பதிவு செய்யுங்கள்' : 'List Your Mahal'
            : t('auth.signUpTitle')}
        </h1>
        <p className="auth-surface-sub">
          {selectedRole === 'mahal_owner'
            ? lang === 'ta'
              ? 'மதுரைமஹாளுடன் இணைந்து வாடிக்கையாளர்களிடம் இருந்து நேரடி முன்பதிவுகளைப் பெறுங்கள்.'
              : 'Join Madurai’s premier wedding network to receive direct high-value customer inquiries.'
            : t('auth.signUpSub')}
        </p>
      </div>

      {/* Verification Success Screen */}
      {verificationRequired ? (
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
            <i className="fas fa-envelope-open-text" />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#1A202C', marginBottom: '8px' }}>
            {t('auth.resetSuccessTitle')}
          </h2>
          <p style={{ fontSize: '0.94rem', color: '#4A5568', lineHeight: 1.6, marginBottom: '24px' }}>
            {t('auth.emailVerificationNotice')}
          </p>
          <button
            type="button"
            className="btn-auth-submit"
            onClick={(e) => handleNavigate('/login', e)}
          >
            <span>{t('auth.signInBtn')}</span>
            <i className="fas fa-arrow-right" />
          </button>
        </div>
      ) : (
        <>
          {/* ── Compact Segmented Account-Type Selector ── */}
          <div className="auth-account-toggle-wrapper">
            <span className="auth-account-toggle-label">{t('auth.createYourAccountAs')}</span>
            <div className="auth-account-toggle-pill">
              <button
                type="button"
                className={`auth-toggle-btn ${selectedRole === 'customer' ? 'active' : ''}`}
                onClick={() => {
                  setSelectedRole('customer');
                  setErrorMessage('');
                  setOwnerStep(1);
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

          {/* Error Banner */}
          {errorMessage && (
            <div className="auth-alert-box error" style={{ marginBottom: '18px' }}>
              <i className="fas fa-exclamation-circle" />
              <div>{errorMessage}</div>
            </div>
          )}

          {/* ══════════════════════════════════════════
              1. CUSTOMER SIGNUP FLOW
             ══════════════════════════════════════════ */}
          {selectedRole === 'customer' && (
            <form className="auth-form" onSubmit={handleCustomerSubmit}>
              {/* Full Name & Phone */}
              <div className="auth-form-row">
                <div className="auth-field">
                  <label htmlFor="customer-name">{t('auth.fullName')} *</label>
                  <div className="auth-input-container">
                    <i className="fas fa-user field-icon" />
                    <input
                      id="customer-name"
                      type="text"
                      required
                      className="auth-input"
                      placeholder="e.g. Sundararam"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="customer-phone">{t('auth.phone')} *</label>
                  <div className="auth-input-container">
                    <i className="fas fa-phone field-icon" />
                    <input
                      id="customer-phone"
                      type="tel"
                      required
                      className="auth-input"
                      placeholder="+91 98765 43210"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className="auth-field">
                <label htmlFor="customer-email">{t('auth.email')} *</label>
                <div className="auth-input-container">
                  <i className="fas fa-envelope field-icon" />
                  <input
                    id="customer-email"
                    type="email"
                    required
                    autoComplete="email"
                    className="auth-input"
                    placeholder="sundar@example.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* Password & Confirm */}
              <div className="auth-form-row">
                <div className="auth-field">
                  <label htmlFor="customer-pass">{t('auth.password')} *</label>
                  <div className="auth-input-container">
                    <i className="fas fa-lock field-icon" />
                    <input
                      id="customer-pass"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      className="auth-input"
                      placeholder="••••••••"
                      value={customerPassword}
                      onChange={(e) => setCustomerPassword(e.target.value)}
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

                <div className="auth-field">
                  <label htmlFor="customer-confirm-pass">{t('auth.confirmPassword')} *</label>
                  <div className="auth-input-container">
                    <i className="fas fa-check-double field-icon" />
                    <input
                      id="customer-confirm-pass"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      className="auth-input"
                      placeholder="••••••••"
                      value={customerConfirmPassword}
                      onChange={(e) => setCustomerConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Language Preference */}
              <div className="auth-field">
                <label htmlFor="customer-lang">{t('auth.languagePref')}</label>
                <select
                  id="customer-lang"
                  className="auth-input no-icon"
                  value={customerLang}
                  onChange={(e) => setCustomerLang(e.target.value)}
                >
                  <option value="en">English (Default)</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                </select>
              </div>

              <button type="submit" className="btn-auth-submit" disabled={loading}>
                {loading ? (
                  <>
                    <div className="spinner-small" />
                    <span>{t('auth.creatingAccount')}</span>
                  </>
                ) : (
                  <>
                    <span>{t('auth.createAccountBtn')}</span>
                    <i className="fas fa-arrow-right" style={{ fontSize: '0.85rem' }} />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ══════════════════════════════════════════
              2. MAHAL OWNER 2-STEP SIGNUP FLOW
             ══════════════════════════════════════════ */}
          {selectedRole === 'mahal_owner' && (
            <div>
              {/* Step Tracker */}
              <div className="owner-step-tracker">
                <div className={`step-indicator-item ${ownerStep === 1 ? 'active' : 'completed'}`}>
                  <i className={`fas ${ownerStep === 2 ? 'fa-check-circle' : 'fa-user-circle'}`} />
                  <span>{lang === 'ta' ? '01 உரிமையாளர் தகவல்' : '01 Account Info'}</span>
                </div>

                <div className={`step-divider-line ${ownerStep === 2 ? 'active' : ''}`} />

                <div className={`step-indicator-item ${ownerStep === 2 ? 'active' : ''}`}>
                  <i className="fas fa-hotel" />
                  <span>{lang === 'ta' ? '02 மஹால் விவரம்' : '02 Venue Details'}</span>
                </div>
              </div>

              {/* Owner Step 1: Account Info */}
              {ownerStep === 1 && (
                <form className="auth-form" onSubmit={handleOwnerStep1Next}>
                  <div className="auth-form-row">
                    <div className="auth-field">
                      <label htmlFor="owner-name">{t('auth.ownerName')} *</label>
                      <div className="auth-input-container">
                        <i className="fas fa-user-tie field-icon" />
                        <input
                          id="owner-name"
                          type="text"
                          required
                          className="auth-input"
                          placeholder="e.g. Mr. Kumar"
                          value={ownerName}
                          onChange={(e) => setOwnerName(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="auth-field">
                      <label htmlFor="owner-phone">{t('auth.phone')} *</label>
                      <div className="auth-input-container">
                        <i className="fas fa-phone field-icon" />
                        <input
                          id="owner-phone"
                          type="tel"
                          required
                          className="auth-input"
                          placeholder="+91 98401 23456"
                          value={ownerPhone}
                          onChange={(e) => setOwnerPhone(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="owner-email">{t('auth.email')} *</label>
                    <div className="auth-input-container">
                      <i className="fas fa-envelope field-icon" />
                      <input
                        id="owner-email"
                        type="email"
                        required
                        autoComplete="email"
                        className="auth-input"
                        placeholder="owner@mahal.com"
                        value={ownerEmail}
                        onChange={(e) => setOwnerEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="auth-form-row">
                    <div className="auth-field">
                      <label htmlFor="owner-pass">{t('auth.password')} *</label>
                      <div className="auth-input-container">
                        <i className="fas fa-lock field-icon" />
                        <input
                          id="owner-pass"
                          type={showPassword ? 'text' : 'password'}
                          required
                          autoComplete="new-password"
                          className="auth-input"
                          placeholder="••••••••"
                          value={ownerPassword}
                          onChange={(e) => setOwnerPassword(e.target.value)}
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

                    <div className="auth-field">
                      <label htmlFor="owner-confirm-pass">{t('auth.confirmPassword')} *</label>
                      <div className="auth-input-container">
                        <i className="fas fa-check-double field-icon" />
                        <input
                          id="owner-confirm-pass"
                          type={showPassword ? 'text' : 'password'}
                          required
                          autoComplete="new-password"
                          className="auth-input"
                          placeholder="••••••••"
                          value={ownerConfirmPassword}
                          onChange={(e) => setOwnerConfirmPassword(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <button type="submit" className="btn-auth-submit">
                    <span>{lang === 'ta' ? 'அடுத்தது: மஹால் விவரம்' : 'Next: Mahal Details'}</span>
                    <i className="fas fa-arrow-right" style={{ fontSize: '0.85rem' }} />
                  </button>
                </form>
              )}

              {/* Owner Step 2: Venue Info */}
              {ownerStep === 2 && (
                <form className="auth-form" onSubmit={handleOwnerSubmit}>
                  {/* Notice */}
                  <div className="auth-alert-box notice" style={{ marginBottom: '8px' }}>
                    <i className="fas fa-info-circle" />
                    <div style={{ fontSize: '0.82rem' }}>{t('auth.ownerVerificationNotice')}</div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="business-name">{t('auth.businessName')} *</label>
                    <div className="auth-input-container">
                      <i className="fas fa-hotel field-icon" />
                      <input
                        id="business-name"
                        type="text"
                        required
                        className="auth-input"
                        placeholder="e.g. Meenakshi Grand Palace"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="auth-form-row">
                    <div className="auth-field">
                      <label htmlFor="owner-area">{t('auth.area')} *</label>
                      <div className="auth-input-container">
                        <i className="fas fa-map-marker-alt field-icon" />
                        <input
                          id="owner-area"
                          type="text"
                          required
                          className="auth-input"
                          placeholder="e.g. Anna Nagar / KK Nagar"
                          value={ownerArea}
                          onChange={(e) => setOwnerArea(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="auth-field">
                      <label htmlFor="owner-city">{t('auth.city')}</label>
                      <div className="auth-input-container">
                        <i className="fas fa-city field-icon" />
                        <input
                          id="owner-city"
                          type="text"
                          className="auth-input"
                          placeholder="Madurai"
                          value={ownerCity}
                          onChange={(e) => setOwnerCity(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="owner-lang">{t('auth.languagePref')}</label>
                    <select
                      id="owner-lang"
                      className="auth-input no-icon"
                      value={ownerLang}
                      onChange={(e) => setOwnerLang(e.target.value)}
                    >
                      <option value="en">English (Default)</option>
                      <option value="ta">தமிழ் (Tamil)</option>
                    </select>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '10px', marginTop: '6px' }}>
                    <button
                      type="button"
                      className="btn-auth-secondary"
                      onClick={() => setOwnerStep(1)}
                    >
                      <i className="fas fa-arrow-left" style={{ marginRight: 6 }} />
                      <span>{lang === 'ta' ? 'பின்செல்க' : 'Back'}</span>
                    </button>

                    <button type="submit" className="btn-auth-submit" disabled={loading} style={{ margin: 0 }}>
                      {loading ? (
                        <>
                          <div className="spinner-small" />
                          <span>{t('auth.creatingAccount')}</span>
                        </>
                      ) : (
                        <>
                          <span>{lang === 'ta' ? 'பதிவு முடிக்க' : 'Complete Setup'}</span>
                          <i className="fas fa-check" style={{ fontSize: '0.85rem' }} />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </>
      )}

      {/* Footer */}
      <div className="auth-surface-footer">
        <span>{t('auth.alreadyHaveAccount')}</span>
        <a
          href={redirectUrl ? `/login?role=${selectedRole}&redirect=${encodeURIComponent(redirectUrl)}` : `/login?role=${selectedRole}`}
          onClick={(e) => handleNavigate(redirectUrl ? `/login?role=${selectedRole}&redirect=${encodeURIComponent(redirectUrl)}` : `/login?role=${selectedRole}`, e)}
        >
          {t('auth.signInBtn')}
        </a>
      </div>
    </AuthLayout>
  );
}
