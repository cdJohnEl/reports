'use client'

import { useState, useEffect } from 'react'
import { SearchInput } from '@/components/SearchInput'
import { MembersTable } from '@/components/MembersTable'
import { MonthlyDuesTable } from '@/components/MonthlyDuesTable'
import { Link } from 'lucide-react'
import type { MemberWithDues } from '@/lib/types'

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('')
  const [membersWithDues, setMembersWithDues] = useState<MemberWithDues[]>([])
  const [availableYears, setAvailableYears] = useState<number[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const response = await fetch('/api/data')
      const data = await response.json()
      setMembersWithDues(data.members)
      setAvailableYears(data.availableYears)
    } catch {
      // Use empty data on error
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface-subtle)]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="bg-[var(--color-surface-base)] border-b border-[var(--color-border)] sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-[var(--color-primary)] rounded-lg flex items-center justify-center flex-shrink-0">
                <Link size={16} className="text-[var(--color-text-inverse)]" />
              </div>
              <h1 className="text-base sm:text-xl font-semibold text-[var(--color-text-primary)]">
                Member Reports
              </h1>
            </div>
            <a
              href="/admin"
              className="px-3 py-1.5 sm:px-4 sm:py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              Admin
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <div className="mb-4 sm:mb-8">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by name or serial number..."
            ariaLabel="Search members"
          />
        </div>

        {isLoading ? (
          <div className="text-center py-12 sm:py-16 text-[var(--color-text-tertiary)]">
            Loading reports...
          </div>
        ) : (
          <div className="space-y-4 sm:space-y-8">
            <MembersTable members={membersWithDues} searchQuery={searchQuery} />
            <MonthlyDuesTable
              membersWithDues={membersWithDues}
              searchQuery={searchQuery}
              availableYears={[...availableYears, new Date().getFullYear()]}
            />
          </div>
        )}
      </main>

      <footer className="bg-[var(--color-surface-base)] border-t border-[var(--color-border)] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <p className="text-xs sm:text-sm text-[var(--color-text-tertiary)] text-center">
            © {new Date().getFullYear()} Member Reports Portal
          </p>
        </div>
      </footer>
    </div>
  )
}
