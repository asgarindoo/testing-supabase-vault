'use client'
import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800/50 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">SecureVault</h1>
            <p className="text-sm text-slate-400">Multi-tenant Data Management System</p>
          </div>
          <div className="flex gap-4">
            <Link
              href="/login"
              className="px-6 py-2 text-slate-300 hover:text-white font-medium transition"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition"
            >
              Register
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-20">
          <h2 className="text-5xl font-bold text-white mb-6">
            Secure, Encrypted Data Management
          </h2>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Each tenant gets isolated encrypted storage with digital signatures for data integrity.
            Perfect for managing sensitive contacts, companies, and notes.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/register"
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition text-lg"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg transition text-lg"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          <div className="bg-slate-800 rounded-lg p-8 border border-slate-700 hover:border-slate-600 transition">
            <div className="text-3xl mb-4">🔐</div>
            <h3 className="text-xl font-bold text-white mb-3">End-to-End Encryption</h3>
            <p className="text-slate-400">
              All sensitive data is encrypted with tenant-specific keys. Only you can decrypt your data.
            </p>
          </div>

          <div className="bg-slate-800 rounded-lg p-8 border border-slate-700 hover:border-slate-600 transition">
            <div className="text-3xl mb-4">✍️</div>
            <h3 className="text-xl font-bold text-white mb-3">Digital Signatures</h3>
            <p className="text-slate-400">
              Every record is digitally signed with Ed25519 to ensure data integrity and authenticity.
            </p>
          </div>

          <div className="bg-slate-800 rounded-lg p-8 border border-slate-700 hover:border-slate-600 transition">
            <div className="text-3xl mb-4">🏢</div>
            <h3 className="text-xl font-bold text-white mb-3">Multi-Tenant Isolation</h3>
            <p className="text-slate-400">
              Each tenant is completely isolated. Your data never mixes with other organizations.
            </p>
          </div>
        </div>

        {/* How it works */}
        <div className="bg-slate-800/50 rounded-lg p-12 border border-slate-700 mb-20">
          <h3 className="text-2xl font-bold text-white mb-8">How it Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <div className="flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full font-bold mb-4">
                1
              </div>
              <h4 className="text-white font-bold mb-2">Register</h4>
              <p className="text-slate-400 text-sm">
                Create a new tenant organization with a unique ID.
              </p>
            </div>
            <div>
              <div className="flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full font-bold mb-4">
                2
              </div>
              <h4 className="text-white font-bold mb-2">Login</h4>
              <p className="text-slate-400 text-sm">
                Use your Tenant ID to access your private dashboard.
              </p>
            </div>
            <div>
              <div className="flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full font-bold mb-4">
                3
              </div>
              <h4 className="text-white font-bold mb-2">Manage</h4>
              <p className="text-slate-400 text-sm">
                Create and organize contacts, companies, and notes.
              </p>
            </div>
            <div>
              <div className="flex items-center justify-center w-10 h-10 bg-blue-600 text-white rounded-full font-bold mb-4">
                4
              </div>
              <h4 className="text-white font-bold mb-2">Secure</h4>
              <p className="text-slate-400 text-sm">
                Everything is encrypted and signed automatically.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h3 className="text-2xl font-bold text-white mb-4">Ready to get started?</h3>
          <p className="text-slate-400 mb-6">Create a new tenant in seconds</p>
          <Link
            href="/register"
            className="inline-block px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition text-lg"
          >
            Create Tenant
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-slate-800/30 mt-20 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-500 text-sm">
          <p>Secure, encrypted data management for multi-tenant applications</p>
          <p className="mt-2">Ed25519 signatures • AES encryption • PostgreSQL</p>
        </div>
      </footer>
    </div>
  )
}
