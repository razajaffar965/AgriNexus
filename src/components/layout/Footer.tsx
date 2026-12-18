import { Link } from 'react-router-dom';
import { Mail, MapPin } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { useLanguage } from '@/context/LanguageContext';

export function Footer() {
  const { t } = useLanguage();
  const nav = [
    { to: '/', key: 'nav_home' },
    { to: '/dashboard', key: 'nav_dashboard' },
    { to: '/detect', key: 'nav_detect' },
    { to: '/history', key: 'nav_history' },
    { to: '/about', key: 'nav_about' },
  ] as const;

  return (
    <footer className="border-t border-primary-900/10 bg-primary-950 text-charcoal-100">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <div className="[&_span]:text-white [&_.text-charcoal-900]:text-white">
            <Logo />
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-charcoal-300">
            {t('footer_tagline')}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-leaf-300">
            {t('footer_navigation')}
          </h3>
          <ul className="mt-4 space-y-2.5">
            {nav.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm text-charcoal-300 transition-colors hover:text-white"
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-leaf-300">
            {t('footer_contact')}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-charcoal-300">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-leaf-300" />
              <span>contact@agrinexus.example</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-leaf-300" />
              <span>Pakistan</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-primary-900/40">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-charcoal-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} AgriNexus. {t('footer_rights')}
          </p>
          <p className="max-w-lg sm:text-right">{t('footer_legal')}</p>
        </div>
      </div>
    </footer>
  );
}
