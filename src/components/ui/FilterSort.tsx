// src/components/ui/FilterSort.tsx
'use client'

import { ApplicantStatus, ApplicantFilters } from '@/types/applicant'

const STATUSES: (ApplicantStatus | 'All')[] = ['All', 'Applied', 'Interview', 'Passed', 'Rejected']

interface FilterSortProps {
  filters: ApplicantFilters
  onChange: (filters: ApplicantFilters) => void
}

export default function FilterSort({ filters, onChange }: FilterSortProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {/* Status filter */}
      <select
        value={filters.status}
        onChange={(e) =>
          onChange({ ...filters, status: e.target.value as ApplicantStatus | 'All' })
        }
        className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50"
        aria-label="Filter by status"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s === 'All' ? 'All Statuses' : s}
          </option>
        ))}
      </select>

      {/* Sort order */}
      <select
        value={filters.sortOrder}
        onChange={(e) =>
          onChange({ ...filters, sortOrder: e.target.value as 'asc' | 'desc' })
        }
        className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50"
        aria-label="Sort by date"
      >
        <option value="desc">Newest First</option>
        <option value="asc">Oldest First</option>
      </select>
    </div>
  )
}
