import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, CheckCircle2, Info } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Logo } from '@/components/common/Logo';
import { cn } from '@/utils/cn';

interface PasswordRule {
  label: string;
  test: (v: string) => boolean;
}

const RULES: PasswordRule[] = [
  { label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { label: 'One uppercase letter', test: (v) => /[A-Z]/.test(v) },
  { label: 'One number', test: (v) => /\d/.test(v) },
];

function passwordStrength(v: string): 'weak' | 'medium' | 'strong' {
  const passed = RULES.filter((r) => r.test(v)).length;
  if (passed <= 1) return 'weak';
  if (passed === 2) return 'medium';
  return 'strong';
}

export default function Signup() {
  const { signup, firebaseReady } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  const strength = password ? passwordStrength(password) : null;
  const strengthColor =
    strength === 'weak'
      ? 'bg-red-400'
      : strength === 'medium'
        ? 'bg-gold-400'
        : 'bg-leaf-500';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError('Please enter your full name.');
    if (!email) return setError('Please enter your email address.');
    if (password.length < 8)
      return setError('Password must be at least 8 characters long.');
    if (password !== confirm)
      return setError('Passwords do not match. Please retype them.');
    if (!agreed)
      return setError('Please acknowledge the privacy policy to continue.');

    setBusy(true);
    try {
      const { needsVerification } = await signup(name.trim(), email, password);
      if (needsVerification) {
        setSuccess(true);
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  if (success) {
    return (
      <div className="container-page flex min-h-[80vh] items-center justify-center py-10">
        <div className="card w-full max-w-md p-8 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-leaf-500" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-charcoal-900">
            Verify your email
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-500">
            We sent a verification link to <strong>{email}</strong>. Please open
            it, then log in to continue.
          </p>
          <Link to="/login" className="btn-primary mt-6 w-full min-h-11">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page flex min-h-[80vh] items-center justify-center py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo showText={false} className="[&_svg]:h-12 [&_svg]:w-12" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-charcoal-900">
            Create your account
          </h1>
          <p className="mt-1 text-sm text-charcoal-500">
            Save your analysis history and personalise AgriNexus.
          </p>
        </div>

        {!firebaseReady && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl bg-charcoal-100 px-4 py-3 text-[13px] leading-relaxed text-charcoal-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            Firebase is not configured. Registration is disabled until you add the Firebase web configuration to your .env file. Demo sign-in is intentionally disabled.
          </div>
        )}

        <form onSubmit={submit} className="card space-y-5 p-6 sm:p-8">
          <div>
            <label htmlFor="signup-name" className="label-text">
              Full name
            </label>
            <div className="relative mt-2">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ahmed Khan"
                className="w-full rounded-xl py-2.5 pl-10 pr-4 text-sm shadow-sm focus:border-primary-400"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-email" className="label-text">
              Email address
            </label>
            <div className="relative mt-2">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
              <input
                id="signup-email"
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
            <label htmlFor="signup-password" className="label-text">
              Password
            </label>
            <div className="relative mt-2">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Choose a strong password"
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
            {password && (
              <div className="mt-2.5">
                <div className="h-1.5 overflow-hidden rounded-full bg-charcoal-100">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-300',
                      strengthColor
                    )}
                    style={{
                      width: strength === 'weak' ? '33%' : strength === 'medium' ? '66%' : '100%',
                    }}
                  />
                </div>
                <ul className="mt-2 space-y-1">
                  {RULES.map((rule) => {
                    const ok = rule.test(password);
                    return (
                      <li
                        key={rule.label}
                        className={cn(
                          'flex items-center gap-1.5 text-xs',
                          ok ? 'text-leaf-600' : 'text-charcoal-400'
                        )}
                      >
                        <CheckCircle2
                          className={cn('h-3 w-3', ok ? '' : 'opacity-30')}
                        />
                        {rule.label}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="signup-confirm" className="label-text">
              Confirm password
            </label>
            <div className="relative mt-2">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
              <input
                id="signup-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Retype your password"
                className="w-full rounded-xl py-2.5 pl-10 pr-4 text-sm shadow-sm focus:border-primary-400"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-relaxed text-charcoal-600">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-charcoal-300 text-primary-600"
            />
            I understand AgriNexus provides decision support only and agree to
            the privacy policy.
          </label>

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
            {busy ? 'Creating account…' : 'Create Account'}
          </button>

          <p className="text-center text-sm text-charcoal-500">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-primary-700 hover:text-primary-800"
            >
              Log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
