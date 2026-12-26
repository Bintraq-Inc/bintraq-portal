import { useState } from 'react';
import type { FormEvent, ReactElement } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { toApiError } from '@/services/apiClient';
import { getPostLoginPage } from '@/utils/roleRouting';

interface LoginLocationState {
  from?: string;
  expired?: boolean;
}

export function LoginPage(): ReactElement {
  useDocumentTitle('Sign in');
  const { status, user, signIn } = useAuth();
  const location = useLocation();
  const state = (location.state ?? {}) as LoginLocationState;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);

  if (status === 'authenticated' && user) {
    return <Navigate to={getPostLoginPage(user.role, state.from)} replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const errors: typeof fieldErrors = {};
    if (!username.trim()) errors.username = 'Enter your username.';
    if (!password) errors.password = 'Enter your password.';
    setFieldErrors(errors);
    setFormError(null);
    if (errors.username) return document.getElementById('login-username')?.focus();
    if (errors.password) return document.getElementById('login-password')?.focus();

    setPending(true);
    try {
      await signIn({ username: username.trim(), password });
    } catch (error) {
      const apiError = toApiError(error);
      setFormError(
        apiError.kind === 'unauthorized' || apiError.kind === 'validation'
          ? 'The username or password is not correct.'
          : apiError.message,
      );
      setPassword('');
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-art" aria-label="Bintraq USSD services">
        <span className="login-logo">
          <img src="/bintraq-logo.png" width={154} height={44} alt="Bintraq" />
        </span>
        <h2>
          A cleaner Juba starts with <em>one simple menu.</em>
        </h2>
        <p>Schedule a pickup, manage your subscription, or let us know how we can help.</p>
        <div className="login-art-picture">
          <img
            src="/bintraq-menu.webp"
            alt="Hand holding a phone with the Bintraq USSD menu: schedule waste pickup, report missed pickup, subscriptions, submit feedback, and apply for a dustbin"
          />
        </div>
        <small>Smart waste collection for Juba, South Sudan.</small>
      </section>

      <div className="login-side">
        <span className="login-logo">
          <img src="/bintraq-logo.png" width={154} height={44} alt="Bintraq" />
        </span>
        <section className="login-card" aria-labelledby="login-title">
          <h1 id="login-title">Sign in</h1>
          <p>Use your staff account to continue.</p>

          {state.expired && (
            <p role="status" className="notice">
              Your session has ended. Sign in again to continue.
            </p>
          )}
          {formError && (
            <p role="alert" className="error">
              {formError}
            </p>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="login-form">
            <div>
              <label htmlFor="login-username">Username</label>
              <input
                id="login-username"
                autoComplete="username"
                value={username}
                aria-invalid={fieldErrors.username ? true : undefined}
                aria-describedby={fieldErrors.username ? 'login-username-error' : undefined}
                onChange={(e) => setUsername(e.target.value)}
              />
              {fieldErrors.username && (
                <p id="login-username-error" className="dash-field-error">
                  {fieldErrors.username}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="login-password">Password</label>
              <div className="login-password">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  aria-invalid={fieldErrors.password ? true : undefined}
                  aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="login-password-error" className="dash-field-error">
                  {fieldErrors.password}
                </p>
              )}
            </div>
            <Button
              type="submit"
              variant="primary"
              loading={pending}
              icon={<LogIn className="size-4" aria-hidden="true" />}
            >
              {pending ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </section>
        <p className="login-foot">Bintraq staff portal · Juba, South Sudan</p>
      </div>
    </main>
  );
}
