// src/components/applicants/ApplicantRow.tsx
'use client'

import { Applicant } from '@/types/applicant'
import StatusBadge from './StatusBadge'

interface ApplicantRowProps {
  applicant: Applicant
  onEdit: (applicant: Applicant) => void
  onDelete: (applicant: Applicant) => void
}

export default function ApplicantRow({ applicant, onEdit, onDelete }: ApplicantRowProps) {
  // created_at จาก GAS เป็น ISO string เสมอ (แก้ใน rowToObject แล้ว)
  // แต่ป้องกัน edge case ที่ค่าอาจเป็น invalid date
  const date = new Date(applicant.created_at)
  const formattedDate = isNaN(date.getTime())
    ? '-'
    : date.toLocaleDateString('th-TH', {
        year:  'numeric',
        month: 'short',
        day:   'numeric',
      })

  return (
    <tr className="border-b border-zinc-100 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800/50">
      <td className="px-4 py-3">
        <div className="font-medium text-zinc-900 dark:text-zinc-50">
          {applicant.name}
        </div>
        {applicant.note && (
          <div className="mt-0.5 max-w-[200px] truncate text-xs text-zinc-400">
            {applicant.note}
          </div>
        )}
      </td>
      <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-300">
        {applicant.email}
      </td>
      <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-300">
        {applicant.phone}
      </td>
      <td className="px-4 py-3 text-sm text-zinc-600 dark:text-zinc-300">
        {applicant.position}
      </td>
      <td className="px-4 py-3">
        <StatusBadge status={applicant.status} />
      </td>
      <td className="px-4 py-3 text-sm text-zinc-500 dark:text-zinc-400">
        {formattedDate}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(applicant)}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/30"
            aria-label={`Edit ${applicant.name}`}
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(applicant)}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30"
            aria-label={`Delete ${applicant.name}`}
          >
            Delete
          </button>
        </div>
      </td>
    </tr>
  )
}
