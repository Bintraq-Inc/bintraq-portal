import { useState } from 'react';
import type { FormEvent, ReactElement } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { toApiError } from '@/services/apiClient';
import { getPostLoginPage } from '@/utils/roleRouting';

const INPUT =
  'min-h-12 w-full rounded-full border bg-surface px-5 text-sm text-ink-950 placeholder:text-ink-500 focus:border-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-700/20';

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
    <main className="min-h-screen bg-surface">
      <div className="grid min-h-screen overflow-hidden bg-surface lg:grid-cols-[1.08fr_0.92fr]">
        <section
          aria-label="Bintraq USSD services"
          className="relative flex min-h-[38vh] flex-col overflow-hidden bg-ink-950 px-6 py-7 text-white sm:px-10 sm:py-9 lg:min-h-screen lg:px-14 lg:py-12"
        >
          <div
            aria-hidden="true"
            className="absolute -right-20 top-20 size-80 rounded-full border border-white/10 lg:size-[34rem]"
          />
          <div
            aria-hidden="true"
            className="absolute -right-4 top-36 size-56 rounded-full border border-white/10 lg:size-96"
          />
          <div className="pointer-events-none absolute inset-x-[18%] bottom-16 top-[31%] overflow-hidden sm:inset-x-[23%] sm:bottom-20 sm:top-[27%] lg:inset-x-[28%] lg:bottom-24 lg:right-[-6%] lg:top-[25%]">
            <img
              src="/bintraq-menu.webp"
              alt="Hand holding a phone with the Bintraq USSD menu: schedule waste pickup, report missed pickup, subscriptions, submit feedback, and apply for a dustbin"
              className="h-full w-full object-contain object-bottom"
            />
          </div>
          <div className="relative z-10 flex items-center gap-3">
            <img src="/bintraq-logo.png" alt="" className="h-10 w-auto object-contain brightness-0 invert" />
            <span className="text-lg font-semibold">Bintraq</span>
          </div>
          <div className="relative z-10 mt-8 max-w-lg lg:mt-16">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-500">
              Waste services, right at hand
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              A cleaner Juba starts with <span className="text-brand-500">one simple menu.</span>
            </h2>
            <p className="mt-3 max-w-md text-sm text-white/65 sm:text-base">
              Schedule a pickup, manage your subscription, or let us know how we can help.
            </p>
          </div>
          <p className="relative z-10 mt-auto pt-64 text-xs text-white/45 sm:pt-72 lg:pt-96">
            Smart waste collection for Juba, South Sudan.
          </p>
        </section>

        <section className="flex min-h-[62vh] flex-col justify-center px-6 py-10 sm:px-10 lg:min-h-screen lg:px-14 xl:px-20">
          <div className="mx-auto w-full max-w-md">
            <h1 className="text-4xl font-semibold tracking-tight">Sign in</h1>
            <p className="mt-2 text-sm text-ink-700">Use your staff account to continue.</p>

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

            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-username" className="mb-1 block text-[13px] font-medium text-ink-700">
                  Username
                </label>
                <input
                  id="login-username"
                  autoComplete="username"
                  value={username}
                  aria-invalid={fieldErrors.username ? true : undefined}
                  aria-describedby={fieldErrors.username ? 'login-username-error' : undefined}
                  onChange={(e) => setUsername(e.target.value)}
                  className={`${INPUT} ${fieldErrors.username ? 'border-danger' : 'border-line-200'}`}
                />
                {fieldErrors.username && (
                  <p id="login-username-error" className="mt-1 text-xs font-medium text-danger">
                    {fieldErrors.username}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="login-password" className="mb-1 block text-[13px] font-medium text-ink-700">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    aria-invalid={fieldErrors.password ? true : undefined}
                    aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${INPUT} pr-12 ${fieldErrors.password ? 'border-danger' : 'border-line-200'}`}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-ink-500 hover:bg-neutral-soft hover:text-ink-950"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p id="login-password-error" className="mt-1 text-xs font-medium text-danger">
                    {fieldErrors.password}
                  </p>
                )}
              </div>
              <Button
                type="submit"
                variant="primary"
                loading={pending}
                icon={<LogIn className="size-4" aria-hidden="true" />}
                className="w-full !rounded-full"
              >
                {pending ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>
          </div>

          <p className="mx-auto mt-12 w-full max-w-md text-xs text-ink-500">Bintraq staff portal · Juba, South Sudan</p>
        </section>
      </div>
    </main>
  );
}
