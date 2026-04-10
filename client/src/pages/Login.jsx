import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AnimatedBackground from '../components/AnimatedBackground.jsx';
import ConveyorAnimation from '../components/ConveyorAnimation.jsx';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { success, error: toastError } = useToast();
  const [form, setForm] = useState({
    email: '',
    password: '',
    rememberMe: true
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Interactive UI constraints
  const cardRef = useRef(null);
  const [cardStyle, setCardStyle] = useState({});

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -3; 
    const rotateY = ((x - centerX) / centerX) * 3;

    setCardStyle({
      transform: `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`,
      '--spotlight-x': `${x}px`,
      '--spotlight-y': `${y}px`,
      transition: 'none'
    });
  };

  const handleMouseLeave = () => {
    setCardStyle({
      transform: `perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`,
      '--spotlight-x': `-1000px`,
      '--spotlight-y': `-1000px`,
      transition: 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)'
    });
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const fillDemo = () => {
    setForm({ email: 'admin@inventory.local', password: 'Admin123!', rememberMe: true });
    success('Demo credentials loaded!');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(form);
      success('Welcome back. Your inventory cockpit is ready.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
      toastError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <AnimatedBackground />
      <section className="auth-page__panel auth-page__panel--left" style={{ zIndex: 10 }}>
        <div className="auth-brand">
          <div className="auth-brand__mark">IM</div>
          <div>
            <strong>Inventory Matrix</strong>
            <span>Strict-teacher ready, polished, and fully connected.</span>
          </div>
        </div>

        <ConveyorAnimation />

      </section>

      <section className="auth-page__panel auth-page__panel--right" style={{ perspective: '1200px' }}>
        <div 
          className="auth-card" 
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{ ...cardStyle, position: 'relative', transformStyle: 'preserve-3d', willChange: 'transform' }}
        >
          {/* Spotlight overlay mapped to CSS Custom Properties */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at var(--spotlight-x, -100px) var(--spotlight-y, -100px), rgba(37, 99, 235, 0.08), transparent 50%)',
            borderRadius: 'inherit',
            pointerEvents: 'none',
            zIndex: 0
          }} />

          <div style={{ position: 'relative', zIndex: 1, transform: 'translateZ(20px)' }}>
            <div className="auth-card__head">
              <span className="eyebrow">Sign in</span>
              <h2>Log in to the control room</h2>
              <p>Type in your details or use our quick-fill button.</p>
            </div>

            {error && <div className="alert alert--error">{error}</div>}

            <form className="form-grid" onSubmit={handleSubmit}>
              <FormField
                label="Email address"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="admin@inventory.local"
              />

              <label className="field">
                <span className="field__label">Password</span>
                <div className="password-field">
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="field__input"
                  />
                  <button type="button" className="icon-btn password-field__toggle" onClick={() => setShowPassword((current) => !current)}>
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={form.rememberMe}
                  onChange={handleChange}
                />
                <span>Keep me signed in on this device</span>
              </label>

              <button type="submit" className="btn btn--primary btn--block" disabled={loading} style={{ marginTop: '8px' }}>
                {loading ? 'Signing in...' : 'Login securely'}
              </button>
            </form>

            <div className="auth-card__footer" style={{ marginTop: '26px' }}>
              <div>
                <strong>Want to skip typing?</strong>
                <button type="button" onClick={fillDemo} style={{ background: 'none', border: 'none', color: 'var(--blue)', padding: 0, textDecoration: 'underline', marginTop: '4px', cursor: 'pointer', fontSize: '0.92rem' }}>
                  Load Demo Credentials
                </button>
              </div>
              <Link className="text-link" to="/register">
                Create a staff account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

