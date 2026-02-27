import { createFileRoute, Outlet, Link, useRouter } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { useEffect,useState } from 'react'

export const Route = createFileRoute('/_authenticated/kitchen')({
  component: KitchenLayout,
})

const NAV_ITEMS = [
  { to: '/kitchen/recipes', label: '🍳 Recipes' },
  { to: '/kitchen/tags', label: '🏷️ Tags' },
  { to: '/kitchen/meal-types', label: '🍽️ Meal Types' },
  { to: '/kitchen/cuisines', label: '🌍 Cuisines' },
  { to: '/kitchen/recipesupdate/recipes/new', label: '➕ Add Recipe' },
]

function KitchenLayout() {
  const { user, logout } = useAuth()
  const { addToast } = useToast()
  const router = useRouter()
  const [mounted,setMounted]=useState(false)
useEffect(()=>{setMounted(true)},[])
  function handleLogout() {
    logout()
    window.location.href='/'
    addToast({ type: 'success', message: 'Logged out successfully' })
    router.navigate({ to: '/', replace: true })
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#07090d' }}>
      <aside style={{ width: 240, background: '#6f96f3', borderRight: '1px solid #1f2839', padding: '1.5rem 0', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '0 1.25rem 1.25rem', borderBottom: '1px solid #1f2839', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>🍳 Recipe Manager</h2>
          {/* <p style={{ fontSize: 12, color: '#566071', marginTop: 4 }}>
            {user?.firstName} {user?.lastName}
          </p> */}
          <p style={{ fontSize: 12, color: '#566071', marginTop: 4 }}>
         {mounted && user ? `${user.firstName} ${user.lastName}` : ''}
          </p>
        </div>

        <nav style={{ flex: 1 }}>
          {NAV_ITEMS.map((item) => (
            // <Link
            //   key={item.to}
            //   to={item.to}
            //   style={{ display: 'block', padding: '0.6rem 1.25rem', color: '#566071', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 600 }}
            //   activeProps={{ style: { color: '#6366f1', borderLeft: '3px solid #6366f1', paddingLeft: 'calc(1.25rem - 3px)', background: 'rgba(99,102,241,.06)' } }}
            // >
            //   {item.label}
            // </Link>
            (<Link
  key={item.to}
  to={item.to}
  style={{
    display: 'block',
    paddingTop: '0.6rem',
    paddingRight: '1.25rem',
    paddingBottom: '0.6rem',
    paddingLeft: '1.25rem',
    color: '#566071',
    textDecoration: 'none',
    fontSize: '0.88rem',
    fontWeight: 600,
  }}
  activeProps={{
    style: {
      color: '#6366f1',
      borderLeft: '3px solid #6366f1',
      paddingLeft: 'calc(1.25rem - 3px)',
      background: 'rgba(99,102,241,.06)',
    },
  }}
>
              {item.label}
            </Link>)
          ))}
        </nav>

        {/* <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid #1f2839' }}> */}
            <div style={{padding:'1rem 2rem',paddingLeft: '10px'}}>
          <button
            onClick={handleLogout}
            style={{ width: '100%', padding: '0.6rem', background: 'rgba(244,63,94,.1)', border: '1px solid rgba(244,63,94,.3)', color: '#f43f5e', borderRadius: 6, cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}
          >
            Logout
          </button>
        </div>
      </aside>
      {/* ── Main content area ────────────────────────── */}
      <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
        <Outlet />   {/* Child routes render here */}
      </main>
    </div>
  )
}