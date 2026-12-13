import { useState } from 'react';
import type { FormEvent, ReactElement } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { TextField } from '@/components/common/Field';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { toApiError } from '@/services/apiClient';
import { getRoleHomePage } from '@/utils/roleRouting';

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
    return <Navigate to={state.from ?? getRoleHomePage(user.role)} replace />;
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
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md rounded-[10px] border border-line-200 bg-surface p-6 shadow-sm md:p-8">
        <div className="mb-6 flex items-center gap-3">
          <img src="/bintraq-logo.png" alt="" className="size-10" />
          <div>
            <p className="text-lg font-semibold">Bintraq</p>
            <p className="text-[13px] text-ink-500">Staff portal · Juba, South Sudan</p>
          </div>
        </div>
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <p className="mt-1 text-sm text-ink-700">Use your staff account to manage collections in Juba.</p>

        {state.expired && (
          <p role="status" className="mt-4 rounded-lg bg-warning-soft px-3 py-2 text-sm font-medium text-warning">
            Your session has ended. Sign in again to continue.
          </p>
        )}
        {formError && (
          <p role="alert" className="mt-4 rounded-lg bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
            {formError}
          </p>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-5 space-y-4">
          <TextField
            id="login-username"
            label="Username"
            autoComplete="username"
            value={username}
            error={fieldErrors.username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <div>
            <TextField
              id="login-password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              error={fieldErrors.password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              aria-pressed={showPassword}
              onClick={() => setShowPassword((s) => !s)}
              className="mt-1 inline-flex min-h-10 items-center gap-2 text-sm font-medium text-brand-700 hover:underline"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
              {showPassword ? 'Hide password' : 'Show password'}
            </button>
          </div>
          <Button type="submit" variant="primary" loading={pending} className="w-full">
            {pending ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </div>
    </main>
  );
}
