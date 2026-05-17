// src/utils/statusFlow.ts
import { ApplicantStatus } from '@/types/applicant'

// กำหนด flow ที่อนุญาต
const ALLOWED_TRANSITIONS: Record<ApplicantStatus, ApplicantStatus[]> = {
  Applied: ['Interview'],
  Interview: ['Passed', 'Rejected'],
  Passed: [],
  Rejected: [],
}

// เช็คว่าเปลี่ยน status ได้ไหม
export function canTransition(
  current: ApplicantStatus,
  next: ApplicantStatus
): boolean {
  return ALLOWED_TRANSITIONS[current].includes(next)
}

// ดึง status ที่เปลี่ยนได้จาก current
export function getAllowedNextStatuses(
  current: ApplicantStatus
): ApplicantStatus[] {
  return ALLOWED_TRANSITIONS[current]
}

// validate พร้อม error message
export function validateTransition(
  current: ApplicantStatus,
  next: ApplicantStatus
): { valid: boolean; message?: string } {
  if (current === next) {
    return { valid: false, message: 'Status is already ' + current }
  }

  if (!canTransition(current, next)) {
    return {
      valid: false,
      message: `Cannot change status from "${current}" to "${next}"`,
    }
  }

  return { valid: true }
}

// สำหรับแสดงสี badge แต่ละ status
export const STATUS_STYLES: Record<ApplicantStatus, string> = {
  Applied: 'bg-blue-100 text-blue-700',
  Interview: 'bg-yellow-100 text-yellow-700',
  Passed: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
}