import Badge from '../common/Badge'

const RoleBadge = ({ user }) => {
  if (user.role === 'admin') return <Badge variant="blue">{user.root ? 'Super admin' : 'Admin'}</Badge>
  if (user.role === 'seller') return <Badge variant="warning">Seller</Badge>
  return <Badge>Customer</Badge>
}

export default RoleBadge
