// app/dashboard/page.tsx
'use client'
import React, { useEffect, useState } from 'react'
import { useAuth } from '../../lib/useAuth'
import { Users, Building2, FileText, Plus, Trash2, LogOut, Shield, ShieldAlert, Mail, Phone, Briefcase } from 'lucide-react'

type Contact = { id: number; name: string | null; email: string | null; phone: string | null; signatureValid: boolean; createdAt: string }
type Company = { id: number; name: string | null; industry: string | null; signatureValid: boolean; createdAt: string }
type Note = { id: number; title: string | null; content: string | null; signatureValid: boolean; createdAt: string }

type TabType = 'contacts' | 'companies' | 'notes'

export default function DashboardPage() {
  const { tenantId, tenantName, logout, isLoading } = useAuth()
  const [activeTab, setActiveTab] = useState<TabType>('contacts')
  const [contacts, setContacts] = useState<Contact[]>([])
  const [companies, setCompanies] = useState<Company[]>([])
  const [notes, setNotes] = useState<Note[]>([])
  
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '' })
  const [companyForm, setCompanyForm] = useState({ name: '', industry: '' })
  const [noteForm, setNoteForm] = useState({ title: '', content: '' })
  
  const [msg, setMsg] = useState('')
  const [msgType, setMsgType] = useState<'success' | 'error'>('success')
  const [loading, setLoading] = useState(false)

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !tenantId) {
      window.location.href = '/login'
    }
  }, [tenantId, isLoading])

  function showMsg(text: string, type: 'success' | 'error') {
    setMsg(text)
    setMsgType(type)
    setTimeout(() => setMsg(''), 3000)
  }

  // Load data based on active tab
  useEffect(() => {
    if (!tenantId) return

    if (activeTab === 'contacts') loadContacts()
    else if (activeTab === 'companies') loadCompanies()
    else if (activeTab === 'notes') loadNotes()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, tenantId])

  async function loadContacts() {
    if (!tenantId) return
    try {
      const res = await fetch(`/api/contacts?tenantId=${tenantId}`)
      const data = await res.json()
      setContacts(Array.isArray(data) ? data : data?.items || [])
    } catch {
      showMsg('Failed to load contacts', 'error')
    }
  }

  async function loadCompanies() {
    if (!tenantId) return
    try {
      const res = await fetch(`/api/companies?tenantId=${tenantId}`)
      const data = await res.json()
      setCompanies(Array.isArray(data) ? data : data?.items || [])
    } catch {
      showMsg('Failed to load companies', 'error')
    }
  }

  async function loadNotes() {
    if (!tenantId) return
    try {
      const res = await fetch(`/api/notes?tenantId=${tenantId}`)
      const data = await res.json()
      setNotes(Array.isArray(data) ? data : data?.items || [])
    } catch {
      showMsg('Failed to load notes', 'error')
    }
  }

  async function createContact() {
    if (!tenantId) return
    setLoading(true)
    try {
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId, ...contactForm }),
      })
      if (res.ok) {
        showMsg('Contact created', 'success')
        setContactForm({ name: '', email: '', phone: '' })
        loadContacts()
      } else {
        const err = await res.json()
        showMsg(err.error || 'Failed to create contact', 'error')
      }
    } catch (err) {
      showMsg(err instanceof Error ? err.message : 'Error creating contact', 'error')
    } finally {
      setLoading(false)
    }
  }

  async function createCompany() {
    if (!tenantId) return
    setLoading(true)
    try {
      const res = await fetch('/api/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId, ...companyForm }),
      })
      if (res.ok) {
        showMsg('Company created', 'success')
        setCompanyForm({ name: '', industry: '' })
        loadCompanies()
      } else {
        const err = await res.json()
        showMsg(err.error || 'Failed to create company', 'error')
      }
    } catch (err) {
      showMsg(err instanceof Error ? err.message : 'Error creating company', 'error')
    } finally {
      setLoading(false)
    }
  }

  async function createNote() {
    if (!tenantId) return
    setLoading(true)
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId, ...noteForm }),
      })
      if (res.ok) {
        showMsg('Note created', 'success')
        setNoteForm({ title: '', content: '' })
        loadNotes()
      } else {
        const err = await res.json()
        showMsg(err.error || 'Failed to create note', 'error')
      }
    } catch (err) {
      showMsg(err instanceof Error ? err.message : 'Error creating note', 'error')
    } finally {
      setLoading(false)
    }
  }

  async function deleteItem(type: 'contact' | 'company' | 'note', id: number) {
    if (!tenantId) return
    try {
      const endpoint = type === 'contact' ? '/api/contacts' : type === 'company' ? '/api/companies' : '/api/notes'
      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantId, id }),
      })
      if (res.ok) {
        showMsg(`${type} deleted`, 'success')
        if (type === 'contact') loadContacts()
        else if (type === 'company') loadCompanies()
        else loadNotes()
      } else {
        showMsg('Failed to delete', 'error')
      }
    } catch (err) {
      showMsg(err instanceof Error ? err.message : 'Error deleting', 'error')
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-zinc-600 text-lg">Loading...</div>
      </div>
    )
  }

  const tabs = [
    { id: 'contacts' as TabType, label: 'Contacts', icon: Users, count: contacts.length },
    { id: 'companies' as TabType, label: 'Companies', icon: Building2, count: companies.length },
    { id: 'notes' as TabType, label: 'Notes', icon: FileText, count: notes.length },
  ]

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-900">{tenantName}</h1>
            <p className="text-sm text-zinc-500 mt-0.5">Tenant ID: {tenantId}</p>
          </div>
          <button
            onClick={logout}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-zinc-300 hover:bg-zinc-50 text-zinc-700 font-medium rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        {/* Toast Message */}
        {msg && (
          <div
            className={`mb-6 p-4 rounded-lg border ${
              msgType === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {msg}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-8 border-b border-zinc-200">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-5 py-3 font-medium transition-all border-b-2 ${
                  activeTab === tab.id
                    ? 'text-zinc-900 border-zinc-900'
                    : 'text-zinc-500 border-transparent hover:text-zinc-700 hover:border-zinc-300'
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
                <span className="ml-1 px-2 py-0.5 bg-zinc-100 text-zinc-600 text-xs rounded-full">
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Contacts Tab */}
        {activeTab === 'contacts' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 border border-zinc-200">
              <h2 className="text-lg font-semibold text-zinc-900 mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Add New Contact
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <input
                  type="text"
                  placeholder="Name"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  className="px-4 py-2.5 bg-white border border-zinc-300 rounded-lg text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  className="px-4 py-2.5 bg-white border border-zinc-300 rounded-lg text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent"
                />
                <input
                  type="tel"
                  placeholder="Phone (optional)"
                  value={contactForm.phone}
                  onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                  className="px-4 py-2.5 bg-white border border-zinc-300 rounded-lg text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent"
                />
              </div>
              <button
                onClick={createContact}
                disabled={loading || !contactForm.name || !contactForm.email}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition"
              >
                <Plus className="w-4 h-4" />
                Add Contact
              </button>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-zinc-900 mb-4">
                All Contacts ({contacts.length})
              </h2>
              {contacts.length === 0 ? (
                <div className="bg-white rounded-lg border border-zinc-200 p-12 text-center">
                  <Users className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                  <p className="text-zinc-500">No contacts yet</p>
                  <p className="text-sm text-zinc-400 mt-1">Add your first contact to get started</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {contacts.map((contact) => (
                    <div key={contact.id} className="bg-white rounded-lg p-5 border border-zinc-200 hover:border-zinc-300 transition">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-semibold text-zinc-900">{contact.name || 'N/A'}</h3>
                        {contact.signatureValid ? (
                          <Shield className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-sm text-zinc-600">
                          <Mail className="w-4 h-4 text-zinc-400" />
                          {contact.email || 'N/A'}
                        </div>
                        {contact.phone && (
                          <div className="flex items-center gap-2 text-sm text-zinc-600">
                            <Phone className="w-4 h-4 text-zinc-400" />
                            {contact.phone}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-zinc-100">
                        <span className="text-xs text-zinc-500">
                          {new Date(contact.createdAt).toLocaleDateString()}
                        </span>
                        <button
                          onClick={() => deleteItem('contact', contact.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium rounded transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Companies Tab */}
        {activeTab === 'companies' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 border border-zinc-200">
              <h2 className="text-lg font-semibold text-zinc-900 mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Add New Company
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <input
                  type="text"
                  placeholder="Company Name"
                  value={companyForm.name}
                  onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                  className="px-4 py-2.5 bg-white border border-zinc-300 rounded-lg text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent"
                />
                <input
                  type="text"
                  placeholder="Industry (optional)"
                  value={companyForm.industry}
                  onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })}
                  className="px-4 py-2.5 bg-white border border-zinc-300 rounded-lg text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent"
                />
              </div>
              <button
                onClick={createCompany}
                disabled={loading || !companyForm.name}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition"
              >
                <Plus className="w-4 h-4" />
                Add Company
              </button>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-zinc-900 mb-4">
                All Companies ({companies.length})
              </h2>
              {companies.length === 0 ? (
                <div className="bg-white rounded-lg border border-zinc-200 p-12 text-center">
                  <Building2 className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                  <p className="text-zinc-500">No companies yet</p>
                  <p className="text-sm text-zinc-400 mt-1">Add your first company to get started</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {companies.map((company) => (
                    <div key={company.id} className="bg-white rounded-lg p-5 border border-zinc-200 hover:border-zinc-300 transition">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-semibold text-zinc-900">{company.name || 'N/A'}</h3>
                        {company.signatureValid ? (
                          <Shield className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                      <div className="mb-4">
                        <div className="flex items-center gap-2 text-sm text-zinc-600">
                          <Briefcase className="w-4 h-4 text-zinc-400" />
                          {company.industry || 'N/A'}
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-zinc-100">
                        <span className="text-xs text-zinc-500">
                          {new Date(company.createdAt).toLocaleDateString()}
                        </span>
                        <button
                          onClick={() => deleteItem('company', company.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium rounded transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Notes Tab */}
        {activeTab === 'notes' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 border border-zinc-200">
              <h2 className="text-lg font-semibold text-zinc-900 mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Add New Note
              </h2>
              <div className="space-y-4 mb-4">
                <input
                  type="text"
                  placeholder="Title"
                  value={noteForm.title}
                  onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-white border border-zinc-300 rounded-lg text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent"
                />
                <textarea
                  placeholder="Content"
                  value={noteForm.content}
                  onChange={(e) => setNoteForm({ ...noteForm, content: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-2.5 bg-white border border-zinc-300 rounded-lg text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent resize-none"
                />
              </div>
              <button
                onClick={createNote}
                disabled={loading || !noteForm.title || !noteForm.content}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition"
              >
                <Plus className="w-4 h-4" />
                Add Note
              </button>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-zinc-900 mb-4">
                All Notes ({notes.length})
              </h2>
              {notes.length === 0 ? (
                <div className="bg-white rounded-lg border border-zinc-200 p-12 text-center">
                  <FileText className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
                  <p className="text-zinc-500">No notes yet</p>
                  <p className="text-sm text-zinc-400 mt-1">Add your first note to get started</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {notes.map((note) => (
                    <div key={note.id} className="bg-white rounded-lg p-5 border border-zinc-200 hover:border-zinc-300 transition">
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="font-semibold text-zinc-900 truncate">{note.title || 'N/A'}</h3>
                        {note.signatureValid ? (
                          <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-sm text-zinc-600 mb-4 line-clamp-3">{note.content || 'N/A'}</p>
                      <div className="flex items-center justify-between pt-3 border-t border-zinc-100">
                        <span className="text-xs text-zinc-500">
                          {new Date(note.createdAt).toLocaleDateString()}
                        </span>
                        <button
                          onClick={() => deleteItem('note', note.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium rounded transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
