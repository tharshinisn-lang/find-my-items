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
import {
  loginWithFirebase,
  loginWithGoogle,
  sendFirebasePasswordReset,
  signupWithFirebase,
} from '../utils/firebaseAuth';

const MODES = {
  LOGIN: 'login',
  SIGNUP: 'signup',
  FORGOT: 'forgot',
};

/**
 * Page 1 (Login): Portfolio-grade minimal SaaS authentication page
 * preserving Firebase Email/Password, Sign Up, Password Reset, and Google Sign-In.
 */
export default function LoginPage({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState(MODES.LOGIN);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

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

      setIsSubmitting(true);
      const result = await loginWithFirebase(email, password);
      setIsSubmitting(false);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      onAuthSuccess(result.user);
      navigate('/');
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

      setIsSubmitting(true);
      const result = await signupWithFirebase({ name, email, password });
      setIsSubmitting(false);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      onAuthSuccess(result.user);
      navigate('/');
      return;
    }

    if (mode === MODES.FORGOT) {
      setIsSubmitting(true);
      const result = await sendFirebasePasswordReset(email);
      setIsSubmitting(false);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setSuccessMsg(
        'Password reset email sent. Check your inbox (and spam folder), then log in with your new password.'
      );
      setMode(MODES.LOGIN);
      setPassword('');
      setConfirmPassword('');
    }
  };

  const handleGoogleSignIn = async () => {
    if (isSubmitting) return;
    setError('');
    setSuccessMsg('');
    setIsSubmitting(true);

    const result = await loginWithGoogle();
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onAuthSuccess(result.user);
    navigate('/');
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
                    disabled={isSubmitting}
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
                  disabled={isSubmitting}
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
                    disabled={isSubmitting}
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
                    disabled={isSubmitting}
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
                  disabled={isSubmitting}
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={isSubmitting}
            >
              {mode === MODES.LOGIN && (
                <>
                  <LogIn size={17} aria-hidden="true" />
                  <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
                </>
              )}
              {mode === MODES.SIGNUP && (
                <>
                  <UserPlus size={17} aria-hidden="true" />
                  <span>{isSubmitting ? 'Creating account...' : 'Create Account'}</span>
                </>
              )}
              {mode === MODES.FORGOT && (
                <>
                  <KeyRound size={17} aria-hidden="true" />
                  <span>
                    {isSubmitting ? 'Sending reset email...' : 'Send Reset Email'}
                  </span>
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
                onClick={handleGoogleSignIn}
                disabled={isSubmitting}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>{isSubmitting ? 'Please wait...' : 'Continue with Google'}</span>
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
                  disabled={isSubmitting}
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
                  disabled={isSubmitting}
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </section>

        <div className="login-trust-row" aria-label="Application security highlights">
          <span className="login-trust-item">
            <ShieldCheck size={14} color="#0284C7" aria-hidden="true" />
            Firebase Auth Protected
          </span>
          <span className="login-trust-item">
            <MapPin size={14} color="#0284C7" aria-hidden="true" />
            Private Per-User Storage
          </span>
        </div>
      </div>
    </main>
  );
}
