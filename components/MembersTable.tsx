'use client'

import { Member } from '@/lib/types'

interface MembersTableProps {
  members: Member[]
  searchQuery: string
}

export function MembersTable({ members, searchQuery }: MembersTableProps) {
  const filtered = members.filter(m =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.serialNumber.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <section
      aria-labelledby="members-heading"
      className="bg-[var(--color-surface-elevated)] border border-[var(--color-border)] rounded-lg overflow-hidden shadow-sm"
    >
      <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-[var(--color-border)]">
        <h2 id="members-heading" className="text-base sm:text-lg font-semibold text-[var(--color-text-primary)]">
          Registered Members
          <span className="ml-2 text-sm font-normal text-[var(--color-text-tertiary)]">
            ({filtered.length} {filtered.length === 1 ? 'member' : 'members'})
          </span>
        </h2>
      </div>

      {filtered.length === 0 ? (
        <div className="p-6 sm:p-8 text-center text-[var(--color-text-tertiary)]">
          No members found matching "{searchQuery}"
        </div>
      ) : (
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full min-w-[320px] sm:min-w-0">
            <thead>
              <tr>
                <th scope="col" className="px-4 sm:px-6 py-2 sm:py-3 text-left">Serial Number</th>
                <th scope="col" className="px-4 sm:px-6 py-2 sm:py-3 text-left">Name</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((member) => (
                <tr key={member.id}>
                  <td className="px-4 sm:px-6 py-3 sm:py-3 font-mono text-sm text-[var(--color-text-secondary)]">
                    {member.serialNumber}
                  </td>
                  <td className="px-4 sm:px-6 py-3 sm:py-3 font-medium text-[var(--color-text-primary)]">
                    {member.name}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
