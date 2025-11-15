// lib/useAuth.ts
import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export interface AuthState {
  tenantId: number | null
  tenantName: string | null
  publicKey: string | null
  isLoading: boolean
  error: string | null
}

export function useAuth() {
  const router = useRouter()
  const [auth, setAuth] = useState<AuthState>({
    tenantId: null,
    tenantName: null,
    publicKey: null,
    isLoading: true,
    error: null,
  })

  // Load auth state from localStorage on mount
  useEffect(() => {
    const loadAuth = () => {
      const tenantId = localStorage.getItem('tenantId')
      const tenantName = localStorage.getItem('tenantName')
      const publicKey = localStorage.getItem('publicKey')

      if (tenantId) {
        setAuth({
          tenantId: parseInt(tenantId),
          tenantName,
          publicKey,
          isLoading: false,
          error: null,
        })
      } else {
        setAuth((prev) => ({ ...prev, isLoading: false }))
      }
    }

    loadAuth()
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('tenantId')
    localStorage.removeItem('tenantName')
    localStorage.removeItem('publicKey')
    localStorage.removeItem('authToken')
    setAuth({
      tenantId: null,
      tenantName: null,
      publicKey: null,
      isLoading: false,
      error: null,
    })
    router.push('/login')
  }, [router])

  return { ...auth, logout }
}
