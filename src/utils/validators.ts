// src/utils/validators.ts

import { CreateApplicantDTO, UpdateApplicantDTO } from '@/types/applicant'
// ── Individual Field Validators ──────────────────────────────
export function validateName(name: string): string | null {
  if (!name.trim()) return 'Name is required'
  if (name.trim().length < 2) return 'Name must be at least 2 characters'
  return null
}

export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Email is required'
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) return 'Invalid email format'
  return null
}

export function validatePhone(phone: string): string | null {
  if (!phone.trim()) return 'Phone is required'
  const phoneRegex = /^[0-9]{9,10}$/
  if (!phoneRegex.test(phone)) return 'Phone must be 9-10 digits'
  return null
}

export function validatePosition(position: string): string | null {
  if (!position.trim()) return 'Position is required'
  return null
}

// ── Form-level Validators ────────────────────────────────────
export type FormErrors = Partial<Record<keyof CreateApplicantDTO, string>>
export function validateCreateForm(data: CreateApplicantDTO): FormErrors {
  const errors: FormErrors = {}
  const nameError = validateName(data.name)
  const emailError = validateEmail(data.email)
  const phoneError = validatePhone(data.phone)
  const positionError = validatePosition(data.position)

  if (nameError) errors.name = nameError
  if (emailError) errors.email = emailError
  if (phoneError) errors.phone = phoneError
  if (positionError) errors.position = positionError

  return errors
}

export function validateUpdateForm(data: UpdateApplicantDTO): FormErrors {
  const errors: FormErrors = {}

  if (data.name !== undefined) {
    const nameError = validateName(data.name)
    if (nameError) errors.name = nameError
  }

  if (data.email !== undefined) {
    const emailError = validateEmail(data.email)
    if (emailError) errors.email = emailError
  }

  if (data.phone !== undefined) {
    const phoneError = validatePhone(data.phone)
    if (phoneError) errors.phone = phoneError
  }

  if (data.position !== undefined) {
    const positionError = validatePosition(data.position)
    if (positionError) errors.position = positionError
  }

  return errors
}

// ── Helper ───────────────────────────────────────────────────

export function hasErrors(errors: FormErrors): boolean {
  return Object.keys(errors).length > 0
}