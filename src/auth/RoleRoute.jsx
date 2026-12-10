import React, { useEffect } from 'react';
import { useAuth } from './AuthContext';

export default function RoleRoute({ allowedRoles = [], children, fallback = null }) {
  const { profile, role, isAuthenticated, loading, signOut } = useAuth();

  useEffect(() => {
    if (!loading && !isAuthenticated && !fallback) {
      const currentPath = window.location.pathname + window.location.search;
      window.history.pushState({}, '', `/login?redirect=${encodeURIComponent(currentPath)}`);
      window.dispatchEvent(new Event('popstate'));
    }
  }, [loading, isAuthenticated, fallback]);

  if (loading) {
    return (
      <div style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        color: '#8C733E'
      }}>
        <div style={{
          width: '36px',
          height: '36px',
          border: '3px solid rgba(212, 175, 55, 0.2)',
          borderTopColor: '#D4AF37',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }} />
        <p style={{ fontSize: '0.9rem', fontWeight: 500, color: '#4A5568' }}>Loading access permissions...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // Not signed in
  if (!isAuthenticated) {
    if (fallback) return fallback;
    return null;
  }

  // Role not permitted
  const currentRole = role || profile?.role || 'customer';
  const hasAccess = allowedRoles.length === 0 || allowedRoles.includes(currentRole);

  if (!hasAccess) {
    if (fallback) return fallback;

    const isCustomerTryingOwner = currentRole === 'customer';

    return (
      <div style={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background: 'linear-gradient(135deg, #FAF7F2 0%, #F5EFE6 100%)'
      }}>
        <div style={{
          maxWidth: '520px',
          width: '100%',
          background: '#FFFFFF',
          borderRadius: '16px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
          border: '1px solid #EAE6DE',
          padding: '36px',
          textAlign: 'center'
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            background: 'rgba(212, 175, 55, 0.12)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            color: '#B38E26',
            fontSize: '1.8rem'
          }}>
            <i className="fas fa-lock" />
          </div>

          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#1A202C', marginBottom: '8px' }}>
            {isCustomerTryingOwner ? 'Mahal Owner Access Required' : 'Access Restricted'}
          </h2>

          <p style={{ fontSize: '0.9rem', color: '#718096', lineHeight: 1.6, marginBottom: '24px' }}>
            {isCustomerTryingOwner
              ? 'You are currently signed in with a Customer Account. To manage venues and receive booking requests, you need a registered Mahal Owner account.'
              : 'You do not have permission to access this area with your current account role.'}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {isCustomerTryingOwner && (
              <button
                onClick={() => {
                  window.history.pushState({}, '', '/customer');
                  window.dispatchEvent(new Event('popstate'));
                }}
                style={{
                  background: 'linear-gradient(135deg, #D4AF37 0%, #AA8010 100%)',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '12px 20px',
                  borderRadius: '10px',
                  fontWeight: 600,
                  fontSize: '0.92rem',
                  cursor: 'pointer'
                }}
              >
                <i className="fas fa-user-circle" style={{ marginRight: '8px' }} />
                Go to Customer Dashboard
              </button>
            )}

            {currentRole === 'mahal_owner' && (
              <button
                onClick={() => {
                  window.history.pushState({}, '', '/owner/dashboard');
                  window.dispatchEvent(new Event('popstate'));
                }}
                style={{
                  background: 'linear-gradient(135deg, #D4AF37 0%, #AA8010 100%)',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '12px 20px',
                  borderRadius: '10px',
                  fontWeight: 600,
                  fontSize: '0.92rem',
                  cursor: 'pointer'
                }}
              >
                <i className="fas fa-chart-line" style={{ marginRight: '8px' }} />
                Go to Owner Dashboard
              </button>
            )}

            <button
              onClick={async () => {
                await signOut();
                window.history.pushState({}, '', '/login');
                window.dispatchEvent(new Event('popstate'));
              }}
              style={{
                background: '#F7FAFC',
                color: '#4A5568',
                border: '1px solid #E2E8F0',
                padding: '12px 20px',
                borderRadius: '10px',
                fontWeight: 600,
                fontSize: '0.92rem',
                cursor: 'pointer'
              }}
            >
              <i className="fas fa-sign-out-alt" style={{ marginRight: '8px' }} />
              Sign In with Another Account
            </button>

            <button
              onClick={() => {
                window.history.pushState({}, '', '/');
                window.dispatchEvent(new Event('popstate'));
              }}
              style={{
                background: 'transparent',
                color: '#718096',
                border: 'none',
                padding: '8px',
                fontSize: '0.86rem',
                cursor: 'pointer'
              }}
            >
              Return to MaduraiMahals Homepage
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
