import { useContext } from 'react'

import { DataContext } from '../../../store/GlobalState'
import AccountLayout from '../../../components/account/AccountLayout'
import AddressManager from '../../../components/profile/AddressManager'

const Addresses = () => {
  const { state } = useContext(DataContext)

  return (
    <AccountLayout title="Addresses" description="Saved addresses appear at checkout so you can pay in one step.">
      <AddressManager token={state.auth?.token} />
    </AccountLayout>
  )
}

export default Addresses
