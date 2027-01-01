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
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import BrandLogo from '../components/BrandLogo';

const MODES = {
  LOGIN: 'login',
  SIGNUP: 'signup',
  FORGOT: 'forgot',
};

/**
 * Page 1 (Login): UI-only authentication view allowing instant access
 * back into the workspace after Logout without external Firebase domain blocking.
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

  const enterWorkspace = (targetEmail, targetName = '') => {
    const resolvedEmail = targetEmail?.trim() || 'user@findmyitems.app';
    onAuthSuccess({
      uid: 'ui-workspace',
      email: resolvedEmail,
      name: targetName.trim(),
    });
    navigate('/');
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
      enterWorkspace(email);
      return;
    }

    if (mode === MODES.SIGNUP) {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      enterWorkspace(email, name);
      return;
    }

    if (mode === MODES.FORGOT) {
      setSuccessMsg(
        'Reset preview complete. Enter any password below to return to the dashboard.'
      );
      setMode(MODES.LOGIN);
      setPassword('');
      setConfirmPassword('');
    }
  };

  const handleContinueUi = () => {
    setError('');
    setSuccessMsg('');
    enterWorkspace(email || 'user@findmyitems.app', name);
  };

  const heading = {
    [MODES.LOGIN]: {
      title: 'Welcome back',
      subtitle: 'Sign in to access your saved items and storage locations.',
    },
    [MODES.SIGNUP]: {
      title: 'Create your account',
      subtitle: 'Start tracking where every important belonging is stored.',
    },
    [MODES.FORGOT]: {
      title: 'Reset your password',
      subtitle: 'Enter your registered email to receive a password reset link.',
    },
  }[mode];

  return (
    <main className="login-page">
      <div className="login-shell">
        <section className="login-card">
          <div className="login-brand-wrap">
            <BrandLogo size="lg" />
          </div>

          <div className="login-heading">
            {mode !== MODES.LOGIN && (
              <button
                type="button"
                className="link-btn"
                style={{ marginBottom: 10 }}
                onClick={() => switchMode(MODES.LOGIN)}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Back to Login</span>
              </button>
            )}
            <h1>{heading.title}</h1>
            <p>{heading.subtitle}</p>
          </div>

          {error && (
            <div className="form-error" role="alert">
              <AlertCircle size={17} style={{ flexShrink: 0 }} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="form-success-msg" role="status">
              <CheckCircle2
                size={17}
                color="#0284C7"
                style={{ flexShrink: 0 }}
                aria-hidden="true"
              />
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
                  <User size={16} className="input-icon-left" aria-hidden="true" />
                  <input
                    id="auth-name"
                    type="text"
                    className="form-input"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="auth-email">
                Email Address
              </label>
              <div className="input-with-icon">
                <Mail size={16} className="input-icon-left" aria-hidden="true" />
                <input
                  id="auth-email"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            {mode !== MODES.FORGOT && (
              <div className="form-group">
                <label className="form-label" htmlFor="auth-password">
                  Password
                </label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-icon-left" aria-hidden="true" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder={
                      mode === MODES.SIGNUP
                        ? 'Create password (min 6 characters)'
                        : 'Enter your password'
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={
                      mode === MODES.SIGNUP ? 'new-password' : 'current-password'
                    }
                  />
                  <button
                    type="button"
                    className="input-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            {mode === MODES.SIGNUP && (
              <div className="form-group">
                <label className="form-label" htmlFor="auth-confirm">
                  Confirm Password
                </label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-icon-left" aria-hidden="true" />
                  <input
                    id="auth-confirm"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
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
                  <LogIn size={17} aria-hidden="true" />
                  <span>Sign In</span>
                </>
              )}
              {mode === MODES.SIGNUP && (
                <>
                  <UserPlus size={17} aria-hidden="true" />
                  <span>Create Account</span>
                </>
              )}
              {mode === MODES.FORGOT && (
                <>
                  <KeyRound size={17} aria-hidden="true" />
                  <span>Send Reset Email</span>
                </>
              )}
            </button>
          </form>

          {mode !== MODES.FORGOT && (
            <>
              <div className="auth-divider" aria-hidden="true">
                <span>or</span>
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-google"
                onClick={handleContinueUi}
              >
                <span>Continue to Dashboard</span>
              </button>
            </>
          )}

          <div className="login-switch-footer">
            {mode === MODES.LOGIN ? (
              <>
                New to Find My Items?{' '}
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => switchMode(MODES.SIGNUP)}
                >
                  Create an account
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
                  Sign in
                </button>
              </>
            )}
          </div>
        </section>

        <div className="login-trust-row" aria-label="Application highlights">
          <span className="login-trust-item">
            <ShieldCheck size={14} color="#0284C7" aria-hidden="true" />
            Instant UI Workspace
          </span>
          <span className="login-trust-item">
            <MapPin size={14} color="#0284C7" aria-hidden="true" />
            Local Storage Enabled
          </span>
        </div>
      </div>
    </main>
  );
}
