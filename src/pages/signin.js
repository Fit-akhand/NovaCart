import Link from 'next/link'
import { useRouter } from 'next/router'
import { useContext, useEffect, useState } from 'react'
import { LogIn, PackageCheck, ShieldCheck, Truck } from 'lucide-react'

import { DataContext } from '../../store/GlobalState'
import { postData } from '@/lib/api-client'
import { homeFor, safeRedirect } from '@/lib/safeRedirect'
import AuthLayout from '../../components/auth/AuthLayout'
import PasswordInput from '../../components/auth/PasswordInput'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'

const POINTS = [
  { icon: ShieldCheck, title: 'Secure checkout', text: 'Pay safely with Razorpay: cards, UPI and net banking.' },
  { icon: Truck, title: 'Track every order', text: 'See when sellers pack, ship and deliver.' },
  { icon: PackageCheck, title: 'Verified sellers', text: 'Every seller is reviewed by NovaCart.' },
]

const Signin = () => {
  const router = useRouter()
  const { state, dispatch, authReady } = useContext(DataContext)
  const user = state.auth?.user
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const returnUrl = router.query.returnUrl
  const registerHref = returnUrl ? `/register?returnUrl=${encodeURIComponent(returnUrl)}` : '/register'

  // Already signed in: go where they were heading.
  useEffect(() => {
    if (authReady && user && !busy) router.replace(safeRedirect(returnUrl, homeFor(user)))
  }, [authReady, user, busy, returnUrl, router])

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((x) => ({ ...x, [key]: '' }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter the email you signed up with.'
    if (!form.password) next.password = 'Enter your password.'
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    const res = await postData('auth/login', { email: form.email.trim().toLowerCase(), password: form.password })
    if (res?.err || !res?.access_token) {
      setBusy(false)
      return dispatch({ type: 'NOTIFY', payload: { error: res?.err || 'Could not sign you in. Please try again.' } })
    }
    dispatch({ type: 'AUTH', payload: { token: res.access_token, user: res.user } })
    localStorage.setItem('firstLogin', 'true')
    dispatch({ type: 'NOTIFY', payload: { success: `Welcome back, ${(res.user.name || '').split(' ')[0]}.` } })
    await router.replace(safeRedirect(returnUrl, homeFor(res.user)))
  }

  return (
    <AuthLayout
      title="Sign in"
      description="Welcome back. Sign in to see your orders, addresses and saved cart."
      icon={LogIn}
      headline="Shop everyday essentials from sellers you can trust."
      points={POINTS}
      footer={
        <>
          <p>New to NovaCart? <Link href={registerHref} className="font-semibold text-[var(--nova-primary)] hover:underline">Create an account</Link></p>
          <p>Selling on NovaCart? <Link href="/seller/signin" className="font-semibold text-[var(--nova-text)] hover:underline">Seller sign in</Link></p>
        </>
      }
    >
      {router.query.registered && (
        <p role="status" className="mb-5 rounded-xl border border-[color-mix(in_srgb,var(--nova-success)_25%,transparent)] bg-[color-mix(in_srgb,var(--nova-success)_10%,transparent)] px-4 py-3 text-sm text-[var(--nova-text)]">
          Your account is ready. Sign in to continue.
        </p>
      )}
      <form onSubmit={submit} noValidate className="space-y-4">
        <Input id="email" type="email" label="Email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" autoFocus />
        <PasswordInput id="password" value={form.password} onChange={set('password')} error={errors.password} autoComplete="current-password" />
        <Button type="submit" loading={busy} className="w-full">Sign in</Button>
      </form>
    </AuthLayout>
  )
}

export default Signin
