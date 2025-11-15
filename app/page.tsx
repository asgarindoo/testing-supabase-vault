'use client'
import Link from 'next/link'
import { Shield, Users, Key, CheckCircle } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-900">Secure CRM</h1>
            <p className="text-sm text-zinc-500 mt-0.5">Encrypted multi-tenant data store</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="px-4 py-2 text-zinc-700 hover:text-zinc-900 font-medium transition">Login</Link>
            <Link href="/register" className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-lg transition">Register</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-6xl mx-auto px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-8xl font-bold text-zinc-900 mb-4">Secure, simple, and auditable data</h2>
          <p className="text-lg text-zinc-600 mb-6 max-w-2xl mx-auto">
            Tenant-isolated encryption and Ed25519 signatures ensure confidentiality and integrity for contacts, companies, and notes within your organization.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/register" className="px-6 py-3 bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-lg transition">Create Tenant</Link>
            <Link href="/login" className="px-6 py-3 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-medium rounded-lg transition">Sign in</Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-lg p-6 border border-zinc-200 hover:shadow-sm transition">
            <div className="text-zinc-900 mb-3"><Shield className="w-6 h-6" /></div>
            <h3 className="text-lg font-semibold text-zinc-900 mb-2">End-to-end encryption</h3>
            <p className="text-zinc-600 text-sm">Tenant-specific keys keep your sensitive fields encrypted at rest and in transit.</p>
          </div>

          <div className="bg-white rounded-lg p-6 border border-zinc-200 hover:shadow-sm transition">
            <div className="text-zinc-900 mb-3"><Key className="w-6 h-6" /></div>
            <h3 className="text-lg font-semibold text-zinc-900 mb-2">Digital signatures</h3>
            <p className="text-zinc-600 text-sm">Ed25519 signatures protect data integrity and detect tampering.</p>
          </div>

          <div className="bg-white rounded-lg p-6 border border-zinc-200 hover:shadow-sm transition">
            <div className="text-zinc-900 mb-3"><Users className="w-6 h-6" /></div>
            <h3 className="text-lg font-semibold text-zinc-900 mb-2">Multi-tenant isolation</h3>
            <p className="text-zinc-600 text-sm">Each tenant has separate keys and data boundaries for robust isolation.</p>
          </div>
        </div>

        {/* How it works */}
        <div className="bg-white rounded-lg p-8 border border-zinc-200 mb-12">
          <h3 className="text-xl font-semibold text-zinc-900 mb-4">How it works</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex flex-col items-start gap-2">
              <div className="w-9 h-9 flex items-center justify-center bg-zinc-100 text-zinc-700 rounded-md">1</div>
              <div className="text-sm font-medium text-zinc-900">Register</div>
              <div className="text-sm text-zinc-600">Create a tenant and keys are provisioned securely.</div>
            </div>
            <div className="flex flex-col items-start gap-2">
              <div className="w-9 h-9 flex items-center justify-center bg-zinc-100 text-zinc-700 rounded-md">2</div>
              <div className="text-sm font-medium text-zinc-900">Login</div>
              <div className="text-sm text-zinc-600">Sign in using your Tenant ID to access the dashboard.</div>
            </div>
            <div className="flex flex-col items-start gap-2">
              <div className="w-9 h-9 flex items-center justify-center bg-zinc-100 text-zinc-700 rounded-md">3</div>
              <div className="text-sm font-medium text-zinc-900">Manage</div>
              <div className="text-sm text-zinc-600">Create and organize encrypted contacts, companies, and notes.</div>
            </div>
            <div className="flex flex-col items-start gap-2">
              <div className="w-9 h-9 flex items-center justify-center bg-zinc-100 text-zinc-700 rounded-md">4</div>
              <div className="text-sm font-medium text-zinc-900">Audit</div>
              <div className="text-sm text-zinc-600">Verify signatures and track integrity of records.</div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h3 className="text-lg font-semibold text-zinc-900 mb-2">Ready to try?</h3>
          <p className="text-zinc-600 mb-4">Create a tenant and start storing encrypted records.</p>
          <Link href="/register" className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg transition"><CheckCircle className="w-4 h-4" /> Create Tenant</Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200 bg-white mt-20 py-8">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 text-center text-zinc-500 text-sm">
          <p>Secure, encrypted data management for multi-tenant applications</p>
          <p className="mt-2">Ed25519 signatures • AES-256-GCM • PostgreSQL</p>
        </div>
      </footer>
    </div>
  )
}
