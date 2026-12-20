import Link from 'next/link'
import { useRouter } from 'next/router'
import { useContext, useEffect, useState } from 'react'
import { Heart, PackageCheck, ShieldCheck, UserPlus } from 'lucide-react'

import { DataContext } from '../../store/GlobalState'
import { postData } from '@/lib/api-client'
import { homeFor, safeRedirect } from '@/lib/safeRedirect'
import AuthLayout from '../../components/auth/AuthLayout'
import PasswordInput from '../../components/auth/PasswordInput'
import Input from '../../components/common/Input'
import Button from '../../components/common/Button'

const POINTS = [
  { icon: Heart, title: 'Your cart, everywhere', text: 'Your cart follows you to every device you sign in on.' },
  { icon: PackageCheck, title: 'Order history', text: 'Track deliveries and find past orders in one place.' },
  { icon: ShieldCheck, title: 'Private and secure', text: 'We never share your details with sellers beyond shipping.' },
]

const Register = () => {
  const router = useRouter()
  const { state, dispatch, authReady } = useContext(DataContext)
  const user = state.auth?.user
  const [form, setForm] = useState({ name: '', email: '', password: '', cf_password: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const returnUrl = router.query.returnUrl

  useEffect(() => {
    if (authReady && user) router.replace(safeRedirect(returnUrl, homeFor(user)))
  }, [authReady, user, returnUrl, router])

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((x) => ({ ...x, [key]: '' }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email.'
    if (form.password.length < 6) next.password = 'Use at least 6 characters.'
    if (form.password !== form.cf_password) next.cf_password = 'Passwords do not match.'
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    const res = await postData('auth/register', {
      accountType: 'user',
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      cf_password: form.cf_password,
    })
    setBusy(false)
    if (res?.err) return dispatch({ type: 'NOTIFY', payload: { error: res.err } })
    dispatch({ type: 'NOTIFY', payload: { success: res.msg || 'Account created.' } })
    router.push({ pathname: '/signin', query: { registered: 1, ...(returnUrl ? { returnUrl } : {}) } })
  }

  return (
    <AuthLayout
      title="Create your account"
      pageTitle="Create account"
      description="It takes less than a minute."
      icon={UserPlus}
      headline="Join NovaCart and shop smarter."
      points={POINTS}
      footer={
        <>
          <p>Already have an account? <Link href={returnUrl ? `/signin?returnUrl=${encodeURIComponent(returnUrl)}` : '/signin'} className="font-semibold text-[var(--nova-primary)] hover:underline">Sign in</Link></p>
          <p>Want to sell? <Link href="/seller/join" className="font-semibold text-[var(--nova-text)] hover:underline">Apply as a seller</Link></p>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <Input id="name" label="Full name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" autoFocus />
        <Input id="email" type="email" label="Email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
        <PasswordInput id="password" value={form.password} onChange={set('password')} error={errors.password} hint="At least 6 characters." autoComplete="new-password" />
        <PasswordInput id="cf_password" label="Confirm password" value={form.cf_password} onChange={set('cf_password')} error={errors.cf_password} autoComplete="new-password" />
        <Button type="submit" loading={busy} className="w-full">Create account</Button>
        <p className="text-center text-xs text-[var(--nova-muted)]">By creating an account you agree to NovaCart&apos;s terms and privacy policy.</p>
      </form>
    </AuthLayout>
  )
}

export default Register
