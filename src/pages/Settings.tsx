import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Globe, Moon, Sun, Monitor, UserRound, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme, type ThemeMode } from '@/context/ThemeContext';

export default function Settings() {
  const { user, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const themes: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: 'Light', icon: Sun }, { value: 'dark', label: 'Dark', icon: Moon }, { value: 'system', label: 'System', icon: Monitor },
  ];
  const signOut = async () => { setBusy(true); setError(''); try { await logout(); navigate('/login', { replace: true }); } catch (e) { setError(e instanceof Error ? e.message : 'Could not log out.'); } finally { setBusy(false); } };
  return <div className="container-page py-8 sm:py-10"><div className="mx-auto max-w-3xl">
    <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-charcoal-500 hover:text-charcoal-800"><ArrowLeft className="h-4 w-4"/>Back to dashboard</Link>
    <h1 className="mt-5 font-display text-3xl font-semibold text-charcoal-900">Settings</h1><p className="mt-2 text-sm text-charcoal-500">Manage your account and app preferences.</p>
    <section className="card mt-7 p-5 sm:p-6"><div className="flex items-center gap-3"><UserRound className="h-5 w-5 text-primary-600"/><h2 className="font-semibold text-charcoal-900">Profile</h2></div><p className="mt-4 text-sm font-semibold text-charcoal-800">{user?.displayName}</p><p className="mt-1 text-sm text-charcoal-500">{user?.email}</p><p className="mt-3 text-xs text-charcoal-400">{user?.emailVerified ? 'Email verified' : 'Email not verified'}</p></section>
    <section className="card mt-5 p-5 sm:p-6"><div className="flex items-center gap-3"><Globe className="h-5 w-5 text-primary-600"/><h2 className="font-semibold text-charcoal-900">Language</h2></div><div className="mt-4 flex gap-3">{(['en','ur'] as const).map((lang) => <button key={lang} onClick={() => setLanguage(lang)} aria-pressed={language === lang} className={`btn min-h-11 flex-1 border ${language === lang ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-charcoal-200 bg-white text-charcoal-600'}`}>{lang === 'en' ? 'English' : 'اردو'}</button>)}</div></section>
    <section className="card mt-5 p-5 sm:p-6"><div className="flex items-center gap-3"><Moon className="h-5 w-5 text-primary-600"/><h2 className="font-semibold text-charcoal-900">Appearance</h2></div><div className="mt-4 grid grid-cols-3 gap-3">{themes.map(({value,label,icon:Icon}) => <button key={value} onClick={() => setTheme(value)} aria-pressed={theme === value} className={`btn min-h-12 flex-col gap-1 border ${theme === value ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-charcoal-200 bg-white text-charcoal-600'}`}><Icon className="h-4 w-4"/><span>{label}</span></button>)}</div></section>
    <section className="card mt-5 p-5 sm:p-6"><div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-primary-600"/><h2 className="font-semibold text-charcoal-900">Privacy and data</h2></div><p className="mt-3 text-sm leading-relaxed text-charcoal-500">Your sign-in is managed by Firebase Authentication. Analysis metadata is synchronized to your private MongoDB account through the AgriNexus backend when the backend is configured and reachable. Image previews remain on the device where the analysis was made; they are not uploaded to MongoDB.</p></section>
    {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <button onClick={() => void signOut()} disabled={busy} className="btn-secondary mt-5 min-h-11 w-full"><LogOut className="h-4 w-4"/>{busy ? 'Signing out…' : 'Log out'}</button>
  </div></div>;
}
