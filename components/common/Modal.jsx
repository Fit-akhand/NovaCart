import { useContext } from 'react'
import { DataContext } from '../../store/GlobalState'
import { deleteItem } from '../../store/Actions'
import ConfirmDialog from './ConfirmDialog'

// Confirm before removing an item from the cart. Other screens use
// their own ConfirmDialog directly.
const Modal = () => {
  const { state, dispatch } = useContext(DataContext)
  const item = state.modal?.[0]

  const close = () => dispatch({ type: 'ADD_MODAL', payload: [] })

  const confirm = () => {
    ;(state.modal || [])
      .filter((target) => target.type === 'ADD_CART')
      .forEach((target) => dispatch(deleteItem(target.id, target.data)))
    close()
  }

  return (
    <ConfirmDialog
      open={Boolean(item)}
      title={item?.title || 'Remove item?'}
      description="You can add it back any time."
      confirmLabel="Remove"
      cancelLabel="Keep it"
      onConfirm={confirm}
      onCancel={close}
    />
  )
}

export default Modal
