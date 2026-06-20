'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Shield, Users, Calendar, LogOut, Plus, Trash2, Edit2, X, Check } from 'lucide-react'
import type { Member, MonthlyDues, MemberWithDues } from '@/lib/types'

type Tab = 'members' | 'dues'
type ModalMode = 'create' | 'edit'

interface MemberFormData {
  name: string
}

export default function AdminPage() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const [activeTab, setActiveTab] = useState<Tab>('members')
  const [members, setMembers] = useState<Member[]>([])
  const [membersWithDues, setMembersWithDues] = useState<MemberWithDues[]>([])
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  const [showMemberModal, setShowMemberModal] = useState(false)
  const [memberModalMode, setMemberModalMode] = useState<ModalMode>('create')
  const [editingMember, setEditingMember] = useState<Member | null>(null)
  const [memberForm, setMemberForm] = useState<MemberFormData>({ name: '' })
  const [formError, setFormError] = useState('')

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const response = await fetch('/admin/api/login', { method: 'HEAD' })
      if (response.ok) {
        setIsAuthenticated(true)
        loadMembers()
      }
    } catch {
      // Not authenticated
    }
  }

  const loadMembers = async () => {
    try {
      const response = await fetch('/admin/api/members')
      if (response.ok) {
        const data = await response.json()
        if (Array.isArray(data)) {
          setMembers(data)
          // Build members with dues structure
          const duesResponse = await fetch('/admin/api/dues')
          if (duesResponse.ok) {
            const dues = await duesResponse.json()
            setMembersWithDues(
              data.map((m: Member) => ({
                ...m,
                dues: (Array.isArray(dues) ? dues : []).filter((d: MonthlyDues) => d.memberId === m.id)
              }))
            )
          }
        } else {
          console.error('Members API did not return an array:', data)
          setMembers([])
        }
      } else {
        console.error('Members API returned non-OK status:', response.status)
        setMembers([])
      }
    } catch (error) {
      console.error('Error loading members:', error)
      setMembers([])
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setLoginError('')

    try {
      const response = await fetch('/admin/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      })

      if (response.ok) {
        setIsAuthenticated(true)
        loadMembers()
      } else {
        setLoginError('Invalid password')
      }
    } catch {
      setLoginError('Login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/admin/api/logout', { method: 'POST' })
    setIsAuthenticated(false)
    setPassword('')
    router.push('/')
  }

  const openMemberModal = (mode: ModalMode, member?: Member) => {
    setMemberModalMode(mode)
    setFormError('')
    if (mode === 'edit' && member) {
      setEditingMember(member)
      setMemberForm({ name: member.name })
    } else {
      setEditingMember(null)
      setMemberForm({ name: '' })
    }
    setShowMemberModal(true)
  }

  const closeMemberModal = () => {
    setShowMemberModal(false)
    setMemberForm({ name: '' })
    setFormError('')
  }

  const saveMember = async () => {
    if (!memberForm.name.trim()) {
      setFormError('Name is required')
      return
    }

    setIsLoading(true)
    try {
      if (memberModalMode === 'create') {
        await fetch('/admin/api/members', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(memberForm)
        })
      } else if (editingMember) {
        await fetch('/admin/api/members', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingMember.id, ...memberForm })
        })
      }
      loadMembers()
      closeMemberModal()
    } catch {
      setFormError('Failed to save member')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteMember = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return

    setIsLoading(true)
    try {
      await fetch(`/admin/api/members?id=${id}`, { method: 'DELETE' })
      loadMembers()
    } catch {
      alert('Failed to delete member')
    } finally {
      setIsLoading(false)
    }
  }

  const toggleDuesMonth = async (memberId: string, year: number, month: string, currentValue: boolean) => {
    setIsLoading(true)
    try {
      await fetch('/admin/api/dues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId,
          year,
          months: { [month]: !currentValue }
        })
      })
      loadMembers()
    } finally {
      setIsLoading(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[var(--color-surface-subtle)] flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-[var(--color-surface-base)] border border-[var(--color-border)] rounded-lg p-6 sm:p-8 shadow-lg">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[var(--color-primary)] rounded-lg flex items-center justify-center">
                <Shield size={22} className="text-[var(--color-text-inverse)]" />
              </div>
              <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">
                Admin Login
              </h1>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">
                  Admin Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[var(--color-surface-elevated)] border border-[var(--color-border)] rounded-md text-[var(--color-text-primary)] placeholder-[var(--color-text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-secondary)] focus:border-transparent"
                  placeholder="Enter password"
                  autoComplete="current-password"
                />
              </div>

              {loginError && (
                <p className="text-sm text-[var(--color-error)]">{loginError}</p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full px-4 py-3 bg-[var(--color-primary)] text-[var(--color-text-inverse)] rounded-md font-medium hover:bg-[var(--color-primary-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--color-secondary)] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-h-[44px]"
              >
                {isLoading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-[var(--color-border)]">
              <a
                href="/"
                className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
              >
                ← Back to reports
              </a>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'] as const

  return (
    <div className="min-h-screen bg-[var(--color-surface-subtle)]">
      <header className="bg-[var(--color-surface-base)] border-b border-[var(--color-border)] sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-[var(--color-primary)] rounded-lg flex items-center justify-center flex-shrink-0">
                <Shield size={16} className="text-[var(--color-text-inverse)]" />
              </div>
              <h1 className="text-base sm:text-xl font-semibold text-[var(--color-text-primary)]">
                Admin Dashboard
              </h1>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <a href="/" className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors hidden sm:block">
                View Reports
              </a>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-error)] transition-colors min-h-[44px]"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <div className="mb-4 sm:mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('members')}
              className={`flex-1 sm:flex-none px-3 sm:px-4 py-2.5 rounded-md font-medium transition-colors min-h-[44px] ${
                activeTab === 'members'
                  ? 'bg-[var(--color-primary)] text-[var(--color-text-inverse)]'
                  : 'bg-[var(--color-surface-base)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Users size={18} className="inline mr-2" />
              Members
            </button>
            <button
              onClick={() => setActiveTab('dues')}
              className={`flex-1 sm:flex-none px-3 sm:px-4 py-2.5 rounded-md font-medium transition-colors min-h-[44px] ${
                activeTab === 'dues'
                  ? 'bg-[var(--color-primary)] text-[var(--color-text-inverse)]'
                  : 'bg-[var(--color-surface-base)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Calendar size={18} className="inline mr-2" />
              Dues
            </button>
          </div>
        </div>

        {activeTab === 'members' ? (
          <section
            aria-labelledby="members-heading"
            className="bg-[var(--color-surface-elevated)] border border-[var(--color-border)] rounded-lg overflow-hidden"
          >
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-[var(--color-border)] flex items-center justify-between gap-3">
              <h2 id="members-heading" className="text-base sm:text-lg font-semibold text-[var(--color-text-primary)]">
                Members ({members.length})
              </h2>
              <button
                onClick={() => openMemberModal('create')}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-[var(--color-secondary)] text-white rounded-md font-medium hover:bg-[var(--color-secondary-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--color-secondary)] focus:ring-offset-2 transition-colors min-h-[40px] sm:min-h-[44px]"
              >
                <Plus size={16} />
                <span className="hidden sm:inline">Add</span>
              </button>
            </div>

            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <table className="w-full min-w-[320px] sm:min-w-0">
                <thead>
                  <tr>
                    <th scope="col" className="px-4 sm:px-6 py-2 sm:py-3 text-left">Serial Number</th>
                    <th scope="col" className="px-4 sm:px-6 py-2 sm:py-3 text-left">Name</th>
                    <th scope="col" className="px-4 sm:px-6 py-2 sm:py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((member) => (
                    <tr key={member.id}>
                      <td className="px-4 sm:px-6 py-3 font-mono text-xs sm:text-sm text-[var(--color-text-secondary)]">
                        {member.serialNumber}
                      </td>
                      <td className="px-4 sm:px-6 py-3 font-medium text-sm text-[var(--color-text-primary)]">
                        {member.name}
                      </td>
                      <td className="px-4 sm:px-6 py-3 text-right">
                        <div className="flex items-center justify-end gap-1 sm:gap-2">
                          <button
                            onClick={() => openMemberModal('edit', member)}
                            className="p-2 text-[var(--color-text-secondary)] hover:text-[var(--color-secondary)] rounded-md hover:bg-[var(--color-surface-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--color-secondary)] transition-colors min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px]"
                            aria-label={`Edit ${member.name}`}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteMember(member.id, member.name)}
                            className="p-2 text-[var(--color-text-secondary)] hover:text-[var(--color-error)] rounded-md hover:bg-[var(--color-surface-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--color-error)] transition-colors min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px]"
                            aria-label={`Delete ${member.name}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : (
          <section
            aria-labelledby="dues-heading"
            className="bg-[var(--color-surface-elevated)] border border-[var(--color-border)] rounded-lg overflow-hidden"
          >
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-[var(--color-border)] flex items-center justify-between gap-3">
              <h2 id="dues-heading" className="text-base sm:text-lg font-semibold text-[var(--color-text-primary)]">
                Monthly Dues - {selectedYear}
              </h2>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="px-3 sm:px-4 py-2 bg-[var(--color-surface-base)] border border-[var(--color-border)] rounded-md text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-secondary)] min-h-[40px] sm:min-h-[44px]"
              >
                {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto -mx-4 sm:mx-0">
              {/* Scroll hint for mobile */}
              <div className="sm:hidden px-4 py-2 bg-[var(--color-surface-subtle)] text-xs text-[var(--color-text-tertiary)] text-center border-b border-[var(--color-border)]">
                ← Swipe to see more months →
              </div>

              <table className="w-full min-w-[700px] sm:min-w-0">
                <thead>
                  <tr>
                    <th scope="col" className="px-4 sm:px-6 py-2 sm:py-3 text-left min-w-[100px]">Serial</th>
                    <th scope="col" className="px-4 sm:px-6 py-2 sm:py-3 text-left min-w-[120px]">Name</th>
                    {months.map((month) => (
                      <th key={month} scope="col" className="px-2 sm:px-3 py-2 sm:py-3 text-center min-w-[48px] sm:min-w-[54px]">
                        {month.slice(0, 3).toUpperCase()}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {membersWithDues.map((member) => {
                    const dues = member.dues.find(d => d.year === selectedYear)
                    return (
                      <tr key={member.id}>
                        <td className="px-4 sm:px-6 py-3 font-mono text-xs sm:text-sm text-[var(--color-text-secondary)]">
                          {member.serialNumber}
                        </td>
                        <td className="px-4 sm:px-6 py-3 font-medium text-sm text-[var(--color-text-primary)]">
                          {member.name}
                        </td>
                        {months.map((month) => {
                          const isPaid = dues?.[month as keyof MonthlyDues] as boolean | undefined
                          return (
                            <td key={month} className="px-2 sm:px-3 py-3 text-center">
                              <button
                                onClick={() => toggleDuesMonth(member.id, selectedYear, month, !!isPaid)}
                                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-[var(--color-secondary)] ${
                                  isPaid
                                    ? 'bg-[var(--color-success)] text-white'
                                    : 'bg-[var(--color-surface-subtle)] text-[var(--color-text-tertiary)]'
                                }`}
                                aria-label={`Toggle ${month} for ${member.name}`}
                              >
                                {isPaid ? <Check size={16} /> : <X size={16} />}
                              </button>
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {showMemberModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={closeMemberModal}
        >
          <div
            className="bg-[var(--color-surface-base)] border border-[var(--color-border)] rounded-lg p-6 w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-4">
              {memberModalMode === 'create' ? 'Add New Member' : 'Edit Member'}
            </h3>

            <div className="space-y-4">
              <div>
                <label htmlFor="member-name" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1.5">
                  Name
                </label>
                <input
                  id="member-name"
                  type="text"
                  value={memberForm.name}
                  onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                  className="w-full px-4 py-3 bg-[var(--color-surface-elevated)] border border-[var(--color-border)] rounded-md text-[var(--color-text-primary)] placeholder-[var(--color-text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-secondary)] focus:border-transparent min-h-[44px]"
                  placeholder="Enter full name"
                />
              </div>

              {formError && (
                <p className="text-sm text-[var(--color-error)]">{formError}</p>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={closeMemberModal}
                className="flex-1 px-4 py-3 bg-[var(--color-surface-subtle)] text-[var(--color-text-primary)] rounded-md font-medium hover:bg-[var(--color-border-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--color-secondary)] transition-colors min-h-[44px]"
              >
                Cancel
              </button>
              <button
                onClick={saveMember}
                disabled={isLoading}
                className="flex-1 px-4 py-3 bg-[var(--color-primary)] text-[var(--color-text-inverse)] rounded-md font-medium hover:bg-[var(--color-primary-hover)] focus:outline-none focus:ring-2 focus:ring-[var(--color-secondary)] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-h-[44px]"
              >
                {isLoading ? 'Saving...' : memberModalMode === 'create' ? 'Add Member' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
