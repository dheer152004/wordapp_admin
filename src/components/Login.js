import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/authService';

// Lightweight shadCN-like UI shim (small set of components used here)
function Button({ children, variant = 'default', ...props }) {
  const base = 'px-4 py-2 rounded';
  const style = variant === 'primary' ? `${base} bg-blue-600 text-white` : `${base} bg-gray-200`;
  return (
    <button className={style} {...props}>
      {children}
    </button>
  );
}

function Input({ label, type = 'text', ...props }) {
  return (
    <div style={{ marginBottom: 12 }}>
      {label && <label style={{ display: 'block', marginBottom: 6 }}>{label}</label>}
      <input type={type} style={{ padding: 8, width: '100%', borderRadius: 6, border: '1px solid #ddd' }} {...props} />
    </div>
  );
}

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const profile = await login(username, password);
      if (onLogin) onLogin(profile);
      navigate('/dashboard');
    } catch {
      setError('Sign-in failed. Verify your credentials and admin access, then try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: '40px auto', padding: 20, border: '1px solid #eee', borderRadius: 8 }}>
      <h2 style={{ marginBottom: 12 }}>Admin Login</h2>
      {error && <div style={{ color: 'red', marginBottom: 12 }}>{error}</div>}
      <form onSubmit={handleSubmit}>
        <Input label="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
        <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

        <Button variant="primary" type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</Button>
      </form>
    </div>
  );
}

export default Login;