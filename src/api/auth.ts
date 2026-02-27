import { AuthUser } from "@/types"
const BASE = 'https://dummyjson.com'

export async function loginUser(credentials: {
  username: string
  password: string
  expiresInMins?: number
}): Promise<AuthUser> {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...credentials, expiresInMins: 60 }),
  })
  if (!res.ok) {
    const err = await res.json()
    throw new Error(err.message ?? 'Invalid credentials')
  }
  return res.json()
}
