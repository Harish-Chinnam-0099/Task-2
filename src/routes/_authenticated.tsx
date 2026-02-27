// import { createFileRoute, redirect, Outlet, isRedirect } from '@tanstack/react-router'

// // The underscore prefix (_authenticated) means this route:
// // 1. Does NOT appear in the URL
// // 2. Acts as a layout for ALL routes in the _authenticated/ folder
// // 3. Its beforeLoad runs before ANY child route's beforeLoad

// export const Route = createFileRoute('/_authenticated')({
//   beforeLoad: ({ context, location }) => {
//     try {
//       if (!context.auth.isAuthenticated) {
//         // Save the attempted URL so we can redirect back after login
//         throw redirect({
//           to: '/login',
//           search: { redirect: location.href },
//           replace: true,
//         })
//       }
//     } catch (err) {
//       // isRedirect() distinguishes intentional redirects from actual errors
//       if (isRedirect(err)) throw err
//       throw redirect({ to: '/login' })
//     }
//   },
//   // Render children — the sidebar layout wraps them in kitchen.tsx
//   component: () => <Outlet />,
// })


// import { createFileRoute, redirect, Outlet, isRedirect } from '@tanstack/react-router'
// import { getAuthFromStorage } from '@/context/AuthContext'

// export const Route = createFileRoute('/_authenticated')({
//   beforeLoad: ({ location }) => {
//     if (typeof window === 'undefined') return  // ← SSR: skip auth check on server

//     const { isAuthenticated } = getAuthFromStorage()  // ← read directly from localStorage

//     try {
//       if (!isAuthenticated) {
//         throw redirect({
//           to: '/',
//           search: { redirect: location.href },
//           replace: true,
//         })
//       }
//     } catch (err) {
//       if (isRedirect(err)) throw err
//       throw redirect({ to: '/' })
//     }
//   },

//   component: () => <Outlet />,
// })


import { createFileRoute, redirect, Outlet, useNavigate } from '@tanstack/react-router'
import { getAuthFromStorage } from '@/context/AuthContext'
import { useEffect } from 'react'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: ({ location }) => {
    if (typeof window === 'undefined') return
    const { isAuthenticated } = getAuthFromStorage()
    if (!isAuthenticated) {
      throw redirect({
        to: '/',
        search: { redirect: location.href },
        replace: true,
      })
    }
  },
  component: AuthenticatedLayout,  
})

function AuthenticatedLayout() {
  const navigate = useNavigate()
  const { isAuthenticated } = getAuthFromStorage()

  useEffect(() => {
    if (!isAuthenticated) {
      navigate({ to: '/', replace: true })  //  re-checks on every render
    }
  }, [isAuthenticated])

  if (!isAuthenticated) return null  //  don't show protected content

  return <Outlet />
}
