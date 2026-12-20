import { useCallback, useContext, useEffect, useState } from 'react'
import { DataContext } from '../../store/GlobalState'
import { getData } from '@/lib/api-client'

// Loads an authenticated API endpoint once the session is ready.
// Returns { data, loading, error, reload, setData }.
export default function useApiData(url) {
  const { state } = useContext(DataContext)
  const token = state.auth?.token
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    if (!token || !url) return
    setLoading(true)
    try {
      const res = await getData(url, token)
      if (res?.err) {
        setError(res.err)
      } else {
        setError('')
        setData(res)
      }
    } catch {
      setError('Could not reach the server.')
    } finally {
      setLoading(false)
    }
  }, [token, url])

  useEffect(() => {
    reload()
  }, [reload])

  return { data, loading, error, reload, setData }
}
