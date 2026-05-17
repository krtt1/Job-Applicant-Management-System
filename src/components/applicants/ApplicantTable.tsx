// src/components/applicants/ApplicantTable.tsx
'use client'

import { Applicant } from '@/types/applicant'
import ApplicantRow from './ApplicantRow'

interface ApplicantTableProps {
  applicants: Applicant[]
  loading: boolean
  onEdit: (applicant: Applicant) => void
  onDelete: (applicant: Applicant) => void
}

const COLUMNS = ['Name', 'Email', 'Phone', 'Position', 'Status', 'Created At', 'Actions']

export default function ApplicantTable({ applicants, loading, onEdit, onDelete }: ApplicantTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-700">
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead className="bg-zinc-50 dark:bg-zinc-800">
          <tr>
            {COLUMNS.map((col) => (
              <th
                key={col}
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-zinc-900">
          {loading ? (
            <tr>
              <td colSpan={COLUMNS.length} className="px-4 py-12 text-center text-zinc-400">
                <div className="flex items-center justify-center gap-2">
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Loading...
                </div>
              </td>
            </tr>
          ) : applicants.length === 0 ? (
            <tr>
              <td colSpan={COLUMNS.length} className="px-4 py-12 text-center text-zinc-400">
                No applicants found
              </td>
            </tr>
          ) : (
            applicants.map((applicant) => (
              <ApplicantRow
                key={applicant.id}
                applicant={applicant}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
