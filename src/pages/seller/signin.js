import Link from 'next/link'
import { useRouter } from 'next/router'
import { useContext, useEffect, useState } from 'react'
import { BarChart3, PackageCheck, Store, Truck } from 'lucide-react'

import { DataContext } from '../../../store/GlobalState'
import { postData } from '@/lib/api-client'
import { safeRedirect } from '@/lib/safeRedirect'
import AuthLayout from '../../../components/auth/AuthLayout'
import PasswordInput from '../../../components/auth/PasswordInput'
import Input from '../../../components/common/Input'
import Button from '../../../components/common/Button'

const SELLER_POINTS = [
  { icon: PackageCheck, title: 'List in minutes', text: 'Add products and set stock right from your dashboard.' },
  { icon: Truck, title: 'Ship your way', text: 'Mark orders packed and shipped; customers see every step.' },
  { icon: BarChart3, title: 'Know your numbers', text: 'Sales, orders to ship and low stock at a glance.' },
]

const SellerSignin = () => {
  const router = useRouter()
  const { state, dispatch, authReady } = useContext(DataContext)
  const user = state.auth?.user
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (authReady && user?.role === 'seller') router.replace(safeRedirect(router.query.returnUrl, '/seller'))
  }, [authReady, user, router])

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((x) => ({ ...x, [key]: '' }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const next = {}
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter your seller email.'
    if (!form.password) next.password = 'Enter your password.'
    setErrors(next)
    if (Object.keys(next).length) return

    setBusy(true)
    const res = await postData('auth/login', { email: form.email.trim().toLowerCase(), password: form.password })
    if (res?.err || !res?.access_token) {
      setBusy(false)
      return dispatch({ type: 'NOTIFY', payload: { error: res?.err || 'Could not sign you in.' } })
    }
    if (res.user?.role !== 'seller') {
      // The login set a session cookie; drop it so this page does not
      // leave a customer or admin half signed in.
      await postData('auth/logout', null, res.access_token)
      setBusy(false)
      return dispatch({ type: 'NOTIFY', payload: { error: 'This is not a seller account. Use the customer sign in instead.' } })
    }
    dispatch({ type: 'AUTH', payload: { token: res.access_token, user: res.user } })
    localStorage.setItem('firstLogin', 'true')
    dispatch({ type: 'NOTIFY', payload: { success: 'Signed in to Seller Center.' } })
    await router.replace(safeRedirect(router.query.returnUrl, '/seller'))
  }

  return (
    <AuthLayout
      title="Seller sign in"
      description="Manage your store, products and orders."
      icon={Store}
      eyebrow="NovaCart Seller Center"
      headline="Reach more customers. Ship with confidence."
      points={SELLER_POINTS}
      footer={
        <>
          <p>New to selling? <Link href="/seller/join" className="font-semibold text-[var(--nova-primary)] hover:underline">Apply to sell</Link></p>
          <p>Shopping instead? <Link href="/signin" className="font-semibold text-[var(--nova-text)] hover:underline">Customer sign in</Link></p>
        </>
      }
    >
      {router.query.applied && (
        <p role="status" className="mb-5 rounded-xl border border-[color-mix(in_srgb,var(--nova-success)_25%,transparent)] bg-[color-mix(in_srgb,var(--nova-success)_10%,transparent)] px-4 py-3 text-sm text-[var(--nova-text)]">
          Application received. Sign in to check its status; selling unlocks once you&apos;re approved.
        </p>
      )}
      <form onSubmit={submit} noValidate className="space-y-4">
        <Input id="email" type="email" label="Seller email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" autoFocus />
        <PasswordInput id="password" value={form.password} onChange={set('password')} error={errors.password} autoComplete="current-password" />
        <Button type="submit" loading={busy} className="w-full">Sign in</Button>
      </form>
    </AuthLayout>
  )
}

export default SellerSignin
