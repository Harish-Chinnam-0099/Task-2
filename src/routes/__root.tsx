import { createRootRouteWithContext, Outlet, HeadContent, Scripts } from '@tanstack/react-router'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { ToastProvider } from '@/context/ToastContext'
import { useRouter } from '@tanstack/react-router'
import type { RouterContext } from '@/router'

// createRootRouteWithContext: typed root route with our RouterContext
export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'TanStack Recipes' },
    ],
  }),
      notFoundComponent: () => (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      fontSize: '1.2rem'
    }}>
      404 — Page Not Found
    </div>
  ),

  component: RootComponent,
})

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 2 },
    mutations: { retry: 0 },
  },
})

function RootComponent() {
  return (
    <html>
      <head><HeadContent /></head>
      <body>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <ToastProvider>
              <AppWithAuth />
            </ToastProvider>
          </AuthProvider>
          <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
        <Scripts />
      </body>
    </html>
  )
}

// Inner component: passes live auth state into router context
function AppWithAuth() {
  const { isAuthenticated, token } = useAuth()
  const router = useRouter()

  // Update router context whenever auth changes
  router.update({ context: { auth: { isAuthenticated, token }, queryClient } })

  return <Outlet />
}