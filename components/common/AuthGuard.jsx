import { useContext, useEffect } from 'react'
import { useRouter } from 'next/router'
import { DataContext } from '../../store/GlobalState'

const AuthGuard = ({
    children,
    roles = []
}) => {
    const router = useRouter()
    const { state, authReady } = useContext(DataContext)

    const auth = state?.auth
    const user = auth?.user

    useEffect(() => {
        // Wait until router is ready
        if (!router.isReady) return

        // Saved session not checked yet
        if (!authReady) return

        // User is not logged in
        if (!user) {
            router.replace({
                pathname: router.pathname.startsWith('/seller')
                    ? '/seller/signin'
                    : '/signin',
                query: {
                    returnUrl: router.asPath
                }
            })

            return
        }

        // Role restriction
        if (
            roles.length > 0 &&
            !roles.includes(user.role)
        ) {
            router.replace('/')
        }
    }, [
        router.isReady,
        router,
        authReady,
        user,
        auth,
        roles
    ])

    // Don't render protected page while checking auth
    if (!user) {
        return null
    }

    // Check role
    if (
        roles.length > 0 &&
        !roles.includes(user.role)
    ) {
        return null
    }

    return children
}

export default AuthGuard