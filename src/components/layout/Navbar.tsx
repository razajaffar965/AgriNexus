import { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, Camera, Languages, Settings as SettingsIcon, LogIn, MessageCircle } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { useLanguage } from '@/context/LanguageContext';
import { cn } from '@/utils/cn';
import { useAuth } from '@/context/AuthContext';

const NAV_ITEMS = [
  { to: '/', key: 'nav_home' },
  { to: '/dashboard', key: 'nav_dashboard' },
  { to: '/detect', key: 'nav_detect' },
  { to: '/history', key: 'nav_history' },
  { to: '/assistant', key: 'nav_assistant' },
  { to: '/about', key: 'nav_about' },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { t, language, setLanguage } = useLanguage();
  const { user } = useAuth();
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 border-b border-charcoal-100 bg-white/90 backdrop-blur-md dark:border-charcoal-800 dark:bg-charcoal-950/90">
      <nav className="container-page flex h-16 items-center justify-between">
        <Link to="/" aria-label="AgriNexus home" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-charcoal-600 hover:bg-charcoal-50 hover:text-charcoal-900 dark:text-charcoal-300 dark:hover:bg-charcoal-800 dark:hover:text-white'
                )
              }
              end={item.to === '/'}
            >
              {item.key === 'nav_assistant' && <MessageCircle className="mr-1 inline h-3.5 w-3.5" />}
              {t(item.key)}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setLanguage(language === 'en' ? 'ur' : 'en')} aria-label="Switch language" className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-charcoal-600 hover:bg-charcoal-100 dark:text-charcoal-300 dark:hover:bg-charcoal-800"><Languages className="h-4 w-4" />{language === 'en' ? 'اردو' : 'EN'}</button>
          {user ? <Link to="/settings" aria-label="Settings" className="flex h-9 w-9 items-center justify-center rounded-lg text-charcoal-600 hover:bg-charcoal-100 dark:text-charcoal-300 dark:hover:bg-charcoal-800"><SettingsIcon className="h-4 w-4" /></Link> : <Link to="/login" className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-primary-700 hover:bg-primary-50 sm:inline-flex"><LogIn className="h-4 w-4" />Log in</Link>}
          <Link
            to="/detect"
            state={{ autoOpen: true }}
            className="btn-primary hidden min-h-10 px-4 text-[13px] sm:inline-flex"
          >
            <Camera className="h-4 w-4" />
            {t('nav_detect')}
          </Link>
          <button
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-charcoal-700 hover:bg-charcoal-100 dark:text-charcoal-200 dark:hover:bg-charcoal-800 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-charcoal-100 bg-white dark:border-charcoal-800 dark:bg-charcoal-950 md:hidden">
          <div className="container-page flex flex-col gap-1 py-3">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3.5 py-2.5 text-[15px] font-medium dark:text-charcoal-200',
                    isActive ||
                      (item.to !== '/' && location.pathname.startsWith(item.to))
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-charcoal-700'
                  )
                }
                end={item.to === '/'}
              >
                {t(item.key)}
              </NavLink>
            ))}
            {user ? <NavLink to="/settings" onClick={() => setOpen(false)} className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-charcoal-700">{t('nav_settings')}</NavLink> : <NavLink to="/login" onClick={() => setOpen(false)} className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-charcoal-700">Log in</NavLink>}
          </div>
        </div>
      )}
    </header>
  );
}
