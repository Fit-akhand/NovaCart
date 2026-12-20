import Head from 'next/head'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import BrandLogo from '../common/BrandLogo'
import ThemeToggle from '../common/ThemeToggle'

// Shared frame for sign-in, register and the seller pages: a brand
// panel on large screens, and the form on its own on phones.
const AuthLayout = ({
  title,
  description,
  icon: Icon,
  pageTitle,
  eyebrow = 'NovaCart',
  headline,
  points = [],
  back = { href: '/', label: 'Back to store' },
  footer,
  children,
}) => (
  <>
    <Head>
      <title>{`${pageTitle || title} | NovaCart`}</title>
      {description && <meta name="description" content={description} />}
    </Head>

    <main className="min-h-screen bg-[var(--nova-bg)]">
      <div className="mx-auto flex min-h-screen max-w-[1400px]">
        <section aria-hidden="true" className="relative hidden overflow-hidden bg-gradient-to-br from-[#2e1065] via-[#4c1d95] to-[#6d28d9] lg:flex lg:w-[44%]">
          <div className="flex w-full flex-col justify-between p-12 text-white xl:p-16">
            <BrandLogo variant="light" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">{eyebrow}</p>
              <p className="mt-4 text-4xl font-bold leading-tight xl:text-5xl">{headline}</p>
              {points.length > 0 && (
                <ul className="mt-10 space-y-6">
                  {points.map(({ icon: PointIcon, title: pointTitle, text }) => (
                    <li key={pointTitle} className="flex gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10"><PointIcon size={19} /></span>
                      <div>
                        <p className="font-semibold">{pointTitle}</p>
                        <p className="mt-1 text-sm text-white/70">{text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="text-xs text-white/40">© {new Date().getFullYear()} NovaCart</p>
          </div>
        </section>

        <section className="flex w-full justify-center px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-[calc(2rem+env(safe-area-inset-top))] sm:px-8 lg:w-[56%] lg:items-center lg:py-8">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center justify-between">
              <Link href={back.href} className="flex items-center gap-2 text-sm text-[var(--nova-muted)] hover:text-[var(--nova-text)]">
                <ArrowLeft size={16} /> {back.label}
              </Link>
              <div className="flex items-center gap-2">
                <span className="lg:hidden"><BrandLogo compact /></span>
                <ThemeToggle />
              </div>
            </div>

            {Icon && (
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--nova-lavender-soft)] text-[var(--nova-primary)]"><Icon size={20} /></span>
            )}
            <h1 className="mt-4 text-3xl font-bold text-[var(--nova-text)]">{title}</h1>
            {description && <p className="mt-2 text-sm text-[var(--nova-muted)]">{description}</p>}

            <div className="mt-6">{children}</div>

            {footer && <div className="mt-6 space-y-2 text-center text-sm text-[var(--nova-muted)]">{footer}</div>}
          </div>
        </section>
      </div>
    </main>
  </>
)

export default AuthLayout
