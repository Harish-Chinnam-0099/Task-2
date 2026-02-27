// import { createFileRoute } from '@tanstack/react-router'
// import {
//   Zap,
//   Server,
//   Route as RouteIcon,
//   Shield,
//   Waves,
//   Sparkles,
// } from 'lucide-react'

// export const Route = createFileRoute('/')({ component: App })

// function App() {
//   const features = [
//     {
//       icon: <Zap className="w-12 h-12 text-cyan-400" />,
//       title: 'Powerful Server Functions',
//       description:
//         'Write server-side code that seamlessly integrates with your client components. Type-safe, secure, and simple.',
//     },
//     {
//       icon: <Server className="w-12 h-12 text-cyan-400" />,
//       title: 'Flexible Server Side Rendering',
//       description:
//         'Full-document SSR, streaming, and progressive enhancement out of the box. Control exactly what renders where.',
//     },
//     {
//       icon: <RouteIcon className="w-12 h-12 text-cyan-400" />,
//       title: 'API Routes',
//       description:
//         'Build type-safe API endpoints alongside your application. No separate backend needed.',
//     },
//     {
//       icon: <Shield className="w-12 h-12 text-cyan-400" />,
//       title: 'Strongly Typed Everything',
//       description:
//         'End-to-end type safety from server to client. Catch errors before they reach production.',
//     },
//     {
//       icon: <Waves className="w-12 h-12 text-cyan-400" />,
//       title: 'Full Streaming Support',
//       description:
//         'Stream data from server to client progressively. Perfect for AI applications and real-time updates.',
//     },
//     {
//       icon: <Sparkles className="w-12 h-12 text-cyan-400" />,
//       title: 'Next Generation Ready',
//       description:
//         'Built from the ground up for modern web applications. Deploy anywhere JavaScript runs.',
//     },
//   ]

//   return (
//     <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
//       <section className="relative py-20 px-6 text-center overflow-hidden">
//         <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10"></div>
//         <div className="relative max-w-5xl mx-auto">
//           <div className="flex items-center justify-center gap-6 mb-6">
//             <img
//               src="/tanstack-circle-logo.png"
//               alt="TanStack Logo"
//               className="w-24 h-24 md:w-32 md:h-32"
//             />
//             <h1 className="text-6xl md:text-7xl font-black text-white [letter-spacing:-0.08em]">
//               <span className="text-gray-300">TANSTACK</span>{' '}
//               <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
//                 START
//               </span>
//             </h1>
//           </div>
//           <p className="text-2xl md:text-3xl text-gray-300 mb-4 font-light">
//             The framework for next generation AI applications
//           </p>
//           <p className="text-lg text-gray-400 max-w-3xl mx-auto mb-8">
//             Full-stack framework powered by TanStack Router for React and Solid.
//             Build modern applications with server functions, streaming, and type
//             safety.
//           </p>
//           <div className="flex flex-col items-center gap-4">
//             <a
//               href="https://tanstack.com/start"
//               target="_blank"
//               rel="noopener noreferrer"
//               className="px-8 py-3 bg-cyan-500 hover:bg-cyan-600 text-white font-semibold rounded-lg transition-colors shadow-lg shadow-cyan-500/50"
//             >
//               Documentation
//             </a>
//             <p className="text-gray-400 text-sm mt-2">
//               Begin your TanStack Start journey by editing{' '}
//               <code className="px-2 py-1 bg-slate-700 rounded text-cyan-400">
//                 /src/routes/index.tsx
//               </code>
//             </p>
//           </div>
//         </div>
//       </section>

