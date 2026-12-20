import Head from 'next/head'
import Link from 'next/link'

// Full-page message for 404 / 500.
const StatusPage = ({ code, title, text, children }) => (
  <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-5 py-16 text-center">
    <Head><title>{`${title} | NovaCart`}</title></Head>
    <p className="text-sm font-bold tracking-[0.2em] text-[var(--nova-primary)]">{code}</p>
    <h1 className="mt-3 text-3xl font-bold text-[var(--nova-text)] sm:text-4xl">{title}</h1>
    <p className="mt-3 text-sm leading-6 text-[var(--nova-muted)]">{text}</p>
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <Link href="/" className="inline-flex h-11 items-center rounded-xl bg-[var(--nova-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--nova-primary-hover)]">Go to the store</Link>
      {children}
    </div>
  </div>
)

export default StatusPage
