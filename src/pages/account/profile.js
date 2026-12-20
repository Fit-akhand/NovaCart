import { useContext, useEffect, useRef, useState } from 'react'
import { Camera } from 'lucide-react'

import { DataContext } from '../../../store/GlobalState'
import { patchData } from '@/lib/api-client'
import { imageUpload } from '../../../utils/imageUpload'
import AccountLayout, { Avatar } from '../../../components/account/AccountLayout'
import Card from '../../../components/common/Card'
import Input from '../../../components/common/Input'
import Button from '../../../components/common/Button'

const EMPTY_PASSWORDS = { currentPassword: '', password: '', confirm: '' }

const Profile = () => {
  const { state, dispatch } = useContext(DataContext)
  const { auth } = state
  const user = auth?.user

  const [details, setDetails] = useState({ name: '', phone: '' })
  const [passwords, setPasswords] = useState(EMPTY_PASSWORDS)
  const [saving, setSaving] = useState('')
  const fileRef = useRef(null)

  useEffect(() => {
    if (user) setDetails({ name: user.name || '', phone: user.phone || '' })
  }, [user])

  const notify = (payload) => dispatch({ type: 'NOTIFY', payload })

  const saveUser = async (body, success) => {
    const res = await patchData('user', body, auth.token)
    if (res.err) return notify({ error: res.err })
    dispatch({ type: 'AUTH', payload: { token: auth.token, user: res.user } })
    notify({ success })
  }

  const changeAvatar = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return notify({ error: 'Use a JPG, PNG or WebP image.' })
    if (file.size > 1024 * 1024) return notify({ error: 'The image must be under 1 MB.' })

    setSaving('avatar')
    try {
      const media = await imageUpload([file])
      if (!media?.[0]?.url) throw new Error('Upload failed.')
      await saveUser({ avatar: media[0].url }, 'Profile photo updated.')
    } catch (error) {
      notify({ error: error?.message || 'Could not upload the photo.' })
    } finally {
      setSaving('')
    }
  }

  const saveDetails = async (event) => {
    event.preventDefault()
    const name = details.name.trim()
    const phone = details.phone.trim()
    if (name.length < 2) return notify({ error: 'Please enter your name.' })
    if (phone && !/^[0-9+\-\s]{7,15}$/.test(phone)) return notify({ error: 'Enter a valid phone number.' })
    setSaving('details')
    await saveUser({ name, phone }, 'Your details were saved.')
    setSaving('')
  }

  const savePassword = async (event) => {
    event.preventDefault()
    if (passwords.password.length < 6) return notify({ error: 'The new password must be at least 6 characters.' })
    if (passwords.password !== passwords.confirm) return notify({ error: 'The new passwords do not match.' })
    setSaving('password')
    const res = await patchData(
      'user/resetPassword',
      { currentPassword: passwords.currentPassword, password: passwords.password },
      auth.token
    )
    setSaving('')
    if (res.err) return notify({ error: res.err })
    setPasswords(EMPTY_PASSWORDS)
    notify({ success: res.msg || 'Password updated.' })
  }

  const changed = user && (details.name.trim() !== (user.name || '') || details.phone.trim() !== (user.phone || ''))
  const pw = (key) => (e) => setPasswords((p) => ({ ...p, [key]: e.target.value }))

  return (
    <AccountLayout title="Profile & security" description="Keep your details up to date for deliveries.">
      <div className="space-y-5">
        <Card title="Your details">
          <div className="mb-6 flex items-center gap-4">
            <Avatar user={user} size="h-16 w-16 text-xl" />
            <div>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" aria-label="Profile photo" tabIndex={-1} onChange={changeAvatar} />
              <Button variant="secondary" onClick={() => fileRef.current?.click()} loading={saving === 'avatar'}>
                <Camera size={16} className="mr-2" /> Change photo
              </Button>
              <p className="mt-1.5 text-xs text-[var(--nova-muted)]">JPG, PNG or WebP, up to 1 MB.</p>
            </div>
          </div>

          <form onSubmit={saveDetails} className="grid gap-4 sm:grid-cols-2">
            <Input id="name" label="Full name" value={details.name} onChange={(e) => setDetails((d) => ({ ...d, name: e.target.value }))} autoComplete="name" required />
            <Input id="phone" label="Phone" type="tel" value={details.phone} onChange={(e) => setDetails((d) => ({ ...d, phone: e.target.value }))} autoComplete="tel" placeholder="Used for delivery updates" />
            <Input id="email" label="Email" value={user?.email || ''} disabled hint="Your email is used to sign in and can't be changed." />
            <div className="flex items-end">
              <Button type="submit" disabled={!changed} loading={saving === 'details'} className="w-full sm:w-auto">Save changes</Button>
            </div>
          </form>
        </Card>

        <Card title="Change password" description="You'll need your current password.">
          <form onSubmit={savePassword} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 sm:max-w-[calc(50%-0.5rem)]">
              <Input id="current-password" label="Current password" type="password" value={passwords.currentPassword} onChange={pw('currentPassword')} autoComplete="current-password" required />
            </div>
            <Input id="new-password" label="New password" type="password" value={passwords.password} onChange={pw('password')} autoComplete="new-password" hint="At least 6 characters." required />
            <Input id="confirm-password" label="Confirm new password" type="password" value={passwords.confirm} onChange={pw('confirm')} autoComplete="new-password" required />
            <div>
              <Button type="submit" loading={saving === 'password'}>Update password</Button>
            </div>
          </form>
        </Card>
      </div>
    </AccountLayout>
  )
}

export default Profile
