import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import axiosClient from '../api/axiosClient';

const initialState = { name: '', email: '', password: '', role: 'user' };

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialState);
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFieldErrors({});
    setGeneralError('');

    try {
      await axiosClient.post('/auth/register/', formData);
      toast.success('Account created successfully');
      navigate('/login');
    } catch (requestError) {
      const errorData = requestError.response?.data?.errors || requestError.response?.data;
      if (errorData && typeof errorData === 'object') {
        setFieldErrors(errorData);
      } else {
        setGeneralError(requestError.response?.data?.message || 'Registration failed.');
      }
    }
  };

  return (
    <section className="auth-page">
      <div className="auth-card">
        <div className="auth-card__intro">
          <p className="eyebrow">Create account</p>
          <h1>Build your workspace</h1>
          <p>Register as a user or admin to explore the workflow.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <label>
            Full Name
            <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
          </label>
          <label>
            Email
            <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
            {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
          </label>
          <label>
            Password
            <input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
            <small className="hint">Use 8+ characters with 1 uppercase letter, 1 digit, and 1 special character.</small>
            {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
          </label>
          <label>
            Role
            <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          {generalError && <p className="form-error">{generalError}</p>}
          <button type="submit" className="button button--primary">Register</button>
        </form>

        <p className="auth-card__footer">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </div>
    </section>
  );
}