//       <section className="py-16 px-6 max-w-7xl mx-auto">
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           {features.map((feature, index) => (
//             <div
//               key={index}
//               className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 hover:border-cyan-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/10"
//             >
//               <div className="mb-4">{feature.icon}</div>
//               <h3 className="text-xl font-semibold text-white mb-3">
//                 {feature.title}
//               </h3>
//               <p className="text-gray-400 leading-relaxed">
//                 {feature.description}
//               </p>
//             </div>
//           ))}
//         </div>
//       </section>
//     </div>
//   )
// }


import { createFileRoute, redirect, useRouter } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { useAuth } from '@/context/AuthContext'
import { loginUser } from '@/api/auth'
import { getAuthFromStorage } from '@/context/AuthContext'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
  if (typeof window === 'undefined') return  // ← SSR guard
  const { isAuthenticated } = getAuthFromStorage()
  if (isAuthenticated) {
    throw redirect({ to: '/kitchen/recipes' })
  }
},
  component: LoginPage,
})

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
})

function LoginPage() {
  const { login } = useAuth()
  const router = useRouter()

  const form = useForm({
    defaultValues: { username: 'emilys', password: 'emilyspass' },
    validators: { onChange: loginSchema },
    onSubmit: async ({ value }) => {
      try {
        const user = await loginUser(value)
        login(user)
        router.navigate({ to: '/kitchen/recipes', replace: true })
      } catch (err) {
        return { error: err instanceof Error ? err.message : 'Login failed' }
      }
    },
  })

const getError = (e: unknown) =>
  e instanceof Object && 'message' in e ? (e as any).message : String(e)
  return (
  
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5fc' }}>
      <div style={{ background: '#608cf3', border: '1px solid #050a13', borderRadius: 16, padding: '3rem', width: '100%', maxWidth: 420 }}>
        <h1 style={{ marginBottom: '2rem', fontSize: '1.8rem', fontWeight: 800 }}>
          Inventory Login
        </h1>

        <div style={{ background: '#98a2b6', borderRadius: 8, padding: '0.75rem', marginBottom: '1.5rem', fontSize: 13 }}>
          <strong>Test credentials:</strong> emilys / emilyspass
        </div>

        <form onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); form.handleSubmit() }}>
          
          <form.Field
            name="username"
            children={(field) => (
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Username</label>
                <input
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="emilys"
                  // FIX: Suppress hydration warning for extension injection
                  suppressHydrationWarning 
                  style={{ width: '100%', padding: '0.75rem', borderRadius: 8, background: '#e6e8ec', border: `1px solid ${field.state.meta.errors.length ? '#f43f5e' : '#1f2839'}`, color: '#020810' }}
                />
                {field.state.meta.errors[0] && (
                  <p style={{ color: '#92061d', fontSize: 12, marginTop: 4 }}>{getError(field.state.meta.errors[0])}</p>
                )}
              </div>
            )}
          />

          <form.Field
            name="password"
            children={(field) => (
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: 6, fontWeight: 600 }}>Password</label>
                <input
                  type="password"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  placeholder="emilyspass"
                  // FIX: Suppress hydration warning for extension injection
                  suppressHydrationWarning 
                  style={{ width: '100%', padding: '0.75rem', borderRadius: 8, background: '#e9ecf1', border: `1px solid ${field.state.meta.errors.length ? '#f43f5e' : '#1f2839'}`, color: '#020d1e' }}
                />
                {field.state.meta.errors[0] && (
                  <p style={{ color: '#87061b', fontSize: 12, marginTop: 4 }}>{getError(field.state.meta.errors[0])}</p>
                )}
              </div>
            )}
          />

          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting, state.errors]}
            children={([canSubmit, isSubmitting]) => ( //errors may include
              <>
                {/* {Array.isArray(errors) && errors.length > 0 && (
                  <p style={{ color: '#ca0526', marginBottom: 12, fontWeight: 600 }}>
                    {errors.join(', ')}
                  </p>
                )} */}
                <button
                  type="submit"
                  disabled={!canSubmit}
                  // FIX: Extensions also target buttons
                  suppressHydrationWarning 
                  style={{ width: '100%', padding: '0.85rem', background: '#e3e3e5', color: '#100f0f', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: '1rem', cursor: canSubmit ? 'pointer' : 'not-allowed', opacity: canSubmit ? 1 : 0.6 }}
                >
                  {isSubmitting ? 'Signing in...' : 'Sign In'}
                </button>
              </>
            )}
          />
        </form>
      </div>
    </div>
  )
}
