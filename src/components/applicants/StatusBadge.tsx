// src/components/applicants/StatusBadge.tsx
import { ApplicantStatus } from '@/types/applicant'
import { STATUS_STYLES } from '@/utils/statusFlow'

interface StatusBadgeProps {
  status: ApplicantStatus
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  )
}
