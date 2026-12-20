import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import Field, { controlClass } from '../common/Field'

const PasswordInput = ({ id, label = 'Password', error, hint, className = '', ...props }) => {
  const [show, setShow] = useState(false)
  return (
    <Field id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          aria-invalid={Boolean(error)}
          className={`h-11 pr-11 ${controlClass(error)} ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? 'Hide password' : 'Show password'}
          aria-pressed={show}
          className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--nova-muted)] hover:text-[var(--nova-text)]"
        >
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </Field>
  )
}

export default PasswordInput
