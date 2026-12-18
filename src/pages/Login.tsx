import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn, Info } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Logo } from '@/components/common/Logo';
import { cn } from '@/utils/cn';

export default function Login() {
  const { login, firebaseReady } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page flex min-h-[80vh] items-center justify-center py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo showText={false} className="[&_svg]:h-12 [&_svg]:w-12" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-charcoal-900">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-charcoal-500">
            Log in to access your dashboard and analysis history.
          </p>
        </div>

        {!firebaseReady && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl bg-charcoal-100 px-4 py-3 text-[13px] leading-relaxed text-charcoal-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            Firebase is not configured. Authentication is disabled until you add the Firebase web configuration to your .env file. Demo sign-in is intentionally disabled.
          </div>
        )}

        <form onSubmit={submit} className="card space-y-5 p-6 sm:p-8">
          <div>
            <label htmlFor="login-email" className="label-text">
              Email address
            </label>
            <div className="relative mt-2">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl py-2.5 pl-10 pr-4 text-sm shadow-sm focus:border-primary-400"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="label-text">
                Password
              </label>
              <Link
                to="/reset-password"
                className="text-xs font-medium text-primary-700 hover:text-primary-800"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative mt-2">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                className="w-full rounded-xl py-2.5 pl-10 pr-11 text-sm shadow-sm focus:border-primary-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-400 hover:text-charcoal-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn-primary w-full min-h-11 disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {busy ? 'Logging in…' : 'Log In'}
          </button>

          <p className="text-center text-sm text-charcoal-500">
            New to AgriNexus?{' '}
            <Link
              to="/signup"
              className="font-semibold text-primary-700 hover:text-primary-800"
            >
              Create an account
            </Link>
          </p>
        </form>

        <p className="mt-6 text-center text-xs text-charcoal-400">
          <Link to="/" className={cn('hover:text-charcoal-600')}>
            ← Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
