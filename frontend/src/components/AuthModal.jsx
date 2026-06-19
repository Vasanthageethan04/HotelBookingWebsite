import React, { useState } from 'react';

export default function AuthModal({ onClose, onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password || (!isLogin && !email)) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const endpoint = isLogin ? 'login' : 'register';
    const payload = isLogin 
      ? { usernameOrEmail: username, password } 
      : { username, email, password };

    try {
      const res = await fetch(`http://localhost:5000/api/auth/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify({
          username: data.username,
          email: data.email,
          role: data.role
        }));
        onAuthSuccess(data);
        onClose();
      } else {
        const errText = await res.text();
        setErrorMsg(errText || 'Authentication failed. Please verify credentials.');
      }
    } catch (err) {
      setErrorMsg('Connection error. Server may be down.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel" style={{ maxWidth: '420px', background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(255, 255, 255, 0.15)' }}>
        <button onClick={onClose} className="modal-close">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        {/* Tab Selection */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '24px' }}>
          <button 
            onClick={() => { setIsLogin(true); setErrorMsg(''); }}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              borderBottom: isLogin ? '2px solid var(--primary)' : 'none',
              color: isLogin ? 'var(--text-main)' : 'var(--text-muted)',
              padding: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '1rem',
              transition: 'var(--transition-smooth)'
            }}
          >
            Sign In
          </button>
          <button 
            onClick={() => { setIsLogin(false); setErrorMsg(''); }}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              borderBottom: !isLogin ? '2px solid var(--primary)' : 'none',
              color: !isLogin ? 'var(--text-main)' : 'var(--text-muted)',
              padding: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '1rem',
              transition: 'var(--transition-smooth)'
            }}
          >
            Create Account
          </button>
        </div>

        {errorMsg && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: 'var(--danger)',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '0.9rem',
            fontWeight: '500'
          }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{isLogin ? 'Username or Email' : 'Username'}</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input-control"
              placeholder={isLogin ? "guest or guest@example.com" : "e.g. johndoe"}
              required
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label>Email Address</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-control"
                placeholder="e.g. john@example.com"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-control"
              placeholder="e.g. guest123"
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn-primary" 
            style={{ width: '100%', justifyContent: 'center', marginTop: '16px', padding: '14px' }}
          >
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Sign Up'}
          </button>

          {isLogin && (
            <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Quick Test: Use username <strong style={{ color: 'var(--text-main)' }}>guest</strong> & password <strong style={{ color: 'var(--text-main)' }}>guest123</strong>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
