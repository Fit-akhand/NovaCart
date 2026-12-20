// First thing keyboard users reach: jumps past the header and nav
// to the page's <main id="main-content">.
const SkipLink = () => (
  <a
    href="#main-content"
    className="sr-only z-[2000] rounded-xl bg-[var(--nova-primary)] px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
  >
    Skip to content
  </a>
)

export default SkipLink
