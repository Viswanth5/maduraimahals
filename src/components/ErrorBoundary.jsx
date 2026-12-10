import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("MaduraiMahals ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '60vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          textAlign: 'center',
          fontFamily: 'system-ui, sans-serif'
        }}>
          <h2 style={{ fontFamily: 'serif', fontSize: '1.8rem', color: '#d9534f', marginBottom: '0.5rem' }}>
            Application Error Caught
          </h2>
          <pre style={{
            background: '#f8d7da',
            color: '#721c24',
            padding: '1rem',
            borderRadius: '8px',
            maxWidth: '800px',
            textAlign: 'left',
            overflowX: 'auto',
            fontSize: '0.85rem'
          }}>
            {this.state.error ? this.state.error.toString() : 'Unknown Error'}
            {import.meta.env.DEV && this.state.error?.stack ? `\n${this.state.error.stack}` : ''}
          </pre>
          <button
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.history.pushState({}, '', '/');
              window.location.reload();
            }}
            style={{
              marginTop: '1.5rem',
              background: '#1b1e21',
              color: '#fff',
              border: 'none',
              padding: '0.75rem 1.5rem',
              borderRadius: '8px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Return to Home Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
