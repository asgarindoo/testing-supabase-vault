'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { UserPlus, ArrowRight } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [createdTenantId, setCreatedTenantId] = useState<number | null>(null)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })

      const data = await res.json()

      if (!res.ok) {
          // specific handling for duplicate name
          if (res.status === 409) {
            setError(data.error || 'Tenant name already registered')
            return
          }

          setError(data.error || 'Registration failed')
          return
      }
        // Success: show tenant id so user can login
        const tid = typeof data.tenantId === 'number' ? data.tenantId : Number(data.tenantId)
        setCreatedTenantId(Number.isFinite(tid) ? tid : null)
        setSuccess('Registration successful — use the Tenant ID below to login')
        // Store tenant ID for initial login
        if (tid) localStorage.setItem('lastTenantId', String(tid))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-sm p-8 border border-zinc-200">
          <div className="mb-8">
            <div className="w-12 h-12 bg-zinc-900 rounded-lg flex items-center justify-center mb-4">
              <UserPlus className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-semibold text-zinc-900 mb-2">Create Tenant</h1>
            <p className="text-zinc-600">Register a new organization</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-zinc-700 mb-2">
                Organization Name
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter organization name"
                className="w-full px-4 py-2.5 bg-white border border-zinc-300 rounded-lg text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent transition"
                required
                disabled={loading}
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-sm space-y-2">
                <div>{success}</div>
                {createdTenantId && (
                  <div className="mt-2 flex items-center justify-between bg-white border border-zinc-200 rounded-md px-3 py-2">
                    <div className="text-sm text-zinc-900 font-medium">Tenant ID: <span className="font-semibold">{createdTenantId}</span></div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => { navigator.clipboard?.writeText(String(createdTenantId)); }}
                        className="text-sm px-3 py-1 bg-zinc-100 hover:bg-zinc-200 rounded text-zinc-700"
                      >
                        Copy
                      </button>
                      <button
                        onClick={() => router.push('/login')}
                        className="text-sm px-3 py-1 bg-zinc-900 hover:bg-zinc-800 text-white rounded"
                      >
                        Go to Login
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition"
            >
              {loading ? 'Registering...' : (
                <>
                  Register
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-zinc-200">
            <p className="text-zinc-600 text-sm text-center">
              Already have an account?{' '}
              <Link href="/login" className="text-zinc-900 hover:text-zinc-700 font-medium transition">
                Login here
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-8 text-center text-zinc-500 text-sm">
          <p>Each tenant is isolated with encrypted data and secure keys</p>
        </div>
      </div>
    </div>
  )
}
