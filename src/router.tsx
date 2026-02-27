// import { createRouter } from '@tanstack/react-router'
// import { routeTree } from './routeTree.gen'   // auto-generated
// import type { QueryClient } from '@tanstack/react-query'

// // ── Define what context flows through every route ────────────────────────
// export type RouterContext = {
//   auth: {
//     isAuthenticated: boolean
//     token: string | null
//   }
//   queryClient: QueryClient
// }

// export function createAppRouter(queryClient: QueryClient) {
//   return createRouter({
//     routeTree,
//     context: {
//       auth: { isAuthenticated: false, token: null }, // overridden in App.tsx
//       queryClient,
//     },
//     defaultPreload: 'intent',   // preload on hover/focus
//     defaultStaleTime: 5000,     // avoid refetch on link click
//   })
// }

import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { QueryClient } from '@tanstack/react-query'

// Create query client here (Start runs on server too)
const queryClient = new QueryClient()

export type RouterContext = {
  auth: {
    isAuthenticated: boolean
    token: string | null
  }
  queryClient: QueryClient
}

export function getRouter() {
  return createRouter({
    routeTree,
    context: {
      auth: {
        isAuthenticated: false,
        token: null,
      },
      queryClient,
    },
    defaultPreload: 'intent',
    defaultStaleTime: 5000,
  })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}