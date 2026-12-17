import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';
import { loginUser, registerUser, resetUserPassword } from '../utils/storage';

const MODES = {
  LOGIN: 'login',
  SIGNUP: 'signup',
  FORGOT: 'forgot',
};

/**
 * Page 1: Simple, clean white-and-blue Login, Sign Up, and Forgot Password page.
 */
export default function LoginPage({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState(MODES.LOGIN);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === MODES.LOGIN) {
      if (!password) {
        setError('Please enter your password.');
        return;
      }
      const result = loginUser(email, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onAuthSuccess(result.user);
      navigate('/dashboard');
      return;
    }

    if (mode === MODES.SIGNUP) {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 4) {
        setError('Password must be at least 4 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      const result = registerUser({ name, email, password });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onAuthSuccess(result.user);
      navigate('/dashboard');
      return;
    }

    if (mode === MODES.FORGOT) {
      if (password.length < 4) {
        setError('New password must be at least 4 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('New passwords do not match.');
        return;
      }
      const result = resetUserPassword(email, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSuccessMsg('Password updated. You can now log in.');
      setMode(MODES.LOGIN);
      setPassword('');
      setConfirmPassword('');
    }
  };

  const heading = {
    [MODES.LOGIN]: {
      title: 'Log In',
      subtitle: 'Access your saved items and storage locations.',
    },
    [MODES.SIGNUP]: {
      title: 'Sign Up',
      subtitle: 'Create an account to start saving your items.',
    },
    [MODES.FORGOT]: {
      title: 'Forgot Password',
      subtitle: 'Enter your email and choose a new password.',
    },
  }[mode];

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand-wrap">
          <BrandLogo size="lg" />
        </div>

        <div className="login-heading">
          {mode !== MODES.LOGIN && (
            <button
              type="button"
              className="link-btn"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 8 }}
              onClick={() => switchMode(MODES.LOGIN)}
            >
              <ArrowLeft size={15} />
              Back to Login
            </button>
          )}
          <h1>{heading.title}</h1>
          <p>{heading.subtitle}</p>
        </div>

        {error && (
          <div className="form-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="form-success-msg" role="status">
            <CheckCircle2 size={18} />
            <span>{successMsg}</span>
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          {mode === MODES.SIGNUP && (
            <div className="form-group">
              <label className="form-label" htmlFor="auth-name">
                Full Name
              </label>
              <div className="input-with-icon">
                <User size={18} className="input-icon-left" />
                <input
                  id="auth-name"
                  type="text"
                  className="form-input"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="auth-email">
              Email
            </label>
            <div className="input-with-icon">
              <Mail size={18} className="input-icon-left" />
              <input
                id="auth-email"
                type="email"
                className="form-input"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="auth-password">
              {mode === MODES.FORGOT ? 'New Password' : 'Password'}
            </label>
            <div className="input-with-icon">
              <Lock size={18} className="input-icon-left" />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="input-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {(mode === MODES.SIGNUP || mode === MODES.FORGOT) && (
            <div className="form-group">
              <label className="form-label" htmlFor="auth-confirm">
                Confirm Password
              </label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon-left" />
                <input
                  id="auth-confirm"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
          )}

          {mode === MODES.LOGIN && (
            <div className="login-options-row">
              <button
                type="button"
                className="link-btn"
                onClick={() => switchMode(MODES.FORGOT)}
              >
                Forgot Password?
              </button>
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            {mode === MODES.LOGIN && (
              <>
                <LogIn size={18} />
                Login
              </>
            )}
            {mode === MODES.SIGNUP && (
              <>
                <UserPlus size={18} />
                Sign Up
              </>
            )}
            {mode === MODES.FORGOT && (
              <>
                <KeyRound size={18} />
                Reset Password
              </>
            )}
          </button>
        </form>

        <div className="login-switch-footer">
          {mode === MODES.LOGIN ? (
            <>
              New here?{' '}
              <button
                type="button"
                className="link-btn"
                onClick={() => switchMode(MODES.SIGNUP)}
              >
                Sign Up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                className="link-btn"
                onClick={() => switchMode(MODES.LOGIN)}
              >
                Login
              </button>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
