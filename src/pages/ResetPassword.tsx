import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function ResetPassword() {
  const { resetPassword, firebaseReady } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email) {
      setError('Please enter your email address.');
      return;
    }
    setBusy(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page flex min-h-[80vh] items-center justify-center py-10">
      <div className="card w-full max-w-md p-8">
        {sent ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-leaf-500" />
            <h1 className="mt-4 font-display text-2xl font-semibold text-charcoal-900">
              Check your email
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-charcoal-500">
              If an account exists for <strong>{email}</strong>, a password
              reset link has been sent. Please check your inbox and spam folder.
            </p>
            <Link to="/login" className="btn-primary mt-6 w-full min-h-11">
              Back to Login
            </Link>
          </div>
        ) : (
          <>
            <h1 className="font-display text-2xl font-semibold text-charcoal-900">
              Reset password
            </h1>
            <p className="mt-1.5 text-sm text-charcoal-500">
              Enter your account email and we will send a reset link.
            </p>

            {!firebaseReady && (
              <p className="mt-4 rounded-xl bg-charcoal-100 px-4 py-3 text-[13px] leading-relaxed text-charcoal-600">
                Password reset requires Firebase to be configured. Follow the
                Firebase setup guide on the About page.
              </p>
            )}

            <form onSubmit={submit} className="mt-5 space-y-5">
              <div>
                <label htmlFor="reset-email" className="label-text">
                  Email address
                </label>
                <div className="relative mt-2">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl py-2.5 pl-10 pr-4 text-sm shadow-sm focus:border-primary-400"
                  />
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
                {busy ? 'Sending…' : 'Send Reset Link'}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-charcoal-500">
              <Link
                to="/login"
                className="font-semibold text-primary-700 hover:text-primary-800"
              >
                Back to Login
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
