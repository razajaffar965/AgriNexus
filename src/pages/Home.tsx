import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  Camera,
  Upload,
  FileSearch,
  ShieldCheck,
  Leaf,
  Bug,
  LineChart,
  Sprout,
  Droplets,
  BookOpen,
  Workflow,
  ArrowRight,
  ArrowDown,
  Languages,
  Globe2,
  Activity,
} from 'lucide-react';
import { CROPS } from '@/data/crops';
import { useLanguage } from '@/context/LanguageContext';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

const HERO_IMAGE =
  'https://images.pexels.com/photos/221016/pexels-photo-221016.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';
const FIELD_IMAGE =
  'https://images.pexels.com/photos/16678079/pexels-photo-16678079.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

const FEATURES: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Camera,
    title: 'AI Disease Detection',
    body: 'Photograph an affected leaf and AgriNexus identifies likely crop diseases, with an honest confidence score and clear status for every result.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Guidance Only',
    body: 'Treatment and prevention content is drawn from agricultural research institutions. When no verified reference exists, we say so — and point you to an expert.',
  },
  {
    icon: Bug,
    title: 'Honest Unknowns',
    body: 'If a disease is outside our current datasets, AgriNexus tells you plainly instead of guessing. No forced predictions, no false confidence.',
  },
  {
    icon: FileSearch,
    title: 'Field History',
    body: 'Every analysis is saved with its photograph, crop, and result, building a season-long record of your field\u2019s crop health.',
  },
];

const HOW_IT_WORKS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Upload,
    title: 'Capture or upload',
    body: 'Take a clear photo of the affected leaf or stem using your phone camera, or upload an existing image.',
  },
  {
    icon: Activity,
    title: 'AI analysis',
    body: 'The photograph is analyzed in your browser by a crop-specific TensorFlow.js model when that trained model is installed.',
  },
  {
    icon: BookOpen,
    title: 'Act on results',
    body: 'Receive the recognition status, confidence, symptoms, and prevention guidance — or a clear referral to an agricultural expert.',
  },
];

const BENEFITS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Sprout,
    title: 'Protect your yield',
    body: 'Catch diseases early, before they spread across the whole field.',
  },
  {
    icon: Leaf,
    title: 'Reduce guesswork',
    body: 'Decisions backed by agricultural research, not hearsay.',
  },
  {
    icon: LineChart,
    title: 'Track your season',
    body: 'A growing record of what affected your crop, and when.',
  },
  {
    icon: Droplets,
    title: 'Designed for the field',
    body: 'Lightweight, mobile-first, and readable in bright sunlight.',
  },
];

const ROADMAP: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Globe2,
    title: 'Weather & soil intelligence',
    body: 'Rain-aware spraying advice from live local conditions.',
  },
  {
    icon: BookOpen,
    title: 'Agricultural knowledge base',
    body: 'Evidence-based answers drawn from PARC and provincial research.',
  },
  {
    icon: LineChart,
    title: 'Mandi price comparison',
    body: 'Compare market prices and choose the most profitable time and place to sell.',
  },
  {
    icon: Languages,
    title: 'Urdu & more languages',
    body: 'Full right-to-left support so every farmer can use the platform.',
  },
];

function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const [ref, setRef] = useState<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!ref) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(ref);
    return () => obs.disconnect();
  }, [ref]);

  return (
    <div
      ref={setRef}
      className={cn(
        'transition-all duration-700 ease-out will-change-transform',
        shown ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
        className
      )}
    >
      {children}
    </div>
  );
}

