import { useState } from 'react';
import {
  Info,
  Globe,
  Palette,
  ShieldCheck,
  Cpu,
  Sprout,
  Bug,
  ArrowLeft,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { CROPS } from '@/data/crops';
import { DISEASE_INFO } from '@/data/diseaseInfo';
import { cn } from '@/utils/cn';

function Card({
  icon: Icon,
  title,
  subtitle,
  children,
}: {
  icon: typeof Globe;
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="card p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50">
          <Icon className="h-5 w-5 text-primary-600" />
        </span>
        <div>
          <h2 className="font-display text-lg font-semibold text-charcoal-900">
            {title}
          </h2>
          <p className="text-[13px] text-charcoal-500">{subtitle}</p>
        </div>
      </div>
      {children && <div className="mt-4">{children}</div>}
    </section>
  );
}

export default function About() {
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [pending, setPending] = useState<string | null>(null);

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-charcoal-500 transition-colors hover:text-charcoal-800"
        >
          <ArrowLeft className="h-4 w-4 flip-rtl" />
          {t('btn_back_dashboard')}
        </Link>

        <div className="mt-4 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50">
            <Info className="h-5 w-5 text-primary-600" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold text-charcoal-900 sm:text-3xl">
              {t('about_title')}
            </h1>
            <p className="mt-0.5 text-sm text-charcoal-500">{t('about_sub')}</p>
          </div>
        </div>

        <div className="mt-7 space-y-5">
          <Card icon={Info} title={t('app_info')} subtitle="Version 0.1.0 — Phase 1 MVP">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-charcoal-50 p-4">
                <p className="text-[13px] font-medium text-charcoal-500">Platform</p>
                <p className="mt-1 text-sm font-semibold text-charcoal-800">
                  Web (React + Vite)
                </p>
              </div>
              <div className="rounded-xl bg-charcoal-50 p-4">
                <p className="text-[13px] font-medium text-charcoal-500">Data stored</p>
                <p className="mt-1 text-sm font-semibold text-charcoal-800">
                  On this device only
                </p>
              </div>
            </div>
          </Card>

          <Card
            icon={Cpu}
            title={t('model_title')}
            subtitle="How predictions are produced"
          >
            <p className="text-sm leading-relaxed text-charcoal-600">
              {t('model_sub')}
            </p>
            <div className="mt-3 rounded-xl border border-gold-200 bg-gold-50 px-4 py-3">
              <p className="text-[13px] font-medium leading-relaxed text-gold-800">
                {t('mock_notice')}
              </p>
            </div>
          </Card>

          <Card icon={Globe} title={t('language_pref')} subtitle={t('language_sub')}>
            <div className="flex gap-3">
              {(
                [
                  { code: 'en', label: 'English' },
                  { code: 'ur', label: 'اردو' },
                ] as const
              ).map(({ code, label }) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setPending(code);
                    setLanguage(code);
                  }}
                  className={cn(
                    'btn min-h-11 flex-1 border',
                    language === code
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-charcoal-200 bg-white text-charcoal-600 hover:bg-charcoal-50'
                  )}
                  aria-pressed={language === code}
                >
                  {label}
                </button>
              ))}
            </div>
            {pending === 'ur' && language === 'ur' && (
              <p className="mt-3 text-xs leading-relaxed text-charcoal-500">
                {t('language_sub')}
              </p>
            )}
          </Card>

          <Card icon={Palette} title={t('theme_pref')} subtitle={t('theme_sub')}>
            <div className="grid grid-cols-3 gap-2">
              {(['light', 'dark', 'system'] as const).map((mode) => (
                <button key={mode} type="button" onClick={() => setTheme(mode)} aria-pressed={theme === mode}
                  className={cn('btn min-h-11 border px-2 text-sm', theme === mode ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-charcoal-200 bg-white text-charcoal-600')}>
                  {mode === 'system' ? 'System' : mode === 'dark' ? 'Dark' : 'Light'}
                </button>
              ))}
            </div>
          </Card>

          <Card icon={ShieldCheck} title={t('privacy_title')} subtitle={t('privacy_sub')}>
            <div className="rounded-xl bg-leaf-50 px-4 py-3">
              <p className="text-[13px] leading-relaxed text-leaf-800">
                {t('disclaimer')}
              </p>
            </div>
          </Card>

          <Card
            icon={Sprout}
            title={t('crops_diseases_title')}
            subtitle={t('crops_diseases_sub')}
          >
            <div className="space-y-3">
              {CROPS.map((crop) => {
                const diseases = DISEASE_INFO.filter((d) => d.cropId === crop.id);
                return (
                  <div
                    key={crop.id}
                    className="flex flex-col gap-2 rounded-xl border border-charcoal-100 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span className="flex items-center gap-2.5 text-sm font-semibold text-charcoal-800">
                      <img
                        src={crop.image}
                        alt=""
                        loading="lazy"
                        className="h-9 w-9 rounded-lg object-cover"
                      />
                      {crop.name}
                    </span>
                    {diseases.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {diseases.map((d) => (
                          <span
                            key={d.id}
                            className="inline-flex items-center gap-1 rounded-full bg-gold-50 px-2.5 py-0.5 text-[11px] font-medium text-gold-800"
                          >
                            <Bug className="h-3 w-3" />
                            {d.name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-charcoal-400">
                        Disease classes coming soon
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
