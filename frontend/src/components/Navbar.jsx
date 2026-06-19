import React from 'react';

export default function Navbar({ user, onAuthClick, onHistoryClick, onLogout }) {
  return (
    <nav className="glass-panel" style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '16px 32px',
      margin: '24px 0 40px 0',
      borderRadius: '20px',
      border: '1px solid rgba(255, 255, 255, 0.08)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
        <div style={{
          background: 'linear-gradient(135deg, #0d9488 0%, #0f766e 100%)',
          width: '40px',
          height: '40px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: '800',
          color: '#fff',
          fontSize: '1.2rem',
          boxShadow: '0 4px 12px rgba(13, 148, 136, 0.3)'
        }}>
          T
        </div>
        <span style={{
          fontSize: '1.4rem',
          fontWeight: '800',
          letterSpacing: '-0.02em',
          background: 'linear-gradient(135deg, #ffffff 0%, #94a3b8 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          trivago <span style={{ color: '#0d9488', WebkitTextFillColor: 'initial', fontWeight: '500', fontSize: '1.1rem', marginLeft: '4px' }}>premium</span>
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {user ? (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Welcome back,</span>
              <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>@{user.username}</span>
            </div>
            
            <button 
              onClick={onHistoryClick}
              className="btn-secondary" 
              style={{ padding: '8px 16px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              My Bookings
            </button>

            <button 
              onClick={onLogout}
              className="btn-secondary" 
              style={{ 
                padding: '8px 16px', 
                fontSize: '0.9rem', 
                color: 'var(--danger)', 
                borderColor: 'rgba(239, 68, 68, 0.2)',
                background: 'rgba(239, 68, 68, 0.05)'
              }}
            >
              Log Out
            </button>
          </>
        ) : (
          <button 
            onClick={onAuthClick}
            className="btn-primary" 
            style={{ padding: '10px 20px', fontSize: '0.9rem' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            Sign In / Register
          </button>
        )}
      </div>
    </nav>
  );
}