export default function Home() {
  const { t } = useLanguage();

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <img
          src={HERO_IMAGE}
          alt="Wheat field under a dramatic sky"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-field" />
        <div className="container-page relative flex min-h-[92vh] items-center py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[13px] font-medium text-white backdrop-blur-sm animate-fade-in">
              <Sprout className="h-4 w-4 text-leaf-300" />
              {t('hero_badge')}
            </span>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.15] text-white sm:text-5xl lg:text-[3.4rem] animate-fade-up">
              {t('hero_title')}
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-charcoal-100 sm:text-base animate-fade-up [animation-delay:120ms]">
              {t('hero_subtitle')}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row animate-fade-up [animation-delay:220ms]">
              <Link
                to="/detect"
                className="btn min-h-12 bg-leaf-500 px-7 text-[15px] text-primary-950 shadow-lg shadow-primary-950/30 hover:bg-leaf-400"
              >
                <Camera className="h-4.5 w-4.5" />
                {t('cta_primary')}
              </Link>
              <a
                href="#features"
                className="btn min-h-12 border border-white/30 bg-white/10 px-7 text-[15px] text-white backdrop-blur-sm hover:bg-white/20"
              >
                {t('cta_secondary')}
              </a>
            </div>

            <div className="mt-12 flex items-center gap-6 text-white/70 sm:gap-8">
              {[
                { icon: Leaf, label: '5 crops supported' },
                { icon: ShieldCheck, label: 'Verified sources' },
                { icon: Activity, label: 'AI-powered' },
              ].map(({ icon: Icon, label }) => (
                <span key={label} className="flex items-center gap-2 text-[13px]">
                  <Icon className="h-4 w-4" />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/50">
          <ArrowDown className="h-5 w-5 animate-bounce" />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="container-page scroll-mt-20 py-20 sm:py-24">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-semibold text-charcoal-900 sm:text-4xl">
              {t('section_features')}
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-charcoal-500">
              {t('section_features_sub')}
            </p>
          </div>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, body }, i) => (
            <Reveal key={title} className="[transition-delay:80ms]">
              <div
                className="card group h-full p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
                style={{ transitionDelay: `${i * 60}ms` }}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 transition-colors group-hover:bg-primary-100">
                  <Icon className="h-5 w-5 text-primary-600" />
                </span>
                <h3 className="mt-4 font-display text-[17px] font-semibold text-charcoal-900">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-500">
                  {body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-primary-100 bg-white/60 py-20 sm:py-24">
        <div className="container-page">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-display text-3xl font-semibold text-charcoal-900 sm:text-4xl">
                {t('section_how')}
              </h2>
              <p className="mt-3 text-[15px] text-charcoal-500">
                {t('section_how_sub')}
              </p>
            </div>
          </Reveal>
          <div className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
            <div className="absolute left-0 right-0 top-7 hidden border-t-2 border-dashed border-primary-200 md:block" />
            {HOW_IT_WORKS.map(({ icon: Icon, title, body }, i) => (
              <Reveal key={title}>
                <div className="relative text-center">
                  <div className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-primary-200 bg-white shadow-sm">
                    <Icon className="h-6 w-6 text-primary-600" />
                    <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary-600 text-[11px] font-bold text-white">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-charcoal-900">
                    {title}
                  </h3>
                  <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-charcoal-500">
                    {body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <div className="mt-14 text-center">
              <Link to="/detect" className="btn-primary min-h-12 px-7 text-[15px]">
                {t('cta_primary')}
                <ArrowRight className="h-4 w-4 flip-rtl" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Supported crops */}
      <section className="container-page py-20 sm:py-24">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-semibold text-charcoal-900 sm:text-4xl">
              {t('section_crops')}
            </h2>
            <p className="mt-3 text-[15px] text-charcoal-500">
              {t('section_crops_sub')}
            </p>
          </div>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CROPS.map((crop, i) => (
            <Reveal key={crop.id}>
              <Link
                to="/detect"
                state={{ cropId: crop.id }}
                className="card group block overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={crop.image}
                    alt={crop.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary-950/70 via-primary-950/10 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-white">
                        {crop.name}
                      </h3>
                      <p className="text-xs text-white/75">{crop.season}</p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-white/0 transition-all duration-300 group-hover:text-white flip-rtl" />
                  </div>
                </div>
                <p className="p-4 text-sm leading-relaxed text-charcoal-500">
                  {crop.description}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Benefits band */}
      <section className="border-y border-primary-100 bg-primary-950 py-20 sm:py-24">
        <div className="container-page">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">
                {t('section_benefits')}
              </h2>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map(({ icon: Icon, title, body }, i) => (
              <Reveal key={title}>
                <div
                  className="text-center"
                  style={{ transitionDelay: `${i * 60}ms` }}
                >
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-leaf-500/30 bg-leaf-500/10">
                    <Icon className="h-5 w-5 text-leaf-300" />
                  </span>
                  <h3 className="mt-4 text-[15px] font-semibold text-white">
                    {title}
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-[260px] text-sm leading-relaxed text-charcoal-300">
                    {body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section className="container-page py-20 sm:py-24">
        <Reveal>
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="overflow-hidden rounded-3xl shadow-card-hover">
              <img
                src={FIELD_IMAGE}
                alt="Farmer examining a plant with a smartphone"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <h2 className="font-display text-3xl font-semibold text-charcoal-900 sm:text-4xl">
                {t('section_future')}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-charcoal-500">
                {t('section_future_sub')}
              </p>
              <div className="mt-8 space-y-5">
                {ROADMAP.map(({ icon: Icon, title, body }) => (
                  <div key={title} className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50">
                      <Icon className="h-4.5 w-4.5 text-primary-600" />
                    </span>
                    <div>
                      <h3 className="text-[15px] font-semibold text-charcoal-800">
                        {title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-charcoal-500">
                        {body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Final CTA */}
      <section className="container-page pb-20 sm:pb-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-primary-900 px-6 py-16 text-center sm:px-12">
            <div
              className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-leaf-500/20 blur-3xl"
              aria-hidden="true"
            />
            <Workflow className="mx-auto h-10 w-10 text-leaf-300" />
            <h2 className="mx-auto mt-5 max-w-xl font-display text-2xl font-semibold text-white sm:text-3xl">
              {t('hero_title')}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-charcoal-200">
              {t('hero_subtitle')}
            </p>
            <Link
              to="/detect"
              className="btn mt-8 min-h-12 bg-leaf-400 px-8 text-[15px] text-primary-950 hover:bg-leaf-300"
            >
              <Camera className="h-4.5 w-4.5" />
              {t('cta_primary')}
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
