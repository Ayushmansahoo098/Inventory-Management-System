import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AnimatedBackground from '../components/AnimatedBackground.jsx';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { success, error: toastError } = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const validatePassword = (password) => {
    if (password.length < 8) return 'Password must be at least 8 characters long';
    if (!/(?=.*[a-z])/.test(password)) return 'Password must contain at least one lowercase letter';
    if (!/(?=.*[A-Z])/.test(password)) return 'Password must contain at least one uppercase letter';
    if (!/(?=.*\d)/.test(password)) return 'Password must contain at least one number';
    if (!/(?=.*[\W_])/.test(password)) return 'Password must contain at least one special character';
    return null;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      const message = 'Passwords do not match';
      setError(message);
      toastError(message);
      return;
    }

    const pwdError = validatePassword(form.password);
    if (pwdError) {
      setError(pwdError);
      toastError(pwdError);
      return;
    }

    setLoading(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password
      });
      success('Account created. You are now signed in.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
      toastError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page auth-page--register">
      <AnimatedBackground />
      <section className="auth-page__panel auth-page__panel--left">
        <div className="auth-brand">
          <div className="auth-brand__mark"><img src="/logo.png" alt="IM" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} /></div>
          <div>
            <strong>Inventory Management</strong>
          </div>
        </div>
        <div className="auth-hero">
          <span className="eyebrow">Staff onboarding</span>
          <h1>Spin up a new account and start moving inventory.</h1>
          <p>New registrations start with Staff access. Admins can promote users later from the user management screen.</p>
        </div>
        <div className="auth-hero__features">
          <div className="feature-card">
            <strong>Fast signup</strong>
            <span>Validated form and hashed password.</span>
          </div>
          <div className="feature-card">
            <strong>Role-safe</strong>
            <span>Default staff privileges until promoted.</span>
          </div>
          <div className="feature-card">
            <strong>Ready to run</strong>
            <span>Ends on the dashboard after signup.</span>
          </div>
        </div>
      </section>

      <section className="auth-page__panel auth-page__panel--right">
        <div className="auth-card">
          <div className="auth-card__head">
            <span className="eyebrow">Create account</span>
            <h2>Register a new staff member</h2>
            <p>All fields are required and fully validated.</p>
          </div>

          {error && <div className="alert alert--error">{error}</div>}

          <form className="form-grid" onSubmit={handleSubmit}>
            <FormField label="Full name" name="name" value={form.name} onChange={handleChange} placeholder="Your name" />
            <FormField label="Email address" name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" />
            <FormField label="Password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Create a password" />
            <FormField
              label="Confirm password"
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Repeat your password"
            />

            <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <div className="auth-card__footer">
            <p>Already have an account?</p>
            <Link className="text-link" to="/login">
              Back to login
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

