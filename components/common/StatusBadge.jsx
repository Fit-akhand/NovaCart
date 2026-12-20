import Badge from './Badge'
import { STATUS_META } from '@/lib/orderStatus'

// One badge for every order, item and seller-account status.
const StatusBadge = ({ status, className = '' }) => {
  const meta = STATUS_META[status] || { label: status || 'Unknown', variant: 'default' }
  return (
    <Badge variant={meta.variant} className={className}>
      {meta.label}
    </Badge>
  )
}

export default StatusBadge
