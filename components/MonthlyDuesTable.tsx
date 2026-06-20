'use client'

import { MemberWithDues, MONTH_LABELS } from '@/lib/types'
import { ChevronDown } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

interface MonthlyDuesTableProps {
  membersWithDues: MemberWithDues[]
  searchQuery: string
  availableYears: number[]
}

export function MonthlyDuesTable({
  membersWithDues,
  searchQuery,
  availableYears
}: MonthlyDuesTableProps) {
  const [selectedYear, setSelectedYear] = useState<number>(
    availableYears.length > 0 ? Math.max(...availableYears) : new Date().getFullYear()
  )
  const [yearDropdownOpen, setYearDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setYearDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filtered = membersWithDues.filter(m =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.serialNumber.toLowerCase().includes(searchQuery.toLowerCase())
  ).map(member => ({
    ...member,
    dues: member.dues.filter(d => d.year === selectedYear)
  }))

  const months = Object.keys(MONTH_LABELS) as Array<keyof typeof MONTH_LABELS>

  return (
    <section
      aria-labelledby="dues-heading"
      className="bg-[var(--color-surface-elevated)] border border-[var(--color-border)] rounded-lg overflow-hidden shadow-sm"
    >
      <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-[var(--color-border)] flex items-center justify-between gap-3">
        <h2 id="dues-heading" className="text-base sm:text-lg font-semibold text-[var(--color-text-primary)]">
          Monthly Dues
          <span className="ml-2 text-sm font-normal text-[var(--color-text-tertiary)]">
            ({filtered.length} {filtered.length === 1 ? 'member' : 'members'})
          </span>
        </h2>

        <div ref={dropdownRef} className="relative flex-shrink-0">
          <label htmlFor="year-select" className="sr-only">
            Select Year
          </label>
          <button
            id="year-select"
            type="button"
            onClick={() => setYearDropdownOpen(!yearDropdownOpen)}
            aria-expanded={yearDropdownOpen}
            aria-haspopup="listbox"
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-[var(--color-surface-base)] border border-[var(--color-border)] rounded-md text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--color-secondary)] transition-all min-w-[100px] sm:min-w-[120px] justify-between text-sm"
          >
            <span>{selectedYear}</span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>

          {yearDropdownOpen && (
            <ul
              role="listbox"
              aria-label="Select year"
              className="absolute right-0 mt-2 w-32 bg-[var(--color-surface-base)] border border-[var(--color-border)] rounded-md shadow-lg z-10 py-1"
            >
              {[...availableYears].sort((a, b) => b - a).map((year) => (
                <li key={year}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedYear(year)
                      setYearDropdownOpen(false)
                    }}
                    role="option"
                    aria-selected={year === selectedYear}
                    className="w-full px-4 py-2 text-left text-[var(--color-text-primary)] hover:bg-[var(--color-surface-subtle)] focus:bg-[var(--color-surface-subtle)] focus:outline-none transition-colors"
                  >
                    {year}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-6 sm:p-8 text-center text-[var(--color-text-tertiary)]">
          No members found matching "{searchQuery}"
        </div>
      ) : (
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
                  <th key={month} scope="col" className="px-2 sm:px-3 py-2 sm:py-3 text-center min-w-[44px] sm:min-w-[50px]">
                    {MONTH_LABELS[month]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((member) => {
                const dues = member.dues[0]
                return (
                  <tr key={member.id}>
                    <td className="px-4 sm:px-6 py-3 sm:py-3 font-mono text-xs sm:text-sm text-[var(--color-text-secondary)]">
                      {member.serialNumber}
                    </td>
                    <td className="px-4 sm:px-6 py-3 sm:py-3 font-medium text-sm text-[var(--color-text-primary)]">
                      {member.name}
                    </td>
                    {months.map((month) => {
                      const isPaid = dues?.[month]
                      return (
                        <td key={month} className="px-2 sm:px-3 py-3 sm:py-3 text-center">
                          {isPaid ? (
                            <span
                              className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[var(--color-success)] text-white text-xs sm:text-sm font-bold"
                              aria-label={`Paid for ${MONTH_LABELS[month]}`}
                            >
                              ✓
                            </span>
                          ) : (
                            <span
                              className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[var(--color-surface-subtle)] text-[var(--color-text-tertiary)] text-xs sm:text-sm"
                              aria-label={`Not paid for ${MONTH_LABELS[month]}`}
                            >
                              –
                            </span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
