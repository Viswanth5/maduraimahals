import React, { useEffect } from 'react';
import { useAuth } from './AuthContext';

export default function ProtectedRoute({ children, fallback = null }) {
  const { isAuthenticated, loading } = useAuth();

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
        <p style={{ fontSize: '0.9rem', fontWeight: 500, color: '#4A5568' }}>Verifying session...</p>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (fallback) return fallback;
    return null;
  }

  return children;
}
