import Link from 'next/link'
import { useRouter } from 'next/router'
import { useContext, useEffect, useState } from 'react'
import { BadgeCheck, ClipboardList, PackageCheck, Store } from 'lucide-react'

import { DataContext } from '../../../store/GlobalState'
import { postData } from '@/lib/api-client'
import AuthLayout from '../../../components/auth/AuthLayout'
import PasswordInput from '../../../components/auth/PasswordInput'
import Input from '../../../components/common/Input'
import Button from '../../../components/common/Button'

const STEPS = [
  { icon: ClipboardList, title: 'Apply', text: 'Tell us about you and your store. Takes two minutes.' },
  { icon: BadgeCheck, title: 'Get approved', text: 'Our team reviews every seller, usually within 1-2 working days.' },
  { icon: PackageCheck, title: 'Start selling', text: 'List products, ship orders and track your sales from your dashboard.' },
]

const EMPTY = { name: '', storeName: '', email: '', phone: '', password: '', cf_password: '' }

const SellerJoin = () => {
  const router = useRouter()
  const { state, dispatch } = useContext(DataContext)
  const user = state.auth?.user
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (user?.role === 'seller') router.replace('/seller')
  }, [user, router])

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((x) => ({ ...x, [key]: '' }))
  }

  const validate = () => {
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Enter your full name.'
    if (form.storeName.trim().length < 2) next.storeName = 'Enter a store name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email.'
    if (form.phone && !/^[0-9+\-\s]{7,15}$/.test(form.phone.trim())) next.phone = 'Enter a valid phone number.'
    if (form.password.length < 6) next.password = 'At least 6 characters.'
    if (form.password !== form.cf_password) next.cf_password = 'Passwords do not match.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    const res = await postData('auth/register', {
      accountType: 'seller',
      name: form.name.trim(),
      storeName: form.storeName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      password: form.password,
      cf_password: form.cf_password,
    })
    setSubmitting(false)
    if (res.err) return dispatch({ type: 'NOTIFY', payload: { error: res.err } })
    dispatch({ type: 'NOTIFY', payload: { success: res.msg } })
    router.push('/seller/signin?applied=1')
  }

  return (
    <AuthLayout
      title="Become a seller"
      pageTitle="Sell on NovaCart"
      description="Apply for a seller account. You can sign in straight away and we'll unlock selling once you're approved."
      icon={Store}
      eyebrow="NovaCart Seller Center"
      headline="Reach more customers. Ship with confidence."
      points={STEPS.map((step, i) => ({ ...step, title: `${i + 1}. ${step.title}` }))}
      footer={<p>Already applied? <Link href="/seller/signin" className="font-semibold text-[var(--nova-primary)] hover:underline">Seller sign in</Link></p>}
    >
      {/* Phones: short version of the steps */}
      <ol className="mb-6 grid grid-cols-3 gap-2 lg:hidden">
        {STEPS.map(({ title }, i) => (
          <li key={title} className="rounded-xl border border-[var(--nova-border)] bg-[var(--nova-surface)] p-2 text-center text-xs font-semibold text-[var(--nova-text)]">
            <span className="block text-[var(--nova-primary)]">{i + 1}</span>{title}
          </li>
        ))}
      </ol>

      <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Input id="name" label="Your full name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" autoFocus />
        <Input id="storeName" label="Store name" value={form.storeName} onChange={set('storeName')} error={errors.storeName} hint="Shown to customers." maxLength={60} />
        <div className="sm:col-span-2">
          <Input id="email" type="email" label="Business email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
        </div>
        <div className="sm:col-span-2">
          <Input id="phone" type="tel" label="Phone (optional)" value={form.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" />
        </div>
        <PasswordInput id="password" value={form.password} onChange={set('password')} error={errors.password} autoComplete="new-password" />
        <PasswordInput id="cf_password" label="Confirm password" value={form.cf_password} onChange={set('cf_password')} error={errors.cf_password} autoComplete="new-password" />
        <div className="sm:col-span-2">
          <Button type="submit" loading={submitting} className="w-full">Submit application</Button>
        </div>
      </form>
    </AuthLayout>
  )
}

export default SellerJoin
