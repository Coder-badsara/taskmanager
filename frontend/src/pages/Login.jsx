import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const response = await axiosClient.post('/auth/login/', formData);
      const { access, refresh, user } = response.data;
      login(user, access, refresh);
      toast.success('Welcome back');
      navigate('/dashboard');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Login failed.');
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-card__intro">
          <p className="eyebrow">Authentication</p>
          <h1>Sign in to continue</h1>
          <p>Use the seeded credentials or create a fresh account.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Email
            <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
          </label>
          <label>
            Password
            <input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="button button--primary">Login</button>
        </form>

        <p className="auth-card__footer">
          Don’t have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </section>
  );
}
