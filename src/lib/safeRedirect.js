// Only follow same-site paths like "/account/orders". Anything else,
// such as "//evil.example" or "/\\evil.example" (which browsers treat
// as another site) or a full URL, falls back.
export const safeRedirect = (value, fallback = '/') =>
  typeof value === 'string' && /^\/(?![/\\])/.test(value) ? value : fallback

// Where each role lands after signing in.
export const homeFor = (user) =>
  user?.role === 'admin' ? '/admin' : user?.role === 'seller' ? '/seller' : '/'
